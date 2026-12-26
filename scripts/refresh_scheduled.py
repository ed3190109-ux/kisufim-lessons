#!/usr/bin/env python3
"""מעדכן את data/scheduled.json ישירות מיוטיוב (קריאה בלבד) עם OAuth של בעל החשבון.

הרצה: GitHub Actions (scheduled.yml) כל 30 דקות, או ידנית.
משתני סביבה:
  YT_REFRESH_TOKEN     — Refresh token של חשבון המותג (מ-oauth.html)
  GOOGLE_CLIENT_SECRET — ה-Client Secret של אותו OAuth client (מ-Google Cloud)
  GOOGLE_CLIENT_ID     — אופציונלי; ברירת מחדל ה-client הקיים של האתר

הסקריפט לא נוגע ביוטיוב (רק GET), שומר על מבנה data/scheduled.json,
שומר על ימי "board" (מקומות פנויים לפי לוח ההעלאות) ומחליף את ימי ה-"youtube".
כותב לקובץ רק אם משהו באמת השתנה.
"""
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
SCHED_PATH = ROOT / "data" / "scheduled.json"

CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID") or (
    "487752207548-dg5afikpktreu9k0j5fqfq77rgmqeh1i.apps.googleusercontent.com"
)
UPLOADS_PLAYLIST = "UUarFl_c_N1X-PqpiStJxwHA"
CHANNEL_ID = "UCarFl_c_N1X-PqpiStJxwHA"
TZ_IL = ZoneInfo("Asia/Jerusalem")

SOURCE_NOTE = (
    "הלוח מתעדכן אוטומטית מיוטיוב (קריאה בלבד) כל 30 דקות. "
    "ימים בלי שם הם מקומות פנויים לפי לוח ההעלאות (מוצאי שבת ויום שלישי 20:45)."
)

PLACES = [
    "ירושלים", "בני ברק", "בית שמש", "רמת גן", "צפת", "טבריה", "אלעד", "ביתר",
    "זום", "מצפה שמש", "הר היעלה", "חוות הנמורה", "אשדוד", "פתח תקווה",
    "תל אביב", "חיפה", "מודיעין",
]

SERIES_SUB = {
    "מעשה מבערגיר ועני": "סיפורי מעשיות · מעשה י׳",
}


class AuthError(Exception):
    pass


class TransientError(Exception):
    pass


def http_json(url, data=None, headers=None, timeout=30):
    req = urllib.request.Request(url, data=data, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = ""
        try:
            body = e.read().decode("utf-8", "ignore")
        except Exception:
            pass
        try:
            j = json.loads(body)
        except Exception:
            j = {}
        err = (j.get("error") if isinstance(j, dict) else None) or ""
        if isinstance(err, dict):
            err = err.get("message") or str(err)
        desc = j.get("error_description", "") if isinstance(j, dict) else ""
        reason = ""
        if isinstance(j, dict) and isinstance(j.get("error"), dict):
            reason = j["error"].get("errors", [{}])[0].get("reason", "") if j["error"].get("errors") else ""
            err = j["error"].get("status") or j["error"].get("message") or "error"
        msg = f"HTTP {e.code} {err} {desc} {reason} {body[:300]}".strip()
        if e.code == 400 and ("invalid_grant" in msg or "invalid_request" in msg):
            raise AuthError(msg)
        if e.code == 401:
            raise AuthError(msg)
        if e.code in (403, 429, 500, 502, 503, 504):
            raise TransientError(msg)
        raise RuntimeError(msg)
    except urllib.error.URLError as e:
        raise TransientError(f"network: {e}")


def get_access_token():
    refresh = os.environ.get("YT_REFRESH_TOKEN", "").strip()
    secret = os.environ.get("GOOGLE_CLIENT_SECRET", "").strip()
    if not refresh or not secret:
        return None, "missing secrets YT_REFRESH_TOKEN / GOOGLE_CLIENT_SECRET"
    body = urllib.parse.urlencode({
        "client_id": CLIENT_ID,
        "client_secret": secret,
        "refresh_token": refresh,
        "grant_type": "refresh_token",
    }).encode("utf-8")
    j = http_json(
        "https://oauth2.googleapis.com/token",
        data=body,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    tok = j.get("access_token")
    if not tok:
        raise AuthError(f"no access_token in refresh response: {str(j)[:200]}")
    return tok, ""


def api_get(token, path, params):
    qs = urllib.parse.urlencode(params)
    url = f"https://www.googleapis.com/youtube/v3/{path}?{qs}"
    return http_json(url, headers={"Authorization": f"Bearer {token}"})


def fetch_private_ids(token):
    ids = set()
    page = None
    pages = 0
    while True:
        params = {
            "part": "status,contentDetails",
            "playlistId": UPLOADS_PLAYLIST,
            "maxResults": 50,
        }
        if page:
            params["pageToken"] = page
        j = api_get(token, "playlistItems", params)
        for it in j.get("items", []):
            st = (it.get("status") or {}).get("privacyStatus")
            vid = (it.get("contentDetails") or {}).get("videoId")
            if vid and st == "private":
                ids.add(vid)
        page = j.get("nextPageToken")
        pages += 1
        if not page or pages >= 80:
            break
    return ids


def fetch_videos(token, ids):
    out = []
    ids = sorted(ids)
    for i in range(0, len(ids), 50):
        chunk = ids[i:i + 50]
        j = api_get(token, "videos", {
            "part": "snippet,status,contentDetails",
            "id": ",".join(chunk),
            "maxResults": 50,
        })
        out.extend(j.get("items", []))
    return out


# ---------- פירוק כותרת (מקביל ל-assets/series.js) ----------

def fix_quotes(s):
    s = re.sub(r'([\u0590-\u05FF])
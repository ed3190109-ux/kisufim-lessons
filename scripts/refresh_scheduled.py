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
    s = re.sub(r'([\u0590-\u05FF])"([\u0590-\u05FF])', r"\1״\2", s)
    s = re.sub(r"([\u0590-\u05FF])'([\u0590-\u05FF])", r"\1׳\2", s)
    s = re.sub(r'([\u0590-\u05FF])"(?=\s|$|[)\]. ,:;])', r"\1״", s)
    s = re.sub(r"([\u0590-\u05FF])'(?=\s|$|[)\]. ,:;])", r"\1׳", s)
    return s


def norm(s):
    s = re.sub(r'[״׳"\'`’“”]', "", s or "")
    s = re.sub(r"[()\[\]{}|｜,.;:!?\-–—_\n\r\t]", " ", s)
    s = s.replace("ך", "כ").replace("ם", "מ").replace("ן", "נ").replace("ף", "פ").replace("ץ", "צ")
    return re.sub(r"\s+", " ", s).strip().lower()


def split_series(left):
    raw = re.sub(r"\s+", " ", (left or "")).strip()
    is_new = raw.startswith("סדרה חדשה")
    t = re.sub(r"^סדרה חדשה[!]?\s*", "", raw).strip()
    parts = [p.strip() for p in re.split(r"\s+[-–—]\s+", t) if p.strip()]
    if len(parts) == 1:
        return {"series": t, "sub": "סדרה חדשה" if is_new else ""}
    last = parts[-1]
    mm = re.match(r"^מעשה\s+([\u0590-\u05FF\"׳״']{1,3})\s+(מ.+)$", last)
    if mm:
        sub = " · ".join(parts[:-1] + ["מעשה " + mm.group(1)])
        return {"series": fix_quotes(("מעשה " + mm.group(2)).strip()), "sub": sub}
    rest = list(parts[1:])
    if is_new:
        rest.append("סדרה חדשה")
    return {"series": fix_quotes(parts[0]), "sub": " · ".join(rest)}


def parse_title(raw):
    full = fix_quotes(re.sub(r"\s+", " ", raw or "").strip())
    place_rx = re.compile(r"\((?:" + "|".join(PLACES) + r")[^)]*\)")
    pm = place_rx.search(full)
    place = ""
    if pm:
        pl = re.search(r"(?:" + "|".join(PLACES) + r")", pm.group(0))
        place = pl.group(0) if pl else ""

    def clean(s):
        s = place_rx.sub(" ", s)
        s = re.sub(r"\{\s*\d{1,3}\s*\}", " ", s)
        s = re.sub(r"\s+", " ", s)
        return re.sub(r"^[\s\-–—|]+|[\s\-–—|]+$", "", s).strip()

    raw_segs = [s.strip() for s in re.split(r"\s*[|｜]\s*", full) if s.strip()]
    raw_segs = [
        s for s in raw_segs
        if not re.search(r"גבירצמן", s) and not re.search(r"Gwirtzman", s, re.I)
        and not s.startswith("פשוט לחיות עם השם")
    ]
    raw_segs = [c for c in (clean(s) for s in raw_segs) if c]

    segs = []
    for sg in raw_segs:
        m = re.match(r"^(.{2,60}?)\s+[-–—]\s+(.+)$", sg)
        if m and re.search(r"\d{1,3}\s*$", m.group(1)) and not re.search(r"\d{1,3}\s*$", m.group(2)):
            segs.append(m.group(1).strip())
            segs.append(m.group(2).strip())
        else:
            segs.append(sg)

    series = num = sub = num_seg = ""
    for seg in segs:
        if series:
            break
        m = re.match(r"^(.*?)[\s\-–—]*#?\s*(\d{1,3})$", seg)
        if not m:
            continue
        left = re.sub(r"[\s\-–—]+$", "", m.group(1)).strip()
        if len(left) < 2:
            continue
        sp = split_series(left)
        if not sp["series"]:
            continue
        series = sp["series"]
        sub = sp["sub"]
        num = m.group(2)
        num_seg = seg

    if not series:
        for seg in segs:
            if re.search(r"משיחות הר|^שיחות הר", seg):
                series = "שיחות הר״ן"
                num_seg = seg
                break

    topic = ""
    used = {norm(series), norm(sub)} - {""}
    others = []
    for s in segs:
        if s == num_seg:
            continue
        n = norm(s)
        if not n or n in used:
            continue
        if s.startswith("סדרה חדשה"):
            continue
        if series and n.startswith(norm(series)) and len(n) <= len(norm(series)) + 4:
            continue
        others.append(s)
    if others:
        topic = sorted(others, key=len, reverse=True)[0]

    if series.startswith("שיחות הר״ן שיחה "):
        sub = sub or ("שיחה " + series[len("שיחות הר״ן שיחה "):]).strip()
        series = "שיחות הר״ן"
    if series == "תורה קי״ב":
        series = "ליקוטי מוהר״ן"
        sub = sub or "תורה קי״ב"
    if not sub and series in SERIES_SUB:
        sub = SERIES_SUB[series]

    return {"series": series, "title": topic, "num": num, "sub": fix_quotes(sub), "place": place}


def iso_duration_to_hms(dur):
    m = re.match(r"^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$", dur or "")
    if not m:
        return ""
    d, h, mi, s = (int(x) if x else 0 for x in m.groups())
    h += d * 24
    if h:
        return f"{h}:{mi:02d}:{s:02d}"
    return f"{mi}:{s:02d}"


SLOT_BY_WEEKDAY = {5: "sat", 1: "tue", 6: "sun", 0: "mon", 2: "wed", 3: "thu", 4: "fri"}


def build_fresh_days(videos):
    now = datetime.now(timezone.utc)
    by_date = {}
    for v in videos:
        st = v.get("status") or {}
        if st.get("privacyStatus") != "private":
            continue
        pub = st.get("publishAt")
        if not pub:
            continue
        try:
            dt = datetime.fromisoformat(pub.replace("Z", "+00:00"))
        except ValueError:
            continue
        if dt <= now:
            continue
        local = dt.astimezone(TZ_IL)
        date = local.strftime("%Y-%m-%d")
        time_str = local.strftime("%H:%M")
        sn = v.get("snippet") or {}
        parsed = parse_title(sn.get("title") or "")
        lesson = {
            "series": parsed["series"],
            "title": parsed["title"],
            "num": parsed["num"],
            "sub": parsed["sub"],
            "place": parsed["place"],
            "dur": iso_duration_to_hms((v.get("contentDetails") or {}).get("duration") or ""),
            "videoId": v.get("id", ""),
        }
        slot = SLOT_BY_WEEKDAY.get(local.weekday(), "day")
        day = by_date.get(date)
        if not day:
            day = {"date": date, "slot": slot, "time": time_str, "source": "youtube", "lessons": []}
            by_date[date] = day
        day["lessons"].append(lesson)
    days = list(by_date.values())
    for d in days:
        d["lessons"].sort(key=lambda x: (x["videoId"] != "", x["series"] or ""))
    days.sort(key=lambda d: d["date"])
    return days


def main():
    token, warn = get_access_token()
    if not token:
        print(f"::warning::{warn} — skipping (set GitHub Secrets first)")
        return 0

    try:
        ids = fetch_private_ids(token)
        videos = fetch_videos(token, ids) if ids else []
    except TransientError as e:
        print(f"::warning::youtube temporarily unavailable: {e}")
        return 0

    fresh = build_fresh_days(videos)
    fresh_dates = {d["date"] for d in fresh}
    today = datetime.now(TZ_IL).date().isoformat()

    old = json.loads(SCHED_PATH.read_text(encoding="utf-8"))
    kept = []
    for d in old.get("days", []):
        if not d or not d.get("date"):
            continue
        if d.get("source") == "youtube":
            continue
        if d["date"] in fresh_dates:
            continue
        if d["date"] < today:
            continue
        kept.append(d)

    days = sorted(kept + fresh, key=lambda d: d["date"])
    upcoming = [d["date"] for d in days if d["date"] >= today]
    next_date = upcoming[0] if upcoming else (days[-1]["date"] if days else "")

    def core(obj):
        return {
            "weekly": obj.get("weekly"),
            "days": obj.get("days"),
            "nextDate": obj.get("nextDate"),
            "sheetUnplaced": obj.get("sheetUnplaced"),
            "time": obj.get("time"),
        }

    new_obj = dict(old)
    new_obj["updatedAt"] = today
    new_obj["checkedAt"] = today
    new_obj["sourceNote"] = SOURCE_NOTE
    new_obj[[YH�HH���]
�[YH����H�B��]��ؚ�ț�^]H�HH�^�]B��]��ؚ�ș^\ȗHH^\�Y��ܙJ�
HOH�ܙJ�]��ؚ�N���[�
�����[��H
�[���\�
_H��Y[Yۈ[�]X�K�[��\
_H��\��X��H�B��]\������Q�U�ܚ]W�^
��ۋ�[\��]��ؚ�[��\�W�\��ZOQ�[�K[�[�LJH
����[���[��H�]�N�B��[�
��\]Y��[���\�
_H[�]X�H^\��[��\
_H��\�^\��^^ۙ^�]_H�B��]\�����Y��ۘ[YW��OH���XZ[��Ȏ���N���\˙^]
XZ[�
JB�^�\]]\��܈\�N���[�
����\��܎��[�UX�H]]ܚ^�][ۈ�Z[Y
�_JH8�%�X�ۛ�X��XH�]]�[[�\]HUԑQ��T����S���[O\�\˜�\��B��\˙^]
JB�^�\^�\[ۈ\�N����XN��LB��[�
����\��܎���\JJK��ۘ[YW��N��_H��[O\�\˜�\��B��\˙^]
JB
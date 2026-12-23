#!/usr/bin/env python3
"""מרענן את data/live.json מפיידי YouTube ו-Spotify ומדף קול הלשון.
אין כאן סודות ואין תלות בספריות חיצוניות (cloudscraper אופציונלי בלבד).
"""
import json, re, sys, urllib.request, urllib.error, xml.etree.ElementTree as ET
from datetime import datetime
from zoneinfo import ZoneInfo
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIVE_PATH = ROOT / "data" / "live.json"

YT_CHANNEL_ID = "UCarFl_c_N1X-PqpiStJxwHA"
YT_FEED = f"https://www.youtube.com/feeds/videos.xml?channel_id={YT_CHANNEL_ID}"
YT_CHANNEL_URL = "https://www.youtube.com/@kisufim/videos"
SP_FEED = "https://feeds.captivate.fm/8b9c5417-3558-4704-aac0/"
KH_BASE = "https://kolhalashon.com/api"
KH_RAV = 3042
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

TZ_IL = ZoneInfo("Asia/Jerusalem")


def fetch(url, data=None, headers=None, timeout=30):
    h = {"User-Agent": UA, "Accept": "*/*", "Accept-Language": "he-IL,he;q=0.9,en;q=0.7"}
    if headers:
        h.update(headers)
    req = urllib.request.Request(url, data=data, headers=h)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def now_il():
    return datetime.now(TZ_IL).replace(microsecond=0).isoformat()


def update_spotify(src):
    raw = fetch(SP_FEED)
    root = ET.fromstring(raw)
    items = root.findall("./channel/item")
    latest = []
    for it in items[:12]:
        title = (it.findtext("title") or "").strip()
        pub = it.findtext("pubDate") or ""
        try:
            d = parsedate_to_datetime(pub).strftime("%Y-%m-%d")
        except Exception:
            d = pub
        dur = ""
        for child in it:
            if child.tag.endswith("duration"):
                dur = (child.text or "").strip()
                break
        latest.append({"title": title, "dur": dur, "date": d})
    src.update({"ok": True, "count": len(items), "updatedAt": now_il()[:10], "latest": latest})
    return f"spotify: {len(items)}"


def update_youtube(src):
    raw = fetch(YT_FEED)
    root = ET.fromstring(raw)
    ns = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
    latest = []
    for e in root.findall("a:entry", ns)[:12]:
        vid = e.findtext("yt:videoId", default="", namespaces=ns)
        title = (e.findtext("a:title", default="", namespaces=ns) or "").strip()
        pub = (e.findtext("a:published", default="", namespaces=ns) or "")[:10]
        link_el = e.find("a:link[@rel='alternate']", ns)
        url = link_el.get("href") if link_el is not None else f"https://www.youtube.com/watch?v={vid}"
        latest.append({"id": vid, "title": title, "published": pub, "url": url})
    count = src.get("count")
    try:
        html = fetch(YT_CHANNEL_URL).decode("utf-8", "ignore")
        m = re.search(r'"videoCountText"\s*:\s*\{\s*"runs"\s*:\s*\[\s*\{\s*"text"\s*:\s*"([\d,\.]+)', html)
        if not m:
            m = re.search(r'"videosCountText"\s*:\s*\{\s*"runs"\s*:\s*\[\s*\{\s*"text"\s*:\s*"([\d,\.]+)', html)
        if not m:
            m = re.search(r'([\d,\.]+)\s*(?:סרטונים|videos)\s*</', html)
        if m:
            count = int(m.group(1).replace(",", "").replace(".", ""))
    except Exception as e:
        print("youtube count scrape failed:", e, file=sys.stderr)
    src.update({"ok": True, "count": count, "updatedAt": now_il()[:10], "latest": latest})
    return f"youtube: count={count}, latest={len(latest)}"


def kh_request(path, payload=None):
    key = "Bearer " + "".join(__import__("random").choice("abcdefghijklmnopqrstuvwxyz0123456789") for _ in range(7))
    headers = {"authorization-site-key": key, "Content-Type": "application/json", "Accept": "application/json, text/plain, */*", "Origin": "https://www.kolhalashon.com", "Referer": "https://www.kolhalashon.com/"}
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    try:
        return fetch(KH_BASE + path, data=data, headers=headers)
    except urllib.error.HTTPError as e:
        if e.code in (403, 503):
            try:
                import cloudscraper  # type: ignore
                sc = cloudscraper.create_scraper()
                r = sc.get(KH_BASE + path, headers=headers, timeout=30) if data is None else sc.post(KH_BASE + path, headers=headers, data=json.dumps(payload), timeout=30)
                return r.content
            except Exception as e2:
                raise RuntimeError(f"cloudscraper failed: {e2}") from e2
        raise


def update_kh(src):
    count = src.get("count")
    latest = src.get("latest") or []
    try:
        raw = kh_request(f"/Ravs/WebSite_GetRavShiurimCount/{KH_RAV}/-1")
        j = json.loads(raw.decode("utf-8"))
        if isinstance(j, dict) and "VarInt" in j:
            count = int(j["VarInt"])
    except Exception as e:
        print("kolhalashon count failed:", e, file=sys.stderr)
    try:
        payload = {
            "QueryType": -1, "LangID": -1, "MasechetID": -1, "DafNo": -1, "MasechetIDY": -1, "DafNoY": -1,
            "MoedID": -1, "ParashaID": -1, "EnglishDisplay": False, "MasechetIDYOz": -1, "DafNoYOz": -1,
            "FromRow": 0, "NumOfRows": 12, "PrefferedLanguage": -1, "SearchOrder": 7, "FiltersArray": [],
            "GeneralID": KH_RAV, "CustomBool": False, "FilterSwitch": "1" * 30, "activefilterType": "all",
        }
        raw = kh_request("/Search/WebSite_GetRavShiurim/", payload)
        j = json.loads(raw.decode("utf-8"))
        items = None
        if isinstance(j, list):
            items = j
        elif isinstance(j, dict):
            for k in ("Shiurim", "Data", "Items", "Results", "Result"):
                if isinstance(j.get(k), list):
                    items = j[k]
                    break
        if items:
            out = []
            for it in items[:12]:
                fid = it.get("FileId") or it.get("fileId") or it.get("Id")
                dur = it.get("ShiurDuration") or it.get("duration") or ""
                title = (it.get("TitleHebrew") or it.get("title") or "").strip()
                out.append({"id": str(fid) if fid is not None else "", "dur": dur, "title": title})
            if out and any(x["title"] for x in out):
                latest = out
    except Exception as e:
        print("kolhalashon latest failed:", e, file=sys.stderr)
    ok = count is not None
    src.update({"ok": ok, "count": count, "updatedAt": now_il(), "latest": latest})
    return f"kh: count={count}, latest={len(latest)}"


def main():
    live = json.loads(LIVE_PATH.read_text(encoding="utf-8"))
    sources = live.setdefault("sources", {})
    results = []
    for key, fn in (("spotify", update_spotify), ("youtube", update_youtube), ("kolhalashon", update_kh)):
        src = sources.setdefault(key, {})
        try:
            results.append(fn(src))
        except Exception as e:
            src["ok"] = False
            src["error"] = str(e)[:200]
            results.append(f"{key}: FAILED {e}")
    live["fetchedAt"] = now_il()
    LIVE_PATH.write_text(json.dumps(live, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("; ".join(results))


if __name__ == "__main__":
    main()

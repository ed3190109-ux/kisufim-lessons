#!/usr/bin/env python3
"""אורז את data/lessons.json ו-data/gaps.json לקבצי gzip/base64 שהאתר קורא.
שימוש: python scripts/pack_data.py
"""
import base64, gzip, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def pack(name, raw, parts):
    gz = gzip.compress(raw.encode("utf-8"), 9)
    b = base64.b64encode(gz).decode()
    size = (len(b) + parts - 1) // parts
    for i in range(parts):
        (DATA / f"{name}.gz.{i}.b64").write_text(b[i * size:(i + 1) * size], encoding="ascii")
    return parts


def main():
    lessons = json.loads((DATA / "lessons.json").read_text(encoding="utf-8"))
    gaps = json.loads((DATA / "gaps.json").read_text(encoding="utf-8"))
    lp = pack("lessons", json.dumps(lessons, ensure_ascii=False, separators=(",", ":")), 9)
    gp = pack("gaps", json.dumps(gaps, ensure_ascii=False, separators=(",", ":")), 2)
    (DATA / "files.json").write_text(json.dumps({"lessons": {"parts": lp}, "gaps": {"parts": gp}}), encoding="utf-8")
    print("packed lessons parts:", lp, "gaps parts:", gp)


if __name__ == "__main__":
    main()

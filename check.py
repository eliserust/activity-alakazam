#!/usr/bin/env python3
"""Catch typos in activities.json before they break the live site."""
import json
import sys
from pathlib import Path

path = Path(__file__).resolve().parent / "public" / "activities.json"
try:
    data = json.loads(path.read_text(encoding="utf-8"))
except json.JSONDecodeError as err:
    sys.exit(f"activities.json is not valid JSON: {err}")

problems = []
for place in ("sf", "truckee"):
    items = data.get(place, [])
    for n, item in enumerate(items, 1):
        missing = [k for k in ("label", "title") if not item.get(k)]
        if missing:
            problems.append(f"{place} #{n}: missing {', '.join(missing)}")
        elif "points" in item and not (isinstance(item["points"], int) and item["points"] >= 0):
            problems.append(f"{place} #{n}: points must be a whole number, 0 or more")
        elif len(item["label"]) > 20:
            problems.append(f"{place} #{n}: label over 20 characters won't fit the wheel")
    if len(items) < 2:
        problems.append(f"{place}: needs at least 2 activities")

if problems:
    sys.exit("\n".join(problems))
print("activities.json looks good.")

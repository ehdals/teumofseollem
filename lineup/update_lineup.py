#!/usr/bin/env python3
"""lineup.json 을 읽어 인스타용 lineup.jpg(1080x1350)를 만들어요. 회차는 1~3개."""
import json
from datetime import date
from pathlib import Path
from playwright.sync_api import sync_playwright

D = Path(__file__).resolve().parent
data = json.loads((D / "lineup.json").read_text(encoding="utf-8"))
cards = ""
for s in data["slots"]:
    d = date.fromisoformat(s["date"])
    closed = s.get("status") == "마감"
    cards += (f'<div class="card{" closed" if closed else ""}"><b>{d.month}/{d.day} ({"월화수목금토일"[d.weekday()]}) {s["time"]}'
              f'{" 마감" if closed else ""}</b><br>남 {s["man"]}년생 · 여 {s["woman"]}년생</div>')
html = (D / "template.html").read_text(encoding="utf-8").replace("{{CARDS}}", cards).replace("{{NOTE}}", data.get("note", ""))
build = D / "_build.html"
build.write_text(html, encoding="utf-8")
with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1080, "height": 1350})
    page.goto(build.as_uri())
    page.wait_for_timeout(400)
    page.screenshot(path=str(D / "lineup.jpg"), type="jpeg", quality=90)
    b.close()
build.unlink()
print("완료:", D / "lineup.jpg")

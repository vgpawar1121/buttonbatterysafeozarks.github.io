"""Export the editable flyer with embedded fonts using the local Chrome install."""

import base64
import re
from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def font_face(family, filename, weight):
    # Static instances let Chrome embed selectable TrueType subsets in the PDF.
    font = TTFont(ROOT / "fonts" / filename)
    if "fvar" in font:
        axes = {axis.axisTag: axis.defaultValue for axis in font["fvar"].axes}
        axes["wght"] = weight
        instantiateVariableFont(font, axes, inplace=True)
    font.flavor = None
    buffer = BytesIO()
    font.save(buffer)
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    return f'''@font-face {{
        font-family: "{family}";
        src: url(data:font/ttf;base64,{encoded});
        font-weight: {weight};
    }}'''


def export():
    svg = (ROOT / "design/safety-flyer.svg").read_text(encoding="utf-8")
    # Inkscape may add an XML declaration before the SVG root.
    svg = svg[svg.index("<svg"):]
    svg = re.sub(r"@font-face\s*\{[^}]*\}", "", svg)
    fonts = [
        ("Source Serif 4", "sourceserif4.woff2", (600, 700)),
        ("Inter", "inter.woff2", (400, 600, 700)),
        ("IBM Plex Mono", "ibmplexmono.woff2", (600,)),
    ]
    faces = "\n".join(font_face(name, file, w) for name, file, weights in fonts for w in weights)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page()
        page.set_content(f"""<!doctype html><html lang="en"><meta charset="utf-8">
            <title>Small Batteries. Big Risks. | Button Battery Safe Ozarks</title>
            <style>@page {{ size: letter; margin: 0 }}
            body {{ margin: 0 }} svg {{ display: block }} {faces}</style>
            {svg}</html>""")
        page.evaluate("Promise.all(Array.from(document.fonts, font => font.load()))")
        page.evaluate("document.fonts.ready")
        pdf = page.pdf(print_background=True, prefer_css_page_size=True, tagged=True)
        browser.close()
    output = ROOT / "downloads/safety-flyer.pdf"
    output.parent.mkdir(exist_ok=True)
    output.write_bytes(pdf)
    print(f"Saved {output}")


if __name__ == "__main__":
    export()

"""Export the editable challenge sheets with the safety flyer's local fonts."""
import re

from playwright.sync_api import sync_playwright

from export_flyer import ROOT, font_face

SHEETS = ("home-checklist", "classroom-checklist", "coloring-sheet", "safety-poster", "champion")


def export():
    fonts = [
        ("Source Serif 4", "sourceserif4.woff2", (600,)),
        ("Inter", "inter.woff2", (400, 600, 700)),
    ]
    faces = "\n".join(font_face(name, file, w) for name, file, weights in fonts for w in weights)
    output = ROOT / "downloads"
    output.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        for sheet in SHEETS:
            page = browser.new_page()
            svg = (ROOT / "design" / (sheet + ".svg")).read_text(encoding="utf-8")
            svg = re.sub(r"@font-face\s*\{[^}]*\}", "", svg[svg.index("<svg"):])
            title = re.search(r"<title>(.*?)</title>", svg).group(1)
            orientation = "landscape" if sheet == "champion" else "portrait"
            page.set_content(f"""<!doctype html><html lang="en"><meta charset="utf-8">
                <title>{title}</title><style>{faces}
                @page {{ size: letter {orientation}; margin: 0 }}
                body {{ margin: 0 }} svg {{ display: block }}</style>{svg}</html>""")
            page.evaluate("Promise.all(Array.from(document.fonts, face => face.load()))")
            page.evaluate("document.fonts.ready")
            page.pdf(path=output / (sheet + ".pdf"), print_background=True,
                     prefer_css_page_size=True, tagged=True)
            print("Exported", sheet)
            page.close()
        browser.close()


if __name__ == "__main__":
    export()

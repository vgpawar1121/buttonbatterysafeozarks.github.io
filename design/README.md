# Editing the safety flyer

Open `safety-flyer.svg` in Inkscape. Save changes as **Inkscape SVG** to keep the ten named layers and editable type. The artwork is included in the file.

## Fonts

Before opening the SVG in a desktop editor, install the desktop versions of [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4), [Inter](https://fonts.google.com/specimen/Inter) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono). On Windows, extract the downloaded font families, select their regular, semibold and bold TTF files or variable fonts, and choose **Install**. Restart Inkscape. The site and export script use the WOFF2 files under `fonts/`.

## Making changes

Use **Layers and Objects** to select a section and the Text tool to edit the copy. If a number or address changes, update the link target too. Keep everything inside the half-inch margins on the portrait US Letter page. Preserve the text objects when saving.

## Exporting the PDF

With Chrome and Python installed, run these commands from the repository root. The first command installs the optional export tools. The website itself requires no build.

```powershell
python -m pip install playwright fonttools brotli
python design/export_flyer.py
```

The script replaces `downloads/safety-flyer.pdf` using the bundled font weights. If you add another weight or font, update the script's font list. For a manual export, use **Save a Copy** in Inkscape, select PDF, export the page and embed the fonts. Check that links survive the export.

Review the one-page PDF at actual size and in grayscale. Check both phone numbers, their link targets and the website URL. Scan the QR code in the exported PDF. If the destination changes, regenerate the QR artwork and update both website links. Test **Download PDF** under Educational Resources before sharing an update. Keep the SVG and PDF together in the same change.

## Challenge printables

Edit the five activity SVGs here and run `python -B design/export_activities.py` from the site root with the same dependencies. This exports the four portrait worksheets and the landscape champion certificate. Keep the name line at y=392 in the certificate’s 792 × 612 viewBox, or adjust the name position in `activities.js` as well. The certificate SVG doubles as the page preview, so include it when deploying. The coloring page and certificate embed copies of the original vector turtle in `art/turtle.svg`.

The browser loads the vendored pdf-lib 1.17.1 (MIT, license in `vendor/`) only when a name is entered for a download. Test both an empty name and an accented name through the local HTTP preview.

"""Reproduce the local museum illustrations from the two library PDFs.

Run python docs/catalog/coins/extract.py with pypdfium2 and Pillow installed.
Keep the full embedded plates. The reader shows the two rows of fig. 37
separately and also links to the original sheet.
"""
from pathlib import Path

import pypdfium2 as pdfium


HERE = Path(__file__).resolve().parent
LIBRARY = HERE.parents[1] / "coimbra-timeline/library"
MNMC = LIBRARY / "research-27/numismatics/portugal/pereira-2021-colecao-numismatica-mnmc.pdf"
ALARCAO = LIBRARY / "research-26/uc/alarcao-2008-coimbra-montagem-cenario-urbano-dl-2860.pdf"

# Physical PDF page -> photographic plates from left to right, not stream order.
# A dash skips another specimen. Missing photographs do not occupy a slot.
PLATES = {
    72: ("3-a", "3-b"), 76: ("10",), 77: ("12", "-"),
    100: ("57", "58"), 101: ("59", "60"), 102: ("62",), 103: ("63", "-"),
    314: ("454",), 317: ("456",), 319: ("457",), 321: ("458",),
    324: ("459", "-"), 328: ("465", "-"),
    344: ("467", "468"), 346: ("470", "-"), 352: ("480",),
    354: ("483",), 358: ("491",), 383: ("535",), 384: ("536",),
}


def extract():
    folder = HERE / "img/mnmc"
    folder.mkdir(parents=True, exist_ok=True)
    with pdfium.PdfDocument(MNMC) as pdf:
        for number, labels in PLATES.items():
            page = pdf[number - 1]
            # Short strips of Arabic text are also embedded as JPEGs.
            photos = [o for o in page.get_objects(filter=[pdfium.raw.FPDF_PAGEOBJ_IMAGE])
                      if min(o.get_px_size()) >= 140]
            photos.sort(key=lambda o: o.get_bounds()[0])
            if len(photos) != len(labels):
                raise ValueError(f"Check the layout of PDF page {number}")
            for label, obj in zip(labels, photos):
                if label != "-":
                    if obj.get_filters() != ["DCTDecode"]:
                        raise ValueError(f"Expected an original JPEG for {label}")
                    obj.extract(str(folder / label))
            page.close()

    with pdfium.PdfDocument(ALARCAO) as pdf:
        page = pdf[70]
        plate, = page.get_objects(filter=[pdfium.raw.FPDF_PAGEOBJ_IMAGE])
        # Honour the PDF colour space and decode array of this CMYK image.
        bitmap = plate.get_bitmap(render=True)
        if plate.get_px_size() != (1575, 1318):
            raise ValueError("Check fig. 37 against the viewports in data.js")
        bitmap.to_pil().save(HERE / "img/alarcao-37.png")


if __name__ == "__main__":
    extract()

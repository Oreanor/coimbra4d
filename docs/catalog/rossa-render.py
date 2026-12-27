"""Temporary images for local OCR of the Rossa thesis."""
import pypdfium2 as pdf
from extract import CACHE, DOCS
import sys
src=DOCS/'coimbra-timeline/library/research-26/uc/rossa-silva-2001-divercidade-urbanografia-de-coimbra-uc-2110-1.pdf'
if not src.exists():src=CACHE/'probes/uc2110_0.pdf'
folder=CACHE/'rossa'
folder.mkdir(exist_ok=True)
with pdf.PdfDocument(src) as d:
    for i in range(int(sys.argv[1]),int(sys.argv[2])+1):
        p=folder/f'{i:04d}.jpg'
        if p.exists() or p.with_suffix('.txt').exists():continue
        page=d[i-1]
        bitmap=page.render(scale=1350/page.get_width(),grayscale=True)
        bitmap.to_pil().save(p,'JPEG',quality=90)
        page.close()

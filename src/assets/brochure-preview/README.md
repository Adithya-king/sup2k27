# Brochure preview

The five WebP files were rendered directly from `../Supragna2K27_Brochure.pdf` at 2× PDF page dimensions, with a white background and WebP quality 92. The preview avoids PDF framing, which is intentionally blocked by the site's response headers. The original PDF remains available for opening and download.

If the brochure changes, regenerate the pages (Python with PyMuPDF and Pillow), check the page count and dimensions in `src/pages/brochure/Brochure.tsx`, and update `manifest.json` with the PDF SHA-256 and each preview SHA-256/dimensions. The regression test checks both PDF copies and all five previews. The original branded artwork is retained in the audit baseline backup.

From the repository root:

```python
from pathlib import Path
import fitz
from PIL import Image

root = Path("src/assets")
with fitz.open(root / "Supragna2K27_Brochure.pdf") as doc:
    for index, page in enumerate(doc, 1):
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(
            root / "brochure-preview" / f"page-{index}.webp",
            "WEBP", quality=92, method=6,
        )
```

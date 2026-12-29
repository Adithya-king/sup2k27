import { useState } from 'react';
import PageMetadata from '../../site/PageMetadata';
import PageShell from '../../site/PageShell';
import pdfFile from '../../assets/Supragna2K27_Brochure.pdf';
import page1 from '../../assets/brochure-preview/page-1.webp';
import page2 from '../../assets/brochure-preview/page-2.webp';
import page3 from '../../assets/brochure-preview/page-3.webp';
import page4 from '../../assets/brochure-preview/page-4.webp';
import page5 from '../../assets/brochure-preview/page-5.webp';
import '../inner.css';

// Images are rendered from the bundled five-page PDF; keep them in sync with it.
const pages = [page1, page2, page3, page4, page5];

export default function Brochure() {
  const [page, setPage] = useState(0);
  return (
    <PageShell kanji="冊" eyebrow="Brochure" title={<>The festival <span className="gold">brochure</span></>}
      lede="Verified festival highlights, pass limits and committee details. Refer to Events for the complete current catalogue and unconfirmed schedules.">
      <PageMetadata><title>Brochure | SUPRAGNA 2K27</title></PageMetadata>
      <section className="sp-section br">
        <div className="wrap">
          <div className="br-actions">
            <a className="btn" href={pdfFile} download="SUPRAGNA2K27_Brochure.pdf">Download the PDF</a>
            <a className="btn ghost" href={pdfFile} target="_blank" rel="noreferrer">Open in a new tab</a>
          </div>
          <div className="frame br-frame">
            <div className="br-pagination" aria-label="Brochure page navigation">
              <button className="btn ghost" type="button" disabled={page === 0} onClick={() => setPage(p => Math.max(0, p - 1))}>Previous</button>
              <span role="status" className="fineprint">Page {page + 1} of {pages.length}</span>
              <button className="btn ghost" type="button" disabled={page === pages.length - 1} onClick={() => setPage(p => Math.min(pages.length - 1, p + 1))}>Next</button>
            </div>
            <img className="br-preview" src={pages[page]} width={1190} height={1684} alt={`Brochure page ${page + 1} of ${pages.length}. Open the PDF for full document text.`} />
          </div>
        </div>
      </section>
    </PageShell>
  );
}

import PageMetadata from '../../site/PageMetadata';
import PageShell from '../../site/PageShell';
import { SocialIcon } from '../../site/SiteFooter';
import { SOCIALS } from '../../data/festival';
import { QUERY_CONTACTS } from '../../data/contactDetails';
import contacts from './components/contactGallery/contacts';
import ContactPhone from './ContactPhone';
import '../../home/home.css';
import '../inner.css';

const EMAIL = contacts[0]?.email ?? 'supragna2027@siddhartha.edu.in';

export default function ContactPage() {
  return (
    <PageShell kanji="便" eyebrow="Contact" title={<>Write <span className="gold">to us</span></>}
      lede="Get in touch with the SUPRAGNA 2K27 team.">
      <PageMetadata>
        <title>Contact | SUPRAGNA 2K27</title>
        <meta name="description" content="Email the SUPRAGNA 2K27 team or call a query contact." />
      </PageMetadata>
      <section className="sp-section">
        <div className="wrap ct-grid ct-contact-grid">
          <section className="frame ct-card">
            <h2 className="tag">Email</h2>
            <a className="ct-big" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <h3 className="tag">Follow</h3>
            <div className="socials">
              {SOCIALS.map(s => <a key={s.id} href={s.href} target="_blank" rel="noreferrer"><SocialIcon id={s.id} /> {s.handle}</a>)}
            </div>
            <h3 className="tag">Venue</h3>
            <p className="ct-venue">Velagapudi Ramakrishna Siddhartha Engineering College<br />Siddhartha Academy of Higher Education, Kanuru, Vijayawada, Andhra Pradesh</p>
            <a className="btn ghost" href="https://www.google.com/maps/search/?api=1&query=Velagapudi+Ramakrishna+Siddhartha+Engineering+College%2C+Siddhartha+Academy+of+Higher+Education%2C+Kanuru%2C+Vijayawada" target="_blank" rel="noreferrer">See the area</a>
          </section>
          <section className="frame ct-card ct-queries">
            <h2 className="tag">Queries</h2>
            <p className="ct-description">For questions about events, registration or the festival, call any of the contacts below.</p>
            <ul className="ct-team">{QUERY_CONTACTS.map(c => <li key={c.name}>
              <span className="ct-student-name">{c.name}</span>
              <ContactPhone phone={c.phone} name={c.name} />
            </li>)}</ul>
          </section>
        </div>
      </section>
    </PageShell>
  );
}

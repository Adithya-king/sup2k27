import PageMetadata from '../../site/PageMetadata';
import PageShell from '../../site/PageShell';
import { SocialIcon } from '../../site/SiteFooter';
import { COMMITTEE, SOCIALS } from '../../data/festival';
import { SUPPORT_STUDENT_CONTACTS, COORDINATOR_PHONES, FINANCIAL_COORDINATOR } from '../../data/contactDetails';
import ContactPhone from '../contact/ContactPhone';
import '../../home/home.css';
import '../inner.css';

export default function SupportPage() {
  return (
    <PageShell kanji="援" eyebrow="Support" title={<>Festival <span className="gold">support</span></>}
      lede="Find the festival team, venue and social channels.">
      <PageMetadata>
        <title>Support | SUPRAGNA 2K27</title>
        <meta name="description" content="SUPRAGNA 2K27 organising team, venue and social channels." />
      </PageMetadata>
      <section className="sp-section">
        <div className="wrap ct-grid">
          <div className="ct-people">
            <div className="frame ct-card">
              <span className="tag">Follow</span>
              <div className="socials">
                {SOCIALS.map(s => <a key={s.id} href={s.href} target="_blank" rel="noreferrer"><SocialIcon id={s.id} /> {s.handle}</a>)}
              </div>
              <span className="tag">Venue</span>
              <p className="ct-venue">Siddhartha Academy of Higher Education<br />Kanuru, Vijayawada, Andhra Pradesh</p>
              <a className="btn ghost" href="https://www.google.com/maps/search/?api=1&query=Siddhartha+Academy+of+Higher+Education+Vijayawada" target="_blank" rel="noreferrer">See the area</a>
            </div>
            <div className="cm-block">
              <h2 className="tag">Student team</h2>
              <ul className="ct-team">{SUPPORT_STUDENT_CONTACTS.map(c => <li key={c.name}>
                <span className="ct-student-name">{c.name}</span>
                <ContactPhone phone={c.phone} name={c.name} />
              </li>)}</ul>
            </div>
          </div>
          <div className="ct-people">
            <div className="cm-block">
              <span className="tag">Convener</span>
              <p className="cm-name">{COMMITTEE.convener.name}</p><p className="cm-role">{COMMITTEE.convener.role}</p>
              <span className="tag" style={{ marginTop: 24 }}>Co-Convener</span>
              <p className="cm-name">{COMMITTEE.coConvener.name}</p><p className="cm-role">{COMMITTEE.coConvener.role}</p>
            </div>
            <div className="cm-block">
              <span className="tag">Financial Coordinator</span>
              <p className="cm-name">{FINANCIAL_COORDINATOR.name}</p>
              <p className="cm-role">{FINANCIAL_COORDINATOR.role}</p>
            </div>
            <div className="cm-block">
              <span className="tag">Central Coordinators</span>
              <div className="ct-coordinators">
                {COMMITTEE.coordinators.map(p => <div className="ct-person" key={p.name}>
                  <p className="cm-name">{p.name}</p><p className="cm-role">{p.role}</p>
                  {COORDINATOR_PHONES[p.name] && <ContactPhone phone={COORDINATOR_PHONES[p.name]} name={p.name} />}
                </div>)}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

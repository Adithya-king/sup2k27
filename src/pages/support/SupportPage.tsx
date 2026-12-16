import PageMetadata from '../../site/PageMetadata';
import PageShell from '../../site/PageShell';
import { COMMITTEE } from '../../data/festival';
import { SUPPORT_STUDENT_CONTACTS, COORDINATOR_PHONES, FINANCIAL_COORDINATOR } from '../../data/contactDetails';
import ContactPhone from '../contact/ContactPhone';
import '../../home/home.css';
import '../inner.css';

export default function SupportPage() {
  const leadership = [
    { label: 'Convener', ...COMMITTEE.convener },
    { label: 'Co-Convener', ...COMMITTEE.coConvener },
    { label: 'Financial Coordinator', ...FINANCIAL_COORDINATOR },
  ];

  return (
    <PageShell kanji="援" eyebrow="Support" title={<>Festival <span className="gold">support</span></>}
      lede="Find the SUPRAGNA 2K27 organising team and coordinators.">
      <PageMetadata>
        <title>Support | SUPRAGNA 2K27</title>
        <meta name="description" content="SUPRAGNA 2K27 organising team and coordinator directory." />
      </PageMetadata>
      <section className="sp-section">
        <div className="wrap support-directory">
          <div className="support-leadership">
            {leadership.map(({ label, name, role }) => (
              <section className="frame support-card" key={label}>
                <h2 className="tag">{label}</h2>
                <p className="cm-name">{name}</p>
                <p className="cm-role">{role}</p>
              </section>
            ))}
          </div>
          <div className="support-contacts">
            <section className="frame support-card">
              <h2 className="tag">Student team</h2>
              <ul className="support-list">{SUPPORT_STUDENT_CONTACTS.map(c => <li key={c.name}>
                <span className="ct-student-name">{c.name}</span>
                <ContactPhone phone={c.phone} name={c.name} />
              </li>)}</ul>
            </section>
            <section className="frame support-card">
              <h2 className="tag">Central Coordinators</h2>
              <div className="support-list support-coordinator-list">{COMMITTEE.coordinators.map(p => <div key={p.name}>
                <div>
                  <p className="cm-name">{p.name}</p>
                  <p className="cm-role">{p.role}</p>
                </div>
                {COORDINATOR_PHONES[p.name] && <ContactPhone phone={COORDINATOR_PHONES[p.name]} name={p.name} />}
              </div>)}</div>
            </section>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

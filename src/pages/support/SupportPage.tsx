import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import PageMetadata from '../../site/PageMetadata';
import PageShell from '../../site/PageShell';
import { SUPPORT_STUDENT_CONTACTS, COORDINATOR_PHONES, FINANCIAL_COORDINATOR } from '../../data/contactDetails';
import ContactPhone from '../contact/ContactPhone';
import './support.css';

type Person = { name: string; role: string; phone?: string };
type Group = { id: string; label: string; people: Person[]; x: number; y: number };

// Names and designations from the organiser-supplied PATRONS.docx.
// Existing finance/student contacts are retained; the document does not replace them.
const groups: Group[] = [
  { id: 'chief-patron', label: 'Chief Patron', x: 440, y: 440,
    people: [{ name: 'Sri K. V. Chowdary, IRS', role: 'Chancellor' }] },
  { id: 'patrons', label: 'Patrons', x: 1450, y: 440, people: [
    { name: 'Sri M. Rajayya', role: 'President, SAHE' },
    { name: 'Sri P. Lakshmana Rao', role: 'Secretary, SAHE' },
    { name: 'Prof. P. Venkateswara Rao', role: 'Vice Chancellor' },
    { name: 'Dr. A. V. Ratna Prasad', role: 'Pro-Vice Chancellor' },
  ] },
  { id: 'co-patrons', label: 'Co-patrons', x: 2450, y: 440,
    people: [{ name: 'Dr. M. Ravichand', role: 'Registrar, Professor & Head' }] },
  { id: 'honorary-chairperson', label: 'Honorary Chairperson', x: 440, y: 960,
    people: [{ name: 'Dr. P. Panduranga Rao', role: 'Director – Infrastructure & Consultancy' }] },
  { id: 'chief-convenor', label: 'Chief Convenor', x: 1450, y: 960,
    people: [{ name: 'Dr. M. Suneetha', role: 'Dean R&D, Technology Development, Professor & Head, AI' }] },
  { id: 'co-convenor', label: 'Co-Convenor', x: 2450, y: 960,
    people: [{ name: 'Dr. Y. Sandeep', role: 'Senior Assistant Professor, AI' }] },
  { id: 'central', label: 'Central Co-ordinators', x: 440, y: 1480, people: [
    { name: 'Dr. S. Suhasini', role: 'Associate Professor, AI', phone: COORDINATOR_PHONES['Dr. S. Suhasini'] },
    { name: 'Dr. G. Kalyani', role: 'Associate Professor, AI', phone: COORDINATOR_PHONES['Dr. G. Kalyani'] },
    { name: 'Dr. S. Jaya Prakash', role: 'Senior Assistant Professor, AI', phone: COORDINATOR_PHONES['Dr. S. Jayaprakash'] },
  ] },
  { id: 'finance', label: 'Financial Coordinator', x: 1450, y: 1480, people: [FINANCIAL_COORDINATOR] },
  { id: 'students', label: 'Student team', x: 2450, y: 1480,
    people: SUPPORT_STUDENT_CONTACTS.map(p => ({ ...p, role: 'Student team' })) },
];

function MapLines() {
  return (
    <svg className="support-map-lines" viewBox="0 0 3000 2000" aria-hidden="true">
      <g className="map-contour">
        <path d="M-60 220 Q260 30 550 240 T1110 180 T1730 200 T2330 180 T3070 110" />
        <path d="M-60 265 Q260 75 550 285 T1110 225 T1730 245 T2330 225 T3070 155" />
        <path d="M-60 310 Q260 120 550 330 T1110 270 T1730 290 T2330 270 T3070 200" />
        <path d="M-60 1230 Q260 1040 550 1250 T1110 1190 T1730 1210 T2330 1190 T3070 1120" />
        <path d="M-60 1275 Q260 1085 550 1295 T1110 1235 T1730 1255 T2330 1235 T3070 1165" />
      </g>
      <polyline className="map-route" points={groups.map(g => `${g.x},${g.y}`).join(' ')} />
    </svg>
  );
}

export default function SupportPage() {
  const [groupIndex, setGroupIndex] = useState(0);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const viewportRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const group = groups[groupIndex];

  useLayoutEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const measure = () => setViewport({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const scale = Math.min(0.95, Math.max(0.65, (viewport.width - 28) / 360));
  // The artwork is 2:1. Size it to cover the viewport with room to pan.
  const artWidth = Math.max(viewport.width, viewport.height * 2) * 1.4;
  const artHeight = artWidth / 2;
  const artX = (viewport.width - artWidth) * ((group.x - 440) / (2450 - 440));
  const artY = (viewport.height - artHeight) * ((group.y - 440) / (1480 - 440));
  const camera = {
    x: viewport.width / 2 - group.x * scale,
    y: viewport.height / 2 - group.y * scale,
    scale,
  };

  return (
    <PageShell className="support-page" kanji="援" eyebrow="Support"
      title={<>Festival <span className="gold">support</span></>}
      lede="Explore the directory and select a team.">
      <PageMetadata>
        <title>Support | SUPRAGNA 2K27</title>
        <meta name="description" content="Explore the SUPRAGNA 2K27 organising team and coordinator directory." />
      </PageMetadata>
      <section className="sp-section support-section">
        <div className="wrap">
          <div className="support-explorer">
            <div className="support-menu">
              <span className="eyebrow">Directory</span>
              <h2>Find your contact</h2>
              <div className="support-options" aria-label="Contact teams">
                {groups.map((item, index) => (
                  <button type="button" key={item.id} aria-pressed={index === groupIndex}
                    aria-controls="support-map" onClick={() => setGroupIndex(index)}>
                    <span className="support-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <span>{item.label}</span>
                    <span className="support-arrow" aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="support-map" id="support-map" ref={viewportRef}>
              {viewport.width > 0 && (
                <>
                <motion.div className="support-map-art" aria-hidden="true" initial={false}
                  style={{ width: artWidth, height: artHeight }}
                  animate={{ x: artX, y: artY }}
                  transition={{ type: 'tween', duration: reducedMotion ? 0 : 1.05, ease: [0.65, 0, 0.2, 1] }} />
                <motion.div className="support-map-world" initial={false} animate={camera}
                  transition={{ type: 'tween', duration: reducedMotion ? 0 : 1.05, ease: [0.65, 0, 0.2, 1] }}>
                  <MapLines />
                  {groups.map((item, index) => index !== groupIndex && (
                    <span key={item.id} className="support-map-marker" style={{ left: item.x, top: item.y }} aria-hidden="true" />
                  ))}
                  <article className="support-map-card" style={{ left: group.x, top: group.y }}>
                    <span className="support-pin" aria-hidden="true" />
                    <p className="support-profile-group">SUPRAGNA · Directory</p>
                    <h3>{group.label}</h3>
                    <ul className="support-map-people">
                      {group.people.map(person => (
                        <li key={person.name}>
                          <div>
                            <p className="support-person-name">{person.name}</p>
                            <p className="support-profile-role">{person.role}</p>
                          </div>
                          {person.phone && <ContactPhone phone={person.phone} name={person.name} />}
                        </li>
                      ))}
                    </ul>
                    <a className="support-email" href="mailto:supragna2027@siddhartha.edu.in">Email festival team ↗</a>
                  </article>
                </motion.div>
                </>
              )}
              <div className="support-map-caption" aria-hidden="true">SUPRAGNA · CONTACT MAP</div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

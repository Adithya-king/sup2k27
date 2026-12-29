import { POSTER_CENTRAL_EVENTS } from '../data/posterCentralEvents';
import jubileeLogo from '../assets/golden-jubilee-logo.webp';
import academyLogo from '../assets/sahe-academy-mark.webp';
import PageMetadata from '../site/PageMetadata';
import { SITE_ORIGIN } from '../site/origin';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';
import bgMusic from '/sounds/bg-music2.mp3';
import DragonTrail from '../dragon/LazyDragonTrail';
import SiteNav from '../site/SiteNav';
import { useGo, siteHref } from '../site/nav';
import SiteFooter from '../site/SiteFooter';
import ViewCounter from './ViewCounter';
import { Countdown } from '../site/Ornaments';
import { CentralEventsGrid, Committee, SchoolsPath } from '../site/Sections';
import { SakuraCanvas } from '../components/SakuraCanvas';
import { FEES, FEST } from '../data/festival';
import './home.css';
import Intro from '../intro/Intro';
import { hasSeenIntro, markIntroSeen } from '../intro/entry';
import { getDecorationQuality } from '../dragon/mobileQuality';

const hiddenPresenter = 'data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%221%22%20height=%221%22/%3E';

let introDone = false;

function preloadDragon() {
  const quality = getDecorationQuality();
  if (quality === 'lite' || quality === 'static') return;
  // Warm the renderer and the shared model promise without creating a WebGL context.
  void Promise.all([
    import('../dragon/DragonTrail'),
    import('../dragon/dragon3d').then(({ loadDragon }) => loadDragon()),
  ]).catch(() => {});
}

function rememberIntro() {
  try {
    if (!hasSeenIntro(window.history.state)) window.history.replaceState(markIntroSeen(window.history.state), '');
  } catch { /* The intro must still work if history writes are unavailable. */ }
}

export default function Home({ entryAudio, entryCovered = false }: { entryAudio?: RefObject<HTMLAudioElement | null>; entryCovered?: boolean } = {}) {
  const go = useGo();
  const inApp = !!(useLocation().state as { startAnimation?: boolean } | null)?.startAnimation;
  const [intro, setIntro] = useState(() => !entryAudio && !introDone && !inApp && !hasSeenIntro(window.history.state));
  const [entering, setEntering] = useState(false);
  const [playing, setPlaying] = useState(() => Boolean(entryAudio?.current && !entryAudio.current.paused));
  const localAudio = useRef<HTMLAudioElement>(null);
  const audio = entryAudio ?? localAudio;
  const deferPresenter = intro && !entering && getDecorationQuality() !== 'desktop';

  useEffect(() => {
    const element = entryAudio?.current;
    if (!element) return;
    const sync = () => setPlaying(!element.paused);
    sync();
    element.addEventListener('play', sync);
    element.addEventListener('pause', sync);
    return () => { element.removeEventListener('play', sync); element.removeEventListener('pause', sync); };
  }, [entryAudio]);

  useEffect(() => {
    if (!intro) { rememberIntro(); return; }
    if (entering || getDecorationQuality() !== 'desktop') return;
    // Preserve desktop preloading. Phones wait for entry before downloading the GLB.
    const timer = window.setTimeout(preloadDragon, 1800);
    return () => window.clearTimeout(timer);
  }, [intro, entering]);

  const toggleMusic = (force?: boolean) => {
    const a = audio.current;
    if (!a) return;
    const on = force ?? a.paused;
    if (on) a.play().then(() => setPlaying(true)).catch(() => {});
    else { a.pause(); setPlaying(false); }
  };

  return (
    <>
      <PageMetadata>
        <title>SUPRAGNA 2K27 | 19 & 20 February 2027 | Siddhartha Academy of Higher Education</title>
        <meta name="description" content="SUPRAGNA 2K27, the central-level festival of Siddhartha Academy of Higher Education, Vijayawada. 19 & 20 February 2027. Central events and competitions across five schools." />
      </PageMetadata>
      {intro && (
          <Intro onEnter={() => {
            setEntering(true);
            introDone = true; rememberIntro(); toggleMusic(true);
            // Fast clicks also start the same cached load immediately.
            preloadDragon();
          }} onDone={() => setIntro(false)} />
      )}
      <div inert={intro || entryCovered} style={intro && !entering ? { visibility: 'hidden' } : undefined}>
      {!entryAudio && <audio ref={el => { audio.current = el; if (el) el.volume = 0.2; }} src={bgMusic} preload="none" loop />}
      <div className="sp-ground" aria-hidden="true" />
      <SakuraCanvas paused={entryCovered || (intro && (!entering || getDecorationQuality() !== 'desktop'))} />
      {!intro && !entryCovered && <DragonTrail />}
      <SiteNav />

      <main className="sp-page home" id="main" tabIndex={-1}>
        {/* HERO */}
        <section className="h-hero" itemScope itemType="https://schema.org/Event">
          <meta itemProp="name" content="SUPRAGNA 2K27" />
          <meta itemProp="startDate" content="2027-02-19" />
          <meta itemProp="endDate" content="2027-02-20" />
          <meta itemProp="location" content="Siddhartha Academy of Higher Education, Vijayawada" />
          <meta itemProp="url" content={`${SITE_ORIGIN}/`} />
          <div className="sun h-hero-sun" aria-hidden="true" />
          <span className="h-dragon-rest" data-dragon="0" aria-hidden="true" />
          <div className="wrap h-hero-in" data-enter>
            <div className="h-presenter">
              <img className="h-presenter-academy" src={deferPresenter ? hiddenPresenter : academyLogo} width={147} height={192} alt="Siddhartha Academy of Higher Education, Vijayawada" />
              <p className="eyebrow">
                <span>Siddhartha Academy of Higher Education</span>
                <span className="h-presenter-note">(Deemed to be University u/s 3 of UGC Act, 1956)</span>
                <span className="h-presents">Presents</span>
              </p>
              <img
                className="h-presenter-jubilee"
                src={deferPresenter ? hiddenPresenter : jubileeLogo}
                width={160}
                height={160}
                alt="Golden Jubilee 1977–2027"
              />
            </div>
            <h1 className="h-crest">
              <picture>
              <source media="(max-width: 760px), (pointer: coarse) and (max-height: 760px)"
                srcSet={intro && !entering ? 'data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%222%22%20height=%221%22/%3E' : siteHref('/images/japanese-v2/logo-620.webp')} />
              <img src="/images/japanese-v2/logo.webp"
                srcSet={`${siteHref('/images/japanese-v2/logo-620.webp')} 620w, ${siteHref('/images/japanese-v2/logo.webp')} 1774w`}
                sizes="(max-width: 760px) min(620px, calc(100vw - 40px)), (max-width: 1265px) 49vw, 620px"
                width={1774} height={887} alt="SUPRAGNA 2K27" fetchPriority={intro && !entering ? 'low' : 'high'} />
              </picture>
            </h1>
            <div className="h-date">
              <span>19<sup>th</sup> &amp; 20<sup>th</sup> February 2027</span>
              <span className="tag">A National Level Techno Cultural Fest</span>
            </div>
            <Countdown to={FEST.startsAt} />
            <div className="h-actions">
              <a className="btn" href={siteHref('/register')} onClick={go('/register')}>Register now <span className="arrow" aria-hidden="true">→</span></a>
              <a className="btn ghost" href={siteHref('/events')} onClick={go('/events')}>See all events</a>
            </div>
          </div>
          <span className="h-scroll fineprint" aria-hidden="true">Scroll · follow the dragon</span>
        </section>

        {/* ABOUT */}
        <section className="sp-section h-about">
          <span className="h-anchor h-anchor-l" data-dragon="1" aria-hidden="true" />
          <div className="wrap h-about-grid">
            <div className="sec-head">
              <span className="eyebrow">志 · The festival</span>
              <h2 className="h-lg">Talent, creativity <span className="gold">&amp; innovation</span></h2>
            </div>
            <div>
              <p className="lede">
                SUPRAGNA 2K27 is the central-level festival of {FEST.institution} ({FEST.institutionNote}).
                For two days the whole campus competes: {POSTER_CENTRAL_EVENTS.length} central events with event-specific eligibility, and a full slate of
                competitions run by each of the five schools.
              </p>
              <dl className="h-stats">
                <div><dt>Days</dt><dd>2</dd></div>
                <div><dt>Schools</dt><dd>5</dd></div>
                <div><dt>Central events</dt><dd>{POSTER_CENTRAL_EVENTS.length}</dd></div>
              </dl>
            </div>
          </div>
        </section>

        {/* CENTRAL EVENTS */}
        <section className="sp-section h-central" aria-labelledby="central-h">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">祭 · Updated event lineup</span>
              <h2 id="central-h" className="h-lg">Central <span className="gold">events</span></h2>
              <p className="fineprint">{POSTER_CENTRAL_EVENTS.length} central events · Explore school competitions below</p>
            </div>
            <CentralEventsGrid compact />
          </div>
        </section>

        {/* FIVE SCHOOLS */}
        <section className="sp-section h-schools" aria-labelledby="schools-h">
          <div className="wrap">
            <div className="sec-head center">
              <span className="eyebrow both">学 · Five schools</span>
              <h2 id="schools-h" className="h-lg">Central level <span className="gold">competitions</span></h2>
              <p className="lede">Every school runs its own competitions. Pick a medallion to see its departments and events.</p>
            </div>
            <SchoolsPath anchorFrom={3} />
          </div>
        </section>

        {/* FEES */}
        <section className="sp-section h-fees" aria-labelledby="fees-h">
          <span className="h-anchor h-anchor-r" data-dragon="8" aria-hidden="true" />
          <div className="wrap h-fees-grid">
            <div className="sec-head">
              <span className="eyebrow">登 · Registration</span>
              <h2 id="fees-h" className="h-lg">Choose your <span className="gold">festival pass</span></h2>
              <p className="lede">The fee is per person. One day: ₹300 for up to 3 events. Two days: ₹500 for up to 5 events. Each event’s eligibility and team limits still apply.</p>
            </div>
            <div className="fee-cards">
              {FEES.map(f => (
                <div key={f.id} className="frame fee">
                  <span className="fineprint">For {f.label.toLowerCase()}</span>
                  <p className="fee-price"><small>Rs.</small>{f.price}<small>/-</small></p>
                  <a className="btn" href={siteHref(`/register?pass=${f.id}`)} onClick={go(`/register?pass=${f.id}`)}>Get the {f.label.toLowerCase()} pass</a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* COMMITTEE */}
        <section className="sp-section h-committee" aria-labelledby="committee-h">
          <div className="wrap">
            <div className="sec-head center">
              <span className="eyebrow both">縁 · Organising committee</span>
              <h2 id="committee-h" className="h-lg">Patrons <span className="gold">&amp; committee</span></h2>
            </div>
            <Committee anchor={9} />
          </div>
        </section>
      </main>
      <SiteFooter />
      <div className="h-corner-controls">
        <button className="h-sound" onClick={() => toggleMusic()} aria-pressed={playing} aria-label={playing ? 'Mute music' : 'Play music'}>
          <span className="h-sound-bars" aria-hidden="true"><i /><i /><i /></span>
          <span className="fineprint">{playing ? 'Sound on' : 'Sound off'}</span>
        </button>
        <ViewCounter />
      </div>
      </div>
    </>
  );
}

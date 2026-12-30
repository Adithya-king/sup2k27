import { lazy, Suspense, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Intro from '../intro/Intro';
import { hasSeenIntro, markIntroSeen } from '../intro/entry';
import PageMetadata from '../site/PageMetadata';
import bgMusic from '/sounds/bg-music2.mp3';

const Home = lazy(() => import('./Home'));

/** Phones render the existing intro before fetching the hidden full page. */
export default function MobileHome() {
  const location = useLocation();
  const audio = useRef<HTMLAudioElement>(null);
  const [intro, setIntro] = useState(() => !location.state?.startAnimation && !hasSeenIntro(window.history.state));
  const [entered, setEntered] = useState(false);
  const ready = entered || !intro;
  const enter = () => {
    try { window.history.replaceState(markIntroSeen(window.history.state), ''); } catch { /* Entry still works. */ }
    setEntered(true);
    void audio.current?.play().catch(() => {});
  };
  return <>
    {!ready && <PageMetadata>
      <title>SUPRAGNA 2K27 | 19 &amp; 20 February 2027 | Siddhartha Academy of Higher Education</title>
      <meta name="description" content="SUPRAGNA 2K27, Siddhartha Academy of Higher Education, Vijayawada. 19 & 20 February 2027." />
    </PageMetadata>}
    <audio ref={element => { audio.current = element; if (element) element.volume = 0.2; }} src={bgMusic} preload="none" loop />
    {intro && <Intro onEnter={enter} onDone={() => setIntro(false)} />}
    {ready && <Suspense fallback={intro ? null : <div className="page-loading" role="status">Loading…</div>}>
      <Home entryAudio={audio} entryCovered={intro} />
    </Suspense>}
  </>;
}

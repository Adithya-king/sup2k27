import { lazy, Suspense, useSyncExternalStore } from 'react';
import { getDecorationQuality, subscribeDecorationQuality } from './mobileQuality';

function Fallback({ staticMode = false }: { staticMode?: boolean }) {
  return <img className="dragon-fallback" data-dragon-quality={staticMode ? 'static' : undefined} src={`${import.meta.env.BASE_URL}images/dragon-head.webp`} alt="" aria-hidden="true" />;
}

const Trail = lazy(() => import('./DragonTrail').catch(() => ({ default: () => <Fallback /> })));

/** Content and a static dragon render independently while the 3D renderer loads. */
export default function LazyDragonTrail({ variant = 'default' }: { variant?: 'default' | 'about' }) {
  const quality = useSyncExternalStore(subscribeDecorationQuality, getDecorationQuality);
  if (quality === 'static') return <Fallback staticMode />;
  return <Suspense fallback={<Fallback />}><Trail key={quality === 'desktop' ? 'desktop' : 'mobile'} variant={variant} /></Suspense>;
}

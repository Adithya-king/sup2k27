import { lazy, Suspense } from 'react';

function Fallback() {
  return <img className="dragon-fallback" src={`${import.meta.env.BASE_URL}images/dragon-head.webp`} alt="" aria-hidden="true" />;
}

const Trail = lazy(() => import('./DragonTrail').catch(() => ({ default: Fallback })));

/** Content and a static dragon render independently while the 3D renderer loads. */
export default function LazyDragonTrail({ variant = 'default' }: { variant?: 'default' | 'about' }) {
  return <Suspense fallback={<Fallback />}><Trail variant={variant} /></Suspense>;
}

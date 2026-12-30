import configuration from '../../site-origin.json';
export const SITE_ORIGIN = configuration.origin;
export function canonicalPath(path: string) {
  const clean = path.replace(/\/+$/, '') || '/';
  return clean === '/schools' ? '/events' : clean;
}

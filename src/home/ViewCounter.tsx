import { useEffect, useState } from 'react';
import { FaEye } from 'react-icons/fa6';
import { readVisitCount } from '../data/viewCounter';

export default function ViewCounter() {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void readVisitCount().then(count => { if (active) setViews(count); });
    };
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return (
    <div className="h-view-counter" aria-label="Website views">
      <FaEye aria-hidden="true" />
      <span>Website views</span>
      <strong>{views === null ? '—' : views.toLocaleString('en-IN')}</strong>
    </div>
  );
}

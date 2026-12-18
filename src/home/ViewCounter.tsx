import { useEffect, useState } from 'react';
import { FaEye } from 'react-icons/fa6';
import { recordVisit } from '../data/viewCounter';

export default function ViewCounter() {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    void recordVisit().then(count => { if (active) setViews(count); });
    return () => { active = false; };
  }, []);

  return (
    <div className="h-view-counter" aria-label="Website views">
      <FaEye aria-hidden="true" />
      <span>Website views</span>
      <strong>{views === null ? '—' : views.toLocaleString('en-IN')}</strong>
    </div>
  );
}

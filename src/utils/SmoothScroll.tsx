import { useEffect } from 'react';
import Lenis from 'lenis';
import { setScrollController } from './scrollController';

export default function SmoothScroll() {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dispose = () => {};

    const configure = () => {
      dispose();
      dispose = () => {};
      if (motion.matches) return;

      const lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        lerp: 0.14,
        prevent: node => node.matches('dialog, [data-lenis-prevent]'),
      });
      setScrollController(lenis);
      let frameId = 0;

      const frame = (time: number) => {
        frameId = 0;
        lenis.raf(time);
        if (lenis.isScrolling === 'smooth' && !frameId) frameId = requestAnimationFrame(frame);
      };
      const schedule = () => {
        if (!frameId) frameId = requestAnimationFrame(frame);
      };
      const onVirtualScroll = () => {
        // Refresh the clock after idle before the wheel animation starts.
        if (!frameId) lenis.raf(performance.now());
        schedule();
      };
      lenis.on('virtual-scroll', onVirtualScroll);
      lenis.on('scroll', schedule);
      dispose = () => {
        cancelAnimationFrame(frameId);
        lenis.destroy();
        setScrollController(null);
      };
    };

    configure();
    motion.addEventListener('change', configure);
    return () => {
      motion.removeEventListener('change', configure);
      dispose();
    };
  }, []);

  return null;
}

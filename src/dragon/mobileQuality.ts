/** Per-tab decoration quality. Desktop never uses the mobile performance policy. */
export type MobileTier = 'full' | 'lite' | 'static';
export type DecorationQuality = 'desktop' | MobileTier;
type DeviceHints = { deviceMemory?: number; hardwareConcurrency?: number; saveData?: boolean };

export function initialMobileTier({ deviceMemory, hardwareConcurrency, saveData }: DeviceHints): MobileTier {
  return saveData || (deviceMemory !== undefined && deviceMemory > 0 && deviceMemory <= 3)
    || (hardwareConcurrency !== undefined && hardwareConcurrency > 0 && hardwareConcurrency <= 4)
    ? 'lite' : 'full';
}

export function isPhone(width: number, height: number, coarse: boolean) {
  return width <= 760 || (coarse && Math.min(width, height) <= 760);
}

let tier: MobileTier | undefined;
const listeners = new Set<() => void>();

export function getMobileTier(): MobileTier {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return tier ??= initialMobileTier({ deviceMemory: nav.deviceMemory, hardwareConcurrency: nav.hardwareConcurrency, saveData: nav.connection?.saveData });
}

export function getDecorationQuality(): DecorationQuality {
  if (typeof window === 'undefined') return 'desktop';
  return isPhone(window.innerWidth, window.innerHeight, window.matchMedia('(pointer: coarse)').matches) ? getMobileTier() : 'desktop';
}

export function subscribeDecorationQuality(listener: () => void) {
  listeners.add(listener);
  const pointer = window.matchMedia('(pointer: coarse)');
  window.addEventListener('resize', listener);
  pointer.addEventListener('change', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('resize', listener);
    pointer.removeEventListener('change', listener);
  };
}

/** Downgrade only, once per sustained stage. Route changes never restart a struggling renderer. */
export function downgradeMobileTier(expected: MobileTier) {
  if (getDecorationQuality() !== expected || expected === 'static') return;
  tier = expected === 'full' ? 'lite' : 'static';
  listeners.forEach(listener => listener());
}

/** Observe native RAF intervals (before any decorative FPS cap).
 * Ignore loading, hidden tabs, transitions and periods when the dragon is offstage.
 * Two consecutive bad 2.5-second windows avoid reacting to a single long task.
 */
export class MobileFrameHealth {
  private previous: number | undefined;
  private duration = 0;
  private samples = 0;
  private slow = 0;
  private badWindows = 0;
  private mode: MobileTier | undefined;

  reset() {
    this.previous = undefined;
    this.duration = this.samples = this.slow = this.badWindows = 0;
  }

  observe(now: number, mode: MobileTier, active: boolean): boolean {
    if (!active || mode === 'static' || this.mode !== mode) {
      this.reset();
      this.mode = mode;
      if (active) this.previous = now;
      return false;
    }
    const gap = this.previous === undefined ? 0 : now - this.previous;
    this.previous = now;
    if (gap <= 0) return false;
    // Bound incidental system stalls without treating a stalled visible page as fast.
    this.duration += Math.min(gap, 1000);
    this.samples++;
    const threshold = mode === 'full' ? 35 : 48;
    if (gap > threshold) this.slow++;
    if (this.duration < 2500) return false;
    const bad = this.slow / this.samples >= 0.5 && this.duration / this.samples > threshold;
    this.badWindows = bad ? this.badWindows + 1 : 0;
    this.duration = this.samples = this.slow = 0;
    if (this.badWindows < 2) return false;
    this.reset();
    return true;
  }
}

/** Fractional 30 Hz cadence, including phones with 90/120/144 Hz displays. */
export class LiteFrameGate {
  private next: number | undefined;
  take(now: number) {
    const interval = 1000 / 30;
    if (this.next !== undefined && now + 0.1 < this.next) return false;
    this.next = this.next === undefined ? now + interval
      : this.next + (Math.floor(Math.max(0, now - this.next) / interval) + 1) * interval;
    return true;
  }
  reset() { this.next = undefined; }
}

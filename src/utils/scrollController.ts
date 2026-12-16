import type Lenis from 'lenis';

let activeScroll: Lenis | null = null;

export function setScrollController(scroll: Lenis | null) {
  activeScroll = scroll;
}

/** Cancel any wheel animation when navigation resets the page position. */
export function resetScrollPosition() {
  if (activeScroll) activeScroll.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

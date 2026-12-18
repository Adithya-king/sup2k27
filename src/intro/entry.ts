/** Non-sensitive UI state on the current history entry; keep the router's metadata. */
export function hasSeenIntro(state: unknown): boolean {
  return state !== null && typeof state === 'object' && 'supragnaIntroSeen' in state && state.supragnaIntroSeen === true;
}

export function markIntroSeen(state: unknown): Record<string, unknown> {
  return { ...(state !== null && typeof state === 'object' ? state : {}), supragnaIntroSeen: true };
}

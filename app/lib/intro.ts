/**
 * Tiny signal shared by the preloader and the above-the-fold intros (hero, navbar),
 * so their entrance animations start as the preloader lifts instead of playing hidden behind it.
 */
let ready = false;
const waiting = new Set<() => void>();

/** Runs `cb` once the preloader has finished (immediately if it already has). Returns an unsubscribe. */
export function whenIntroReady(cb: () => void): () => void {
  if (ready) {
    cb();
    return () => {};
  }
  waiting.add(cb);
  return () => waiting.delete(cb);
}

export function markIntroReady() {
  if (ready) return;
  ready = true;
  waiting.forEach((cb) => cb());
  waiting.clear();
}

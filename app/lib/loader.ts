/**
 * Tiny signal shared by the loading screen and anything that should wait for it
 * (hero and navbar intros), so their animations don't play hidden behind the loader.
 */
const EVENT = "loader:done";
let done = false;

/** True when the loader is skipped (already seen this session) or has finished. */
export function isLoaderDone() {
  return done || document.documentElement.classList.contains("loader-skip");
}

export function markLoaderDone() {
  if (done) return;
  done = true;
  window.dispatchEvent(new Event(EVENT));
}

/** Runs `callback` once the loader has finished (immediately if it already has). Returns a cleanup. */
export function onLoaderDone(callback: () => void): () => void {
  if (isLoaderDone()) {
    callback();
    return () => {};
  }
  window.addEventListener(EVENT, callback, { once: true });
  return () => window.removeEventListener(EVENT, callback);
}

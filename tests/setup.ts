import '@testing-library/jest-dom/vitest';
import fc from 'fast-check';

// Property runs are replayable: NF_SEED=<seed> NF_RUNS=<n> npm run test:model
// On failure fast-check prints "seed: <n>, path: ..."; copy both into docs/verification-log.md.
const seed = process.env.NF_SEED ? Number(process.env.NF_SEED) : undefined;
fc.configureGlobal({ numRuns: Number(process.env.NF_RUNS ?? 200), ...(seed !== undefined ? { seed } : {}) });

if (typeof window !== 'undefined') {
  // jsdom has no matchMedia; default to motion allowed. Tests override per case.
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false, media: query, onchange: null,
      addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; },
    })) as unknown as typeof window.matchMedia;
  }
  // jsdom lacks HTMLDialogElement.showModal/close in some versions.
  const proto = (window as unknown as { HTMLDialogElement?: { prototype: HTMLDialogElement } }).HTMLDialogElement?.prototype;
  if (proto && !proto.showModal) {
    proto.showModal = function (this: HTMLDialogElement) { this.setAttribute('open', ''); };
    proto.close = function (this: HTMLDialogElement) { this.removeAttribute('open'); this.dispatchEvent(new Event('close')); };
  }
}

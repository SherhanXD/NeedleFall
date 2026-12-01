// Compatibility ID (R13, D2, E4, design §12.5).
// ID = hash(card format version + ordered, normalized question labels). Title, short names and phrases are excluded.

import type { Kit, Question } from './types';

export function normalizeQuestion(s: string): string {
  // Control characters (including the key separator U+001F) become spaces, so labels cannot merge (review finding 4).
  return s.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Full, unprinted key. Two kits are compatible exactly when their kit keys are equal. */
export function kitKey(formatVersion: string, questions: readonly Pick<Question, 'label'>[]): string {
  return ['needlefall-kit', formatVersion, String(questions.length), ...questions.map((q) => normalizeQuestion(q.label))].join('\u001f');
}

function fnv1a32(bytes: Uint8Array): number {
  let h = 0x811c9dc5;
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function kitIdFromKey(key: string): string {
  const h = fnv1a32(new TextEncoder().encode(key)) >>> 2; // 30 bits
  let s = '';
  for (let i = 5; i >= 0; i--) s += CROCKFORD[(h >>> (i * 5)) & 31];
  return `${s.slice(0, 3)}-${s.slice(3)}`;
}

export function kitId(formatVersion: string, questions: readonly Pick<Question, 'label'>[]): string {
  return kitIdFromKey(kitKey(formatVersion, questions));
}

export function makeKit(title: string, questions: Question[], formatVersion: string, origin: Kit['origin']): Kit {
  const key = kitKey(formatVersion, questions);
  return { kitId: kitIdFromKey(key), kitKey: key, formatVersion, title, questions, origin };
}

/** Known kits that share a printed short ID. More than one distinct kitKey means the ID is ambiguous (E4). */
export function kitsWithId(kits: readonly Kit[], id: string): Kit[] {
  const seen = new Map<string, Kit>();
  for (const k of kits) if (k.kitId === id && !seen.has(k.kitKey)) seen.set(k.kitKey, k);
  return [...seen.values()];
}

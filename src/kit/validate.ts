// Kit validation (R14.4–R14.5, design §5.1).
import { CARD_FORMAT } from '../model/geometry';
import { normalizeQuestion } from '../model/kitId';
import type { Question } from '../model/types';

export interface KitIssue {
  level: 'error' | 'warning';
  field: string;
  message: string;
}

export function validateKit(title: string, questions: readonly Question[]): KitIssue[] {
  const issues: KitIssue[] = [];
  if (!title.trim()) issues.push({ level: 'error', field: 'title', message: 'Give the kit a title.' });
  if (questions.length === 0) issues.push({ level: 'error', field: 'questions', message: 'Add at least one question.' });
  if (questions.length > CARD_FORMAT.positions) issues.push({ level: 'error', field: 'questions', message: `A kit can have at most ${CARD_FORMAT.positions} questions.` });
  const seenLabel = new Map<string, number>();
  const seenShort = new Map<string, number>();
  questions.forEach((q, i) => {
    const n = i + 1;
    const label = q.label.trim();
    if (!label) issues.push({ level: 'error', field: `q${n}.label`, message: `Question ${n} is empty.` });
    else if (label.length > CARD_FORMAT.labelMaxChars) issues.push({ level: 'error', field: `q${n}.label`, message: `Question ${n} is ${label.length} characters; the card fits at most ${CARD_FORMAT.labelMaxChars}.` });
    else if (label.length > CARD_FORMAT.labelWrapChars) issues.push({ level: 'warning', field: `q${n}.label`, message: `Question ${n} will wrap to two lines on the card.` });
    if (label) {
      const key = normalizeQuestion(label);
      if (seenLabel.has(key)) issues.push({ level: 'error', field: `q${n}.label`, message: `Question ${n} repeats question ${seenLabel.get(key)}.` });
      else seenLabel.set(key, n);
    }
    const short = q.short.trim();
    if (!short) issues.push({ level: 'error', field: `q${n}.short`, message: `Question ${n} needs a short name (used as the rod name).` });
    else if (short.length > CARD_FORMAT.shortMaxChars) issues.push({ level: 'error', field: `q${n}.short`, message: `Short name ${n} is longer than ${CARD_FORMAT.shortMaxChars} characters.` });
    else {
      const key = short.toLowerCase();
      if (seenShort.has(key)) issues.push({ level: 'error', field: `q${n}.short`, message: `Short name ${n} repeats short name ${seenShort.get(key)}.` });
      else seenShort.set(key, n);
    }
  });
  return issues;
}

export function hasErrors(issues: readonly KitIssue[]): boolean {
  return issues.some((i) => i.level === 'error');
}

/** Suggested short name: the label without a trailing " requested?" and other punctuation. */
export function suggestShort(label: string): string {
  return label.replace(/\s+requested\??\s*$/i, '').replace(/\?+\s*$/, '').trim().slice(0, CARD_FORMAT.shortMaxChars);
}

/** Under-hole tags are printed only when every short name fits (otherwise numbers only + legend). */
export function printsHoleTags(questions: readonly Question[]): boolean {
  return questions.every((q) => q.short.trim().length > 0 && q.short.trim().length <= CARD_FORMAT.tagMaxChars);
}

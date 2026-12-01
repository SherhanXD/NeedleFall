// Generated wording (design §12.6). No counts or IDs are written as literals anywhere in the UI.

import type { CardRecord, Discrepancy, Kit, LiftResult, Position } from './types';

function question(kit: Kit, p: Position) {
  const q = kit.questions.find((x) => x.position === p);
  if (!q) throw new RangeError(`Position ${p} is not in kit ${kit.kitId}`);
  return q;
}

export function shortName(kit: Kit, p: Position): string {
  return question(kit, p).short;
}

export function questionSentence(kit: Kit, rods: readonly Position[]): string {
  if (rods.length === 0) return 'Insert a rod to begin.';
  const ordered = [...rods].sort((a, b) => a - b).map((p) => question(kit, p));
  if (ordered.every((q) => q.phrase && q.phrase.trim())) {
    return `Who requested ${ordered.map((q) => q.phrase!.trim()).join(' and ')}?`;
  }
  return `Which cards say Yes to ${ordered.map((q) => q.short).join(' and ')}?`;
}

export function announcement(result: LiftResult, setAsideCount: number): string {
  const main = `${result.released.length} of ${result.searchedCount} ${result.searchedCount === 1 ? 'card' : 'cards'} matched.`;
  return setAsideCount > 0 ? `${main} ${setAsideCount} set aside for review.` : main;
}

export function setAsideText(n: number): string {
  return `${n} set aside for review`;
}

export function heldByText(kit: Kit, heldBy: readonly Position[]): string {
  if (heldBy.length >= 2) return 'held by both rods';
  return `held by the ${shortName(kit, heldBy[0])} rod`;
}

export interface HeldGroup {
  key: string;
  label: string;
  heldBy: Position[];
  cardIds: string[];
}

/** Held cards grouped by which rod(s) caught them. Single-rod groups in rod position order, then "both". */
export function heldGroups(kit: Kit, result: LiftResult): HeldGroup[] {
  const sortedRods = [...result.rods].sort((a, b) => a - b);
  const groups: HeldGroup[] = sortedRods.map((p) => ({
    key: String(p),
    label: `Held by the ${shortName(kit, p)} rod`,
    heldBy: [p],
    cardIds: [],
  }));
  if (sortedRods.length === 2) groups.push({ key: 'both', label: 'Held by both rods', heldBy: sortedRods, cardIds: [] });
  for (const h of result.held) {
    const g = h.heldBy.length >= 2 ? groups.find((x) => x.key === 'both') : groups.find((x) => x.key === String(h.heldBy[0]));
    g!.cardIds.push(h.cardId);
  }
  return groups;
}

/** Text equivalent of the lifted deck (R20.3). Per-card sentences for small decks, grouped otherwise. */
export function liftDetail(kit: Kit, result: LiftResult, deckOrder: readonly string[]): string {
  const total = result.searchedCount;
  if (total > 0 && result.released.length === total) return 'Every card fell. The rods came up empty.';
  const heldMap = new Map(result.held.map((h) => [h.cardId, h.heldBy]));
  if (total <= 5) {
    return deckOrder
      .filter((id) => heldMap.has(id) || result.released.includes(id))
      .map((id) => (heldMap.has(id) ? `${id} was ${heldByText(kit, heldMap.get(id)!)}.` : `${id} was released.`))
      .join(' ');
  }
  const parts: string[] = [];
  parts.push(result.released.length === 0 ? 'No cards fell.' : `Released: ${result.released.join(', ')}.`);
  for (const g of heldGroups(kit, result)) parts.push(`${g.label}: ${g.cardIds.length}.`);
  return parts.join(' ');
}

function holesPhrase(kit: Kit, rods: readonly Position[]): string {
  const ps = [...rods].sort((a, b) => a - b);
  return ps.length === 1 ? `hole ${ps[0]} (${shortName(kit, ps[0])})` : `hole ${ps[0]} (${shortName(kit, ps[0])}) and hole ${ps[1]} (${shortName(kit, ps[1])})`;
}

/** One-line explanation on the sorting table: what the rods test before a lift, and why cards fell or rose after it (R1). */
export function liftExplanation(kit: Kit, rods: readonly Position[], result: LiftResult | null): string {
  if (rods.length === 0) return 'Insert a rod to begin.';
  const where = rods.length === 1 ? 'that hole' : 'both holes';
  if (!result) return `Rods pass front to back through ${holesPhrase(kit, rods)}. A card falls only if it is cut open at ${where}.`;
  const fell = result.released.length;
  const rose = result.held.length;
  const fellText = fell === 0
    ? `No card is cut open at ${where}, so none fell.`
    : `${fell} ${fell === 1 ? 'card' : 'cards'} fell: cut open at ${where}.`;
  const roseText = rose === 0 ? '' : ` ${rose} rose with the rods: a closed hole caught ${rods.length === 1 ? 'the rod' : 'at least one rod'}.`;
  return fellText + roseText;
}

export function releasedInspectText(kit: Kit, rods: readonly Position[]): string {
  const ps = [...rods].sort((a, b) => a - b);
  void kit;
  return ps.length === 1 ? `Released: hole ${ps[0]} is open.` : `Released: holes ${ps[0]} and ${ps[1]} are open.`;
}

const ANSWER_WORD = { yes: 'Yes', no: 'No', unknown: 'Unknown' } as const;
const HOLE_WORD = { open: 'open notch', intact: 'intact hole', unclear: 'unclear hole' } as const;

/** "Hole 1, Ride: open notch. Written answer: Yes." */
export function holeLine(kit: Kit, p: Position, card: CardRecord): string {
  return `Hole ${p}, ${shortName(kit, p)}: ${HOLE_WORD[card.holes[p - 1]]}. Written answer: ${ANSWER_WORD[card.written[p - 1]]}.`;
}

/** One-sentence explanation of a definite discrepancy at a rod position, or null. */
export function discrepancySentence(kit: Kit, p: Position, card: CardRecord): string | null {
  const w = card.written[p - 1];
  const h = card.holes[p - 1];
  if (w === 'yes' && h === 'intact') return `The volunteer wrote Yes for ${shortName(kit, p)} but never cut hole ${p}, so the rod still holds the card.`;
  if (w === 'no' && h === 'open') return `The volunteer wrote No for ${shortName(kit, p)} but hole ${p} is cut open, so the card falls anyway.`;
  return null;
}

export function discrepancyText(kit: Kit, d: Discrepancy, card: CardRecord | undefined): string {
  if (d.kind === 'unknown-selected') return `${d.cardId}: question ${d.positions.join(' and ')} has no written answer.`;
  if (d.kind === 'missed') return `${d.cardId} was ${heldByText(kit, d.positions)}, but the written answer is Yes.`;
  const notYes = card ? d.positions.filter((p) => card.written[p - 1] !== 'yes') : d.positions;
  const parts = notYes.map((p) => `the written answer for ${shortName(kit, p)} is ${card ? ANSWER_WORD[card.written[p - 1]] : 'not Yes'}`);
  return `${d.cardId} fell, but ${parts.join(' and ')}.`;
}

export function heldInspectText(kit: Kit, heldBy: readonly Position[], holes: readonly string[]): string {
  const ps = [...heldBy].sort((a, b) => a - b);
  const state = (p: Position) => (holes[p - 1] === 'unclear' ? 'unclear' : 'intact');
  if (ps.length === 1) return `Held by the ${shortName(kit, ps[0])} rod (hole ${ps[0]} is ${state(ps[0])}).`;
  return `Held by both rods (hole ${ps[0]} is ${state(ps[0])}, hole ${ps[1]} is ${state(ps[1])}).`;
}

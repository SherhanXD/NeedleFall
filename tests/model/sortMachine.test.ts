// S9: every row of the design §13.1 transition table, plus the generated wording (§12.6).
import { describe, expect, it } from 'vitest';
import { initialSortState, sortReducer, visibleResult, type SortEvent, type SortState } from '../../src/state/sortMachine';
import { announcement, heldGroups, liftDetail, questionSentence } from '../../src/model/text';
import { DEMO_KIT } from '../../src/model/data/demo';
import type { LiftResult, Position } from '../../src/model/types';

const apply = (s: SortState, ...es: SortEvent[]) => es.reduce(sortReducer, s);
const finish = (s: SortState) => apply(s, { type: 'STEP', gen: s.gen }, { type: 'STEP', gen: s.gen }, { type: 'STEP', gen: s.gen });

describe('sort state machine', () => {
  it('opens ready with Ride + Interpreter on the demo deck and no result', () => {
    const s = initialSortState();
    expect(s).toMatchObject({ deckId: 'demo', rods: [1, 2], phase: 'ready', result: null });
  });

  it('LIFT → rising → paused → settling → lifted; the result is visible only when lifted', () => {
    let s = apply(initialSortState(), { type: 'LIFT' });
    expect(s).toMatchObject({ phase: 'lifting', liftStep: 'rising' });
    expect(visibleResult(s)).toBeNull();
    s = apply(s, { type: 'STEP', gen: s.gen });
    expect(s.liftStep).toBe('paused');
    s = apply(s, { type: 'STEP', gen: s.gen });
    expect(s.liftStep).toBe('settling');
    s = apply(s, { type: 'STEP', gen: s.gen });
    expect(s.phase).toBe('lifted');
    expect(visibleResult(s)!.released).toHaveLength(4);
    expect(visibleResult(s)!.searchedCount).toBe(30);
  });

  it('ignores LIFT, rod changes, deck changes, CHECK and INSPECT while lifting', () => {
    const lifting = apply(initialSortState(), { type: 'LIFT' });
    for (const e of [{ type: 'LIFT' }, { type: 'TOGGLE_ROD', position: 2 }, { type: 'REPLACE_ROD', slot: 0 }, { type: 'SET_DECK', deckId: 'abc' }, { type: 'CHECK' }, { type: 'INSPECT', cardId: 'X' }] as SortEvent[]) {
      expect(sortReducer(lifting, e)).toBe(lifting);
    }
  });

  it('five rapid LIFTs produce one lift (one generation step)', () => {
    const s0 = initialSortState();
    const s = apply(s0, { type: 'LIFT' }, { type: 'LIFT' }, { type: 'LIFT' }, { type: 'LIFT' }, { type: 'LIFT' });
    expect(s.gen).toBe(s0.gen + 1);
  });

  it('drops STEP events from an older generation', () => {
    const s = apply(initialSortState(), { type: 'LIFT' });
    expect(sortReducer(s, { type: 'STEP', gen: s.gen - 1 })).toBe(s);
  });

  it('RESET mid-lift returns to the opening state and later timers are ignored', () => {
    const lifting = apply(initialSortState(), { type: 'LIFT' });
    const reset = apply(lifting, { type: 'RESET' });
    expect(reset).toMatchObject({ phase: 'ready', rods: [1, 2], deckId: 'demo', result: null, liftStep: null });
    expect(sortReducer(reset, { type: 'STEP', gen: lifting.gen })).toBe(reset);
  });

  it('changing the question after a lift goes stale and clears the result, check and inspection at once', () => {
    let s = finish(apply(initialSortState(), { type: 'LIFT' }));
    s = apply(s, { type: 'CHECK' }, { type: 'INSPECT', cardId: s.result!.released[0] });
    s = apply(s, { type: 'TOGGLE_ROD', position: 2 });
    expect(s).toMatchObject({ phase: 'stale', rods: [1], result: null, check: null, inspectId: null });
    expect(visibleResult(s)).toBeNull();
    s = finish(apply(s, { type: 'LIFT' }));
    expect(visibleResult(s)!.released).toHaveLength(11);
  });

  it('adding a rod when fewer than two are inserted; asking which to replace when both slots are full', () => {
    let s = apply(initialSortState(), { type: 'TOGGLE_ROD', position: 1 }, { type: 'TOGGLE_ROD', position: 2 });
    expect(s.rods).toEqual([]);
    s = apply(s, { type: 'TOGGLE_ROD', position: 3 }, { type: 'TOGGLE_ROD', position: 4 });
    expect(s.rods).toEqual([3, 4]);
    s = apply(s, { type: 'TOGGLE_ROD', position: 1 });
    expect(s.rods).toEqual([3, 4]);
    expect(s.pendingReplace).toBe(1);
    expect(apply(s, { type: 'CANCEL_REPLACE' })).toMatchObject({ rods: [3, 4], pendingReplace: null });
    expect(apply(s, { type: 'REPLACE_ROD', slot: 1 })).toMatchObject({ rods: [3, 1], pendingReplace: null });
  });

  it('LIFT with no rods does nothing', () => {
    const s = apply(initialSortState(), { type: 'TOGGLE_ROD', position: 1 }, { type: 'TOGGLE_ROD', position: 2 });
    expect(sortReducer(s, { type: 'LIFT' })).toBe(s);
  });

  it('CHECK reports agreement for the clean demo deck', () => {
    const s = apply(finish(apply(initialSortState(), { type: 'LIFT' })), { type: 'CHECK' });
    expect(s.check!.agree).toBe(true);
  });

  it('practice: LIFT is locked until a prediction is made; PC4 is then held and reported as missed', () => {
    let s = apply(initialSortState(), { type: 'SET_DECK', deckId: 'practice' });
    expect(s.rods).toEqual([1]);
    expect(sortReducer(s, { type: 'LIFT' })).toBe(s);
    s = finish(apply(s, { type: 'PREDICT', choice: 'fall' }, { type: 'LIFT' }));
    expect(visibleResult(s)!.held.map((h) => h.cardId)).toContain('PC4');
    s = apply(s, { type: 'CHECK' });
    expect(s.check!.discrepancies).toEqual([{ cardId: 'PC4', kind: 'missed', positions: [1] }]);
  });

  it('SET_DECK gives each deck its default rods', () => {
    expect(apply(initialSortState(), { type: 'SET_DECK', deckId: 'abc' }).rods).toEqual([1, 2]);
    expect(apply(initialSortState(), { type: 'SET_DECK', deckId: 'demo' }).rods).toEqual([1, 2]);
  });
});

describe('generated wording', () => {
  const r = (released: string[], held: { cardId: string; heldBy: Position[] }[], rods: Position[]): LiftResult => ({ queryKey: 'k', rods, searchedCount: released.length + held.length, released, held });

  it('question sentences', () => {
    expect(questionSentence(DEMO_KIT, [1, 2])).toBe('Who requested a ride and an interpreter?');
    expect(questionSentence(DEMO_KIT, [2, 1])).toBe('Who requested a ride and an interpreter?');
    expect(questionSentence(DEMO_KIT, [1])).toBe('Who requested a ride?');
    expect(questionSentence(DEMO_KIT, [])).toBe('Insert a rod to begin.');
  });

  it('announcements for zero, one, some and all, with and without review cards', () => {
    expect(announcement(r([], [{ cardId: 'a', heldBy: [1] }], [1]), 0)).toBe('0 of 1 card matched.');
    expect(announcement(r(['a'], [{ cardId: 'b', heldBy: [1] }], [1]), 2)).toBe('1 of 2 cards matched. 2 set aside for review.');
    expect(announcement(r(['a', 'b'], [], [1]), 0)).toBe('2 of 2 cards matched.');
  });

  it('detail text for empty and full results', () => {
    expect(liftDetail(DEMO_KIT, r(['a', 'b'], [], [1]), ['a', 'b'])).toBe('Every card fell. The rods came up empty.');
    const none = r([], Array.from({ length: 6 }, (_, i) => ({ cardId: `c${i}`, heldBy: [1] as Position[] })), [1]);
    expect(liftDetail(DEMO_KIT, none, none.held.map((h) => h.cardId))).toBe('No cards fell. Held by the Ride rod: 6.');
  });

  it('held groups list single-rod groups in rod order, then both', () => {
    const g = heldGroups(DEMO_KIT, r([], [{ cardId: 'x', heldBy: [2] }, { cardId: 'y', heldBy: [1, 2] }], [2, 1]));
    expect(g.map((x) => [x.label, x.cardIds])).toEqual([['Held by the Ride rod', []], ['Held by the Interpreter rod', ['x']], ['Held by both rods', ['y']]]);
  });
});

// @vitest-environment jsdom
// Final refinement pass (tasks.md R1–R3): regression tests for the judge-flow fixes.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../../src/ui/App';
import { SessionProvider, initialSession, sessionReducer } from '../../src/state/session';
import { ReconcileView } from '../../src/ui/reentry/ReconcileView';
import { makeKit } from '../../src/model/kitId';

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('R1 the first lift explains itself', () => {
  beforeEach(() => { vi.useFakeTimers(); window.location.hash = '#/sort'; });
  it('rod key names each rod, hole and question; the table caption explains the result', () => {
    render(<App />);
    const key = screen.getByRole('list', { name: 'What each rod tests' });
    expect(within(key).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      '1Rod through hole 1: Ride requested?',
      '2Rod through hole 2: Interpreter requested?',
    ]);
    expect(screen.getByTestId('lift-why')).toHaveTextContent('A card falls only if it is cut open at both holes.');
    fireEvent.click(screen.getByRole('button', { name: 'Lift the deck' }));
    for (let i = 0; i < 4; i++) act(() => { vi.advanceTimersByTime(700); });
    expect(screen.getByTestId('lift-why')).toHaveTextContent('4 cards fell: cut open at both holes. 26 rose with the rods: a closed hole caught at least one rod.');
    fireEvent.click(screen.getByRole('button', { name: 'Remove the Interpreter rod' }));
    expect(screen.getByTestId('lift-why')).toHaveTextContent('Rods pass front to back through hole 1 (Ride). A card falls only if it is cut open at that hole.');
    expect(within(screen.getByRole('list', { name: 'What each rod tests' })).getAllByRole('listitem')).toHaveLength(1);
  });
});

describe('R3 Reconcile: one-step sample and Resolve', () => {
  it('Try the sample card opens the entry form for RC3 directly', () => {
    window.location.hash = '#/reconcile';
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Try the sample card' }));
    expect(screen.getByRole('heading', { name: /3 · Card RC3/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Sample card RC3/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save record' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('an unresolved record shows Resolve; resolving it pauses on the shared ID and saves under the chosen kit', () => {
    const kitA = makeKit('Shelter A', [{ position: 1, label: 'Blanket 1157 requested?', short: 'Blanket' }], 'F1', 'custom');
    const kitB = makeKit('Shelter B', [{ position: 1, label: 'Blanket 113772 requested?', short: 'Blanket' }], 'F1', 'custom');
    let s = sessionReducer(sessionReducer(initialSession(), { type: 'REGISTER_KIT', kit: kitA }), { type: 'REGISTER_KIT', kit: kitB });
    s = sessionReducer(s, { type: 'SAVE_RECORD', record: { cardId: 'U9', kitId: '5N9-N57', kitKey: null, written: ['yes'], holes: ['intact'], acks: [], origin: 'custom' }, replaceIndex: null });
    render(<SessionProvider initial={s}><ReconcileView /></SessionProvider>);
    expect(screen.getByText(/including unresolved ones and every known kit that shares their printed ID/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resolve card U9' }));
    const pause = screen.getByRole('alertdialog');
    expect(pause).toHaveTextContent('Two known kits share ID 5N9-N57. Re-entry is paused.');
    fireEvent.click(within(pause).getByLabelText(/Blanket 113772 requested\?/));
    fireEvent.click(within(pause).getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('heading', { name: /3 · Card U9 \(editing\)/ })).toBeInTheDocument();
    expect(within(screen.getByRole('radiogroup', { name: 'Hole 1' })).getByLabelText('Intact (closed)')).toBeChecked();
    expect(screen.getByText('Hole 1 is closed. The written answer is Yes.', { exact: false })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
    expect(screen.getByText('Saved card U9.')).toBeInTheDocument();
    expect(screen.getByText(/Records in this tab \(1\)/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Resolve card U9' })).toBeNull();
    expect(screen.getByText(/1 contradiction, 1 not acknowledged/)).toBeInTheDocument();
  });
});

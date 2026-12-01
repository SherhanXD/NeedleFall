// @vitest-environment jsdom
// Regression fixtures from the V2 read-only review (findings 1 and 3). Kept permanently.
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../../src/ui/App';
import { SessionProvider, initialSession, sessionReducer } from '../../src/state/session';
import { ReconcileView } from '../../src/ui/reentry/ReconcileView';
import { DEMO_KIT } from '../../src/model/data/demo';
import { makeKit } from '../../src/model/kitId';

afterEach(() => cleanup());
const go = (hash: string) => act(() => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')); });

describe('review finding 1: a record must never move to a different kit that shares its short ID', () => {
  it('an impostor-kit record is not offered as "existing" under the demo kit, and its data is not reused', () => {
    const impostor = { ...makeKit('Other center', [{ position: 1, label: 'Blanket requested?', short: 'Blanket' }], 'F1', 'custom'), kitId: DEMO_KIT.kitId };
    let s = sessionReducer(initialSession(), { type: 'REGISTER_KIT', kit: impostor });
    s = sessionReducer(s, { type: 'SAVE_RECORD', record: { cardId: 'U2', kitId: DEMO_KIT.kitId, kitKey: impostor.kitKey, written: ['yes'], holes: ['open'], acks: [], origin: 'custom' }, replaceIndex: null });
    window.location.hash = '#/reconcile';
    render(<SessionProvider initial={s}><ReconcileView /></SessionProvider>);
    fireEvent.change(screen.getByLabelText('Kit ID (XXX-XXX)'), { target: { value: DEMO_KIT.kitId } });
    fireEvent.click(screen.getByRole('button', { name: 'Find kit' }));
    const pause = screen.getByRole('alertdialog');
    fireEvent.click(within(pause).getByLabelText(/Ride requested\?/));
    fireEvent.click(within(pause).getByRole('button', { name: 'Continue' }));
    fireEvent.change(screen.getByLabelText(/Card ID \(1–6/), { target: { value: 'U2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start record' }));
    expect(screen.queryByRole('button', { name: 'Open existing record' })).toBeNull();
    // A fresh 4-question entry starts, with nothing recorded, so Save is blocked.
    expect(screen.getAllByRole('radiogroup', { name: /^Hole / })).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Save record' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'Hole 2' })).getByLabelText('Open'));
    expect(within(screen.getByRole('radiogroup', { name: 'Hole 2' })).getByLabelText('Open')).toBeChecked();
  });
});

describe('review finding 3: the ID-change notice survives leaving Make a kit and names the printed ID', () => {
  it('notice persists across navigation and keeps the original baseline ID', () => {
    window.location.hash = '#/kit';
    render(<App />);
    fireEvent.change(screen.getByLabelText('Question 3'), { target: { value: 'Water bottle requested?' } });
    expect(screen.getByText(/This changes the hole mapping/)).toBeInTheDocument();
    go('#/sort');
    go('#/kit');
    expect(screen.getByText(/This changes the hole mapping/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Question 4'), { target: { value: 'Phone charging requested?' } });
    expect(screen.getByText(/This changes the hole mapping/)).toHaveTextContent(`Cards printed as ${DEMO_KIT.kitId} keep the ${DEMO_KIT.kitId} mapping.`);
  });
});

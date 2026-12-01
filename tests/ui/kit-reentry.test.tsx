// @vitest-environment jsdom
// S13–S15 component tests: kit editor, re-entry (with E4 ambiguity), session persistence and export.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../../src/ui/App';
import { SessionProvider, initialSession, sessionReducer } from '../../src/state/session';
import { ReconcileView } from '../../src/ui/reentry/ReconcileView';
import { DEMO_KIT } from '../../src/model/data/demo';
import { makeKit } from '../../src/model/kitId';

beforeEach(() => { window.location.hash = '#/kit'; });
afterEach(() => cleanup());

const go = (hash: string) => act(() => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')); });

describe('kit editor', () => {
  it('starts with the cooling-center example and the demo-compatible ID', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Make a kit' })).toBeInTheDocument();
    expect(screen.getByLabelText('Question 1')).toHaveValue('Ride requested?');
    expect(document.querySelector('.kit-id')).toHaveTextContent(DEMO_KIT.kitId);
    expect(screen.getByText('Saved in this tab until you close or refresh it.', { exact: false })).toBeInTheDocument();
  });

  it('a title edit keeps the ID; a label edit or reorder shows the ID-change notice', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/Kit title/), { target: { value: 'Another title' } });
    expect(screen.queryByText(/This changes the hole mapping/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Move question 2 up' }));
    expect(screen.getByText(/This changes the hole mapping/)).toHaveTextContent(`Cards printed as ${DEMO_KIT.kitId} keep the ${DEMO_KIT.kitId} mapping.`);
    fireEvent.click(screen.getByRole('button', { name: 'Move question 1 down' }));
    expect(screen.queryByText(/This changes the hole mapping/)).toBeNull();
    fireEvent.change(screen.getByLabelText('Question 3'), { target: { value: 'Water bottle requested?' } });
    expect(screen.getByText(/This changes the hole mapping/)).toBeInTheDocument();
  });

  it('empty, duplicate and over-long labels block printing with specific messages', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Question 2'), { target: { value: 'ride REQUESTED?' } });
    expect(screen.getByText(/Question 2 repeats question 1\./)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Question 3'), { target: { value: '' } });
    expect(screen.getByText(/Question 3 is empty\./)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Question 4'), { target: { value: 'x'.repeat(50) } });
    expect(screen.getByText(/Question 4 is 50 characters/)).toBeInTheDocument();
    expect(screen.getByText(/Printing is blocked/)).toBeInTheDocument();
    expect(document.querySelector('a[href*="kit=draft"]')).toBeNull();
  });

  it('blank kit, add and remove; at most 8 questions', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Start a blank kit' }));
    expect(screen.getByLabelText('Question 1')).toHaveValue('');
    const add = screen.getByRole('button', { name: 'Add question' });
    for (let i = 0; i < 9; i++) fireEvent.click(add);
    expect(screen.getAllByLabelText(/^Question \d$/)).toHaveLength(8);
    expect(add).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Remove question 8' }));
    expect(screen.getAllByLabelText(/^Question \d$/)).toHaveLength(7);
  });
});

describe('re-entry', () => {
  const openSample = () => {
    go('#/reconcile');
    fireEvent.click(screen.getByRole('button', { name: 'Try the sample card' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start record' }));
  };
  const choose = (group: string, label: string) => fireEvent.click(within(screen.getByRole('radiogroup', { name: group })).getByLabelText(label));

  it('the sample card: observations and answers are separate groups; save blocked until all recorded; contradiction text; acknowledgement keeps both', () => {
    render(<App />);
    openSample();
    expect(screen.getByRole('group', { name: 'What the card shows (observed cuts)' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'What the volunteer wrote (written answers)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save record' })).toHaveAttribute('aria-disabled', 'true');
    ['Open', 'Intact (closed)', 'Intact (closed)', 'Open'].forEach((v, i) => choose(`Hole ${i + 1}`, v));
    choose('Answer 1 Ride requested?', 'Yes');
    choose('Answer 2 Interpreter requested?', 'Yes');
    choose('Answer 3 Water refill requested?', 'No');
    expect(screen.getByText('1 item not recorded. Choose Unknown if the answer is blank or unreadable.')).toBeInTheDocument();
    choose('Answer 4 Device charging requested?', 'Yes');
    expect(screen.getByText('Hole 2 is closed. The written answer is Yes.', { exact: false })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Acknowledge hole 2' }));
    expect(screen.getByText(/Acknowledged\. Both observations are kept as recorded\./)).toBeInTheDocument();
    expect(within(screen.getByRole('radiogroup', { name: 'Hole 2' })).getByLabelText('Intact (closed)')).toBeChecked();
    expect(within(screen.getByRole('radiogroup', { name: 'Answer 2 Interpreter requested?' })).getByLabelText('Yes')).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
    expect(screen.getByText('Saved card RC3.')).toBeInTheDocument();
    expect(screen.getByText('1 contradiction, acknowledged')).toBeInTheDocument();
  });

  it('re-entering an existing ID opens a choice and replaces nothing', () => {
    render(<App />);
    openSample();
    ['Open', 'Intact (closed)', 'Intact (closed)', 'Open'].forEach((v, i) => choose(`Hole ${i + 1}`, v));
    ['Answer 1 Ride requested?', 'Answer 2 Interpreter requested?', 'Answer 3 Water refill requested?', 'Answer 4 Device charging requested?'].forEach((g) => choose(g, 'No'));
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
    fireEvent.change(screen.getByLabelText(/Card ID \(1–6/), { target: { value: 'rc3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start record' }));
    const dlg = screen.getByRole('alertdialog');
    expect(dlg).toHaveTextContent('Card RC3 already exists');
    expect(dlg).toHaveTextContent('Nothing has been replaced.');
    fireEvent.click(within(dlg).getByRole('button', { name: 'Open existing record' }));
    expect(screen.getByRole('heading', { name: /Card RC3 \(editing\)/ })).toBeInTheDocument();
    expect(screen.getByText(/Records in this tab \(1\)/)).toBeInTheDocument();
  });

  it('E4: two known kits sharing a short ID pause re-entry; "I can\'t tell" saves an unresolved record with the explanation', () => {
    const impostor = { ...makeKit('Other center', [{ position: 1, label: 'Blanket requested?', short: 'Blanket' }], 'F1', 'custom'), kitId: DEMO_KIT.kitId };
    const initial = sessionReducer(initialSession(), { type: 'REGISTER_KIT', kit: impostor });
    window.location.hash = '#/reconcile';
    render(<SessionProvider initial={initial}><ReconcileView /></SessionProvider>);
    fireEvent.change(screen.getByLabelText('Kit ID (XXX-XXX)'), { target: { value: DEMO_KIT.kitId.toLowerCase() } });
    fireEvent.click(screen.getByRole('button', { name: 'Find kit' }));
    const pause = screen.getByRole('alertdialog');
    expect(pause).toHaveTextContent(`Two known kits share ID ${DEMO_KIT.kitId}. Re-entry is paused.`);
    expect(screen.queryByRole('heading', { name: '2 · Card ID' })).toBeNull();
    fireEvent.click(within(pause).getByLabelText("I can't tell"));
    fireEvent.click(within(pause).getByRole('button', { name: 'Continue' }));
    expect(screen.getAllByText(/Kit unresolved: two known kits share ID/).length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText(/Card ID \(1–6/), { target: { value: 'U1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start record' }));
    expect(screen.getAllByRole('radiogroup', { name: /^Hole / })).toHaveLength(4);
    for (let i = 1; i <= 4; i++) {
      fireEvent.click(within(screen.getByRole('radiogroup', { name: `Hole ${i}` })).getByLabelText('Intact (closed)'));
      fireEvent.click(within(screen.getByRole('radiogroup', { name: `Answer Question ${i}` })).getByLabelText('Yes'));
    }
    expect(screen.queryByText(/is closed\. The written answer is Yes/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
    expect(screen.getByText('Saved card U1 as unresolved.')).toBeInTheDocument();
    expect(screen.getByText('Kit unresolved')).toBeInTheDocument();
  });
});

describe('session memory and export', () => {
  it('work survives switching views; beforeunload only while dirty; export clears it until the next edit', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');
    const beforeunloadAdds = () => add.mock.calls.filter((c) => c[0] === 'beforeunload').length;
    window.URL.createObjectURL = vi.fn(() => 'blob:x');
    window.URL.revokeObjectURL = vi.fn();
    render(<App />);
    expect(beforeunloadAdds()).toBe(0);
    fireEvent.change(screen.getByLabelText(/Kit title/), { target: { value: 'Night shift kit' } });
    expect(beforeunloadAdds()).toBe(1);
    expect(screen.getByText('Unexported changes.')).toBeInTheDocument();
    go('#/sort');
    expect(screen.getByRole('heading', { level: 1, name: 'Who requested a ride and an interpreter?' })).toBeInTheDocument();
    go('#/kit');
    expect(screen.getByLabelText(/Kit title/)).toHaveValue('Night shift kit');
    fireEvent.click(screen.getByRole('button', { name: 'Export (JSON)' }));
    expect(screen.queryByText('Unexported changes.')).toBeNull();
    expect(remove.mock.calls.some((c) => c[0] === 'beforeunload')).toBe(true);
    fireEvent.change(screen.getByLabelText(/Kit title/), { target: { value: 'Night shift kit 2' } });
    expect(screen.getByText('Unexported changes.')).toBeInTheDocument();
    expect(beforeunloadAdds()).toBe(2);
    add.mockRestore(); remove.mockRestore();
  });
});

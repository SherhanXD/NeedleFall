// @vitest-environment jsdom
// Main Kiro evidence: a real 30-bit short-ID collision found by the read-only reviewer (docs/kiro-evidence.md).
// "Blanket 1157 requested?" and "Blanket 113772 requested?" both print as kit 5N9-N57 but are different kits.
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { SessionProvider, initialSession, sessionReducer } from '../../src/state/session';
import { ReconcileView } from '../../src/ui/reentry/ReconcileView';
import { makeKit } from '../../src/model/kitId';
import { buildExport } from '../../src/io/exportFile';
import { DEMO_KIT } from '../../src/model/data/demo';

afterEach(() => cleanup());

const kitA = makeKit('Shelter A', [{ position: 1, label: 'Blanket 1157 requested?', short: 'Blanket' }], 'F1', 'custom');
const kitB = makeKit('Shelter B', [{ position: 1, label: 'Blanket 113772 requested?', short: 'Blanket' }], 'F1', 'custom');

describe('collision 5N9-N57 (regression)', () => {
  it('the two real kits share the printed ID and differ in kit key', () => {
    expect(kitA.kitId).toBe('5N9-N57');
    expect(kitB.kitId).toBe('5N9-N57');
    expect(kitA.kitKey).not.toBe(kitB.kitKey);
  });

  it('re-entry pauses, shows both legends, never offers a kit-A record as existing under kit B, and saves under B', () => {
    let s = sessionReducer(initialSession(), { type: 'REGISTER_KIT', kit: kitA });
    s = sessionReducer(s, { type: 'REGISTER_KIT', kit: kitB });
    s = sessionReducer(s, { type: 'SAVE_RECORD', record: { cardId: 'C1', kitId: kitA.kitId, kitKey: kitA.kitKey, written: ['yes'], holes: ['open'], acks: [], origin: 'custom' }, replaceIndex: null });
    render(<SessionProvider initial={s}><ReconcileView /></SessionProvider>);

    fireEvent.change(screen.getByLabelText('Kit ID (XXX-XXX)'), { target: { value: '5n9-n57' } });
    fireEvent.click(screen.getByRole('button', { name: 'Find kit' }));
    const pause = screen.getByRole('alertdialog');
    expect(pause).toHaveTextContent('Two known kits share ID 5N9-N57. Re-entry is paused.');
    expect(pause).toHaveTextContent('1 Blanket 1157 requested?');
    expect(pause).toHaveTextContent('1 Blanket 113772 requested?');
    expect(screen.queryByRole('heading', { name: '2 · Card ID' })).toBeNull();

    fireEvent.click(within(pause).getByLabelText(/Blanket 113772 requested\?/));
    fireEvent.click(within(pause).getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('status')).toHaveTextContent('Kit 5N9-N57 · Shelter B');

    fireEvent.change(screen.getByLabelText(/Card ID \(1–6/), { target: { value: 'C1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start record' }));
    expect(screen.queryByRole('button', { name: 'Open existing record' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Save record' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'Hole 1' })).getByLabelText('Intact (closed)'));
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'Answer 1 Blanket 113772 requested?' })).getByLabelText('No'));
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
    expect(screen.getByText('Saved card C1.')).toBeInTheDocument();
    expect(screen.getByText(/Records in this tab \(2\)/)).toBeInTheDocument();
  });

  it('"I can\'t tell" saves an unresolved record, and the export keeps both candidate kits', () => {
    const s = sessionReducer(sessionReducer(initialSession(), { type: 'REGISTER_KIT', kit: kitA }), { type: 'REGISTER_KIT', kit: kitB });
    render(<SessionProvider initial={s}><ReconcileView /></SessionProvider>);
    fireEvent.change(screen.getByLabelText('Kit ID (XXX-XXX)'), { target: { value: '5N9-N57' } });
    fireEvent.click(screen.getByRole('button', { name: 'Find kit' }));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByLabelText("I can't tell"));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Continue' }));
    expect(screen.getAllByText('Kit unresolved: two known kits share ID 5N9-N57. Compare the hole-number legend and the format code printed on the card with the kits listed, then edit this record.').length).toBeGreaterThan(0);

    const file = buildExport([DEMO_KIT, kitA, kitB], [{ cardId: 'U9', kitId: '5N9-N57', kitKey: null, written: ['yes'], holes: ['intact'], acks: [], origin: 'custom' }], { rodMm: null, punchMm: 6.35, observed: {} });
    expect(file.records[0]).toMatchObject({ cardId: 'U9', unresolved: true, kitKey: null });
    expect(file.kits.filter((k) => k.kitId === '5N9-N57').map((k) => k.questions[0].label).sort()).toEqual(['Blanket 113772 requested?', 'Blanket 1157 requested?']);
  });
});

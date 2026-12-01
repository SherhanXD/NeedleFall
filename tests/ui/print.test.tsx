// @vitest-environment jsdom
// Every print route renders; every sheet carries the kit ID, format and legend; worksheets have no pre-filled results.
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SessionProvider } from '../../src/state/session';
import { PRINT_DOCS, PrintRoute } from '../../src/print/PrintRoute';
import { DEMO_KIT } from '../../src/model/data/demo';

function renderDoc(slug: string, qs = '') {
  return render(<SessionProvider><PrintRoute doc={slug} query={new URLSearchParams(qs)} /></SessionProvider>);
}

describe('print routes', () => {
  for (const d of PRINT_DOCS) {
    it(`${d.slug}: renders sheets with kit ID, format, legend and page numbers`, () => {
      const { container, unmount } = renderDoc(d.slug);
      const sheets = container.querySelectorAll('section.sheet');
      expect(sheets.length).toBeGreaterThan(0);
      sheets.forEach((s, i) => {
        expect(s.querySelector('.sheet-head')!.textContent).toContain(`KIT ${DEMO_KIT.kitId} · ${DEMO_KIT.formatVersion}`);
        expect(s.querySelector('.sheet-legend')!.textContent).toContain('1 Ride requested?');
        expect(s.querySelector('.sheet-legend')!.textContent).toContain('4 Device charging requested?');
        expect(s.querySelector('.sheet-foot')!.textContent).toContain(`Page ${i + 1} of ${sheets.length}`);
        expect(s.querySelector('.sheet-foot')!.textContent).toContain('physical performance unverified');
        expect((s as HTMLElement).style.width).toMatch(/mm$/);
      });
      expect(container.querySelector('style')!.textContent).toContain(`size: letter ${d.orientation}`);
      unmount();
    });
  }

  it('blank cards: every card shows the kit line and the full numbered legend', () => {
    const { container } = renderDoc('cards', 'sheets=2');
    const cards = container.querySelectorAll('.card-cell');
    expect(cards).toHaveLength(8);
    cards.forEach((c) => {
      expect(c.textContent).toContain(`KIT ${DEMO_KIT.kitId} · F1`);
      const text = c.textContent!.replace(/\s+/g, '');
      for (const q of DEMO_KIT.questions) expect(text).toContain(`${q.position}${q.label.replace(/\s+/g, '')}`);
    });
  });

  it('calibration shows the 100% instruction, bench-check and template-width labels', () => {
    renderDoc('calibration');
    expect(screen.getAllByText(/PRINT AT ACTUAL SIZE \/ 100%/).length).toBeGreaterThan(0);
    expect(screen.getByText(/provisional bench check/)).toBeInTheDocument();
    expect(screen.getByText(/NOTCH-WIDTH LADDER \(template widths\)/)).toBeInTheDocument();
    expect(screen.getByText('Enter your rod diameter to check fit.')).toBeInTheDocument();
  });

  it('volunteer worksheet: 8 runs in 4 pairs, alternating first method, and every result cell empty', () => {
    const { container } = renderDoc('volunteer');
    const runTable = container.querySelectorAll('section.sheet')[1].querySelectorAll('table')[0];
    const rows = [...runTable.querySelectorAll('tbody tr')];
    expect(rows).toHaveLength(8);
    expect(rows.map((r) => r.children[2].textContent)).toEqual(['Rods', 'Table', 'Table', 'Rods', 'Rods', 'Table', 'Table', 'Rods']);
    for (const r of rows) for (const td of [...r.children].slice(3)) expect(td.textContent).toBe('');
    const checkRows = container.querySelectorAll('section.sheet')[1].querySelectorAll('table')[1].querySelectorAll('tbody tr');
    checkRows.forEach((r) => [...r.children].slice(1).forEach((td) => expect(td.textContent).toBe('')));
  });

  it('A/B/C trial sheet leaves the observed cells empty', () => {
    const { container } = renderDoc('abc-trial');
    container.querySelectorAll('tbody tr').forEach((r) => [...r.children].slice(2).forEach((td) => expect(td.textContent).toBe('')));
  });
});

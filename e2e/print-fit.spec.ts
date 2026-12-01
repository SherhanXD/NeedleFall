// Print fit (S18, R5): in print media, each sheet is an exact US Letter page, no content leaves its body box
// or reaches the footer, every rendered colour is greyscale (monochrome-safe), and every sheet carries the
// same kit ID in its header.
import { expect, test } from '@playwright/test';

export const PRINT_ROUTES = ['first-test', 'calibration', 'cards', 'example', 'notching', 'sorting', 'review', 'records', 'answers', 'abc-trial', 'volunteer'];
const MM = 96 / 25.4;

for (const doc of PRINT_ROUTES) {
  test(`print fit: ${doc}`, async ({ page }) => {
    await page.emulateMedia({ media: 'print' });
    await page.goto(`#/print/${doc}`);
    await page.waitForSelector('section.sheet');
    await expect(page.locator('.print-toolbar')).toBeHidden();
    const sheets = await page.$$eval('section.sheet', (els) => els.map((s) => {
      const body = s.querySelector('.sheet-body') as HTMLElement;
      const foot = s.querySelector('.sheet-foot') as HTMLElement;
      const r = s.getBoundingClientRect();
      const b = body.getBoundingClientRect();
      let maxBottom = 0, maxRight = 0;
      const colours = new Set<string>();
      const grey = (c: string) => {
        const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
        if (!m) return true; // 'none', named or url() paints are not colour fills
        if (m[4] !== undefined && Number(m[4]) === 0) return true; // fully transparent
        const [rr, gg, bb] = [Number(m[1]), Number(m[2]), Number(m[3])];
        return Math.max(rr, gg, bb) - Math.min(rr, gg, bb) <= 8;
      };
      s.querySelectorAll('*').forEach((el) => {
        const e = el.getBoundingClientRect();
        if (e.width > 0 || e.height > 0) {
          if (body.contains(el)) { maxBottom = Math.max(maxBottom, e.bottom); maxRight = Math.max(maxRight, e.right); }
        }
        const cs = getComputedStyle(el);
        for (const c of [cs.color, cs.fill, cs.stroke, cs.backgroundColor, cs.borderTopColor]) if (!grey(c)) colours.add(`${el.tagName}:${c}`);
      });
      return {
        w: r.width, h: r.height, bodyBottom: b.bottom, bodyRight: b.right, maxBottom, maxRight,
        footTop: foot.getBoundingClientRect().top, colours: [...colours].slice(0, 5),
        kit: (s.querySelector('.sheet-head .mono')?.textContent ?? '').trim(),
      };
    }));
    expect(sheets.length).toBeGreaterThan(0);
    for (const [i, s] of sheets.entries()) {
      expect(Math.round(Math.min(s.w, s.h) / MM)).toBe(216);
      expect(Math.round(Math.max(s.w, s.h) / MM)).toBe(279);
      expect(s.maxBottom, `${doc} sheet ${i + 1} content bottom vs body box`).toBeLessThanOrEqual(s.bodyBottom + 1);
      expect(s.maxBottom, `${doc} sheet ${i + 1} content reaches the footer`).toBeLessThan(s.footTop);
      expect(s.maxRight, `${doc} sheet ${i + 1} content right edge`).toBeLessThanOrEqual(s.bodyRight + 1);
      expect(s.colours, `${doc} sheet ${i + 1} non-grey colours in print`).toEqual([]);
      expect(s.kit).toBe(sheets[0].kit);
      expect(s.kit).toMatch(/^KIT [0-9A-Z]{3}-[0-9A-Z]{3} · F1$/);
    }
  });
}

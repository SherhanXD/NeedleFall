// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { App } from '../../src/ui/App';

describe('app shell', () => {
  it('has exactly three navigation items', () => {
    window.location.hash = '#/sort';
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual(['Sort deck', 'Make a kit', 'Reconcile']);
  });
});

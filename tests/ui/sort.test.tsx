// @vitest-environment jsdom
// S10–S12 component tests (design §17.5), with fake timers for the lift steps.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../../src/ui/App';

const lift = () => fireEvent.click(screen.getByRole('button', { name: /Lift the deck|Lifting…/ }));
const finish = () => { for (let i = 0; i < 4; i++) act(() => { vi.advanceTimersByTime(700); }); };
const status = () => document.querySelector('[role="status"]')!.textContent;
const setReducedMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } })) as unknown as typeof window.matchMedia;
};

beforeEach(() => { vi.useFakeTimers(); window.location.hash = '#/sort'; setReducedMotion(false); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('first twenty seconds', () => {
  it('opens on the table with the question, two rods, 30 cards and 2 set aside', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Who requested a ride and an interpreter?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove the Ride rod' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove the Interpreter rod' })).toBeInTheDocument();
    expect(screen.getByText('Not lifted yet.')).toBeInTheDocument();
    expect(screen.getByText('2 set aside for review', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /deck of 30 cards seen from the front/ })).toBeInTheDocument();
  });

  it('the first click lifts: 4 of 30 matched, 2 set aside nearby, one announcement, 4 tiles', () => {
    render(<App />);
    lift();
    expect(screen.getByRole('button', { name: 'Lifting…' })).toHaveAttribute('aria-disabled', 'true');
    expect(status()).toBe('');
    finish();
    const slip = screen.getByRole('region', { name: 'Result' });
    expect(within(slip).getByText('4 of 30 cards matched.')).toBeInTheDocument();
    expect(within(slip).getByText('2 set aside for review', { exact: false })).toBeInTheDocument();
    expect(status()).toBe('4 of 30 cards matched. 2 set aside for review.');
    expect(screen.getAllByRole('button', { name: /^Inspect card .*, released$/ })).toHaveLength(4);
    expect(screen.getByText('Held by the Interpreter rod')).toBeInTheDocument();
  });

  it('five rapid clicks produce one lift', () => {
    render(<App />);
    for (let i = 0; i < 5; i++) lift();
    finish();
    expect(screen.getAllByRole('button', { name: /, released$/ })).toHaveLength(4);
    expect(status()).toBe('4 of 30 cards matched. 2 set aside for review.');
  });

  it('removing the Interpreter rod clears the count at once; lifting again shows the Ride result', () => {
    render(<App />);
    lift(); finish();
    fireEvent.click(screen.getByRole('button', { name: 'Remove the Interpreter rod' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Who requested a ride?' })).toBeInTheDocument();
    expect(screen.queryByText(/of 30 cards matched/)).toBeNull();
    expect(screen.getByText('The question changed. Lift the deck to see who matches.')).toBeInTheDocument();
    expect(status()).toBe('');
    lift(); finish();
    expect(screen.getByText('11 of 30 cards matched.')).toBeInTheDocument();
  });

  it('with no rods, Lift is unavailable and the view explains how to begin', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove the Ride rod' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove the Interpreter rod' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Insert a rod to begin.' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lift the deck' })).toHaveAttribute('aria-disabled', 'true');
    lift(); finish();
    expect(screen.queryByText(/cards matched/)).toBeNull();
  });

  it('picking a third question asks which rod to replace', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Change the question' }));
    fireEvent.click(screen.getByRole('button', { name: /Water refill requested\?/ }));
    const prompt = screen.getByRole('alertdialog');
    expect(within(prompt).getByText(/Which rod should Water replace\?/)).toBeInTheDocument();
    fireEvent.click(within(prompt).getByRole('button', { name: 'Replace the Interpreter rod' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Who requested a ride and a water refill?' })).toBeInTheDocument();
  });

  it('Reset mid-lift restores the opening state', () => {
    render(<App />);
    lift();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    finish();
    expect(screen.getByText('Not lifted yet.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Who requested a ride and an interpreter?' })).toBeInTheDocument();
  });

  it('reduced motion shows the final state without waiting for travel', () => {
    setReducedMotion(true);
    render(<App />);
    lift();
    for (let i = 0; i < 3; i++) act(() => { vi.advanceTimersByTime(0); });
    expect(screen.getByText('4 of 30 cards matched.')).toBeInTheDocument();
  });

  it('Check result reports agreement for the clean deck', () => {
    render(<App />);
    lift(); finish();
    fireEvent.click(screen.getByRole('button', { name: 'Check result' }));
    expect(screen.getByText(/Physical and written results agree for all/)).toHaveTextContent('Physical and written results agree for all 30 cards.');
  });
});

describe('inspection', () => {
  it('opens from a tile, shows released text, and returns focus to the tile on Escape', () => {
    render(<App />);
    lift(); finish();
    const tile = screen.getAllByRole('button', { name: /, released$/ })[0];
    tile.focus();
    fireEvent.click(tile);
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(within(dialog).getByText('Released: holes 1 and 2 are open.')).toBeInTheDocument();
    expect(within(dialog).getAllByText(/Hole 1, Ride: open notch\. Written answer: Yes\./).length).toBe(1);
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { hidden: true })).toBeNull();
    expect(document.activeElement).toBe(screen.getAllByRole('button', { name: /, released$/ })[0]);
    expect(screen.getByText('4 of 30 cards matched.')).toBeInTheDocument();
  });

  it('a held card names the rod that held it', () => {
    render(<App />);
    lift(); finish();
    fireEvent.click(screen.getByText('Held by the Interpreter rod'));
    const chip = screen.getAllByRole('button', { name: /held by the interpreter rod$/i })[0];
    fireEvent.click(chip);
    expect(within(screen.getByRole('dialog', { hidden: true })).getByText('Held by the Interpreter rod (hole 2 is intact).')).toBeInTheDocument();
  });

  it('a review-tray card shows its reason', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /, set aside$/ })[0]);
    expect(within(screen.getByRole('dialog', { hidden: true })).getByText(/Set aside for review: Question 2 has no written answer\./)).toBeInTheDocument();
  });
});

describe('A/B/C deck and practice', () => {
  it('A/B/C two-rod lift gives the exact sentence', () => {
    window.location.hash = '#/sort?deck=abc';
    render(<App />);
    lift(); finish();
    expect(screen.getByRole('img', { name: /A was released\. B was held by the Interpreter rod\. C was held by the Ride rod\./ })).toBeInTheDocument();
  });

  it('practice: prediction gate, PC4 held, explanation on inspection, missed in check, return to the demo', () => {
    window.location.hash = '#/sort?deck=practice';
    render(<App />);
    expect(screen.getByText(/Will this card fall\?/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lift the deck' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByText(/never cut hole 1/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, it will fall' }));
    lift(); finish();
    expect(screen.getByText(/You predicted it would fall\./)).toHaveTextContent('stayed on the rod.');
    fireEvent.click(screen.getByText('Held by the Ride rod'));
    fireEvent.click(screen.getByRole('button', { name: 'Inspect card PC4, held by the ride rod' }));
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(within(dialog).getByText('The volunteer wrote Yes for Ride but never cut hole 1, so the rod still holds the card.')).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Check result' }));
    expect(screen.getByText('PC4 was held by the Ride rod, but the written answer is Yes.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '← Back to the demo deck' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Who requested a ride and an interpreter?' })).toBeInTheDocument();
    expect(screen.getByText('Not lifted yet.')).toBeInTheDocument();
  });
});

// Small SVG helpers shared by print documents. All units are mm (1 SVG unit = 1 mm at 100%).
import type { ReactNode } from 'react';

export function MmSvg({ w, h, children, label, viewBox }: { w: number; h: number; children: ReactNode; label?: string; viewBox?: string }) {
  return (
    <svg
      className="mm-svg"
      width={`${w}mm`}
      height={`${h}mm`}
      viewBox={viewBox ?? `0 0 ${w} ${h}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {children}
    </svg>
  );
}

export function T({ x, y, s = 2.6, w, anchor, mono, children }: { x: number; y: number; s?: number; w?: 'bold'; anchor?: 'start' | 'middle' | 'end'; mono?: boolean; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={s} fontWeight={w === 'bold' ? 600 : 400} textAnchor={anchor ?? 'start'} className={mono ? 'svg-mono' : 'svg-text'} fill="#000" style={{ whiteSpace: 'pre' }}>
      {children}
    </text>
  );
}

/** A tick box drawn as a stroke (survives monochrome / no-background printing). */
export function TickBox({ x, y, size = 3 }: { x: number; y: number; size?: number }) {
  return <rect x={x} y={y - size + 0.4} width={size} height={size} fill="none" stroke="#000" strokeWidth={0.25} />;
}

export function Cross({ x, y, r = 1 }: { x: number; y: number; r?: number }) {
  return (
    <g stroke="#000" strokeWidth={0.15}>
      <line x1={x - r} y1={y} x2={x + r} y2={y} />
      <line x1={x} y1={y - r} x2={x} y2={y + r} />
    </g>
  );
}

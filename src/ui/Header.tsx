import { navigate } from './router';

const NAV = [
  { path: '/sort', label: 'Sort deck' },
  { path: '/kit', label: 'Make a kit' },
  { path: '/reconcile', label: 'Reconcile' },
] as const;

export function Header({ current }: { current: string }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-name">Needlefall</span>
        <span className="brand-note">Experimental backup</span>
      </div>
      <nav aria-label="Main">
        <ul className="nav-list">
          {NAV.map((n) => (
            <li key={n.path}>
              <a
                href={`#${n.path}`}
                aria-current={current === n.path ? 'page' : undefined}
                onClick={(e) => { e.preventDefault(); navigate(n.path); }}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

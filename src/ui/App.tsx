import { Header } from './Header';
import { useRoute } from './router';
import { SessionProvider } from '../state/session';
import { PrintRoute } from '../print/PrintRoute';
import { SortView } from './sort/SortView';
import { KitView } from './kit/KitView';
import { ReconcileView } from './reentry/ReconcileView';

export function App() {
  return (
    <SessionProvider>
      <Routed />
    </SessionProvider>
  );
}

function Routed() {
  const route = useRoute();
  if (route.path.startsWith('/print/')) return <PrintRoute doc={route.path.slice('/print/'.length)} query={route.query} />;
  const path = ['/sort', '/kit', '/reconcile'].includes(route.path) ? route.path : '/sort';
  return (
    <div className="app">
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}
      >
        Skip to content
      </a>
      <Header current={path} />
      <main id="main" tabIndex={-1}>
        {path === '/sort' && <SortView query={route.query} />}
        {path === '/kit' && <KitView />}
        {path === '/reconcile' && <ReconcileView />}
      </main>
    </div>
  );
}

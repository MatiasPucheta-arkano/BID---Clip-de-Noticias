import { useEffect } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { usePersistentState } from '@/hooks';
import Layout, { CONFIG_NAV, MAIN_NAV, type PageKey } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common';
import CountriesPage from './pages/CountriesPage';
import GroupsPage from './pages/GroupsPage';
import SourcesPage from './pages/SourcesPage';
import UsersPage from './pages/UsersPage';
import HomePage from './pages/HomePage';
import HistoryPage from './pages/HistoryPage';
import ReviewPage from './pages/ReviewPage';
import ExecutionsPage from './pages/ExecutionsPage';

function Routes({ page }: { page: PageKey }) {
  const { role, country } = useApp();
  const item = [...MAIN_NAV, ...CONFIG_NAV].find((i) => i.key === page);
  if (!item?.roles.includes(role)) return <PageHeader title="Sin acceso" subtitle="No tenés permisos para ver esta sección." />;
  // Las pantallas por país se remontan al cambiar el país del encabezado.
  const key = country?.id ?? 'none';
  switch (page) {
    case 'countries': return <CountriesPage />;
    case 'sources': return <SourcesPage key={key} />;
    case 'groups': return <GroupsPage key={key} />;
    case 'users': return <UsersPage key={key} />;
    case 'home': return <HomePage key={key} />;
    case 'history': return <HistoryPage key={key} />;
    case 'review': return <ReviewPage key={key} />;
    case 'executions': return <ExecutionsPage key={key} />;
    default: return null;
  }
}

function Shell() {
  const [page, setPage] = usePersistentState<PageKey>('page', 'home');
  const { role } = useApp();
  useEffect(() => {
    const item = [...MAIN_NAV, ...CONFIG_NAV].find((i) => i.key === page);
    if (!item?.roles.includes(role)) setPage('home');
  }, [role, page]);
  return (
    <Layout page={page} onNavigate={setPage}>
      <Routes page={page} />
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

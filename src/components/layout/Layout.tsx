import type { ReactNode } from 'react';
import logo from '@/assets/idb-group-logo.png';
import { useApp } from '@/context/AppContext';
import type { Role } from '@/models';

export type PageKey = 'home' | 'history' | 'review' | 'executions' | 'countries' | 'sources' | 'groups' | 'users';

interface NavItem {
  key: PageKey;
  label: string;
  roles: Role[];
}

const ALL: Role[] = ['Admin', 'Reviewer', 'User'];
export const MAIN_NAV: NavItem[] = [
  { key: 'home', label: 'Inicio', roles: ALL },
  { key: 'history', label: 'Histórico', roles: ALL },
  { key: 'review', label: 'Revisión', roles: ['Admin', 'Reviewer'] },
  { key: 'executions', label: 'Ejecuciones', roles: ALL },
];
export const CONFIG_NAV: NavItem[] = [
  { key: 'countries', label: 'Países', roles: ['Admin'] },
  { key: 'sources', label: 'Fuentes', roles: ['Admin'] },
  { key: 'groups', label: 'Grupos', roles: ['Admin'] },
  { key: 'users', label: 'Usuarios', roles: ['Admin'] },
];

interface Props {
  page: PageKey;
  onNavigate: (p: PageKey) => void;
}

export default function Layout({ page, onNavigate, children }: Props & { children: ReactNode }) {
  const { role, users, currentUser, setCurrentUserId, countries, country, setCountryId } = useApp();
  const visible = (items: NavItem[]) => items.filter((i) => i.roles.includes(role));
  const main = visible(MAIN_NAV);
  const config = visible(CONFIG_NAV);

  const inConfig = CONFIG_NAV.some((i) => i.key === page);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <img className="topbar-logo" src={logo} alt="IDB Group" />
          <span className="brand-name">Clip de Noticias</span>
        </div>
        <nav className="topnav" aria-label="Principal">
          {main.map((i) => (
            <button key={i.key} type="button" className={`topnav-item${page === i.key ? ' topnav-active' : ''}`} aria-current={page === i.key ? 'page' : undefined} onClick={() => onNavigate(i.key)}>
              {i.label}
            </button>
          ))}
          {config.length > 0 && (
            <button type="button" className={`topnav-item${inConfig ? ' topnav-active' : ''}`} aria-current={inConfig ? 'page' : undefined} onClick={() => onNavigate(config[0].key)}>
              Configuración
            </button>
          )}
        </nav>
        <div className="topbar-controls">
          <label className="inline-select">
            <span>País</span>
            <select value={country?.id ?? ''} onChange={(e) => setCountryId(e.target.value)}>
              {countries.map((c) => (
                <option key={c.id} value={c.id} disabled={!c.isActive}>{c.name}{c.isActive ? '' : ' (próximamente)'}</option>
              ))}
            </select>
          </label>
          <label className="inline-select" title="Solo para pruebas: el usuario final se tomará de Entra ID">
            <span>Vista como</span>
            <select value={currentUser?.id ?? ''} onChange={(e) => setCurrentUserId(e.target.value)}>
              {!currentUser && <option value="" disabled>Elegí un usuario</option>}
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.displayName} · {u.role === 'Reviewer' ? 'Revisor' : u.role === 'User' ? 'Usuario' : 'Admin'}</option>
              ))}
            </select>
          </label>
        </div>
      </header>
      <div className="body-row">
        {inConfig && (
          <aside className="subnav">
            <nav aria-label="Configuración">
              {config.map((i) => (
                <button key={i.key} type="button" className={`subnav-item${page === i.key ? ' subnav-active' : ''}`} onClick={() => onNavigate(i.key)}>
                  {i.label}
                </button>
              ))}
            </nav>
          </aside>
        )}
        <main className="content">{children}</main>
      </div>
    </div>
  );
}

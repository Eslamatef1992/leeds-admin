import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { setToken } from '../api';
import { useUi, UiToggles } from '../i18n';
import { useMe, clearMe } from '../me';

const links = [
  ['/', 'dashboard', '◧'],
  ['/products', 'products', '▦'],
  ['/downloads', 'downloads', '⇩'],
  ['/messages', 'messages', '✉'],
  ['/lists', 'lists', '☰', true],
  ['/home-page', 'home_page', '⌂', true],
  ['/banner', 'banner_page', '▭', true],
  ['/about-page', 'about_page', '❖', true],
  ['/contact-page', 'contact_page', '☏', true],
  ['/settings', 'settings', '⚙'],
  ['/admins', 'admins', '☺'],
];

export default function Layout() {
  const nav = useNavigate();
  const { t } = useUi();
  const me = useMe();
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span>Leeds</span><small>Ceramic · Admin</small></div>
        <nav>
          {links.filter(([, , , superOnly]) => !superOnly || me?.role === 'super').map(([to, key, icon]) => (
            <NavLink key={to} to={to} end={to === '/'}><i>{icon}</i>{t(key)}</NavLink>
          ))}
        </nav>
        <UiToggles />
        <button className="ghost logout" onClick={() => { setToken(null); clearMe(); nav('/login'); }}>{t('sign_out')}</button>
        <a className="powered" href="https://teknulugy.com" target="_blank" rel="noopener">{t('powered')} <b>Teknulugy</b></a>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}

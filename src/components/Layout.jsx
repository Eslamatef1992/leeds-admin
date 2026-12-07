import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { setToken } from '../api';

const links = [
  ['/', 'Dashboard', '◧'],
  ['/products', 'Products', '▦'],
  ['/downloads', 'Downloads', '⇩'],
  ['/messages', 'Messages', '✉'],
  ['/settings', 'Site settings', '⚙'],
  ['/admins', 'Admin users', '☺'],
];

export default function Layout() {
  const nav = useNavigate();
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span>Leeds</span><small>Ceramic · Admin</small></div>
        <nav>
          {links.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === '/'}><i>{icon}</i>{label}</NavLink>
          ))}
        </nav>
        <button className="ghost logout" onClick={() => { setToken(null); nav('/login'); }}>Sign out</button>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}

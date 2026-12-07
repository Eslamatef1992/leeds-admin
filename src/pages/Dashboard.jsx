import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/admin/stats').then(setS).catch((e) => setErr(e.message)); }, []);
  if (err) return <p className="error">{err}</p>;
  if (!s) return <p className="muted">Loading…</p>;
  const max = Math.max(1, ...s.byEffect.map((e) => e.count));
  return (
    <>
      <header className="page-head"><h1>Dashboard</h1><Link className="btn" to="/products/new">+ New product</Link></header>
      <div className="stats">
        <div className="stat"><b>{s.products.total}</b><span>Products</span></div>
        <div className="stat"><b>{s.products.published}</b><span>Published</span></div>
        <div className="stat"><b>{s.products.featured}</b><span>Featured on home</span></div>
        <div className="stat"><b>{s.downloads}</b><span>Downloads</span></div>
        <Link to="/messages" className="stat"><b>{s.messages.unread}</b><span>Unread messages</span></Link>
      </div>
      <section className="card">
        <h2>Products by effect</h2>
        {s.byEffect.map((e) => (
          <div key={e.label} className="bar-row">
            <span>{e.label || '—'}</span>
            <div className="bar"><i style={{ width: `${(e.count / max) * 100}%` }} /></div>
            <b>{e.count}</b>
          </div>
        ))}
      </section>
    </>
  );
}

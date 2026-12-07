import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUi } from '../i18n';
import { api } from '../api';

export default function Dashboard() {
  const { t } = useUi();
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/admin/stats').then(setS).catch((e) => setErr(e.message)); }, []);
  if (err) return <p className="error">{err}</p>;
  if (!s) return <p className="muted">{t('loading')}</p>;
  const max = Math.max(1, ...s.byEffect.map((e) => e.count));
  return (
    <>
      <header className="page-head"><h1>{t('dashboard')}</h1><Link className="btn" to="/products/new">{t('new_product')}</Link></header>
      <div className="stats">
        <div className="stat"><b>{s.products.total}</b><span>{t('products')}</span></div>
        <div className="stat"><b>{s.products.published}</b><span>{t('published')}</span></div>
        <div className="stat"><b>{s.products.featured}</b><span>{t('featured_home')}</span></div>
        <div className="stat"><b>{s.downloads}</b><span>{t('downloads')}</span></div>
        <Link to="/messages" className="stat"><b>{s.messages.unread}</b><span>{t('unread')}</span></Link>
      </div>
      <section className="card">
        <h2>{t('by_effect')}</h2>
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

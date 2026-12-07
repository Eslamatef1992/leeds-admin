import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUi } from '../i18n';
import { api, fileUrl } from '../api';

export default function Products() {
  const { t } = useUi();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [effect, setEffect] = useState('');
  const [status, setStatus] = useState('');
  const [err, setErr] = useState('');

  const load = () => api('/admin/products').then(setRows).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const effects = useMemo(() => [...new Set(rows.map((r) => r.effect).filter(Boolean))].sort(), [rows]);
  const list = rows.filter((r) => {
    const t = q.toLowerCase();
    const hit = !t || [r.code, r.model, r.color, r.size, r.factory, r.reference_code].some((v) => String(v || '').toLowerCase().includes(t));
    return hit && (!effect || r.effect === effect) && (!status || r.status === status);
  });

  const del = async (r) => {
    if (!confirm(t('confirm_delete', { x: `${r.code} ${r.model}` }))) return;
    try { await api(`/admin/products/${r.id}`, { method: 'DELETE' }); load(); } catch (e) { alert(e.message); }
  };
  const toggle = async (r, field, value) => {
    await api(`/admin/products/${r.id}`, { method: 'PUT', body: { [field]: value } });
    load();
  };

  return (
    <>
      <header className="page-head"><h1>{t('products')} <small>{list.length} / {rows.length}</small></h1><Link className="btn" to="/products/new">{t('new_product')}</Link></header>
      <div className="toolbar">
        <input placeholder={t('search_products')} value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={effect} onChange={(e) => setEffect(e.target.value)}>
          <option value="">{t('all_effects')}</option>{effects.map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t('any_status')}</option><option value="published">{t('published')}</option><option value="draft">{t('draft')}</option>
        </select>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="card table-wrap">
        <table>
          <thead><tr><th></th><th>{t('code')}</th><th>{t('model')}</th><th>{t('size')}</th><th>{t('colour')}</th><th>{t('finish')}</th><th>{t('effect')}</th><th>{t('factory')}</th><th>{t('featured')}</th><th>{t('status')}</th><th></th></tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <td><div className="thumb-cell">{r.cover_image ? <img className="thumb" src={fileUrl(r.cover_image)} alt="" /> : <span className="thumb empty" />}
                  {Number(r.image_count) > 0 && <span className="img-count" title={t('n_images', { n: r.image_count })}>{r.image_count}</span>}</div></td>
                <td><b>{r.code}</b></td><td>{r.model}</td><td>{r.size}</td><td>{r.color}</td><td>{r.finish}</td>
                <td>{r.effect}</td><td>{r.factory}</td>
                <td><input type="checkbox" checked={!!r.featured} onChange={(e) => toggle(r, 'featured', e.target.checked ? 1 : 0)} /></td>
                <td><button className={`pill ${r.status}`} onClick={() => toggle(r, 'status', r.status === 'published' ? 'draft' : 'published')}>{t(r.status)}</button></td>
                <td className="actions"><Link to={`/products/${r.id}`}>{t('edit')}</Link><button className="link danger" onClick={() => del(r)}>{t('delete')}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

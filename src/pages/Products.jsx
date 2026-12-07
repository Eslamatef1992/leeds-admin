import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fileUrl } from '../api';

export default function Products() {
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
    if (!confirm(`Delete ${r.code} ${r.model}? This cannot be undone.`)) return;
    try { await api(`/admin/products/${r.id}`, { method: 'DELETE' }); load(); } catch (e) { alert(e.message); }
  };
  const toggle = async (r, field, value) => {
    await api(`/admin/products/${r.id}`, { method: 'PUT', body: { [field]: value } });
    load();
  };

  return (
    <>
      <header className="page-head"><h1>Products <small>{list.length} / {rows.length}</small></h1><Link className="btn" to="/products/new">+ New product</Link></header>
      <div className="toolbar">
        <input placeholder="Search code, model, colour, size, factory…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={effect} onChange={(e) => setEffect(e.target.value)}>
          <option value="">All effects</option>{effects.map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option><option value="published">Published</option><option value="draft">Draft</option>
        </select>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="card table-wrap">
        <table>
          <thead><tr><th></th><th>Code</th><th>Model</th><th>Size</th><th>Colour</th><th>Finish</th><th>Effect</th><th>Factory</th><th>Featured</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <td>{r.cover_image ? <img className="thumb" src={fileUrl(r.cover_image)} alt="" /> : <span className="thumb empty" />}</td>
                <td><b>{r.code}</b></td><td>{r.model}</td><td>{r.size}</td><td>{r.color}</td><td>{r.finish}</td>
                <td>{r.effect}</td><td>{r.factory}</td>
                <td><input type="checkbox" checked={!!r.featured} onChange={(e) => toggle(r, 'featured', e.target.checked ? 1 : 0)} /></td>
                <td><button className={`pill ${r.status}`} onClick={() => toggle(r, 'status', r.status === 'published' ? 'draft' : 'published')}>{r.status}</button></td>
                <td className="actions"><Link to={`/products/${r.id}`}>Edit</Link><button className="link danger" onClick={() => del(r)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import { api, fileUrl } from '../api';
import FileInput from '../components/FileInput';

const CATS = ['catalogue', 'technical', 'certificate', 'installation', 'other'];
const EMPTY = { title: '', category: 'catalogue', file_url: '', cover_image: '', product_id: '', sort_order: 0 };

export default function Downloads() {
  const [rows, setRows] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = () => api('/admin/downloads').then(setRows).catch((e) => setErr(e.message));
  useEffect(() => { load(); api('/admin/products').then(setProducts); }, []);

  const save = async (e) => {
    e.preventDefault(); setErr('');
    const body = { ...form, product_id: form.product_id || null };
    try {
      if (editing) await api(`/admin/downloads/${editing}`, { method: 'PUT', body });
      else await api('/admin/downloads', { method: 'POST', body });
      setForm(EMPTY); setEditing(null); load();
    } catch (x) { setErr(x.message); }
  };

  return (
    <>
      <header className="page-head"><h1>Downloads</h1></header>
      <p className="muted">Catalogues, technical sheets and certificates shown on the website's Downloads page.</p>
      <form className="card form-grid" onSubmit={save}>
        <label>Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Linked product (optional)
          <select value={form.product_id || ''} onChange={(e) => setForm({ ...form, product_id: e.target.value })}>
            <option value="">None</option>{products.map((p) => <option key={p.id} value={p.id}>{p.code} {p.model} {p.size} {p.color}</option>)}
          </select>
        </label>
        <label>Sort order<input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} /></label>
        <div><span className="label">File (PDF, ZIP…)</span><FileInput accept=".pdf,.zip,.dwg,image/*" label="Upload file" value={form.file_url} onChange={(u) => setForm({ ...form, file_url: u })} /></div>
        <div><span className="label">Cover image</span><FileInput value={form.cover_image} onChange={(u) => setForm({ ...form, cover_image: u })} /></div>
        <div className="wide form-actions">
          {err && <span className="error">{err}</span>}
          {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
          <button className="btn">{editing ? 'Save' : 'Add download'}</button>
        </div>
      </form>
      <div className="card table-wrap">
        <table>
          <thead><tr><th></th><th>Title</th><th>Category</th><th>Product</th><th>File</th><th></th></tr></thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id}>
                <td>{d.cover_image ? <img className="thumb" src={fileUrl(d.cover_image)} alt="" /> : <span className="thumb empty" />}</td>
                <td>{d.title}</td><td>{d.category}</td><td>{d.product_code ? `${d.product_code} ${d.product_model}` : '—'}</td>
                <td><a href={fileUrl(d.file_url)} target="_blank" rel="noreferrer">Open</a></td>
                <td className="actions">
                  <button className="link" onClick={() => { setEditing(d.id); setForm({ ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, d[k] ?? ''])) }); }}>Edit</button>
                  <button className="link danger" onClick={async () => { if (confirm('Delete this download?')) { await api(`/admin/downloads/${d.id}`, { method: 'DELETE' }); load(); } }}>Delete</button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="muted">No downloads yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

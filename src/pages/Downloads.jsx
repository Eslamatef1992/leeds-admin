import { useEffect, useState } from 'react';
import { useUi } from '../i18n';
import { api, fileUrl } from '../api';
import FileInput from '../components/FileInput';

const CATS = ['catalogue', 'technical', 'certificate', 'installation', 'other'];
const EMPTY = { title: '', title_ar: '', category: 'catalogue', file_url: '', cover_image: '', product_id: '', sort_order: 0 };

export default function Downloads() {
  const { t } = useUi();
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
      <header className="page-head"><h1>{t('downloads')}</h1></header>
      <p className="muted">{t('dl_intro')}</p>
      <form className="card form-grid" onSubmit={save}>
        <label>{t('title')}<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} dir="ltr" /></label>
        <label>{t('title_ar')}<input value={form.title_ar || ''} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} dir="rtl" /></label>
        <label>{t('category')}<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATS.map((c) => <option key={c} value={c}>{t(`cat_${c}`)}</option>)}</select></label>
        <label>{t('linked_product')}
          <select value={form.product_id || ''} onChange={(e) => setForm({ ...form, product_id: e.target.value })}>
            <option value="">{t('none')}</option>{products.map((p) => <option key={p.id} value={p.id}>{p.code} {p.model} {p.size} {p.color}</option>)}
          </select>
        </label>
        <label>{t('f_sort')}<input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} /></label>
        <div><span className="label">{t('file')}</span><FileInput accept=".pdf,.zip,.dwg,image/*" label={t('upload_file')} value={form.file_url} onChange={(u) => setForm({ ...form, file_url: u })} /></div>
        <div><span className="label">{t('cover')}</span><FileInput value={form.cover_image} onChange={(u) => setForm({ ...form, cover_image: u })} /></div>
        <div className="wide form-actions">
          {err && <span className="error">{err}</span>}
          {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setForm(EMPTY); }}>{t('cancel')}</button>}
          <button className="btn">{editing ? t('save') : t('add_download')}</button>
        </div>
      </form>
      <div className="card table-wrap">
        <table>
          <thead><tr><th></th><th>{t('title')}</th><th>{t('category')}</th><th>{t('product')}</th><th>{t('file')}</th><th></th></tr></thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id}>
                <td>{d.cover_image ? <img className="thumb" src={fileUrl(d.cover_image)} alt="" /> : <span className="thumb empty" />}</td>
                <td>{d.title}{d.title_ar && <div className="muted" dir="rtl">{d.title_ar}</div>}</td><td>{t(`cat_${d.category}`)}</td><td>{d.product_code ? `${d.product_code} ${d.product_model}` : '—'}</td>
                <td><a href={fileUrl(d.file_url)} target="_blank" rel="noreferrer">{t('open')}</a></td>
                <td className="actions">
                  <button className="link" onClick={() => { setEditing(d.id); setForm({ ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, d[k] ?? ''])) }); }}>{t('edit')}</button>
                  <button className="link danger" onClick={async () => { if (confirm(t('confirm_del'))) { await api(`/admin/downloads/${d.id}`, { method: 'DELETE' }); load(); } }}>{t('delete')}</button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="muted">{t('no_downloads')}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

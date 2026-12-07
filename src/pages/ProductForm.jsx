import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, fileUrl, uploadFile } from '../api';
import FileInput from '../components/FileInput';

const EMPTY = { code: '', model: '', size: '', color: '', finish: 'MT', body_type: 'PORCELAIN', cut: 'RECT', effect: '',
  thickness: '', roughness: '', faces: '', factory: '', reference_code: '', description: '', cover_image: '',
  featured: 0, status: 'published', sort_order: 0 };

const FIELDS = [
  ['code', 'Code *'], ['model', 'Model / series *'], ['size', 'Size (e.g. 60X120)'], ['color', 'Colour'],
  ['finish', 'Finish (MT = matt, PL = polished)'], ['body_type', 'Body type'], ['cut', 'Cut (RECT = rectified)'],
  ['effect', 'Effect (stone, wood…)'], ['thickness', 'Thickness (mm)'], ['roughness', 'Slip rating (R9, R10…)'],
  ['faces', 'Number of faces'], ['sort_order', 'Sort order'],
];

export default function ProductForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [p, setP] = useState(EMPTY);
  const [images, setImages] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api(`/admin/products/${id}`).then((d) => {
    const { images: im, downloads: dl, ...rest } = d;
    setP({ ...EMPTY, ...Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, v ?? ''])) });
    setImages(im); setDownloads(dl);
  }).catch((e) => setErr(e.message));
  useEffect(() => { if (id) load(); }, [id]);

  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErr(''); setSaved('');
    try {
      const { id: _i, slug: _s, created_at: _c, updated_at: _u, ...body } = p;
      if (id) { await api(`/admin/products/${id}`, { method: 'PUT', body }); setSaved('Saved'); }
      else { const r = await api('/admin/products', { method: 'POST', body }); nav(`/products/${r.id}`, { replace: true }); }
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  const addImages = async (files, kind) => {
    for (const f of files) {
      const { url } = await uploadFile(f);
      await api(`/admin/products/${id}/images`, { method: 'POST', body: { url, kind } });
    }
    load();
  };
  const addDownload = async (file) => {
    const { url } = await uploadFile(file);
    const title = prompt('Title for this file', file.name.replace(/\.[^.]+$/, '')) || file.name;
    const category = /\.pdf$/i.test(file.name) ? 'technical' : 'other';
    await api('/admin/downloads', { method: 'POST', body: { title, category, file_url: url, product_id: Number(id) } });
    load();
  };

  return (
    <>
      <header className="page-head">
        <h1>{id ? `Edit ${p.code} ${p.model}` : 'New product'}</h1>
        <button className="btn ghost" onClick={() => nav('/products')}>← Back</button>
      </header>
      <form className="card form-grid" onSubmit={save}>
        {FIELDS.map(([k, label]) => (
          <label key={k}>{label}<input value={p[k]} onChange={set(k)} required={k === 'code' || k === 'model'} /></label>
        ))}
        <label>Factory (internal only)<input value={p.factory} onChange={set('factory')} /></label>
        <label>Reference code (internal only)<input value={p.reference_code} onChange={set('reference_code')} /></label>
        <label>Status
          <select value={p.status} onChange={set('status')}><option value="published">Published</option><option value="draft">Draft</option></select>
        </label>
        <label className="check"><input type="checkbox" checked={!!Number(p.featured)} onChange={(e) => setP({ ...p, featured: e.target.checked ? 1 : 0 })} /> Featured on home page</label>
        <label className="wide">Description<textarea rows={4} value={p.description} onChange={set('description')} /></label>
        <div className="wide">
          <span className="label">Main image (also used as the 3D tile texture)</span>
          <FileInput value={p.cover_image} onChange={(url) => setP({ ...p, cover_image: url })} />
        </div>
        <div className="wide form-actions">
          {err && <span className="error">{err}</span>}{saved && <span className="ok">{saved}</span>}
          <button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Create product'}</button>
        </div>
      </form>

      {id && (
        <>
          <section className="card">
            <header className="row"><h2>Gallery and ambience photos</h2>
              <div className="row">
                <label className="btn ghost">+ Product photos<input type="file" accept="image/*" multiple hidden onChange={(e) => addImages([...e.target.files], 'gallery')} /></label>
                <label className="btn ghost">+ Ambience photos<input type="file" accept="image/*" multiple hidden onChange={(e) => addImages([...e.target.files], 'ambience')} /></label>
              </div>
            </header>
            <div className="gallery">
              {images.map((im) => (
                <figure key={im.id}>
                  <img src={fileUrl(im.url)} alt="" />
                  <figcaption>{im.kind}<button className="link danger" onClick={async () => { await api(`/admin/products/${id}/images/${im.id}`, { method: 'DELETE' }); load(); }}>Remove</button></figcaption>
                </figure>
              ))}
              {!images.length && <p className="muted">No photos yet.</p>}
            </div>
          </section>
          <section className="card">
            <header className="row"><h2>Product downloads (data sheets, textures, CAD)</h2>
              <label className="btn ghost">+ Add file<input type="file" hidden onChange={(e) => e.target.files[0] && addDownload(e.target.files[0])} /></label>
            </header>
            <ul className="list">
              {downloads.map((d) => (
                <li key={d.id}><a href={fileUrl(d.file_url)} target="_blank" rel="noreferrer">{d.title}</a> <small>{d.category}</small>
                  <button className="link danger" onClick={async () => { await api(`/admin/downloads/${d.id}`, { method: 'DELETE' }); load(); }}>Remove</button></li>
              ))}
              {!downloads.length && <li className="muted">No files yet.</li>}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

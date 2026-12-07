import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUi } from '../i18n';
import { api, fileUrl, uploadFile } from '../api';
import { Link } from 'react-router-dom';
import ImageManager from '../components/ImageManager';
import FileInput from '../components/FileInput';
import { useMe } from '../me';

const LISTED = ['model', 'size', 'color', 'finish', 'body_type', 'cut', 'effect', 'thickness', 'roughness', 'faces'];
const optLabel = (o) => (o.label_en && o.label_en !== o.value ? `${o.value} · ${o.label_en}` : o.value);

/** A dropdown fed by a managed list; keeps a value that is not (or no longer) in the list. */
function ListSelect({ value, options, onChange, required, t, groups }) {
  const known = options.some((o) => o.value === value);
  return (
    <select value={value || ''} onChange={(e) => onChange(e.target.value)} required={required}>
      <option value="">{t('choose')}</option>
      {value && !known && <option value={value}>{value} {t('not_in_list')}</option>}
      {groups ? groups.map(([g, items]) => (
        <optgroup key={g} label={g}>{items.map((o) => <option key={o.value} value={o.value}>{optLabel(o)}</option>)}</optgroup>
      )) : options.map((o) => <option key={o.value} value={o.value}>{optLabel(o)}</option>)}
    </select>
  );
}

const EMPTY = { code: '', model: '', size: '', color: '', color_family: '', finish: 'MT', body_type: 'PORCELAIN', cut: 'RECT', effect: '',
  thickness: '', roughness: '', faces: '', factory: '', reference_code: '', description: '', description_ar: '', cover_image: '',
  featured: 0, status: 'published', sort_order: 0,
  image_3d: '', image_floor: '', pack_unit: 'M2', box_pieces: '', box_m2: '', box_weight: '', pallet_boxes: '', pallet_weight: '' };

const FIELDS = [
  ['code', 'f_code'], ['model', 'f_model'], ['size', 'f_size'], ['color', 'f_color'],
  ['finish', 'f_finish'], ['body_type', 'f_body'], ['cut', 'f_cut'],
  ['effect', 'f_effect'], ['thickness', 'f_thickness'], ['roughness', 'f_rough'],
  ['faces', 'f_faces'], ['sort_order', 'f_sort'],
];

export default function ProductForm() {
  const { id } = useParams();
  const { t } = useUi();
  const nav = useNavigate();
  const [p, setP] = useState(EMPTY);
  const [images, setImages] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [queued, setQueued] = useState([]); // images picked before a new product is saved
  const [lists, setLists] = useState({});
  const me = useMe();
  useEffect(() => {
    api('/admin/attributes').then((rows) => setLists(rows.reduce((m, r) => ({ ...m, [r.type]: [...(m[r.type] || []), r] }), {}))).catch(() => {});
  }, []);
  const colourGroups = (lists.color_family || []).map((f) => [f.label_en || f.value, (lists.color || []).filter((c) => c.parent === f.value)])
    .concat([['—', (lists.color || []).filter((c) => !c.parent || !(lists.color_family || []).some((f) => f.value === c.parent))]])
    .filter(([, items]) => items.length);
  const pickColour = (v) => {
    const c = (lists.color || []).find((x) => x.value === v);
    setP({ ...p, color: v, color_family: c?.parent || p.color_family });
  };

  const load = () => api(`/admin/products/${id}`).then((d) => {
    const { images: im, downloads: dl, ...rest } = d;
    setP({ ...EMPTY, ...Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, v == null ? '' : ['box_m2', 'box_weight', 'pallet_weight'].includes(k) ? String(Number(v)) : v])) });
    setImages(im); setDownloads(dl);
  }).catch((e) => setErr(e.message));
  useEffect(() => { if (id) load(); }, [id]);

  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });
  // Suggestions shown as placeholders: m² per box from size × pieces, pallet weight from boxes × box weight
  const [sa, sb] = String(p.size || '').toUpperCase().split('X').map(Number);
  const boxM2Hint = sa && sb && Number(p.box_pieces) ? `≈ ${((sa * sb) / 10000 * Number(p.box_pieces)).toFixed(2)}` : '';
  const palletKgHint = Number(p.box_weight) && Number(p.pallet_boxes) ? `≈ ${(Number(p.box_weight) * Number(p.pallet_boxes)).toFixed(0)}` : '';

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErr(''); setSaved('');
    try {
      const { id: _i, slug: _s, created_at: _c, updated_at: _u, ...body } = p;
      if (id) { await api(`/admin/products/${id}`, { method: 'PUT', body }); setSaved(t('saved')); }
      else {
        const r = await api('/admin/products', { method: 'POST', body });
        if (queued.length) {
          const urls = await uploadAll(queued.map((q) => q.file));
          await api(`/admin/products/${r.id}/images`, { method: 'POST', body: { items: urls.map((url, i) => ({ url, kind: queued[i].kind })) } });
        }
        nav(`/products/${r.id}`, { replace: true });
      }
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  /** Upload files three at a time, keeping their order. */
  const uploadAll = async (files) => {
    const urls = new Array(files.length); let next = 0;
    const worker = async () => { while (next < files.length) { const n = next++; urls[n] = (await uploadFile(files[n])).url; } };
    await Promise.all([worker(), worker(), worker()]);
    return urls;
  };
  const addImages = async (files) => {
    if (!id) {
      setQueued((q) => [...q, ...files.map((file) => ({ key: `${file.name}-${file.size}-${Math.random()}`, file, kind: 'gallery', pending: true, preview: URL.createObjectURL(file) }))]);
      return;
    }
    setUploading(true); setErr('');
    try {
      const urls = await uploadAll(files);
      await api(`/admin/products/${id}/images`, { method: 'POST', body: { items: urls.map((url) => ({ url, kind: 'gallery' })) } });
      await load();
    } catch (x) { setErr(x.message); }
    setUploading(false);
  };
  const removeImage = async (im) => {
    if (!id) return setQueued((q) => q.filter((x) => x !== im));
    await api(`/admin/products/${id}/images/${im.id}`, { method: 'DELETE' }); load();
  };
  const setCover = async (im) => { await api(`/admin/products/${id}/cover`, { method: 'PUT', body: { url: im.url } }); load(); };
  const moveImage = async (i, dir) => {
    const list = [...(id ? images : queued)];
    [list[i], list[i + dir]] = [list[i + dir], list[i]];
    if (!id) return setQueued(list);
    setImages(list);
    await api(`/admin/products/${id}/images/order`, { method: 'PUT', body: { ids: list.map((x) => x.id) } });
  };
  const setKind = async (im, kind) => {
    if (!id) return setQueued((q) => q.map((x) => (x === im ? { ...x, kind } : x)));
    await api(`/admin/products/${id}/images/${im.id}`, { method: 'PATCH', body: { kind } }); load();
  };
  /* A cover set before galleries existed (not in the list) is still shown, first. */
  const shown = id ? (p.cover_image && !images.some((im) => im.url === p.cover_image)
    ? [{ id: 'cover', url: p.cover_image, kind: 'gallery', legacy: true }, ...images] : images) : queued;
  const addDownload = async (file) => {
    const { url } = await uploadFile(file);
    const title = prompt(t('file_title'), file.name.replace(/\.[^.]+$/, '')) || file.name;
    const category = /\.pdf$/i.test(file.name) ? 'technical' : 'other';
    await api('/admin/downloads', { method: 'POST', body: { title, category, file_url: url, product_id: Number(id) } });
    load();
  };

  return (
    <>
      <header className="page-head">
        <h1>{id ? t('edit_x', { x: `${p.code} ${p.model}` }) : t('new_product').replace('+ ', '')}</h1>
        <div className="row">
          {me?.role === 'super' && <Link className="btn ghost" to="/lists">{t('manage_lists')}</Link>}
          <button className="btn ghost" onClick={() => nav('/products')}>{t('back')}</button>
        </div>
      </header>
      <form className="card form-grid" onSubmit={save}>
        {FIELDS.map(([k, label]) => (
          <label key={k}>{t(label)}
            {LISTED.includes(k)
              ? <ListSelect value={p[k]} options={lists[k] || []} t={t} required={k === 'model'}
                  groups={k === 'color' ? colourGroups : null}
                  onChange={(v) => (k === 'color' ? pickColour(v) : setP({ ...p, [k]: v }))} />
              : <input value={p[k]} onChange={set(k)} required={k === 'code'} />}
          </label>
        ))}
        <label>{t('f_family')}
          <select value={p.color_family || ''} onChange={set('color_family')}>
            <option value="">{t('auto')}</option>
            {p.color_family && !(lists.color_family || []).some((f) => f.value === p.color_family) && <option value={p.color_family}>{p.color_family}</option>}
            {(lists.color_family || []).map((f) => <option key={f.value} value={f.value}>{optLabel(f)}</option>)}
          </select>
        </label>
        <label>{t('f_factory')}<input value={p.factory} onChange={set('factory')} /></label>
        <label>{t('f_ref')}<input value={p.reference_code} onChange={set('reference_code')} /></label>
        <label>{t('status')}
          <select value={p.status} onChange={set('status')}><option value="published">{t('published')}</option><option value="draft">{t('draft')}</option></select>
        </label>
        <label className="check"><input type="checkbox" checked={!!Number(p.featured)} onChange={(e) => setP({ ...p, featured: e.target.checked ? 1 : 0 })} /> {t('featured_home')}</label>
        <label className="wide">{t('f_desc')}<textarea rows={4} value={p.description} onChange={set('description')} dir="ltr" /></label>
        <label className="wide">{t('f_desc_ar')}<textarea rows={4} value={p.description_ar} onChange={set('description_ar')} dir="rtl" /></label>
        <fieldset className="wide pack">
          <legend>{t('packaging')}</legend>
          <label>{t('pk_unit')}
            <select value={p.pack_unit || ''} onChange={set('pack_unit')}>
              <option value="">—</option>
              {['M2', 'PCS', 'LM', 'SET'].map((u) => <option key={u} value={u}>{t(`unit_${u}`)}</option>)}
            </select>
          </label>
          <label>{t('pk_pieces')}<input type="number" min="0" step="1" value={p.box_pieces} onChange={set('box_pieces')} /></label>
          <label>{t('pk_m2')}<input type="number" min="0" step="0.001" value={p.box_m2} onChange={set('box_m2')} placeholder={boxM2Hint} /></label>
          <label>{t('pk_box_kg')}<input type="number" min="0" step="0.01" value={p.box_weight} onChange={set('box_weight')} /></label>
          <label>{t('pk_pallet_boxes')}<input type="number" min="0" step="1" value={p.pallet_boxes} onChange={set('pallet_boxes')} /></label>
          <label>{t('pk_pallet_kg')}<input type="number" min="0" step="0.01" value={p.pallet_weight} onChange={set('pallet_weight')} placeholder={palletKgHint} /></label>
        </fieldset>
        <fieldset className="wide pack view-images">
          <legend>{t('view_images')}</legend>
          <p className="muted small wide-note">{t('view_images_note')}</p>
          <div><span className="label">{t('vi_default')}</span>
            <FileInput value={p.cover_image} onChange={(url) => setP({ ...p, cover_image: url })} />
            <small className="muted">{t('vi_default_hint')}</small></div>
          <div><span className="label">{t('vi_3d')}</span>
            <FileInput value={p.image_3d} onChange={(url) => setP({ ...p, image_3d: url })} />
            <small className="muted">{t('vi_3d_hint')}</small></div>
          <div><span className="label">{t('vi_floor')}</span>
            <FileInput value={p.image_floor} onChange={(url) => setP({ ...p, image_floor: url })} />
            <small className="muted">{t('vi_floor_hint')}</small></div>
        </fieldset>
        <div className="wide">
          <span className="label">{t('images')}</span>
          <ImageManager images={shown} cover={p.cover_image} busy={uploading}
            onAdd={addImages}
            onRemove={(im) => (im.legacy ? (setP({ ...p, cover_image: '' }), api(`/admin/products/${id}/cover`, { method: 'PUT', body: { url: null } }).then(load)) : removeImage(im))}
            onCover={setCover}
            onMove={(i, d) => { if (!shown[i].legacy && !shown[i + d].legacy) moveImage(id && shown[0].legacy ? i - 1 : i, d); }}
            onKind={(im, k) => { if (!im.legacy) setKind(im, k); }} />
          <p className="muted small">{t('cover_note')}</p>
        </div>
        <div className="wide form-actions">
          {err && <span className="error">{err}</span>}{saved && <span className="ok">{saved}</span>}
          <button className="btn" disabled={busy}>{busy ? t('saving') : id ? t('save') : t('create')}</button>
        </div>
      </form>

      {id && (
        <>
          <section className="card">
            <header className="row"><h2>{t('prod_downloads')}</h2>
              <label className="btn ghost">{t('add_file')}<input type="file" hidden onChange={(e) => e.target.files[0] && addDownload(e.target.files[0])} /></label>
            </header>
            <ul className="list">
              {downloads.map((d) => (
                <li key={d.id}><a href={fileUrl(d.file_url)} target="_blank" rel="noreferrer">{d.title}</a> <small>{t(`cat_${d.category}`)}</small>
                  <button className="link danger" onClick={async () => { await api(`/admin/downloads/${d.id}`, { method: 'DELETE' }); load(); }}>{t('remove')}</button></li>
              ))}
              {!downloads.length && <li className="muted">{t('no_files')}</li>}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

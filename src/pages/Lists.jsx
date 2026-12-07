import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useUi } from '../i18n';
import { api } from '../api';
import { useMe } from '../me';
import { ATTR_TYPES, HAS_COLOUR } from '../attrTypes';

const BLANK = { value: '', label_en: '', label_ar: '', parent: '', hex: '', sort_order: '' };

function Row({ row, type, families, onSaved, onError, t }) {
  const [d, setD] = useState(row);
  useEffect(() => setD(row), [row]);
  const dirty = ['value', 'label_en', 'label_ar', 'parent', 'hex', 'sort_order'].some((k) => String(d[k] ?? '') !== String(row[k] ?? ''));
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const save = async () => {
    if (d.value !== row.value && row.products && !confirm(t('rename_confirm', { n: row.products }))) return;
    try { await api(`/admin/attributes/${row.id}`, { method: 'PUT', body: d }); onSaved(); } catch (x) { onError(x.message); }
  };
  const del = async () => {
    if (!confirm(t('confirm_remove', { x: row.value }))) return;
    try { await api(`/admin/attributes/${row.id}`, { method: 'DELETE' }); onSaved(); } catch (x) { onError(x.message); }
  };
  return (
    <tr className={dirty ? 'dirty' : ''}>
      <td><input value={d.value} onChange={set('value')} dir="ltr" /></td>
      <td><input value={d.label_en || ''} onChange={set('label_en')} dir="ltr" /></td>
      <td><input value={d.label_ar || ''} onChange={set('label_ar')} dir="rtl" /></td>
      {type === 'color' && <td><select value={d.parent || ''} onChange={set('parent')}><option value="">—</option>{families.map((f) => <option key={f.value} value={f.value}>{f.label_en || f.value}</option>)}</select></td>}
      {HAS_COLOUR(type) && <td><input type="color" value={d.hex || '#cccccc'} onChange={set('hex')} className="swatch-input" /></td>}
      <td><input type="number" value={d.sort_order ?? ''} onChange={set('sort_order')} className="num" /></td>
      <td className="muted">{row.products}</td>
      <td className="row-actions">
        <button className="btn small" disabled={!dirty} onClick={save}>{t('save')}</button>
        <button className="link danger" onClick={del}>{t('remove')}</button>
      </td>
    </tr>
  );
}

export default function Lists() {
  const { t } = useUi();
  const me = useMe();
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || 'size';
  const [all, setAll] = useState([]);
  const [add, setAdd] = useState(BLANK);
  const [msg, setMsg] = useState('');
  const [q, setQ] = useState('');
  const load = () => api('/admin/attributes').then(setAll).catch((x) => setMsg(x.message));
  useEffect(() => { load(); }, []);
  useEffect(() => { setAdd(BLANK); setMsg(''); setQ(''); }, [type]);

  const rows = useMemo(() => all.filter((r) => r.type === type && (!q || `${r.value} ${r.label_en} ${r.label_ar}`.toLowerCase().includes(q.toLowerCase()))), [all, type, q]);
  const families = useMemo(() => all.filter((r) => r.type === 'color_family'), [all]);
  const counts = useMemo(() => all.reduce((m, r) => ({ ...m, [r.type]: (m[r.type] || 0) + 1 }), {}), [all]);

  if (me && me.role !== 'super') return <div className="card"><p>{t('super_only')}</p></div>;

  const create = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      const body = { ...add, type };
      if (body.sort_order === '') delete body.sort_order;
      await api('/admin/attributes', { method: 'POST', body }); setAdd(BLANK); load();
    } catch (x) { setMsg(x.message); }
  };

  return (
    <>
      <header className="page-head"><h1>{t('lists')}</h1></header>
      <p className="muted intro">{t('lists_intro')}</p>
      <div className="lists">
        <nav className="list-tabs card">
          {ATTR_TYPES.map(([k, label]) => (
            <button key={k} className={k === type ? 'on' : ''} onClick={() => setParams({ type: k })}>{t(label)}<small>{counts[k] || 0}</small></button>
          ))}
        </nav>
        <div className="card list-body">
          <header className="row"><h2>{t(ATTR_TYPES.find(([k]) => k === type)[1])}</h2>
            <input className="search small-search" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} /></header>
          {msg && <p className="error">{msg}</p>}
          <form className="add-attr" onSubmit={create}>
            <input required placeholder={t('a_value')} value={add.value} onChange={(e) => setAdd({ ...add, value: e.target.value })} dir="ltr" />
            <input placeholder={t('a_en')} value={add.label_en} onChange={(e) => setAdd({ ...add, label_en: e.target.value })} dir="ltr" />
            <input placeholder={t('a_ar')} value={add.label_ar} onChange={(e) => setAdd({ ...add, label_ar: e.target.value })} dir="rtl" />
            {type === 'color' && <select required value={add.parent} onChange={(e) => setAdd({ ...add, parent: e.target.value })}>
              <option value="">{t('a_family')}</option>{families.map((f) => <option key={f.value} value={f.value}>{f.label_en || f.value}</option>)}</select>}
            {HAS_COLOUR(type) && <input type="color" value={add.hex || '#cccccc'} onChange={(e) => setAdd({ ...add, hex: e.target.value })} className="swatch-input" title={t('a_hex')} />}
            <button className="btn">{t('add')}</button>
          </form>
          <div className="table-wrap">
            <table className="attr-table">
              <thead><tr><th>{t('a_value')}</th><th>{t('a_en')}</th><th>{t('a_ar')}</th>{type === 'color' && <th>{t('a_family')}</th>}{HAS_COLOUR(type) && <th>{t('a_hex')}</th>}<th>{t('a_order')}</th><th>{t('a_used')}</th><th></th></tr></thead>
              <tbody>{rows.map((r) => <Row key={r.id} row={r} type={type} families={families} onSaved={() => { setMsg(''); load(); }} onError={setMsg} t={t} />)}</tbody>
            </table>
            {!rows.length && <p className="muted">{t('no_values')}</p>}
          </div>
          <p className="muted small">{t('value_note')}</p>
        </div>
      </div>
    </>
  );
}

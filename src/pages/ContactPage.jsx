import { useEffect, useState } from 'react';
import { api } from '../api';
import { useUi } from '../i18n';
import { useMe } from '../me';

const KEYS = ['contact_eyebrow', 'contact_title', 'contact_lead', 'contact_address', 'opening_hours',
  ...['phone', 'whatsapp', 'email', 'showroom', 'hours'].map((k) => `contact_label_${k}`)];
const SINGLE = ['contact_phone', 'contact_whatsapp', 'contact_email', 'map_embed_url'];

/** Contact page texts, labels and details in English and Arabic (super admin only). */
export default function ContactPage() {
  const { t } = useUi();
  const me = useMe();
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/settings').then(setS); }, []);
  if (me && me.role !== 'super') return <div className="card"><p>{t('super_only_contact')}</p></div>;
  if (!s) return <div className="card"><p className="muted">…</p></div>;

  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    const body = {};
    for (const k of KEYS) { body[k] = s[k] ?? ''; body[`${k}_ar`] = s[`${k}_ar`] ?? ''; }
    for (const k of SINGLE) body[k] = s[k] ?? '';
    try { await api('/admin/settings', { method: 'PUT', body }); setS(await api('/settings')); setMsg(t('saved')); } catch (x) { setMsg(x.message); }
    setBusy(false);
  };
  const input = (k, dir, long) => (long
    ? <textarea rows={3} value={s[k] || ''} onChange={set(k)} dir={dir} />
    : <input value={s[k] || ''} onChange={set(k)} dir={dir} />);
  const pair = (k, label, long) => (
    <div className="pair" key={k}>
      <label>{label} · EN{input(k, 'ltr', long)}</label>
      <label>{label} · ع{input(`${k}_ar`, 'rtl', long)}</label>
    </div>
  );
  const detail = (labelKey, title, value) => (
    <div className="about-card" key={labelKey}>
      <div className="about-card-head"><b className="small-b">{title}</b></div>
      {pair(`contact_label_${labelKey}`, t('c_label'))}
      {value}
    </div>
  );

  return (
    <form onSubmit={save}>
      <header className="page-head"><h1>{t('contact_page')}</h1>
        <div className="row">{msg && <span className="ok">{msg}</span>}<button className="btn" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
      </header>
      <section className="card form-grid one">
        <h2>{t('about_intro')}</h2>
        {pair('contact_eyebrow', t('about_eyebrow'))}
        {pair('contact_title', t('c_title'))}
        {pair('contact_lead', t('c_lead'), true)}
      </section>
      <section className="card">
        <h2>{t('c_details')}</h2>
        <p className="muted small">{t('c_details_note')}</p>
        <div className="about-cards">
          {detail('phone', t('phone'), <label>{t('c_value')}{input('contact_phone', 'ltr')}</label>)}
          {detail('whatsapp', t('whatsapp'), <label>{t('c_value')}{input('contact_whatsapp', 'ltr')}</label>)}
          {detail('email', t('email'), <label>{t('c_value')}{input('contact_email', 'ltr')}</label>)}
          {detail('showroom', t('address'), pair('contact_address', t('c_value'), true))}
          {detail('hours', t('hours'), pair('opening_hours', t('c_value'), true))}
          <label>{t('map')}{input('map_embed_url', 'ltr', true)}</label>
          {(s.map_embed_url || s.contact_address) && (s.map_embed
            ? <div><span className="label">{t('map_preview')}</span><iframe className="map-preview" title="Map" src={s.map_embed} loading="lazy" /></div>
            : <p className="muted small">{t('map_none')}</p>)}
        </div>
      </section>
      <div className="form-actions end"><button className="btn" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
    </form>
  );
}

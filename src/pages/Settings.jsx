import { useEffect, useState } from 'react';
import { api } from '../api';
import { useUi } from '../i18n';

// [key, label, long text?, has Arabic version?]
const GROUPS = [
  ['g_home', [['hero_title', 'hero_title', false, true], ['hero_subtitle', 'hero_subtitle', true, true]]],
  ['g_about', [['about_title', 'about_title', false, true], ['about_text', 'about_text', true, true]]],
  ['g_contact', [['contact_phone', 'phone'], ['contact_whatsapp', 'whatsapp'], ['contact_email', 'email'],
    ['contact_address', 'address', true, true], ['opening_hours', 'hours', true, true], ['map_embed_url', 'map']]],
  ['g_social', [['instagram_url', 'Instagram'], ['facebook_url', 'Facebook'], ['tiktok_url', 'TikTok'], ['snapchat_url', 'Snapchat'],
    ['x_url', 'X (Twitter)'], ['youtube_url', 'YouTube'], ['linkedin_url', 'LinkedIn']]],
];

export default function Settings() {
  const { t } = useUi();
  const [s, setS] = useState({});
  const [msg, setMsg] = useState('');
  useEffect(() => { api('/settings').then(setS); }, []);
  const save = async (e) => {
    e.preventDefault(); setMsg('');
    try { await api('/admin/settings', { method: 'PUT', body: s }); setMsg(t('saved')); } catch (x) { setMsg(x.message); }
  };
  const field = (k, label, long, dir) => (
    <label key={k} className={long ? 'wide' : ''}>{label}
      {long ? <textarea rows={3} dir={dir} value={s[k] || ''} onChange={(e) => setS({ ...s, [k]: e.target.value })} />
        : <input dir={dir} value={s[k] || ''} onChange={(e) => setS({ ...s, [k]: e.target.value })} />}
    </label>
  );
  return (
    <>
      <header className="page-head"><h1>{t('settings')}</h1></header>
      <form onSubmit={save}>
        {GROUPS.map(([title, fields]) => (
          <section className="card form-grid" key={title}>
            <h2 className="wide">{t(title)}</h2>
            {fields.flatMap(([k, label, long, ar]) => ar
              ? [field(k, `${t(label)} (${t('english')})`, long, 'ltr'), field(`${k}_ar`, `${t(label)} (${t('arabic')})`, long, 'rtl')]
              : [field(k, t(label), long, k.endsWith('_url') || k.startsWith('contact_') && k !== 'contact_address' ? 'ltr' : undefined)])}
          </section>
        ))}
        <div className="form-actions">{msg && <span className="ok">{msg}</span>}<button className="btn">{t('save_settings')}</button></div>
      </form>
    </>
  );
}

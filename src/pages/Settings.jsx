import { useEffect, useState } from 'react';
import { api } from '../api';
import { useUi } from '../i18n';

// [key, label, long text?, has Arabic version?]
const GROUPS = [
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
    // Send only the fields on this page, so other pages' settings (map link, About, banner…) are never overwritten with old values
    const keys = GROUPS.flatMap(([, fields]) => fields.flatMap(([k, , , ar]) => (ar ? [k, `${k}_ar`] : [k])));
    const body = Object.fromEntries(keys.map((k) => [k, s[k] ?? '']));
    try { await api('/admin/settings', { method: 'PUT', body }); setMsg(t('saved')); } catch (x) { setMsg(x.message); }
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

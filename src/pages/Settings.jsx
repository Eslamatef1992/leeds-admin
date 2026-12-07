import { useEffect, useState } from 'react';
import { api } from '../api';

const GROUPS = [
  ['Home page', [['hero_title', 'Hero title'], ['hero_subtitle', 'Hero subtitle', true]]],
  ['About', [['about_title', 'About title'], ['about_text', 'About text', true]]],
  ['Contact', [['contact_phone', 'Phone'], ['contact_whatsapp', 'WhatsApp number (with country code, e.g. 96512345678)'],
    ['contact_email', 'Email'], ['contact_address', 'Showroom address', true], ['opening_hours', 'Opening hours', true],
    ['map_embed_url', 'Google Maps embed URL']]],
  ['Social media (icons appear in the website footer; leave empty to hide)', [['instagram_url', 'Instagram URL'], ['facebook_url', 'Facebook URL'],
    ['tiktok_url', 'TikTok URL'], ['snapchat_url', 'Snapchat URL'], ['x_url', 'X (Twitter) URL'], ['youtube_url', 'YouTube URL'], ['linkedin_url', 'LinkedIn URL']]],
];

export default function Settings() {
  const [s, setS] = useState({});
  const [msg, setMsg] = useState('');
  useEffect(() => { api('/settings').then(setS); }, []);
  const save = async (e) => {
    e.preventDefault(); setMsg('');
    try { await api('/admin/settings', { method: 'PUT', body: s }); setMsg('Saved'); } catch (x) { setMsg(x.message); }
  };
  return (
    <>
      <header className="page-head"><h1>Site settings</h1></header>
      <form onSubmit={save}>
        {GROUPS.map(([title, fields]) => (
          <section className="card form-grid" key={title}>
            <h2 className="wide">{title}</h2>
            {fields.map(([k, label, long]) => (
              <label key={k} className={long ? 'wide' : ''}>{label}
                {long ? <textarea rows={3} value={s[k] || ''} onChange={(e) => setS({ ...s, [k]: e.target.value })} />
                  : <input value={s[k] || ''} onChange={(e) => setS({ ...s, [k]: e.target.value })} />}
              </label>
            ))}
          </section>
        ))}
        <div className="form-actions">{msg && <span className="ok">{msg}</span>}<button className="btn">Save settings</button></div>
      </form>
    </>
  );
}

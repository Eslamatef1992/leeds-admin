import { useEffect, useState } from 'react';
import { api } from '../api';
import { useUi } from '../i18n';
import { useMe } from '../me';
import FileInput from '../components/FileInput';

const FX = [['travertine', 'Travertine'], ['stone', 'Stone'], ['crosscut', 'Cross cut'], ['concrete', 'Concrete'], ['wood', 'Wood']];

// [section title key, [[setting key, label key, long?]...], [image keys with label]]
const SECTIONS = [
  ['hp_banner', [['hero_title', 'hp_title'], ['hero_subtitle', 'hp_text', true], ['home_explore', 'hp_btn1'], ['home_visit_showroom', 'hp_btn2']],
    [1, 2, 3, 4].map((n) => [`home_hero_img_${n}`, `${n}`]), 'hp_banner_imgs'],
  ['hp_effects', [['home_by_effect', 'hp_eyebrow'], ['home_find_surface', 'hp_title'], ['home_view', 'hp_link'],
    ...FX.map(([k, n]) => [`home_fx_${k}`, n])],
    FX.map(([, n], i) => [`home_fx_img_${i + 1}`, n]), 'hp_effect_imgs'],
  ['hp_featured', [['home_selected', 'hp_eyebrow'], ['home_featured', 'hp_title'], ['home_view_all', 'hp_link'], ['home_tiles', 'hp_tiles_word']]],
  ['hp_sizes', [['home_formats_eyebrow', 'hp_eyebrow'], ['home_formats_title', 'hp_title']]],
  ['hp_about', [['home_about_headline', 'hp_title'], ['home_our_story', 'hp_link']],
    [1, 2, 3].map((n) => [`home_about_img_${n}`, `${n}`]), 'hp_about_imgs'],
  ['hp_cta', [['home_cta_title', 'hp_title'], ['home_cta_text', 'hp_text', true], ['home_go_downloads', 'hp_btn1'], ['home_ask_quote', 'hp_btn2']]],
];

/** Every text and image on the website home page, in English and Arabic (super admin only). */
export default function HomePage() {
  const { t } = useUi();
  const me = useMe();
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/settings').then(setS); }, []);
  if (me && me.role !== 'super') return <div className="card"><p>{t('super_only_home')}</p></div>;
  if (!s) return <div className="card"><p className="muted">…</p></div>;

  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    const body = {};
    for (const [, fields, imgs] of SECTIONS) {
      for (const [k] of fields) { body[k] = s[k] ?? ''; body[`${k}_ar`] = s[`${k}_ar`] ?? ''; }
      for (const [k] of imgs || []) body[k] = s[k] ?? '';
    }
    try { await api('/admin/settings', { method: 'PUT', body }); setMsg(t('saved')); } catch (x) { setMsg(x.message); }
    setBusy(false);
  };
  const input = (k, dir, long) => (long
    ? <textarea rows={3} value={s[k] || ''} onChange={set(k)} dir={dir} />
    : <input value={s[k] || ''} onChange={set(k)} dir={dir} />);
  const lbl = (key) => (key.startsWith('hp_') ? t(key) : key);

  return (
    <form onSubmit={save}>
      <header className="page-head"><h1>{t('home_page')}</h1>
        <div className="row">{msg && <span className="ok">{msg}</span>}<button className="btn" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
      </header>
      <p className="muted intro">{t('home_page_intro')}</p>
      {SECTIONS.map(([title, fields, imgs, imgTitle]) => (
        <section className="card form-grid one" key={title}>
          <h2>{t(title)}</h2>
          {fields.map(([k, label, long]) => (
            <div className="pair" key={k}>
              <label>{lbl(label)} · EN{input(k, 'ltr', long)}</label>
              <label>{lbl(label)} · ع{input(`${k}_ar`, 'rtl', long)}</label>
            </div>
          ))}
          {imgs && (
            <>
              <h3 className="sub-h">{t(imgTitle)}</h3>
              <div className="home-imgs">
                {imgs.map(([k, label]) => (
                  <div key={k}><span className="label">{label}</span>
                    <FileInput value={s[k]} onChange={(url) => setS({ ...s, [k]: url })} /></div>
                ))}
              </div>
              <p className="muted small">{t('hp_img_note')}</p>
            </>
          )}
        </section>
      ))}
      <div className="form-actions end"><button className="btn" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
    </form>
  );
}

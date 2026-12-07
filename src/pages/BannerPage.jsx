import { useEffect, useState } from 'react';
import { api, fileUrl } from '../api';
import { useUi } from '../i18n';
import { useMe } from '../me';
import FileInput from '../components/FileInput';

const KEYS = ['hero_mode', 'hero_image', 'hero_image_mobile', 'hero_video', 'hero_poster', 'hero_overlay',
  'hero_title', 'hero_title_ar', 'hero_subtitle', 'hero_subtitle_ar'];

/** Home banner: default black 3D banner, an image or a video, plus its texts (super admin only). */
export default function BannerPage() {
  const { t } = useUi();
  const me = useMe();
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/settings').then(setS); }, []);
  if (me && me.role !== 'super') return <div className="card"><p>{t('super_only_banner')}</p></div>;
  if (!s) return <div className="card"><p className="muted">…</p></div>;

  const mode = s.hero_mode || 'default';
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    if (mode === 'image' && !s.hero_image) { setMsg(t('need_image')); setBusy(false); return; }
    if (mode === 'video' && !s.hero_video) { setMsg(t('need_video')); setBusy(false); return; }
    const body = Object.fromEntries(KEYS.map((k) => [k, s[k] ?? '']));
    try { await api('/admin/settings', { method: 'PUT', body }); setMsg(t('saved')); } catch (x) { setMsg(x.message); }
    setBusy(false);
  };
  const overlay = Number(s.hero_overlay ?? 40);
  const bg = mode === 'image' && s.hero_image ? fileUrl(s.hero_image) : mode === 'video' && s.hero_poster ? fileUrl(s.hero_poster) : '';

  return (
    <form onSubmit={save}>
      <header className="page-head"><h1>{t('banner_page')}</h1>
        <div className="row">{msg && <span className={msg === t('saved') ? 'ok' : 'error'}>{msg}</span>}<button className="btn" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
      </header>

      <section className="card">
        <h2>{t('banner_bg')}</h2>
        <div className="mode-pick">
          {[['default', t('bm_default'), t('bm_default_d')], ['image', t('bm_image'), t('bm_image_d')], ['video', t('bm_video'), t('bm_video_d')]].map(([k, title, d]) => (
            <label key={k} className={`mode-opt ${mode === k ? 'on' : ''}`}>
              <input type="radio" name="mode" checked={mode === k} onChange={() => setS({ ...s, hero_mode: k })} />
              <b>{title}</b><small>{d}</small>
            </label>
          ))}
        </div>

        {mode === 'image' && (
          <div className="form-grid one banner-fields">
            <div><span className="label">{t('b_image')}</span><FileInput value={s.hero_image} onChange={(url) => setS({ ...s, hero_image: url })} /><p className="muted small">{t('b_image_hint')}</p></div>
            <div><span className="label">{t('b_image_mobile')}</span><FileInput value={s.hero_image_mobile} onChange={(url) => setS({ ...s, hero_image_mobile: url })} /><p className="muted small">{t('b_image_mobile_hint')}</p></div>
          </div>
        )}
        {mode === 'video' && (
          <div className="form-grid one banner-fields">
            <div><span className="label">{t('b_video')}</span><FileInput accept="video/mp4,video/webm" value={s.hero_video} onChange={(url) => setS({ ...s, hero_video: url })} /><p className="muted small">{t('b_video_hint')}</p></div>
            <div><span className="label">{t('b_poster')}</span><FileInput value={s.hero_poster} onChange={(url) => setS({ ...s, hero_poster: url })} /><p className="muted small">{t('b_poster_hint')}</p></div>
          </div>
        )}
        {mode !== 'default' && (
          <label className="overlay-range">{t('b_overlay')}: {overlay}%
            <input type="range" min="0" max="80" step="5" value={overlay} onChange={set('hero_overlay')} />
          </label>
        )}

        <div className="banner-preview" style={bg ? { backgroundImage: `url(${bg})` } : undefined}>
          {mode === 'video' && s.hero_video && <video src={fileUrl(s.hero_video)} poster={s.hero_poster ? fileUrl(s.hero_poster) : undefined} autoPlay muted loop playsInline />}
          <div className="shade" style={{ background: mode === 'default' ? 'none' : `linear-gradient(90deg, rgba(0,0,0,${(overlay / 100 + 0.15).toFixed(2)}), rgba(0,0,0,${(overlay / 100 * 0.5).toFixed(2)}))` }} />
          <div className="txt"><b>{s.hero_title || 'Surfaces shaped by nature'}</b><small>{t('b_preview')}</small></div>
        </div>
      </section>

      <section className="card form-grid one">
        <h2>{t('b_texts')}</h2>
        <div className="pair">
          <label>{t('hero_title')} · EN<input value={s.hero_title || ''} onChange={set('hero_title')} dir="ltr" /></label>
          <label>{t('hero_title')} · ع<input value={s.hero_title_ar || ''} onChange={set('hero_title_ar')} dir="rtl" /></label>
        </div>
        <div className="pair">
          <label>{t('hero_subtitle')} · EN<textarea rows={3} value={s.hero_subtitle || ''} onChange={set('hero_subtitle')} dir="ltr" /></label>
          <label>{t('hero_subtitle')} · ع<textarea rows={3} value={s.hero_subtitle_ar || ''} onChange={set('hero_subtitle_ar')} dir="rtl" /></label>
        </div>
      </section>
      <div className="form-actions end"><button className="btn" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
    </form>
  );
}

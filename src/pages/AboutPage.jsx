import { useEffect, useState } from 'react';
import { api } from '../api';
import { useUi } from '../i18n';
import { useMe } from '../me';

const EMPTY_CARD = { title: '', title_ar: '', text: '', text_ar: '' };
const parse = (v) => { try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };

/** About page content: heading, intro and numbered cards, in English and Arabic (super admin only). */
export default function AboutPage() {
  const { t } = useUi();
  const me = useMe();
  const [s, setS] = useState(null);
  const [cards, setCards] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/settings').then((d) => { setS(d); setCards(parse(d.about_values)); }); }, []);
  if (me && me.role !== 'super') return <div className="card"><p>{t('super_only_about')}</p></div>;
  if (!s) return <div className="card"><p className="muted">…</p></div>;

  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  const setCard = (i, k) => (e) => setCards(cards.map((c, j) => (j === i ? { ...c, [k]: e.target.value } : c)));
  const move = (i, d) => { const c = [...cards]; [c[i], c[i + d]] = [c[i + d], c[i]]; setCards(c); };
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    const body = {};
    for (const k of ['about_eyebrow', 'about_eyebrow_ar', 'about_title', 'about_title_ar', 'about_text', 'about_text_ar']) body[k] = s[k] ?? '';
    body.about_values = JSON.stringify(cards.filter((c) => c.title || c.title_ar || c.text || c.text_ar));
    try { await api('/admin/settings', { method: 'PUT', body }); setMsg(t('saved')); } catch (x) { setMsg(x.message); }
    setBusy(false);
  };
  const pair = (k, label, long) => (
    <div className="pair" key={k}>
      <label>{label} · EN{long ? <textarea rows={4} value={s[k] || ''} onChange={set(k)} dir="ltr" /> : <input value={s[k] || ''} onChange={set(k)} dir="ltr" />}</label>
      <label>{label} · ع{long ? <textarea rows={4} value={s[`${k}_ar`] || ''} onChange={set(`${k}_ar`)} dir="rtl" /> : <input value={s[`${k}_ar`] || ''} onChange={set(`${k}_ar`)} dir="rtl" />}</label>
    </div>
  );

  return (
    <form onSubmit={save}>
      <header className="page-head"><h1>{t('about_page')}</h1>
        <div className="row">{msg && <span className="ok">{msg}</span>}<button className="btn" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
      </header>
      <section className="card form-grid one">
        <h2>{t('about_intro')}</h2>
        {pair('about_eyebrow', t('about_eyebrow'))}
        {pair('about_title', t('about_title'))}
        {pair('about_text', t('about_text'), true)}
      </section>
      <section className="card">
        <header className="row"><h2>{t('about_cards')}</h2>
          <button type="button" className="btn ghost" onClick={() => setCards([...cards, { ...EMPTY_CARD }])}>{t('add_card')}</button></header>
        <div className="about-cards">
          {cards.map((c, i) => (
            <div className="about-card" key={i}>
              <div className="about-card-head">
                <b>{String(i + 1).padStart(2, '0')}</b>
                <div className="img-btns">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} title={t('move_left')}>↑</button>
                  <button type="button" disabled={i === cards.length - 1} onClick={() => move(i, 1)} title={t('move_right')}>↓</button>
                  <button type="button" className="danger" onClick={() => setCards(cards.filter((_, j) => j !== i))}>{t('remove')}</button>
                </div>
              </div>
              <div className="pair">
                <label>{t('card_title')} · EN<input value={c.title} onChange={setCard(i, 'title')} dir="ltr" /></label>
                <label>{t('card_title')} · ع<input value={c.title_ar} onChange={setCard(i, 'title_ar')} dir="rtl" /></label>
              </div>
              <div className="pair">
                <label>{t('card_text')} · EN<textarea rows={3} value={c.text} onChange={setCard(i, 'text')} dir="ltr" /></label>
                <label>{t('card_text')} · ع<textarea rows={3} value={c.text_ar} onChange={setCard(i, 'text_ar')} dir="rtl" /></label>
              </div>
            </div>
          ))}
          {!cards.length && <p className="muted">{t('no_cards')}</p>}
        </div>
      </section>
      <div className="form-actions end"><button className="btn" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
    </form>
  );
}

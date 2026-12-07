import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setToken } from '../api';
import { clearMe } from '../me';
import { useUi, UiToggles } from '../i18n';

export default function Login() {
  const nav = useNavigate();
  const { t } = useUi();
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const { token } = await api('/auth/login', { method: 'POST', body: form });
      setToken(token); clearMe(); nav('/');
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <div className="login">
      <div className="login-top"><UiToggles compact /></div>
      <form className="card login-card" onSubmit={submit}>
        <img src="/logo.jpg" alt="Leeds Ceramic" className="login-logo" />
        <h1>{t('admin_panel')}</h1>
        <label>{t('email')}<input type="email" required dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>{t('password')}<input type="password" required dir="ltr" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {err && <p className="error">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? t('signing_in') : t('sign_in')}</button>
      </form>
      <a className="powered login-powered" href="https://teknulugy.com" target="_blank" rel="noopener">{t('powered')} <b>Teknulugy</b></a>
    </div>
  );
}

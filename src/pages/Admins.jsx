import { useEffect, useState } from 'react';
import { useUi } from '../i18n';
import { api } from '../api';
import { useMe } from '../me';

export default function Admins() {
  const { t } = useUi();
  const [rows, setRows] = useState([]);
  const me = useMe();
  const isSuper = me?.role === 'super';
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'editor' });
  const [pw, setPw] = useState({ current_password: '', new_password: '' });
  const [msg, setMsg] = useState('');
  const load = () => api('/admin/admins').then(setRows).catch(() => {});
  useEffect(() => { if (isSuper) load(); }, [isSuper]);

  const add = async (e) => {
    e.preventDefault(); setMsg('');
    try { await api('/admin/admins', { method: 'POST', body: form }); setForm({ name: '', email: '', password: '', role: 'editor' }); load(); } catch (x) { setMsg(x.message); }
  };
  const changePw = async (e) => {
    e.preventDefault(); setMsg('');
    try { await api('/auth/password', { method: 'PUT', body: pw }); setPw({ current_password: '', new_password: '' }); setMsg(t('pw_changed')); } catch (x) { setMsg(x.message); }
  };

  return (
    <>
      <header className="page-head"><h1>{t('admins')}</h1></header>
      {msg && <p className="ok">{msg}</p>}
      {isSuper && <div className="card table-wrap">
        <table>
          <thead><tr><th>{t('name')}</th><th>{t('email')}</th><th>{t('role')}</th><th>{t('created')}</th><th></th></tr></thead>
          <tbody>{rows.map((a) => (
            <tr key={a.id}><td>{a.name}</td><td>{a.email}</td>
              <td>{a.id === me.id ? t(`role_${a.role}`) : (
                <select value={a.role} onChange={async (e) => { try { await api(`/admin/admins/${a.id}/role`, { method: 'PUT', body: { role: e.target.value } }); load(); } catch (x) { setMsg(x.message); } }}>
                  <option value="super">{t('role_super')}</option><option value="editor">{t('role_editor')}</option>
                </select>)}</td>
              <td>{new Date(a.created_at).toLocaleDateString()}</td>
              <td className="actions"><button className="link danger" onClick={async () => {
                if (!confirm(t('confirm_remove', { x: a.email }))) return;
                try { await api(`/admin/admins/${a.id}`, { method: 'DELETE' }); load(); } catch (x) { setMsg(x.message); }
              }}>{t('remove')}</button></td></tr>
          ))}</tbody>
        </table>
      </div>}
      <div className="two-col">
        {isSuper && <form className="card form-grid one" onSubmit={add}>
          <h2>{t('add_admin')}</h2>
          <label>{t('name')}<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>{t('email')}<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>{t('pw8')}<input type="password" minLength={8} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          <label>{t('role')}<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="editor">{t('role_editor')}</option><option value="super">{t('role_super')}</option></select></label>
          <p className="muted small">{t('role_note')}</p>
          <button className="btn">{t('add_admin')}</button>
        </form>}
        <form className="card form-grid one" onSubmit={changePw}>
          <h2>{t('change_pw')}</h2>
          <label>{t('current_pw')}<input type="password" required value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} /></label>
          <label>{t('new_pw')}<input type="password" minLength={8} required value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} /></label>
          <button className="btn">{t('change_pw')}</button>
        </form>
      </div>
    </>
  );
}

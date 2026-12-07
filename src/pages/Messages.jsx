import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Messages() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(null);
  const load = () => api('/admin/messages').then(setRows);
  useEffect(() => { load(); }, []);

  const view = async (m) => {
    setOpen(open === m.id ? null : m.id);
    if (!m.is_read) { await api(`/admin/messages/${m.id}`, { method: 'PUT', body: { is_read: 1 } }); load(); }
  };

  return (
    <>
      <header className="page-head"><h1>Messages</h1></header>
      <div className="card">
        {!rows.length && <p className="muted">No messages yet. Enquiries from the website contact form appear here.</p>}
        <ul className="messages">
          {rows.map((m) => (
            <li key={m.id} className={m.is_read ? '' : 'unread'}>
              <button className="msg-head" onClick={() => view(m)}>
                <b>{m.name}</b><span>{m.subject || (m.product_code ? `About ${m.product_code} ${m.product_model}` : 'Enquiry')}</span>
                <time>{new Date(m.created_at).toLocaleString()}</time>
              </button>
              {open === m.id && (
                <div className="msg-body">
                  <p>{m.message}</p>
                  <p className="muted">
                    {m.email && <a href={`mailto:${m.email}`}>{m.email}</a>} {m.phone && <a href={`tel:${m.phone}`}>{m.phone}</a>}
                  </p>
                  <button className="link danger" onClick={async () => { if (confirm('Delete this message?')) { await api(`/admin/messages/${m.id}`, { method: 'DELETE' }); load(); } }}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

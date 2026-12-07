import { useState } from 'react';
import { uploadFile, fileUrl } from '../api';
import { useUi } from '../i18n';

// Upload a file and hand back its URL. Shows a preview for images.
export default function FileInput({ value, onChange, accept = 'image/*', label }) {
  const { t } = useUi();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const isImage = value && /\.(jpe?g|png|webp|avif|gif)$/i.test(value);
  return (
    <div className="file-input">
      {isImage && <img src={fileUrl(value)} alt="" />}
      {value && !isImage && <a href={fileUrl(value)} target="_blank" rel="noreferrer">{value.split('/').pop()}</a>}
      <label className="btn ghost">
        {busy ? t('uploading') : (label || t('upload'))}
        <input type="file" accept={accept} hidden disabled={busy} onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true); setErr('');
          try { onChange((await uploadFile(f)).url); } catch (x) { setErr(x.message); }
          setBusy(false); e.target.value = '';
        }} />
      </label>
      {value && <button type="button" className="btn ghost danger" onClick={() => onChange('')}>{t('remove')}</button>}
      {err && <span className="error">{err}</span>}
    </div>
  );
}

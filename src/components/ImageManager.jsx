import { useRef, useState } from 'react';
import { useUi } from '../i18n';
import { fileUrl } from '../api';

/**
 * Product images: pick or drop several at once, see them all, set the cover, reorder, switch type, remove.
 * Works on saved images ({id,url,kind}) and on files queued before a new product is created ({key,file,preview,kind}).
 */
export default function ImageManager({ images, cover, busy, onAdd, onRemove, onCover, onMove, onKind }) {
  const { t } = useUi();
  const [drag, setDrag] = useState(false);
  const input = useRef();
  const take = (list) => { const files = [...list].filter((f) => f.type.startsWith('image/')); if (files.length) onAdd(files); };
  return (
    <div className="img-manager">
      <div className={`dropzone ${drag ? 'over' : ''}`} onClick={() => input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files); }}>
        <strong>{busy ? t('uploading') : t('drop_images')}</strong>
        <small>{t('drop_hint')}</small>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
      </div>
      {images.length > 0 && <p className="muted small">{t('n_images', { n: images.length })}</p>}
      <div className="gallery">
        {images.map((im, i) => {
          const src = im.preview || fileUrl(im.url);
          const isCover = im.url ? im.url === cover : i === images.findIndex((x) => x.kind !== 'ambience');
          return (
            <figure key={im.id || im.key} className={isCover ? 'is-cover' : ''}>
              <div className="img-wrap">
                <img src={src} alt="" />
                {isCover && <span className="cover-badge">{t('cover')}</span>}
                {im.pending && <span className="pending-badge">{t('pending_upload')}</span>}
              </div>
              <div className="img-tools">
                <select value={im.kind} onChange={(e) => onKind(im, e.target.value)}>
                  <option value="gallery">{t('kind_product')}</option>
                  <option value="ambience">{t('kind_ambience')}</option>
                </select>
                <div className="img-btns">
                  <button type="button" title={t('move_left')} disabled={i === 0} onClick={() => onMove(i, -1)}>‹</button>
                  <button type="button" title={t('move_right')} disabled={i === images.length - 1} onClick={() => onMove(i, 1)}>›</button>
                  {!isCover && im.url && im.kind !== 'ambience' && <button type="button" onClick={() => onCover(im)}>{t('set_cover')}</button>}
                  <button type="button" className="danger" onClick={() => onRemove(im)}>{t('remove')}</button>
                </div>
              </div>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

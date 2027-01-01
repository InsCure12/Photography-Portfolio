'use client';

import { useEffect, useState } from 'react';
import { LONGEST_SIDE, photoKey } from '../../lib/uploadPath.mjs';
import { uploadPhoto } from './actions';

// Re-encoding also drops the camera's EXIF data, GPS location included.
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  if (!blob) throw new Error('encode failed');
  return { blob, width: canvas.width, height: canvas.height };
}

// A drop beside the area would otherwise open the photo in this tab and lose the list
const keepPage = (e) => { if (e.target.type !== 'file') e.preventDefault(); };

export default function UploadForm({ categories, existing }) {
  const [rows, setRows] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(null);
  const [summary, setSummary] = useState('');
  const waiting = rows.filter((row) => !row.done && !row.duplicate);
  const duplicates = rows.filter((row) => row.duplicate).length;

  useEffect(() => {
    addEventListener('dragover', keepPage);
    addEventListener('drop', keepPage);
    return () => {
      removeEventListener('dragover', keepPage);
      removeEventListener('drop', keepPage);
    };
  }, []);

  function add(e) {
    const files = [...e.target.files];
    e.target.value = '';
    setRows((current) => files.reduce((list, file) => {
      const key = photoKey(file.name);
      const category = existing.get(key);
      const duplicate = category !== undefined || list.some((row) => photoKey(row.file.name) === key);
      const status = category ? `Foto ini sudah ada di ${category}` : 'Foto ini sudah ada di daftar';
      return [...list, { file, duplicate, status: duplicate ? status : 'Menunggu' }];
    }, current.filter((row) => !row.done)));
    setSummary('');
  }

  async function onSubmit(e) {
    e.preventDefault();
    const category = String(new FormData(e.currentTarget).get('category'));
    const mark = (file, change) => setRows((current) => current.map((row) => (row.file === file ? { ...row, ...change } : row)));
    // Every photo counts for two steps: made smaller, then sent
    const max = waiting.length * 2;
    let saved = 0;
    setSummary('');

    for (const [i, { file }] of waiting.entries()) {
      setProgress({ value: i * 2, max, text: `Mengupload foto ${i + 1} dari ${waiting.length}` });
      mark(file, { status: 'Mengupload', failed: false });
      const photo = await shrink(file).catch(() => null);
      if (!photo) {
        mark(file, { status: 'File tidak bisa dibaca. Pakai JPG, PNG atau WebP.', failed: true });
        continue;
      }
      setProgress((current) => ({ ...current, value: i * 2 + 1 }));
      const upload = new FormData();
      upload.set('photo', photo.blob, 'photo.jpg');
      upload.set('width', String(photo.width));
      upload.set('height', String(photo.height));
      upload.set('fileName', file.name);
      upload.set('category', category);
      const error = await uploadPhoto(upload).catch(() => 'Koneksi terputus. Coba lagi.');
      if (!error) saved++;
      mark(file, error ? { status: error, failed: true } : { status: 'Selesai', done: true });
    }

    setProgress(null);
    setSummary(`${saved} dari ${waiting.length} foto sudah masuk ke website.`);
  }

  return (
    <form className="upload" onSubmit={onSubmit}>
      <label className="drop" data-dragging={dragging}>
        <strong>{dragging ? 'Lepaskan foto di sini' : 'Pilih atau tarik foto ke sini'}</strong>
        <span>Bisa banyak sekaligus: JPG, PNG atau WebP.</span>
        {/* The browser itself accepts dropped files on a file input, so it covers the whole area */}
        <input id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={add} onDragEnter={() => setDragging(true)} onDragLeave={() => setDragging(false)} onDrop={() => setDragging(false)} />
      </label>

      {rows.length > 0 && (
        <ul className="queue">
          {rows.map((row, i) => (
            <li key={i}>
              <span className="file">{row.file.name}</span>
              <span className={row.failed || row.duplicate ? 'failed' : undefined}>{row.status}</span>
              {!progress && row.duplicate && (
                <button className="link-button" type="button" aria-label={`Tetap upload ${row.file.name}`} onClick={() => setRows(rows.map((other) => (other === row ? { file: row.file, status: 'Menunggu' } : other)))}>Tetap upload</button>
              )}
              {!progress && !row.done && (
                <button className="link-button" type="button" aria-label={`Batalkan ${row.file.name}`} onClick={() => setRows(rows.filter((other) => other !== row))}>Batal</button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="upload-send">
        <div className="form-row">
          <label htmlFor="category">Kategori</label>
          <select id="category" name="category" defaultValue="" required>
            <option value="">Pilih kategori</option>
            {categories.map(({ slug, label }) => <option key={slug} value={slug}>{label}</option>)}
          </select>
        </div>
        <button className="btn" disabled={progress !== null || waiting.length === 0}>
          {waiting.length > 0 ? `Upload ${waiting.length} foto` : 'Upload'}
        </button>
      </div>

      {progress && <progress value={progress.value} max={progress.max} aria-label="Progres upload" />}
      <p className="form-note" role="status">{progress?.text ?? (summary || (duplicates > 0 && `${duplicates} foto sudah ada, jadi tidak ikut diupload.`))}</p>
    </form>
  );
}

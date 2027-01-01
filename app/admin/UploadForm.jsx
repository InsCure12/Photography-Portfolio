'use client';

import { useState } from 'react';
import { LONGEST_SIDE } from '../../lib/uploadPath.mjs';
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

export default function UploadForm({ categories }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [failures, setFailures] = useState([]);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const files = data.getAll('photos');
    const failed = [];
    setBusy(true);
    setFailures([]);

    for (const [i, file] of files.entries()) {
      setStatus(`Mengupload ${i + 1} dari ${files.length}: ${file.name}`);
      const photo = await shrink(file).catch(() => null);
      if (!photo) {
        failed.push(`${file.name}: file tidak bisa dibaca. Pakai JPG, PNG atau WebP.`);
        continue;
      }
      const upload = new FormData();
      upload.set('photo', photo.blob, 'photo.jpg');
      upload.set('width', String(photo.width));
      upload.set('height', String(photo.height));
      upload.set('fileName', file.name);
      upload.set('category', String(data.get('category')));
      const error = await uploadPhoto(upload).catch(() => 'Koneksi terputus. Coba lagi.');
      if (error) failed.push(`${file.name}: ${error}`);
    }

    setStatus(`${files.length - failed.length} dari ${files.length} foto sudah masuk ke website.`);
    setFailures(failed);
    setBusy(false);
    if (failed.length === 0) form.reset();
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="form-row">
        <label htmlFor="photos">Foto (bisa pilih banyak)</label>
        <input id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
      </div>
      <div className="form-row">
        <label htmlFor="category">Kategori</label>
        <select id="category" name="category" defaultValue="" required>
          <option value="">Pilih kategori</option>
          {categories.map(({ slug, label }) => <option key={slug} value={slug}>{label}</option>)}
        </select>
      </div>
      <button className="btn" disabled={busy}>{busy ? 'Mengupload' : 'Upload ke website'}</button>
      <p className="form-note" role="status">{status}</p>
      {failures.length > 0 && (
        <ul role="alert">
          {failures.map((failure) => <li key={failure}>{failure}</li>)}
        </ul>
      )}
    </form>
  );
}

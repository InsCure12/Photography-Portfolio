'use client';

import { useState, type FormEvent } from 'react';
import { categories } from '@/lib/photos';
import { uploadPhoto } from './actions';

const LONGEST_SIDE = 2000;

// Re-encoding also drops the camera's EXIF data, GPS location included.
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  if (!blob) throw new Error('encode failed');
  return { blob, width: canvas.width, height: canvas.height };
}

export default function UploadForm() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [failures, setFailures] = useState<string[]>([]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const files = data.getAll('photos') as File[];
    const failed: string[] = [];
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
      upload.set('title', String(data.get('title')));
      const error = await uploadPhoto(upload).catch(() => 'Koneksi terputus. Coba lagi.');
      if (error) failed.push(`${file.name}: ${error}`);
    }

    setStatus(`${files.length - failed.length} dari ${files.length} foto sudah tampil di website.`);
    setFailures(failed);
    setBusy(false);
    if (failed.length === 0) form.reset();
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="photos">Foto (bisa pilih banyak)</label>
        <input id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
      </div>
      <div className="field-pair">
        <div className="field">
          <label htmlFor="category">Kategori</label>
          <select id="category" name="category" defaultValue="" required>
            <option value="">Pilih kategori</option>
            {categories.map(({ id, label }) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="title">Judul (opsional)</label>
          <input id="title" name="title" type="text" maxLength={80} placeholder="Engagement" />
        </div>
      </div>
      <button className="button" disabled={busy}>{busy ? 'Mengupload' : 'Upload ke website'}</button>
      <p className="form-status" role="status">{status}</p>
      {failures.length > 0 && (
        <ul role="alert">
          {failures.map((failure) => <li key={failure}>{failure}</li>)}
        </ul>
      )}
    </form>
  );
}

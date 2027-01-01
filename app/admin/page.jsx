import Image from 'next/image';
import { getCategories, labelFor } from '../../lib/photos.mjs';
import { getUploads, storageReady } from '../../lib/uploads.mjs';
import { isAdmin, logout } from './actions';
import DeleteButton from './DeleteButton';
import LoginForm from './LoginForm';
import UploadForm from './UploadForm';

export const metadata = { title: 'Admin | Dipograph', robots: { index: false } };

export default async function Admin() {
  if (!(await isAdmin())) {
    return (
      <main className="admin" lang="id">
        <h1 className="display">Masuk admin</h1>
        <LoginForm />
      </main>
    );
  }

  const [uploads, categories] = await Promise.all([getUploads(), getCategories()]);
  return (
    <main className="admin" lang="id">
      <div className="admin-head">
        <h1 className="display">Upload foto</h1>
        <form action={logout}><button className="btn">Keluar</button></form>
      </div>
      {storageReady()
        ? <UploadForm categories={categories.map(({ slug, label }) => ({ slug, label }))} />
        : <p>Penyimpanan foto (Vercel Blob) belum dihubungkan ke proyek ini.</p>}

      <h2>Foto yang diupload dari sini ({uploads.length})</h2>
      {uploads.length === 0 && <p>Belum ada. Pilih foto di atas untuk mulai.</p>}
      <ul className="uploads">
        {uploads.map(({ src, slug, width, height, name }) => (
          <li key={src}>
            <Image src={src} width={width} height={height} sizes="220px" alt="" />
            <p>{labelFor(slug)}<br /><span className="file">{name}.jpg</span></p>
            <DeleteButton url={src} name={`${name}.jpg`} />
          </li>
        ))}
      </ul>
    </main>
  );
}

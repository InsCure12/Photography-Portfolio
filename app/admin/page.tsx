import type { Metadata } from 'next';
import { photoSrc } from '@/lib/photos';
import { storageReady, uploadedPhotos } from '@/lib/uploads';
import { isAdmin, logout } from './actions';
import DeleteButton from './DeleteButton';
import LoginForm from './LoginForm';
import UploadForm from './UploadForm';
import Image from 'next/image';

export const metadata: Metadata = { title: 'Admin | Adip JPEG', robots: { index: false } };
// Without this, a build with no ADMIN_PASSWORD would freeze the login page as static.
export const dynamic = 'force-dynamic';

export default async function Admin() {
  if (!(await isAdmin())) {
    return (
      <main className="book admin" lang="id">
        <div className="wrap">
          <h1>Masuk admin</h1>
          <LoginForm />
        </div>
      </main>
    );
  }

  const uploads = await uploadedPhotos();
  return (
    <main className="book admin" lang="id">
      <div className="wrap">
        <div className="admin-head">
          <h1>Upload foto</h1>
          <form action={logout}>
            <button className="plain">Keluar</button>
          </form>
        </div>
        {storageReady() ? <UploadForm /> : <p className="lead">Penyimpanan foto (Vercel Blob) belum dihubungkan ke proyek ini.</p>}

        <h2>Foto yang sudah diupload ({uploads.length})</h2>
        {uploads.length === 0 && <p className="lead">Belum ada. Pilih foto di atas untuk mulai.</p>}
        <ul className="uploads">
          {uploads.map((photo) => (
            <li key={photo.src}>
              <Image src={photoSrc(photo)} width={photo.width} height={photo.height} sizes="200px" alt={photo.alt} />
              <p>{photo.title}, {photo.category}<br />{photo.file}</p>
              <DeleteButton url={photo.src} name={`${photo.title} ${photo.file}`} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

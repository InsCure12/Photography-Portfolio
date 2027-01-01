import Image from 'next/image';
import Link from 'next/link';
import { getCategories, labelFor } from '../../lib/photos.mjs';
import { photoKey } from '../../lib/uploadPath.mjs';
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
  // Which category each photo on the website is in, to notice photos that are already there
  const existing = new Map([
    ...categories.flatMap((c) => c.photos.filter((p) => p.name).map((p) => [photoKey(`${p.name}.webp`), c.label])),
    ...uploads.map((u) => [photoKey(`${u.name}.jpg`), labelFor(u.slug)]),
  ]);
  const total = categories.reduce((sum, c) => sum + c.photos.length, 0);
  return (
    <main className="admin" lang="id">
      <div className="admin-bar">
        <span className="logo">DIPOGRAPH</span>
        <Link className="text-link" href="/portfolio">Lihat portfolio</Link>
        <form action={logout}><button className="link-button">Keluar</button></form>
      </div>
      <div className="dashboard">
        <div>
          <section className="panel">
            <h1>Upload foto</h1>
            {storageReady()
              ? <UploadForm categories={categories.map(({ slug, label }) => ({ slug, label }))} existing={existing} />
              : <p>Penyimpanan foto (Vercel Blob) belum dihubungkan ke proyek ini.</p>}
          </section>
          <section className="panel">
            <h2>Diupload dari sini ({uploads.length})</h2>
            {uploads.length === 0 && <p>Belum ada. Foto yang Anda upload akan muncul di sini.</p>}
            <ul className="uploads">
              {uploads.map(({ src, slug, width, height, name }) => (
                <li key={src}>
                  <Image src={src} width={width} height={height} sizes="220px" alt="" />
                  <p>{labelFor(slug)}<br /><span className="file">{name}.jpg</span></p>
                  <DeleteButton url={src} name={`${name}.jpg`} />
                </li>
              ))}
            </ul>
          </section>
        </div>
        <section className="panel">
          <h2>Foto di website</h2>
          <p className="total">{total}</p>
          <ul className="counts">
            {categories.map((c) => <li key={c.slug}><Link href={`/portfolio/${c.slug}`}>{c.label}</Link> <span>{c.photos.length}</span></li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}

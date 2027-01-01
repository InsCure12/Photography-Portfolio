'use client';

import { useTransition } from 'react';
import { deletePhoto } from './actions';

export default function DeleteButton({ url, name }: { url: string; name: string }) {
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!confirm(`Hapus "${name}" dari website? Foto ini tidak bisa dikembalikan.`)) return;
    startTransition(async () => {
      const error = await deletePhoto(url).catch(() => 'Koneksi terputus. Foto belum tentu terhapus, muat ulang halaman.');
      if (error) alert(error);
    });
  }

  return (
    <button className="plain" type="button" disabled={pending} aria-label={`Hapus ${name}`} onClick={onClick}>
      {pending ? 'Menghapus' : 'Hapus'}
    </button>
  );
}

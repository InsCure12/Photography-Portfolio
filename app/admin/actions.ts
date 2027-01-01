'use server';

import { del, head, put } from '@vercel/blob';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { toPath } from '@/lib/photos';
import { createSession, samePassword, SESSION_DAYS, validSession } from '@/lib/session';

const COOKIE = 'admin';
const MAX_BYTES = 3.5 * 1024 * 1024;

function adminPassword() {
  const password = process.env.ADMIN_PASSWORD ?? '';
  return password.length >= 12 ? password : null;
}

export async function isAdmin() {
  const password = adminPassword();
  return password !== null && validSession((await cookies()).get(COOKIE)?.value, password);
}

export async function login(_: string, form: FormData) {
  const password = adminPassword();
  if (!password) return 'ADMIN_PASSWORD belum diatur di Vercel, atau kurang dari 12 karakter.';
  if (!samePassword(String(form.get('password')), password)) {
    // shortcut: slows guessing only, add a Vercel Firewall rate limit on /admin if it is ever attacked.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return 'Password salah. Coba lagi.';
  }
  (await cookies()).set(COOKIE, createSession(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/admin',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  revalidatePath('/admin');
  return '';
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: '/admin' });
  revalidatePath('/admin');
}

// Returns an error message, or an empty string when the photo is saved.
export async function uploadPhoto(form: FormData) {
  if (!(await isAdmin())) return 'Sesi berakhir. Muat ulang halaman lalu masuk lagi.';
  const photo = form.get('photo');
  const path = toPath(
    String(form.get('category')),
    Number(form.get('width')),
    Number(form.get('height')),
    String(form.get('title') ?? ''),
    String(form.get('fileName')),
  );
  if (!path || !(photo instanceof File) || photo.size > MAX_BYTES) return 'Foto atau kategorinya tidak valid.';
  const bytes = Buffer.from(await photo.arrayBuffer());
  if (bytes.subarray(0, 3).toString('hex') !== 'ffd8ff') return 'File ini bukan foto JPG.';

  try {
    await put(path, bytes, { access: 'public', contentType: 'image/jpeg' });
  } catch (error) {
    console.error(error);
    const exists = error instanceof Error && error.message.includes('already exists');
    return exists ? 'Foto ini sudah pernah diupload.' : 'Penyimpanan menolak foto ini. Coba lagi sebentar.';
  }
  revalidatePath('/');
  revalidatePath('/admin');
  return '';
}

export async function deletePhoto(url: string) {
  if (!(await isAdmin())) return 'Sesi berakhir. Muat ulang halaman lalu masuk lagi.';
  try {
    const { pathname } = await head(url);
    if (!pathname.startsWith('photos/')) return 'Foto tidak ditemukan.';
    await del(url);
  } catch (error) {
    console.error(error);
    return 'Foto gagal dihapus. Coba lagi sebentar.';
  }
  revalidatePath('/');
  revalidatePath('/admin');
  return '';
}

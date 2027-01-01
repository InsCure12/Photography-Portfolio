'use server';

import { del, head, put } from '@vercel/blob';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { getCategories } from '../../lib/photos.mjs';
import { createSession, samePassword, SESSION_DAYS, validSession } from '../../lib/session.mjs';
import { toPath } from '../../lib/uploadPath.mjs';

const COOKIE = 'admin';
const MAX_BYTES = 3.5 * 1024 * 1024;
const EXPIRED = 'Sesi berakhir. Muat ulang halaman lalu masuk lagi.';

function adminPassword() {
  const password = process.env.ADMIN_PASSWORD ?? '';
  return password.length >= 12 ? password : null;
}

export async function isAdmin() {
  const session = (await cookies()).get(COOKIE)?.value;
  const password = adminPassword();
  return password !== null && validSession(session, password);
}

export async function login(_, form) {
  const password = adminPassword();
  if (!password) return 'ADMIN_PASSWORD belum diatur di Vercel, atau kurang dari 12 karakter.';
  if (!samePassword(String(form.get('password')), password)) {
    // shortcut: slows guessing only, add a Vercel Firewall rate limit on /admin if it is ever attacked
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
  return '';
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: '/admin' });
}

// Returns an error message, or an empty string when the photo is saved
export async function uploadPhoto(form) {
  if (!(await isAdmin())) return EXPIRED;
  const photo = form.get('photo');
  const slug = String(form.get('category'));
  const path = toPath(slug, Number(form.get('width')), Number(form.get('height')), String(form.get('fileName')));
  const known = (await getCategories()).some((c) => c.slug === slug);
  if (!path || !known || !(photo instanceof File) || photo.size > MAX_BYTES) return 'Foto atau kategorinya tidak valid.';
  const bytes = Buffer.from(await photo.arrayBuffer());
  if (bytes.subarray(0, 3).toString('hex') !== 'ffd8ff') return 'File ini bukan foto JPG.';

  try {
    await put(path, bytes, { access: 'public', contentType: 'image/jpeg' });
  } catch (error) {
    console.error(error);
    return error.message?.includes('already exists') ? 'Nama foto ini sudah ada di kategori ini. Kalau fotonya berbeda, ganti nama filenya.' : 'Penyimpanan menolak foto ini. Coba lagi sebentar.';
  }
  revalidatePath('/', 'layout');
  return '';
}

export async function deletePhoto(url) {
  if (!(await isAdmin())) return EXPIRED;
  try {
    const { pathname } = await head(url);
    if (!pathname.startsWith('photos/')) return 'Foto tidak ditemukan.';
    await del(url);
  } catch (error) {
    console.error(error);
    return 'Foto gagal dihapus. Coba lagi sebentar.';
  }
  revalidatePath('/', 'layout');
  return '';
}

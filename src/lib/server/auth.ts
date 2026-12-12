import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db } from './db';

export const SESSION_COOKIE = 'alodlo_admin';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export async function createSession(adminId: string): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  await db.adminSession.create({
    data: {
      tokenHash: sha256(token),
      adminId,
      expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000),
    },
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export const getAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.adminSession.findUnique({
    where: { tokenHash: sha256(token) },
    select: { expiresAt: true, admin: { select: { id: true, email: true, name: true } } },
  });
  if (!session || session.expiresAt <= new Date()) return null;
  return session.admin;
});

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.adminSession.deleteMany({ where: { tokenHash: sha256(token) } });
  jar.delete(SESSION_COOKIE);
}

/** Every admin page calls this itself; a layout check alone is not a guard. */
export async function requireAdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

import { createSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { ApiError, clientIp, enforceLimit, readBody, route } from '@/lib/server/http';
import { hashPassword, verifyPassword } from '@/lib/server/password';
import { loginSchema } from '@/lib/server/validation';

let decoy: Promise<string> | null = null;

export const POST = route({ limit: { name: 'login-ip', max: 20, windowSeconds: 900 } }, async (req) => {
  const { email, password } = await readBody(req, loginSchema);
  await enforceLimit(`login:${email}:${clientIp(req)}`, 5, 900);
  await enforceLimit(`login-account:${email}`, 50, 900);

  const admin = await db.adminUser.findUnique({ where: { email } });
  // Hash even for unknown emails so response time does not reveal which accounts exist.
  decoy ??= hashPassword('decoy-password');
  const valid = await verifyPassword(password, admin?.passwordHash ?? (await decoy));
  if (!admin || !valid) throw new ApiError(401, 'Email or password is incorrect.');
  await createSession(admin.id);
});

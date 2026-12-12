import { createSession, getAdmin } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { ApiError, readBody, route } from '@/lib/server/http';
import { hashPassword, verifyPassword } from '@/lib/server/password';
import { passwordSchema } from '@/lib/server/validation';

export const POST = route({ admin: true, limit: { name: 'password', max: 5, windowSeconds: 900 } }, async (req) => {
  const { currentPassword, newPassword } = await readBody(req, passwordSchema);
  const { id } = (await getAdmin())!;
  const admin = await db.adminUser.findUniqueOrThrow({ where: { id } });
  if (!(await verifyPassword(currentPassword, admin.passwordHash))) {
    throw new ApiError(400, 'Current password is incorrect.');
  }
  await db.$transaction([
    db.adminUser.update({ where: { id }, data: { passwordHash: await hashPassword(newPassword) } }),
    db.adminSession.deleteMany({ where: { adminId: id } }),
  ]);
  await createSession(id);
});

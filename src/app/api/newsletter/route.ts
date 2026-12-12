import { db } from '@/lib/server/db';
import { queueNewsletterContact } from '@/lib/server/email';
import { readBody, route } from '@/lib/server/http';
import { emailSchema } from '@/lib/server/validation';

export const POST = route({ limit: { name: 'newsletter', max: 5, windowSeconds: 3600 } }, async (req) => {
  const { email } = await readBody(req, emailSchema);
  await db.subscriber.upsert({ where: { email }, update: {}, create: { email } });
  queueNewsletterContact(email);
});

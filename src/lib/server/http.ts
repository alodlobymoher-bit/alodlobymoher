import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { ZodError, type ZodType, type ZodTypeDef } from 'zod';
import { getAdmin } from './auth';
import { rateLimit } from './rateLimit';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const MAX_BODY_BYTES = 100_000;

export function clientIp(req: NextRequest): string {
  // Vercel sets these itself, so a client cannot spoof them there.
  return req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
}

export async function enforceLimit(key: string, limit: number, windowSeconds: number) {
  const result = await rateLimit(key, limit, windowSeconds);
  if (!result.ok) {
    throw new ApiError(429, `Too many attempts. Try again in ${result.retryAfter} seconds.`);
  }
}

function assertSameOrigin(req: NextRequest) {
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  let originHost: string | null = null;
  try {
    originHost = origin ? new URL(origin).host : null;
  } catch {
    originHost = null;
  }
  if (!originHost || originHost !== host) throw new ApiError(403, 'Cross-site request blocked.');
}

export async function readBody<T>(req: NextRequest, schema: ZodType<T, ZodTypeDef, unknown>): Promise<T> {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) throw new ApiError(413, 'Request is too large.');
  let json: unknown;
  try {
    json = raw ? JSON.parse(raw) : {};
  } catch {
    throw new ApiError(400, 'Invalid JSON.');
  }
  return schema.parse(json);
}

export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    const issue = error.issues[0];
    const field = issue?.path.join('.');
    return NextResponse.json(
      { error: field ? `${field}: ${issue.message}` : issue?.message ?? 'Invalid input.' },
      { status: 400 }
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = (error.meta?.target as string[] | undefined)?.join(', ') ?? 'value';
      return NextResponse.json({ error: `That ${target} is already in use.` }, { status: 409 });
    }
    if (error.code === 'P2025') return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }
  console.error(error);
  return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
}

interface RouteOptions {
  admin?: boolean;
  limit?: { name: string; max: number; windowSeconds: number };
}

type Ctx<P> = { params: Promise<P> };

/** Same-origin check, rate limit, admin auth and error mapping for JSON routes. */
export function route<P = Record<string, never>>(
  options: RouteOptions,
  handler: (req: NextRequest, params: P) => Promise<unknown>
) {
  return async (req: NextRequest, ctx: Ctx<P>): Promise<Response> => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') assertSameOrigin(req);
      if (options.limit) {
        const { name, max, windowSeconds } = options.limit;
        await enforceLimit(`${name}:${clientIp(req)}`, max, windowSeconds);
      }
      if (options.admin && !(await getAdmin())) throw new ApiError(401, 'Please sign in again.');
      const result = await handler(req, await ctx.params);
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
    } catch (error) {
      return errorResponse(error);
    }
  };
}

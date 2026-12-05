import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { verifyPassword } from '@/lib/auth-crypto';
import { SESSION_COOKIE_NAME, signSessionToken } from '@/lib/auth';
import { errorResponse, AppError } from '@/lib/errors';
import { recordAuditLog } from '@/lib/audit';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', 'Email and password are required.', 400);
    }

    const operator = await prisma.operator.findUnique({
      where: { email: parsed.data.email },
    });

    if (!operator || !verifyPassword(parsed.data.password, operator.passwordHash)) {
      await recordAuditLog({
        businessId: operator?.businessId ?? 'unknown',
        actorType: 'anonymous',
        actorId: parsed.data.email,
        action: 'auth.login',
        resourceType: 'Operator',
        resourceId: operator?.id ?? 'unknown',
        outcome: 'denied',
      });
      throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password.', 401);
    }

    const token = signSessionToken({
      operatorId: operator.id,
      businessId: operator.businessId,
    });

    await recordAuditLog({
      businessId: operator.businessId,
      actorType: 'operator',
      actorId: operator.id,
      action: 'auth.login',
      resourceType: 'Operator',
      resourceId: operator.id,
      outcome: 'success',
    });

    const res = NextResponse.json({
      operator: {
        id: operator.id,
        email: operator.email,
        name: operator.name,
        businessId: operator.businessId,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    return errorResponse(err);
  }
}

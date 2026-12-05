import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireOperator } from '@/lib/auth';
import { errorResponse, AppError } from '@/lib/errors';
import { revertScriptVersion } from '@/lib/domain/script';

const revertSchema = z.object({
  targetVersion: z.number().int().positive(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const operator = await requireOperator();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = revertSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', 'targetVersion is required.', 400);
    }
    const script = await revertScriptVersion(
      operator.id,
      operator.businessId,
      id,
      parsed.data.targetVersion
    );
    return NextResponse.json({ script });
  } catch (err) {
    return errorResponse(err);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { requireOperator } from '@/lib/auth';
import { errorResponse } from '@/lib/errors';
import { fillTemplatesForBrief } from '@/lib/domain/script';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const operator = await requireOperator();
    const { id } = await context.params;
    const scripts = await fillTemplatesForBrief(operator.id, operator.businessId, id);
    return NextResponse.json({ scripts });
  } catch (err) {
    return errorResponse(err);
  }
}

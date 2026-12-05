import { NextRequest, NextResponse } from 'next/server';
import { requireOperator } from '@/lib/auth';
import { errorResponse } from '@/lib/errors';
import { editScript } from '@/lib/domain/script';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const operator = await requireOperator();
    const { id } = await context.params;
    const body = await req.json();
    const script = await editScript(operator.id, operator.businessId, id, body);
    return NextResponse.json({ script });
  } catch (err) {
    return errorResponse(err);
  }
}

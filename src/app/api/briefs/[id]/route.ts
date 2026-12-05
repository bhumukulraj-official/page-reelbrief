import { NextRequest, NextResponse } from 'next/server';
import { requireOperator } from '@/lib/auth';
import { errorResponse } from '@/lib/errors';
import { getBrief, updateBrief } from '@/lib/domain/brief';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const operator = await requireOperator();
    const { id } = await context.params;
    const brief = await getBrief(operator.id, operator.businessId, id);
    return NextResponse.json({ brief });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const operator = await requireOperator();
    const { id } = await context.params;
    const body = await req.json();
    const brief = await updateBrief(operator.id, operator.businessId, id, body);
    return NextResponse.json({ brief });
  } catch (err) {
    return errorResponse(err);
  }
}

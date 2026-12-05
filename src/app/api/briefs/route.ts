import { NextRequest, NextResponse } from 'next/server';
import { requireOperator } from '@/lib/auth';
import { errorResponse } from '@/lib/errors';
import { createBrief, listBriefs } from '@/lib/domain/brief';

export async function GET() {
  try {
    const operator = await requireOperator();
    const briefs = await listBriefs(operator.id, operator.businessId);
    return NextResponse.json({ briefs });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const operator = await requireOperator();
    const body = await req.json();
    const brief = await createBrief(operator.id, operator.businessId, body);
    return NextResponse.json({ brief }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}

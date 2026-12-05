import { NextResponse } from 'next/server';
import { requireOperator } from '@/lib/auth';
import { errorResponse } from '@/lib/errors';

export async function GET() {
  try {
    const operator = await requireOperator();
    return NextResponse.json({ operator });
  } catch (err) {
    return errorResponse(err);
  }
}

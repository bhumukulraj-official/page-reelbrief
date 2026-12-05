import { NextRequest, NextResponse } from 'next/server';
import { requireOperator } from '@/lib/auth';
import { errorResponse } from '@/lib/errors';
import { exportScriptVersion } from '@/lib/domain/export';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const operator = await requireOperator();
    const { id } = await context.params;
    let scriptVersionId: string | undefined;
    try {
      const body = await req.json();
      if (body && typeof body.scriptVersionId === 'string') {
        scriptVersionId = body.scriptVersionId;
      }
    } catch {
      // optional body
    }
    const batch = await exportScriptVersion(operator.id, operator.businessId, id, scriptVersionId);
    return NextResponse.json({ exportBatch: batch });
  } catch (err) {
    return errorResponse(err);
  }
}

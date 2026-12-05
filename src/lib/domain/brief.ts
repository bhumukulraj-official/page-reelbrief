import { z } from 'zod';
import { prisma } from '../db';
import { AppError } from '../errors';
import { recordAuditLog } from '../audit';

export const briefInputSchema = z.object({
  productName: z.string().trim().min(1, 'Product name is required').max(120, 'Product name max 120 characters'),
  offer: z.string().trim().max(300, 'Offer max 300 characters').default(''),
  audience: z.string().trim().max(300, 'Audience max 300 characters').default(''),
  cta: z.string().trim().max(300, 'Call to action max 300 characters').default(''),
});

export type BriefInput = z.infer<typeof briefInputSchema>;

export async function createBrief(operatorId: string, businessId: string, rawInput: unknown) {
  const parsed = briefInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'Invalid brief input.', 400, parsed.error.flatten().fieldErrors);
  }

  const brief = await prisma.brief.create({
    data: {
      businessId,
      operatorId,
      currentVersion: 1,
      versions: {
        create: {
          version: 1,
          ...parsed.data,
        },
      },
    },
    include: {
      versions: { orderBy: { version: 'desc' }, take: 1 },
    },
  });

  await recordAuditLog({
    businessId,
    actorType: 'operator',
    actorId: operatorId,
    action: 'brief.create',
    resourceType: 'Brief',
    resourceId: brief.id,
    outcome: 'success',
  });

  return brief;
}

export async function updateBrief(
  operatorId: string,
  businessId: string,
  briefId: string,
  rawInput: unknown
) {
  const parsed = briefInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'Invalid brief input.', 400, parsed.error.flatten().fieldErrors);
  }

  const existing = await prisma.brief.findUnique({ where: { id: briefId } });
  if (!existing) {
    throw new AppError('NOT_FOUND', 'Brief not found.', 404);
  }
  if (existing.operatorId !== operatorId || existing.businessId !== businessId) {
    await recordAuditLog({
      businessId,
      actorType: 'operator',
      actorId: operatorId,
      action: 'brief.update',
      resourceType: 'Brief',
      resourceId: briefId,
      outcome: 'denied',
    });
    throw new AppError('FORBIDDEN', 'Access denied.', 403);
  }

  const nextVersion = existing.currentVersion + 1;
  const updated = await prisma.brief.update({
    where: { id: briefId },
    data: {
      currentVersion: nextVersion,
      versions: {
        create: {
          version: nextVersion,
          ...parsed.data,
        },
      },
    },
    include: {
      versions: { orderBy: { version: 'desc' }, take: 1 },
    },
  });

  await recordAuditLog({
    businessId,
    actorType: 'operator',
    actorId: operatorId,
    action: 'brief.update',
    resourceType: 'Brief',
    resourceId: briefId,
    outcome: 'success',
  });

  return updated;
}

export async function getBrief(operatorId: string, businessId: string, briefId: string) {
  const brief = await prisma.brief.findUnique({
    where: { id: briefId },
    include: {
      versions: { orderBy: { version: 'desc' } },
      scripts: {
        include: {
          template: true,
          versions: { orderBy: { version: 'desc' } },
        },
        orderBy: { template: { sortOrder: 'asc' } },
      },
    },
  });

  if (!brief) {
    throw new AppError('NOT_FOUND', 'Brief not found.', 404);
  }
  if (brief.operatorId !== operatorId || brief.businessId !== businessId) {
    await recordAuditLog({
      businessId,
      actorType: 'operator',
      actorId: operatorId,
      action: 'brief.read',
      resourceType: 'Brief',
      resourceId: briefId,
      outcome: 'denied',
    });
    throw new AppError('FORBIDDEN', 'Access denied.', 403);
  }

  return brief;
}

export async function listBriefs(operatorId: string, businessId: string) {
  return prisma.brief.findMany({
    where: { operatorId, businessId },
    include: {
      versions: { orderBy: { version: 'desc' }, take: 1 },
      _count: { select: { scripts: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

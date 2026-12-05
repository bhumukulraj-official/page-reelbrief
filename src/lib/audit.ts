import { prisma } from './db';

export interface AuditInput {
  businessId: string;
  actorType: 'operator' | 'worker' | 'anonymous';
  actorId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  outcome: 'success' | 'denied' | 'error';
}

export async function recordAuditLog(input: AuditInput) {
  await prisma.auditLog.create({
    data: {
      businessId: input.businessId,
      actorType: input.actorType,
      actorId: input.actorId,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      outcome: input.outcome,
    },
  });
}

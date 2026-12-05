import { z } from 'zod';
import { prisma } from '../db';
import { AppError } from '../errors';
import { recordAuditLog } from '../audit';
import { substituteTemplate } from './template';

export const MAX_SCRIPT_LENGTH = 5000;
export const MAX_SCRIPT_VERSIONS = 50;

export const editScriptSchema = z.object({
  content: z.string().max(MAX_SCRIPT_LENGTH, `Script text max ${MAX_SCRIPT_LENGTH} characters`),
  expectedVersion: z.number().int().positive(),
});

export async function fillTemplatesForBrief(
  operatorId: string,
  businessId: string,
  briefId: string
) {
  const brief = await prisma.brief.findUnique({
    where: { id: briefId },
    include: {
      versions: { orderBy: { version: 'desc' }, take: 1 },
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
      action: 'script.fill',
      resourceType: 'Brief',
      resourceId: briefId,
      outcome: 'denied',
    });
    throw new AppError('FORBIDDEN', 'Access denied.', 403);
  }

  const latestBriefVersion = brief.versions[0];
  if (!latestBriefVersion) {
    throw new AppError('INVALID_STATE', 'Brief has no saved version.', 400);
  }

  const templates = await prisma.template.findMany({
    where: { isActive: true },
    include: {
      versions: { orderBy: { version: 'desc' }, take: 1 },
    },
    orderBy: { sortOrder: 'asc' },
  });

  if (templates.length !== 3 || templates.some((t) => t.versions.length === 0)) {
    throw new AppError(
      'TEMPLATE_CONFIG_ERROR',
      'Three active templates with versions are required.',
      500
    );
  }

  const scripts = await prisma.$transaction(async (tx) => {
    const results = [];
    for (const tpl of templates) {
      const tplVersion = tpl.versions[0];
      const filledContent = substituteTemplate(tplVersion.body, {
        productName: latestBriefVersion.productName,
        offer: latestBriefVersion.offer,
        audience: latestBriefVersion.audience,
        cta: latestBriefVersion.cta,
      });

      const existingScript = await tx.script.findUnique({
        where: {
          briefId_templateId: {
            briefId: brief.id,
            templateId: tpl.id,
          },
        },
      });

      if (!existingScript) {
        const created = await tx.script.create({
          data: {
            businessId,
            operatorId,
            briefId: brief.id,
            templateId: tpl.id,
            status: 'filled',
            currentVersion: 1,
            versions: {
              create: {
                version: 1,
                content: filledContent,
                sourceBriefVersionId: latestBriefVersion.id,
                templateVersionId: tplVersion.id,
              },
            },
          },
          include: {
            template: true,
            versions: { orderBy: { version: 'desc' } },
          },
        });
        results.push(created);
      } else {
        if (existingScript.currentVersion >= MAX_SCRIPT_VERSIONS) {
          throw new AppError(
            'VERSION_LIMIT_REACHED',
            `Maximum ${MAX_SCRIPT_VERSIONS} versions per script reached.`,
            409
          );
        }
        const nextVersion = existingScript.currentVersion + 1;
        const updated = await tx.script.update({
          where: { id: existingScript.id },
          data: {
            status: 'filled',
            currentVersion: nextVersion,
            versions: {
              create: {
                version: nextVersion,
                content: filledContent,
                sourceBriefVersionId: latestBriefVersion.id,
                templateVersionId: tplVersion.id,
              },
            },
          },
          include: {
            template: true,
            versions: { orderBy: { version: 'desc' } },
          },
        });
        results.push(updated);
      }
    }
    return results;
  });

  await recordAuditLog({
    businessId,
    actorType: 'worker',
    actorId: 'deterministic-substitutor',
    action: 'script.fill',
    resourceType: 'Brief',
    resourceId: brief.id,
    outcome: 'success',
  });

  return scripts;
}

export async function editScript(
  operatorId: string,
  businessId: string,
  scriptId: string,
  rawInput: unknown
) {
  const parsed = editScriptSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'Invalid script edit.', 400, parsed.error.flatten().fieldErrors);
  }

  const script = await prisma.script.findUnique({
    where: { id: scriptId },
    include: {
      versions: { orderBy: { version: 'desc' }, take: 1 },
    },
  });

  if (!script) {
    throw new AppError('NOT_FOUND', 'Script not found.', 404);
  }
  if (script.operatorId !== operatorId || script.businessId !== businessId) {
    await recordAuditLog({
      businessId,
      actorType: 'operator',
      actorId: operatorId,
      action: 'script.edit',
      resourceType: 'Script',
      resourceId: scriptId,
      outcome: 'denied',
    });
    throw new AppError('FORBIDDEN', 'Access denied.', 403);
  }

  if (script.currentVersion !== parsed.data.expectedVersion) {
    throw new AppError(
      'STALE_VERSION',
      'Script was modified elsewhere. Refresh and try again.',
      409
    );
  }

  if (script.currentVersion >= MAX_SCRIPT_VERSIONS) {
    throw new AppError(
      'VERSION_LIMIT_REACHED',
      `Maximum ${MAX_SCRIPT_VERSIONS} versions per script reached.`,
      409
    );
  }

  const latestVersion = script.versions[0];
  if (!latestVersion) {
    throw new AppError('INVALID_STATE', 'Script has no base version.', 400);
  }

  const nextVersion = script.currentVersion + 1;
  const updated = await prisma.script.update({
    where: { id: scriptId },
    data: {
      status: 'edited',
      currentVersion: nextVersion,
      versions: {
        create: {
          version: nextVersion,
          content: parsed.data.content,
          sourceBriefVersionId: latestVersion.sourceBriefVersionId,
          templateVersionId: latestVersion.templateVersionId,
        },
      },
    },
    include: {
      template: true,
      versions: { orderBy: { version: 'desc' } },
    },
  });

  await recordAuditLog({
    businessId,
    actorType: 'operator',
    actorId: operatorId,
    action: 'script.edit',
    resourceType: 'Script',
    resourceId: scriptId,
    outcome: 'success',
  });

  return updated;
}

export async function revertScriptVersion(
  operatorId: string,
  businessId: string,
  scriptId: string,
  targetVersion: number
) {
  const script = await prisma.script.findUnique({
    where: { id: scriptId },
    include: {
      versions: true,
    },
  });

  if (!script) {
    throw new AppError('NOT_FOUND', 'Script not found.', 404);
  }
  if (script.operatorId !== operatorId || script.businessId !== businessId) {
    throw new AppError('FORBIDDEN', 'Access denied.', 403);
  }

  const target = script.versions.find((v) => v.version === targetVersion);
  if (!target) {
    throw new AppError('NOT_FOUND', 'Target script version not found.', 404);
  }

  if (script.currentVersion >= MAX_SCRIPT_VERSIONS) {
    throw new AppError(
      'VERSION_LIMIT_REACHED',
      `Maximum ${MAX_SCRIPT_VERSIONS} versions per script reached.`,
      409
    );
  }

  const nextVersion = script.currentVersion + 1;
  const updated = await prisma.script.update({
    where: { id: scriptId },
    data: {
      status: 'edited',
      currentVersion: nextVersion,
      versions: {
        create: {
          version: nextVersion,
          content: target.content,
          sourceBriefVersionId: target.sourceBriefVersionId,
          templateVersionId: target.templateVersionId,
        },
      },
    },
    include: {
      template: true,
      versions: { orderBy: { version: 'desc' } },
    },
  });

  await recordAuditLog({
    businessId,
    actorType: 'operator',
    actorId: operatorId,
    action: 'script.revert',
    resourceType: 'Script',
    resourceId: scriptId,
    outcome: 'success',
  });

  return updated;
}

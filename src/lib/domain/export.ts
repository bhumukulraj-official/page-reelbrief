import crypto from 'node:crypto';
import { prisma } from '../db';
import { AppError } from '../errors';
import { recordAuditLog } from '../audit';

export function slugifyAscii(input: string, fallback = 'item'): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || fallback;
}

export function buildExportFilename(
  productName: string,
  templateSlug: string,
  version: number
): string {
  const productSlug = slugifyAscii(productName, 'product');
  const tplSlug = slugifyAscii(templateSlug, 'template');
  return `${productSlug}-${tplSlug}-v${version}.txt`;
}

export async function exportScriptVersion(
  operatorId: string,
  businessId: string,
  scriptId: string,
  scriptVersionId?: string
) {
  const script = await prisma.script.findUnique({
    where: { id: scriptId },
    include: {
      template: true,
      versions: {
        orderBy: { version: 'desc' },
        include: { sourceBriefVersion: true },
      },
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
      action: 'script.export',
      resourceType: 'Script',
      resourceId: scriptId,
      outcome: 'denied',
    });
    throw new AppError('FORBIDDEN', 'Access denied.', 403);
  }

  const targetVersion = scriptVersionId
    ? script.versions.find((v) => v.id === scriptVersionId)
    : script.versions[0];

  if (!targetVersion) {
    throw new AppError('NOT_FOUND', 'Script version not found.', 404);
  }

  const existingBatch = await prisma.exportBatch.findUnique({
    where: {
      scriptVersionId_format_encoding: {
        scriptVersionId: targetVersion.id,
        format: 'txt',
        encoding: 'utf-8',
      },
    },
  });

  if (existingBatch) {
    return existingBatch;
  }

  const contentBuffer = Buffer.from(targetVersion.content, 'utf8');
  const checksumSha256 = crypto.createHash('sha256').update(contentBuffer).digest('hex');
  const filename = buildExportFilename(
    targetVersion.sourceBriefVersion.productName,
    script.template.slug,
    targetVersion.version
  );
  const exportNumber = `EXP-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  const batch = await prisma.$transaction(async (tx) => {
    const created = await tx.exportBatch.create({
      data: {
        exportNumber,
        businessId,
        operatorId,
        scriptVersionId: targetVersion.id,
        format: 'txt',
        encoding: 'utf-8',
        filename,
        byteSize: contentBuffer.byteLength,
        checksumSha256,
      },
    });

    await tx.script.update({
      where: { id: script.id },
      data: { status: 'exported' },
    });

    return created;
  });

  await recordAuditLog({
    businessId,
    actorType: 'operator',
    actorId: operatorId,
    action: 'script.export',
    resourceType: 'ExportBatch',
    resourceId: batch.id,
    outcome: 'success',
  });

  return batch;
}

export async function getExportForDownload(
  operatorId: string,
  businessId: string,
  exportId: string
) {
  const batch = await prisma.exportBatch.findUnique({
    where: { id: exportId },
    include: {
      scriptVersion: true,
    },
  });

  if (!batch) {
    throw new AppError('NOT_FOUND', 'Export batch not found.', 404);
  }
  if (batch.operatorId !== operatorId || batch.businessId !== businessId) {
    await recordAuditLog({
      businessId,
      actorType: 'operator',
      actorId: operatorId,
      action: 'export.download',
      resourceType: 'ExportBatch',
      resourceId: exportId,
      outcome: 'denied',
    });
    throw new AppError('FORBIDDEN', 'Access denied.', 403);
  }

  return batch;
}

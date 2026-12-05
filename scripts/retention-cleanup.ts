import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const now = new Date();
  const exportCutoff = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const dataCutoff = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

  const deletedExports = await prisma.exportBatch.deleteMany({
    where: { createdAt: { lt: exportCutoff } },
  });

  const deletedBriefs = await prisma.brief.deleteMany({
    where: { updatedAt: { lt: dataCutoff } },
  });

  const deletedLogs = await prisma.auditLog.deleteMany({
    where: { createdAt: { lt: dataCutoff } },
  });

  console.log(
    JSON.stringify({
      event: 'retention.cleanup',
      deletedExports: deletedExports.count,
      deletedBriefs: deletedBriefs.count,
      deletedLogs: deletedLogs.count,
    })
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

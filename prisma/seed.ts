import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth-crypto';

const prisma = new PrismaClient();

const TEMPLATES = [
  {
    slug: 'problem-agitate-solve',
    name: 'Problem – Agitate – Solve',
    sortOrder: 1,
    body: [
      'HOOK: Still struggling to find the right routine for {{audience}}?',
      'PROBLEM: Most options overpromise and leave {{audience}} stuck with the same frustration.',
      'SOLVE: Meet {{productName}} — built specifically for {{audience}}.',
      'OFFER: {{offer}}',
      'CTA: {{cta}}',
    ].join('\n\n'),
  },
  {
    slug: 'before-after-bridge',
    name: 'Before – After – Bridge',
    sortOrder: 2,
    body: [
      'BEFORE: Every day {{audience}} waste time guessing what actually works.',
      'AFTER: Imagine a simpler, more reliable routine with {{productName}}.',
      'BRIDGE: {{productName}} makes it easy for {{audience}} to get started today. {{offer}}',
      'CTA: {{cta}}',
    ].join('\n\n'),
  },
  {
    slug: 'social-proof-hook',
    name: 'Direct Offer & Proof Hook',
    sortOrder: 3,
    body: [
      'HOOK: Attention {{audience}} — here is why everyone is talking about {{productName}}.',
      'VALUE: {{productName}} is designed for {{audience}} who want straightforward results.',
      'OFFER: {{offer}}',
      'CTA: {{cta}}',
    ].join('\n\n'),
  },
];

async function main() {
  const email = process.env.SEED_OPERATOR_EMAIL || 'operator@reelbrief.local';
  const password = process.env.SEED_OPERATOR_PASSWORD || 'ReelBrief!Pilot2026';

  const operator = await prisma.operator.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: 'Pilot Operator',
      passwordHash: hashPassword(password),
      businessId: 'default-business',
    },
  });

  for (const tpl of TEMPLATES) {
    const template = await prisma.template.upsert({
      where: { slug: tpl.slug },
      update: { name: tpl.name, sortOrder: tpl.sortOrder, isActive: true },
      create: {
        slug: tpl.slug,
        name: tpl.name,
        sortOrder: tpl.sortOrder,
        isActive: true,
      },
    });

    await prisma.templateVersion.upsert({
      where: {
        templateId_version: {
          templateId: template.id,
          version: 1,
        },
      },
      update: { body: tpl.body },
      create: {
        templateId: template.id,
        version: 1,
        body: tpl.body,
      },
    });
  }

  const existingBriefs = await prisma.brief.count({
    where: { operatorId: operator.id },
  });

  if (existingBriefs === 0) {
    await prisma.brief.create({
      data: {
        businessId: operator.businessId,
        operatorId: operator.id,
        currentVersion: 1,
        versions: {
          create: {
            version: 1,
            productName: 'GlowDew Vitamin C Serum',
            offer: 'Flat 20% off your first bottle with code GLOW20',
            audience: 'busy professionals with dull skin',
            cta: 'Tap the link in bio to shop now',
          },
        },
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

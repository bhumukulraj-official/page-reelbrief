import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '@/lib/db';
import { createBrief, getBrief, updateBrief } from '@/lib/domain/brief';
import { fillTemplatesForBrief, editScript } from '@/lib/domain/script';
import { exportScriptVersion } from '@/lib/domain/export';
import { hashPassword } from '@/lib/auth-crypto';

describe('ReelBrief end-to-end domain integration (PostgreSQL)', () => {
  let operatorId = '';
  let otherOperatorId = '';
  const businessId = 'default-business';

  beforeAll(async () => {
    const op = await prisma.operator.findFirstOrThrow({
      where: { businessId },
    });
    operatorId = op.id;

    const other = await prisma.operator.upsert({
      where: { email: 'other-operator@reelbrief.local' },
      update: {},
      create: {
        email: 'other-operator@reelbrief.local',
        name: 'Other Operator',
        passwordHash: hashPassword('OtherPass!123'),
        businessId: 'other-business',
      },
    });
    otherOperatorId = other.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('completes F1 -> F2 -> F3 -> F4, enforces stale version 409, idempotent export, and cross-operator denial', async () => {
    // F1: Create brief
    const brief = await createBrief(operatorId, businessId, {
      productName: 'TestCoffee',
      offer: 'Buy 1 Get 1',
      audience: 'remote developers',
      cta: 'Order now',
    });
    expect(brief.currentVersion).toBe(1);

    // F1-F: Invalid update leaves prior brief unchanged
    await expect(
      updateBrief(operatorId, businessId, brief.id, { productName: '' })
    ).rejects.toMatchObject({ status: 400 });

    // RB-S-ACCESS: Cross-operator read denied
    await expect(
      getBrief(otherOperatorId, 'other-business', brief.id)
    ).rejects.toMatchObject({ status: 403 });

    // F2: Fill 3 fixed templates
    const scripts = await fillTemplatesForBrief(operatorId, businessId, brief.id);
    expect(scripts).toHaveLength(3);
    expect(scripts[0].status).toBe('filled');
    expect(scripts[0].versions[0].content).toContain('TestCoffee');

    // F3: Edit script
    const targetScript = scripts[0];
    const edited = await editScript(operatorId, businessId, targetScript.id, {
      content: 'Custom edited reel script text',
      expectedVersion: 1,
    });
    expect(edited.status).toBe('edited');
    expect(edited.currentVersion).toBe(2);

    // F3-F: Stale version returns 409
    await expect(
      editScript(operatorId, businessId, targetScript.id, {
        content: 'Stale overwrite attempt',
        expectedVersion: 1,
      })
    ).rejects.toMatchObject({ status: 409, code: 'STALE_VERSION' });

    // F4: Export script & idempotent re-export
    const batch1 = await exportScriptVersion(
      operatorId,
      businessId,
      targetScript.id,
      edited.versions[0].id
    );
    const batch2 = await exportScriptVersion(
      operatorId,
      businessId,
      targetScript.id,
      edited.versions[0].id
    );
    expect(batch1.id).toBe(batch2.id);
    expect(batch1.exportNumber).toBe(batch2.exportNumber);
    expect(batch1.filename).toContain('.txt');
  });
});

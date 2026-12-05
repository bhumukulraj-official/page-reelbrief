import { describe, it, expect } from 'vitest';
import { redactObject } from '@/lib/logger';

describe('logger redaction (RB-S-LOGS)', () => {
  it('redacts sensitive and brief/script content keys', () => {
    const redacted = redactObject({
      operatorId: 'op-1',
      password: 'secret-password',
      productName: 'GlowDew',
      offer: '20% off',
      nested: {
        content: 'My secret script',
        token: 'abc-123',
      },
    }) as Record<string, unknown>;

    expect(redacted.operatorId).toBe('op-1');
    expect(redacted.password).toBe('[REDACTED]');
    expect(redacted.productName).toBe('[REDACTED]');
    expect(redacted.offer).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).content).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).token).toBe('[REDACTED]');
  });
});

import { describe, it, expect } from 'vitest';
import { buildExportFilename } from '@/lib/domain/export';

describe('buildExportFilename (RB-03)', () => {
  it('builds safe ASCII filename', () => {
    expect(buildExportFilename('GlowDew Vitamin C Serum!', 'problem-agitate-solve', 2)).toBe(
      'glowdew-vitamin-c-serum-problem-agitate-solve-v2.txt'
    );
  });
});

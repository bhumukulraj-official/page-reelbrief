import { describe, it, expect } from 'vitest';
import { substituteTemplate, extractPlaceholders } from '@/lib/domain/template';

describe('substituteTemplate (RB-X-TPL, RB-X-INPUT)', () => {
  it('substitutes only the four approved placeholders', () => {
    const tpl = 'Product: {{productName}} | Offer: {{offer}} | For: {{audience}} | {{cta}}';
    const out = substituteTemplate(tpl, {
      productName: 'GlowDew',
      offer: '20% off',
      audience: 'runners',
      cta: 'Shop now',
    });
    expect(out).toBe('Product: GlowDew | Offer: 20% off | For: runners | Shop now');
  });

  it('renders empty fields as empty string with no punctuation cleanup', () => {
    const tpl = 'Buy {{productName}}! {{offer}} — {{cta}}';
    const out = substituteTemplate(tpl, {
      productName: 'GlowDew',
      offer: '',
      audience: '',
      cta: '',
    });
    expect(out).toBe('Buy GlowDew!  — ');
  });

  it('treats placeholder-like text in user input as literal (no re-substitution)', () => {
    const tpl = 'Name: {{productName}} | Offer: {{offer}}';
    const out = substituteTemplate(tpl, {
      productName: '{{offer}}',
      offer: '50% OFF',
      audience: '',
      cta: '',
    });
    expect(out).toBe('Name: {{offer}} | Offer: 50% OFF');
  });

  it('extracts placeholders accurately', () => {
    expect(extractPlaceholders('{{productName}} and {{cta}}')).toEqual(['productName', 'cta']);
  });
});

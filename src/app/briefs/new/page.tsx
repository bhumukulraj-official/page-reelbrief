'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewBriefPage() {
  const router = useRouter();
  const [productName, setProductName] = useState('');
  const [offer, setOffer] = useState('');
  const [audience, setAudience] = useState('');
  const [cta, setCta] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch('/api/briefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName, offer, audience, cta }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || 'Failed to save brief.');
        return;
      }
      router.push(`/briefs/${data.brief.id}`);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">New Four-Field Brief</h1>
        <Link href="/" className="text-sm text-slate-600 hover:text-slate-900 underline">
          Back to Dashboard
        </Link>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <label htmlFor="productName" className="block text-sm font-medium text-slate-700 mb-1">
            Product Name <span className="text-red-600">*</span>
          </label>
          <input
            id="productName"
            type="text"
            required
            maxLength={120}
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="e.g. GlowDew Vitamin C Serum"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <p className="text-xs text-slate-500 mt-1">{productName.length}/120 characters</p>
        </div>

        <div>
          <label htmlFor="offer" className="block text-sm font-medium text-slate-700 mb-1">
            Offer
          </label>
          <input
            id="offer"
            type="text"
            maxLength={300}
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
            placeholder="e.g. Flat 20% off your first bottle"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label htmlFor="audience" className="block text-sm font-medium text-slate-700 mb-1">
            Audience
          </label>
          <input
            id="audience"
            type="text"
            maxLength={300}
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="e.g. busy professionals with dull skin"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label htmlFor="cta" className="block text-sm font-medium text-slate-700 mb-1">
            Call to Action (CTA)
          </label>
          <input
            id="cta"
            type="text"
            maxLength={300}
            value={cta}
            onChange={(e) => setCta(e.target.value)}
            placeholder="e.g. Tap the link in bio to shop now"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <Link
            href="/"
            className="px-4 py-2 border border-slate-300 text-slate-700 text-sm rounded-lg hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Brief'}
          </button>
        </div>
      </form>
    </main>
  );
}

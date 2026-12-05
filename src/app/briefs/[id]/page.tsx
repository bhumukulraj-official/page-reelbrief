'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface BriefVersion {
  id: string;
  version: number;
  productName: string;
  offer: string;
  audience: string;
  cta: string;
}

interface ScriptVersion {
  id: string;
  version: number;
  content: string;
  createdAt: string;
}

interface ScriptItem {
  id: string;
  status: 'filled' | 'edited' | 'exported';
  currentVersion: number;
  template: {
    id: string;
    name: string;
    slug: string;
  };
  versions: ScriptVersion[];
}

interface BriefData {
  id: string;
  currentVersion: number;
  versions: BriefVersion[];
  scripts: ScriptItem[];
}

export default function BriefWorkspacePage() {
  const params = useParams<{ id: string }>();
  const briefId = params.id;

  const [brief, setBrief] = useState<BriefData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [productName, setProductName] = useState('');
  const [offer, setOffer] = useState('');
  const [audience, setAudience] = useState('');
  const [cta, setCta] = useState('');

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const loadBrief = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/briefs/${briefId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || 'Failed to load brief.');
        return;
      }
      const b: BriefData = data.brief;
      setBrief(b);
      const latest = b.versions[0];
      if (latest) {
        setProductName(latest.productName);
        setOffer(latest.offer);
        setAudience(latest.audience);
        setCta(latest.cta);
      }
      const nextDrafts: Record<string, string> = {};
      for (const s of b.scripts) {
        nextDrafts[s.id] = s.versions[0]?.content ?? '';
      }
      setDrafts(nextDrafts);
    } catch {
      setError('Network error loading brief.');
    } finally {
      setLoading(false);
    }
  }, [briefId]);

  useEffect(() => {
    loadBrief();
  }, [loadBrief]);

  async function handleSaveBrief(e: React.FormEvent) {
    e.preventDefault();
    setBusyAction('save-brief');
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/briefs/${briefId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName, offer, audience, cta }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || 'Failed to update brief.');
        return;
      }
      setNotice('Brief saved. Click "Fill 3 Templates" to generate updated drafts.');
      await loadBrief();
    } catch {
      setError('Network error saving brief.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handleFillTemplates() {
    setBusyAction('fill');
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/briefs/${briefId}/fill`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || 'Failed to fill templates.');
        return;
      }
      setNotice('Three fixed templates filled deterministically.');
      await loadBrief();
    } catch {
      setError('Network error filling templates.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handleSaveScript(script: ScriptItem) {
    setBusyAction(`save-${script.id}`);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/scripts/${script.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: drafts[script.id] ?? '',
          expectedVersion: script.currentVersion,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || 'Failed to save script edit.');
        return;
      }
      setNotice(`Saved "${script.template.name}" (v${data.script.currentVersion}).`);
      await loadBrief();
    } catch {
      setError('Network error saving script.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handleExportScript(script: ScriptItem) {
    setBusyAction(`export-${script.id}`);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/scripts/${script.id}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scriptVersionId: script.versions[0]?.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || 'Export failed.');
        return;
      }
      const batch = data.exportBatch;
      window.location.href = `/api/exports/${batch.id}/download`;
      setNotice(`Exported ${batch.filename} (${batch.exportNumber}).`);
      await loadBrief();
    } catch {
      setError('Network error exporting script.');
    } finally {
      setBusyAction(null);
    }
  }

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto p-6">
        <p className="text-sm text-slate-600">Loading brief workspace...</p>
      </main>
    );
  }

  if (!brief) {
    return (
      <main className="max-w-5xl mx-auto p-6 space-y-4">
        <div role="alert" className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error || 'Brief not found.'}
        </div>
        <Link href="/" className="text-sm underline">
          Back to Dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {brief.versions[0]?.productName ?? 'Brief Workspace'}
          </h1>
          <p className="text-xs text-slate-500">Brief Version v{brief.currentVersion}</p>
        </div>
        <Link href="/" className="text-sm text-slate-600 hover:text-slate-900 underline">
          Back to Dashboard
        </Link>
      </header>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">1. Four-Field Brief (F1)</h2>
          <button
            type="button"
            onClick={handleFillTemplates}
            disabled={busyAction !== null}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {busyAction === 'fill' ? 'Filling...' : 'Fill 3 Templates (F2)'}
          </button>
        </div>

        <form onSubmit={handleSaveBrief} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="productName" className="block text-xs font-medium text-slate-700 mb-1">
              Product Name *
            </label>
            <input
              id="productName"
              type="text"
              required
              maxLength={120}
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label htmlFor="offer" className="block text-xs font-medium text-slate-700 mb-1">
              Offer
            </label>
            <input
              id="offer"
              type="text"
              maxLength={300}
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label htmlFor="audience" className="block text-xs font-medium text-slate-700 mb-1">
              Audience
            </label>
            <input
              id="audience"
              type="text"
              maxLength={300}
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label htmlFor="cta" className="block text-xs font-medium text-slate-700 mb-1">
              Call to Action
            </label>
            <input
              id="cta"
              type="text"
              maxLength={300}
              value={cta}
              onChange={(e) => setCta(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={busyAction !== null}
              className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50"
            >
              {busyAction === 'save-brief' ? 'Saving...' : 'Save Brief Changes'}
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">2. Fixed Script Templates (F3 &amp; F4)</h2>
        {brief.scripts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            No scripts generated yet. Click <strong>Fill 3 Templates (F2)</strong> above.
          </div>
        ) : (
          <div className="grid gap-6">
            {brief.scripts.map((script) => {
              const draft = drafts[script.id] ?? '';
              return (
                <div
                  key={script.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900">{script.template.name}</h3>
                      <p className="text-xs text-slate-500">
                        Status: <span className="font-medium uppercase">{script.status}</span> ·
                        Version v{script.currentVersion}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveScript(script)}
                        disabled={busyAction !== null}
                        className="px-3 py-1.5 border border-slate-300 text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 disabled:opacity-50"
                      >
                        {busyAction === `save-${script.id}` ? 'Saving...' : 'Save Edit (F3)'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportScript(script)}
                        disabled={busyAction !== null}
                        className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50"
                      >
                        {busyAction === `export-${script.id}` ? 'Exporting...' : 'Export .txt (F4)'}
                      </button>
                    </div>
                  </div>

                  <textarea
                    aria-label={`Script editor for ${script.template.name}`}
                    rows={8}
                    maxLength={5000}
                    value={draft}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [script.id]: e.target.value }))
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                  <div className="text-xs text-slate-500 flex justify-between">
                    <span>{draft.length}/5000 characters</span>
                    <span>{script.versions.length} saved version(s)</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

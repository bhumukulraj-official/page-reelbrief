import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Operator Data &amp; Retention Notice</h1>
        <Link href="/" className="text-sm text-slate-600 hover:text-slate-900 underline">
          Back to Dashboard
        </Link>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm text-slate-700">
        <h2 className="text-base font-semibold text-slate-900">1. Data Stored</h2>
        <p>
          ReelBrief stores your operator account (email, name, salted password hash), four-field
          briefs, deterministic script versions, export batch metadata, and security audit logs.
        </p>

        <h2 className="text-base font-semibold text-slate-900">2. No AI / No External Sharing</h2>
        <p>
          No briefs or scripts are sent to any language, speech, vision, or image model. All
          template substitution runs deterministically on the server.
        </p>

        <h2 className="text-base font-semibold text-slate-900">3. Retention Schedule</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Export batches: retained for 90 days.</li>
          <li>Briefs, script versions, and audit logs: retained for 365 days.</li>
        </ul>
      </section>
    </main>
  );
}

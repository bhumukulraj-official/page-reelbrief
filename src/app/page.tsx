import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionOperator } from '@/lib/auth';
import { listBriefs } from '@/lib/domain/brief';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const operator = await getSessionOperator();
  if (!operator) {
    redirect('/login');
  }

  const briefs = await listBriefs(operator.id, operator.businessId);

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ReelBrief</h1>
          <p className="text-sm text-slate-600">
            Signed in as <span className="font-medium">{operator.email}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/briefs/new"
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
          >
            New Brief
          </Link>
          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="px-3 py-2 border border-slate-300 text-slate-700 text-sm rounded-lg hover:bg-slate-100"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
        <strong>Claim Responsibility:</strong> ReelBrief never invents product claims or calls AI
        models. Templates only insert the four fields you enter. You are responsible for verifying
        all claims before publishing.
      </div>

      {briefs.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">No briefs yet</h2>
          <p className="text-sm text-slate-600">
            Create your first four-field brief to fill the three fixed reel script templates.
          </p>
          <Link
            href="/briefs/new"
            className="inline-block px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
          >
            Create Brief
          </Link>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2">
          {briefs.map((brief) => {
            const latest = brief.versions[0];
            return (
              <Link
                key={brief.id}
                href={`/briefs/${brief.id}`}
                className="block bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-400 transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-slate-900 truncate">
                    {latest?.productName ?? 'Untitled Brief'}
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 shrink-0">
                    v{brief.currentVersion}
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">
                  {latest?.offer || 'No offer entered'}
                </p>
                <div className="text-xs text-slate-500 pt-1">
                  {brief._count.scripts} / 3 scripts generated
                </div>
              </Link>
            );
          })}
        </section>
      )}

      <footer className="pt-4 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
        <span>ReelBrief Pilot MVP</span>
        <Link href="/privacy" className="underline hover:text-slate-700">
          Operator Data &amp; Retention Notice
        </Link>
      </footer>
    </main>
  );
}

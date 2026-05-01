import React, { useMemo } from 'react';
import {
  enrichLiteratureNode,
  LITERATURE_RAW_LIST,
  RESOURCE_TYPE_LABELS,
  KNOWLEDGE_ROLE_LABELS,
} from '../territorymap.jsx';
import { useTakeaways } from './context/TakeawaysContext.jsx';

export default function ListView() {
  const { takeaways, persistTakeaways } = useTakeaways();

  const rows = useMemo(() => {
    const enriched = LITERATURE_RAW_LIST.map(enrichLiteratureNode);
    return [...enriched].sort((a, b) => a.title.localeCompare(b.title, 'en'));
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="border-b border-slate-200 px-4 py-3">
        <h1 className="text-lg font-semibold text-slate-900">Literature list</h1>
        <p className="mt-1 text-sm text-slate-600">
          Table view — same entries as the territory map. Notes sync with the map view (browser storage; local{' '}
          <code className="rounded bg-slate-100 px-1 text-xs">npm run dev</code> also writes{' '}
          <code className="rounded bg-slate-100 px-1 text-xs">takeaways.json</code>).
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[960px] border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-600 shadow-sm">
            <tr>
              <th className="border-b border-slate-200 px-3 py-2">#</th>
              <th className="border-b border-slate-200 px-3 py-2">Title</th>
              <th className="border-b border-slate-200 px-3 py-2">Territory path</th>
              <th className="border-b border-slate-200 px-3 py-2">Venue type</th>
              <th className="border-b border-slate-200 px-3 py-2">Role</th>
              <th className="border-b border-slate-200 px-3 py-2">List</th>
              <th className="border-b border-slate-200 px-3 py-2">Your notes</th>
              <th className="border-b border-slate-200 px-3 py-2">DOI / link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, index) => (
              <tr key={row.id} className="align-top hover:bg-slate-50/80">
                <td className="whitespace-nowrap px-3 py-2 text-slate-500">{index + 1}</td>
                <td className="max-w-[280px] px-3 py-2">
                  <div className="font-medium text-slate-900">{row.title}</div>
                  <p className="mt-1 text-xs leading-snug text-slate-600">{row.citation}</p>
                </td>
                <td className="max-w-[200px] px-3 py-2 text-xs text-slate-700">
                  {row.trajectory ? (
                    <>
                      <span className="block text-slate-500">From</span>
                      {row.trajectory.fromLabel}
                      <span className="mt-1 block text-slate-500">Toward</span>
                      {row.trajectory.toLabel}
                    </>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-xs text-slate-800">
                  {RESOURCE_TYPE_LABELS[row.resourceType] || row.resourceType}
                </td>
                <td className="max-w-[140px] px-3 py-2 text-xs text-slate-800">
                  {KNOWLEDGE_ROLE_LABELS[row.knowledgeRole] || row.knowledgeRole}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-xs">
                  {row.onReadingList ? (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800">Yes</span>
                  ) : (
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">Extra</span>
                  )}
                </td>
                <td className="min-w-[200px] px-3 py-2">
                  <textarea
                    className="w-full rounded border border-slate-200 p-2 text-xs text-slate-800 outline-none ring-blue-500 focus:ring-1"
                    rows={3}
                    placeholder="Takeaway…"
                    value={takeaways[row.id] ?? ''}
                    onChange={(e) =>
                      persistTakeaways((prev) => ({
                        ...prev,
                        [row.id]: e.target.value,
                      }))
                    }
                  />
                </td>
                <td className="max-w-[180px] px-3 py-2 text-xs">
                  {row.dois.length === 0 ? (
                    <span className="text-slate-400">—</span>
                  ) : (
                    <ul className="space-y-1">
                      {row.dois.map((url) => (
                        <li key={url}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-all text-blue-600 underline hover:text-blue-800"
                          >
                            {url.replace(/^https:\/\/doi\.org\//, 'doi:')}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

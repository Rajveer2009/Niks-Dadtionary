"use client";

import { CATEGORY_LABEL, type Dad } from "@/lib/dads";
import TierBadge from "./TierBadge";

export const PAGE_SIZE = 50;

interface Props {
  dads: Dad[];
  page: number;
  onPage: (p: number) => void;
  rankOf: Map<number, number>;
  highlightId: number | null;
  onDelete: (id: number) => void;
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

const CAT_STYLE = {
  dad: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  daddy: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  sugar: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
} as const;

export default function DadList({ dads, page, onPage, rankOf, highlightId, onDelete }: Props) {
  const pages = Math.max(1, Math.ceil(dads.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const slice = dads.slice(start, start + PAGE_SIZE);

  if (dads.length === 0) {
    return (
      <div className="card text-center text-stone-500 dark:text-stone-400">
        <div className="text-4xl">🕵️</div>
        <p className="mt-2 font-semibold">No dads match.</p>
        <p className="text-sm">He went out for milk. Try a different search.</p>
      </div>
    );
  }

  const del = (d: Dad) => {
    if (confirm(`Decertify #${d.id} “${d.name}”? The Disciples of Meat will remember this.`)) onDelete(d.id);
  };

  return (
    <div className="space-y-3">
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900 md:block">
        <table className="w-full text-sm">
          <thead className="bg-stone-100 text-left text-xs uppercase tracking-wide text-stone-500 dark:bg-stone-800/60 dark:text-stone-400">
            <tr>
              <th className="px-3 py-2">Rank</th>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2 text-center" title="Hot">🔥</th>
              <th className="px-3 py-2 text-center" title="Cool">😎</th>
              <th className="px-3 py-2 text-center" title="Father energy">🍖</th>
              <th className="px-3 py-2 text-center" title="Rizz">💬</th>
              <th className="px-3 py-2 text-right">Score</th>
              <th className="px-3 py-2 text-center">Tier</th>
              <th className="px-3 py-2">Added</th>
              <th className="px-3 py-2"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
            {slice.map((d) => (
              <tr
                key={d.id}
                className={`transition-colors hover:bg-stone-50 dark:hover:bg-stone-800/40 ${
                  d.id === highlightId ? "bg-meat-50 dark:bg-meat-900/30" : ""
                }`}
              >
                <td className="px-3 py-2 tabular-nums text-stone-500">{rankOf.get(d.id)}</td>
                <td className="px-3 py-2 font-mono text-xs text-stone-500">{d.id}</td>
                <td className="px-3 py-2">
                  <div className="font-semibold">{d.name}</div>
                  <span className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${CAT_STYLE[d.category]}`}>
                    {CATEGORY_LABEL[d.category]}
                  </span>
                </td>
                <td className="px-3 py-2 text-center tabular-nums">{d.hot}</td>
                <td className="px-3 py-2 text-center tabular-nums">{d.cool}</td>
                <td className="px-3 py-2 text-center tabular-nums">{d.father_energy}</td>
                <td className="px-3 py-2 text-center tabular-nums">{d.rizz}</td>
                <td className="px-3 py-2 text-right font-bold tabular-nums">{d.score.toFixed(2)}</td>
                <td className="px-3 py-2 text-center"><TierBadge tier={d.tier} /></td>
                <td className="whitespace-nowrap px-3 py-2 text-stone-500">{fmtDate(d.date_added)}</td>
                <td className="px-3 py-2 text-right">
                  {!d.seed && (
                    <button onClick={() => del(d)} className="text-xs text-stone-400 hover:text-red-500" title="Delete this entry">
                      ✕
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-2 md:hidden">
        {slice.map((d) => (
          <li key={d.id} className={`card !p-4 ${d.id === highlightId ? "ring-2 ring-meat-500" : ""}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-stone-500">
                  <span className="font-mono">#{d.id}</span> · Rank {rankOf.get(d.id)} · {fmtDate(d.date_added)}
                </div>
                <div className="truncate font-bold">{d.name}</div>
                <span className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${CAT_STYLE[d.category]}`}>
                  {CATEGORY_LABEL[d.category]}
                </span>
              </div>
              <div className="flex flex-col items-end gap-1">
                <TierBadge tier={d.tier} />
                <span className="text-lg font-black tabular-nums">{d.score.toFixed(2)}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm tabular-nums">
              <span>🔥 {d.hot}</span>
              <span>😎 {d.cool}</span>
              <span>🍖 {d.father_energy}</span>
              <span>💬 {d.rizz}</span>
              {!d.seed && (
                <button onClick={() => del(d)} className="text-xs text-stone-400 hover:text-red-500">Delete</button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {/* Pagination */}
      <nav className="flex flex-wrap items-center justify-between gap-2 text-sm" aria-label="Pagination">
        <span className="text-stone-500 dark:text-stone-400">
          Showing {start + 1}–{Math.min(start + PAGE_SIZE, dads.length)} of {dads.length.toLocaleString()}
        </span>
        <div className="flex items-center gap-1">
          <button className="btn-ghost !px-2" onClick={() => onPage(1)} disabled={page === 1} aria-label="First page">«</button>
          <button className="btn-ghost" onClick={() => onPage(page - 1)} disabled={page === 1}>Prev</button>
          <span className="px-2 tabular-nums">
            {page} / {pages}
          </span>
          <button className="btn-ghost" onClick={() => onPage(page + 1)} disabled={page === pages}>Next</button>
          <button className="btn-ghost !px-2" onClick={() => onPage(pages)} disabled={page === pages} aria-label="Last page">»</button>
        </div>
      </nav>
    </div>
  );
}

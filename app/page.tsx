"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AddDadForm from "@/components/AddDadForm";
import CertificationProcess from "@/components/CertificationProcess";
import Counter from "@/components/Counter";
import DadList from "@/components/DadList";
import ExportButtons from "@/components/ExportButtons";
import SearchBar from "@/components/SearchBar";
import ThemeToggle from "@/components/ThemeToggle";
import { PAGE_SIZE } from "@/components/DadList";
import {
  isSeedId,
  mergeAll,
  nextId as calcNextId,
  sanitize,
  type Category,
  type Dad,
  type DadInput,
  type StoredDad,
} from "@/lib/dads";
import { parseImport } from "@/lib/export";
import { matches } from "@/lib/search";
import { loadUserDads, saveUserDads } from "@/lib/storage";

type View = "ranked" | "chrono";

const byScore = (a: Dad, b: Dad) => b.score - a.score || a.id - b.id;
const byDate = (a: Dad, b: Dad) => b.date_added.localeCompare(a.date_added) || b.id - a.id;

export default function Home() {
  const [userDads, setUserDads] = useState<StoredDad[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("ranked");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [page, setPage] = useState(1);
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    loadUserDads().then((d) => {
      setUserDads(d.map(sanitize).filter((x): x is StoredDad => x !== null));
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) saveUserDads(userDads).catch(() => flash("⚠️ Couldn't save to this browser. Export JSON to keep your dads safe."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userDads, loaded]);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? null : t)), 4500);
  }, []);

  const all = useMemo(() => mergeAll(userDads), [userDads]);
  const ranked = useMemo(() => [...all].sort(byScore), [all]);

  // Competition ranking: ties share a rank (1, 2, 2, 4).
  const rankOf = useMemo(() => {
    const m = new Map<number, number>();
    ranked.forEach((d, i) => {
      const prev = ranked[i - 1];
      m.set(d.id, prev && prev.score === d.score ? m.get(prev.id)! : i + 1);
    });
    return m;
  }, [ranked]);

  const visible = useMemo(() => {
    const base = view === "ranked" ? ranked : [...all].sort(byDate);
    return base.filter((d) => (category === "all" || d.category === category) && matches(d, query));
  }, [all, ranked, view, category, query]);

  const nextId = calcNextId(all);
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);

  // Any filter change goes back to page 1.
  const changeView = (v: View) => { setView(v); setPage(1); };
  const changeQuery = (q: string) => { setQuery(q); setPage(1); };
  const changeCategory = (c: Category | "all") => { setCategory(c); setPage(1); };

  const add = (input: DadInput) => {
    const dad: StoredDad = { ...input, id: nextId, date_added: new Date().toISOString() };
    const nextUser = [...userDads, dad];
    setUserDads(nextUser);
    const rank = [...mergeAll(nextUser)].sort(byScore).findIndex((d) => d.id === dad.id) + 1;
    setQuery("");
    setCategory("all");
    setHighlightId(dad.id);
    flash(`🥩 #${dad.id} ${dad.name} is now certified. Currently ranked #${rank}.`);
    // Jump to the new entry in whichever view is active.
    setPage(view === "chrono" ? 1 : Math.ceil(rank / PAGE_SIZE));
    setTimeout(() => document.getElementById("list")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const remove = (id: number) => {
    setUserDads((u) => u.filter((d) => d.id !== id));
    flash(`#${id} has been decertified. He'll be fine. He has a grill.`);
  };

  const importFile = async (file: File) => {
    try {
      const incoming = parseImport(await file.text()).map(sanitize).filter((x): x is StoredDad => x !== null);
      const merged = [...userDads];
      const byId = new Map(merged.map((d) => [d.id, d]));
      let added = 0;
      let skipped = 0;
      let next = calcNextId(all);
      for (const d of incoming) {
        if (isSeedId(d.id)) {
          skipped++;
          continue;
        }
        const existing = byId.get(d.id);
        if (existing && existing.name.toLowerCase() === d.name.toLowerCase()) {
          skipped++;
          continue;
        }
        const entry = existing ? { ...d, id: next } : d; // id clash with a different dad → give him a new number
        next = Math.max(next, entry.id) + 1;
        merged.push(entry);
        byId.set(entry.id, entry);
        added++;
      }
      setUserDads(merged);
      flash(`📥 Imported ${added} dad${added === 1 ? "" : "s"}${skipped ? `, skipped ${skipped} already known` : ""}.`);
    } catch (e) {
      flash(`⚠️ Import failed: ${(e as Error).message}`);
    }
  };

  const filterLabel = [
    view === "ranked" ? "ranked" : "chronological",
    category !== "all" ? category : null,
    query.trim() ? "search" : null,
  ]
    .filter(Boolean)
    .join("-");
  const filterTitle = [
    view === "ranked" ? "Ranked by score" : "Newest first",
    category !== "all" ? `category: ${category}` : null,
    query.trim() ? `search: “${query.trim()}”` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const added = userDads.length;
  const sTier = all.filter((d) => d.tier === "S").length;
  const latestId = Math.max(...all.map((d) => d.id));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            <span aria-hidden>🥩 </span>Dad<span className="text-meat-600 dark:text-meat-300">tionary</span>
          </h1>
          <p className="mt-1 max-w-xl text-stone-600 dark:text-stone-400">
            Nik&apos;s dad collection, now with science. The official, peer-reviewed registry, lovingly maintained by the{" "}
            <span className="font-semibold text-stone-900 dark:text-stone-100">Disciples of Meat</span>.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Counter added={added} sTier={sTier} latestId={latestId} />

      <AddDadForm nextId={nextId} allDads={all} onAdd={add} />

      <section id="list" className="scroll-mt-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black">The Registry</h2>
          <div className="inline-flex rounded-lg border border-stone-300 p-0.5 dark:border-stone-700" role="tablist">
            {(
              [
                ["ranked", "🏆 Ranked"],
                ["chrono", "🕰️ Chronological"],
              ] as const
            ).map(([v, label]) => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                onClick={() => changeView(v)}
                className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                  view === v ? "bg-meat-600 text-white" : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <SearchBar dads={ranked} query={query} onQuery={changeQuery} category={category} onCategory={changeCategory} />
        <ExportButtons dads={visible} label={filterLabel} title={filterTitle} onImport={importFile} />

        {loaded ? (
          <DadList dads={visible} page={safePage} onPage={setPage} rankOf={rankOf} highlightId={highlightId} onDelete={remove} />
        ) : (
          <div className="card animate-pulse text-center text-stone-500">Firing up the grill…</div>
        )}
      </section>

      <CertificationProcess />

      <footer className="space-y-2 border-t border-stone-200 pt-6 text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
        <p>
          Entries #1–#{(9676).toLocaleString()} live in the original sacred scroll (chronological, handwritten in spirit). New dads start at
          #9677 and are saved in <em>this browser</em>. Use <strong>Export JSON</strong> / <strong>Import JSON</strong> to share with the rest of
          the Disciples.
        </p>
        <p className="group cursor-default select-none">
          <span aria-hidden>👁️</span> Manjot is watching.{" "}
          <span className="opacity-0 transition-opacity duration-700 group-hover:opacity-100">
            Manjot has always been watching. Manjot will not intervene.
          </span>
        </p>
      </footer>

      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-xl bg-stone-900 px-4 py-3 text-sm font-medium text-white shadow-xl dark:bg-stone-100 dark:text-stone-900"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

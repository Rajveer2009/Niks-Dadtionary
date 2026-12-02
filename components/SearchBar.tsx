"use client";

import { useMemo, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_LABEL, type Category, type Dad } from "@/lib/dads";
import { matches } from "@/lib/search";

interface Props {
  dads: Dad[];
  query: string;
  onQuery: (q: string) => void;
  category: Category | "all";
  onCategory: (c: Category | "all") => void;
}

export default function SearchBar({ dads, query, onQuery, category, onCategory }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const blurTimer = useRef<ReturnType<typeof setTimeout>>();

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return dads.filter((d) => matches(d, query)).slice(0, 8);
  }, [dads, query]);

  const pick = (d: Dad) => {
    onQuery(d.name);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <label htmlFor="search" className="sr-only">Search by name or id</label>
        <input
          id="search"
          className="input pl-9"
          placeholder="Search by name or #id…"
          autoComplete="off"
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls="search-suggestions"
          value={query}
          onChange={(e) => {
            onQuery(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            blurTimer.current = setTimeout(() => setOpen(false), 120);
          }}
          onKeyDown={onKeyDown}
        />
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">🔍</span>
        {query && (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
            onClick={() => onQuery("")}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
        {open && suggestions.length > 0 && (
          <ul
            id="search-suggestions"
            role="listbox"
            className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-stone-200 bg-white py-1 shadow-lg dark:border-stone-700 dark:bg-stone-900"
          >
            {suggestions.map((d, i) => (
              <li
                key={d.id}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  clearTimeout(blurTimer.current);
                  pick(d);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center justify-between px-3 py-2 text-sm ${
                  i === active ? "bg-meat-50 dark:bg-meat-900/40" : ""
                }`}
              >
                <span>
                  <span className="mr-2 font-mono text-xs text-stone-400">#{d.id}</span>
                  {d.name}
                </span>
                <span className="text-xs text-stone-500">{d.tier} · {d.score.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <label htmlFor="cat-filter" className="sr-only">Filter by category</label>
        <select
          id="cat-filter"
          className="input sm:w-48"
          value={category}
          onChange={(e) => onCategory(e.target.value as Category | "all")}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

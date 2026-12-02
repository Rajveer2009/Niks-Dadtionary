"use client";

import { useState } from "react";
import { calcScore, calcTier, CATEGORIES, CATEGORY_LABEL, type Category, type Dad, type DadInput } from "@/lib/dads";
import TierBadge from "./TierBadge";

const STATS: { key: "hot" | "cool" | "father_energy" | "rizz"; label: string; emoji: string; weight: number; hint: string }[] = [
  { key: "hot", label: "Hot", emoji: "🔥", weight: 0.3, hint: "Would the group chat go silent?" },
  { key: "cool", label: "Cool", emoji: "😎", weight: 0.3, hint: "Sunglasses indoors, and it works." },
  { key: "father_energy", label: "Father energy", emoji: "🍖", weight: 0.2, hint: "Grill mastery, thermostat guarding." },
  { key: "rizz", label: "Rizz", emoji: "💬", weight: 0.2, hint: "Can he talk his way out of a parking ticket?" },
];

const EMPTY: DadInput = { name: "", hot: 5, cool: 5, father_energy: 5, rizz: 5, category: "dad" };

interface Props {
  nextId: number;
  allDads: Dad[];
  onAdd: (d: DadInput) => void;
}

export default function AddDadForm({ nextId, allDads, onAdd }: Props) {
  const [form, setForm] = useState<DadInput>(EMPTY);
  const score = calcScore(form);
  const tier = calcTier(score);
  const trimmed = form.name.trim();
  const dupe = trimmed ? allDads.find((d) => d.name.toLowerCase() === trimmed.toLowerCase()) : undefined;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    onAdd({ ...form, name: trimmed });
    setForm(EMPTY);
  };

  return (
    <form onSubmit={submit} className="card space-y-5" id="add">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Register a new dad</h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            This one will be <span className="font-bold text-meat-600 dark:text-meat-300">#{nextId}</span>. No take-backs. (There are take-backs.)
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <div>
          <label className="label" htmlFor="dad-name">Name</label>
          <input
            id="dad-name"
            className="input"
            placeholder="e.g. Barbecue Brian"
            maxLength={80}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          {dupe && (
            <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
              Heads up: a “{dupe.name}” is already registered as #{dupe.id}. Twins? Clone? Your call.
            </p>
          )}
        </div>
        <div>
          <label className="label" htmlFor="dad-cat">Category</label>
          <select
            id="dad-cat"
            className="input sm:w-44"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {STATS.map((s) => (
          <div key={s.key}>
            <div className="flex items-baseline justify-between">
              <label className="label" htmlFor={`dad-${s.key}`}>
                {s.emoji} {s.label} <span className="normal-case tracking-normal opacity-60">×{s.weight}</span>
              </label>
              <span className="text-lg font-black tabular-nums">{form[s.key]}</span>
            </div>
            <input
              id={`dad-${s.key}`}
              type="range"
              min={1}
              max={10}
              step={1}
              value={form[s.key]}
              onChange={(e) => setForm({ ...form, [s.key]: Number(e.target.value) })}
              className="w-full"
            />
            <p className="text-xs text-stone-500 dark:text-stone-400">{s.hint}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-stretch justify-between gap-4 rounded-xl bg-stone-100 p-4 dark:bg-stone-800/60 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <TierBadge tier={tier} size="lg" />
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">Live score</div>
            <div className="text-3xl font-black tabular-nums">{score.toFixed(2)}</div>
            <div className="text-xs text-stone-500 dark:text-stone-400">{TIER_COPY[tier]}</div>
          </div>
        </div>
        <button type="submit" className="btn-primary px-5 py-3 text-base" disabled={!trimmed}>
          🥩 Certify &amp; add
        </button>
      </div>
    </form>
  );
}

const TIER_COPY = {
  S: "Hall of Fame. The Disciples weep.",
  A: "Strong dad. Firm handshake.",
  B: "Solid. Would borrow his ladder.",
  C: "He tried. He's still a dad.",
} as const;

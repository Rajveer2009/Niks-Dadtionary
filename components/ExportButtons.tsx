"use client";

import { useRef, useState } from "react";
import type { Dad } from "@/lib/dads";
import { exportCSV, exportJSON, exportPDF } from "@/lib/export";

interface Props {
  dads: Dad[];
  label: string;
  title: string;
  onImport: (file: File) => void;
}

export default function ExportButtons({ dads, label, title, onImport }: Props) {
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const empty = dads.length === 0;

  const pdf = async () => {
    setBusy(true);
    try {
      await exportPDF(dads, label, title);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
        Export view ({dads.length})
      </span>
      <button className="btn-ghost" onClick={() => exportCSV(dads, label)} disabled={empty}>📄 CSV</button>
      <button className="btn-ghost" onClick={() => exportJSON(dads, label)} disabled={empty}>🧾 JSON</button>
      <button className="btn-ghost" onClick={pdf} disabled={empty || busy}>{busy ? "Printing…" : "📕 PDF"}</button>
      <span className="mx-1 hidden h-6 w-px bg-stone-300 dark:bg-stone-700 sm:inline-block" />
      <button className="btn-ghost" onClick={() => fileRef.current?.click()} title="Merge dads from a JSON export">
        📥 Import JSON
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImport(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

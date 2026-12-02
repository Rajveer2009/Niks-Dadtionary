import { CATEGORY_LABEL, type Dad } from "./dads";

const COLUMNS = ["id", "name", "category", "hot", "cool", "father_energy", "rizz", "score", "tier", "date_added"] as const;

function stamp() {
  return new Date().toISOString().slice(0, 10);
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(v: unknown): string {
  let s = String(v ?? "");
  // Neutralise spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const strip = (dads: Dad[]) =>
  dads.map((d) => Object.fromEntries(COLUMNS.map((c) => [c, d[c]])));

export function exportCSV(dads: Dad[], label: string) {
  const rows = [COLUMNS.join(","), ...dads.map((d) => COLUMNS.map((c) => csvCell(d[c])).join(","))];
  download(new Blob(["﻿" + rows.join("\r\n")], { type: "text/csv;charset=utf-8" }), `dadtionary-${label}-${stamp()}.csv`);
}

export function exportJSON(dads: Dad[], label: string) {
  const body = JSON.stringify(strip(dads), null, 2);
  download(new Blob([body], { type: "application/json" }), `dadtionary-${label}-${stamp()}.json`);
}

export async function exportPDF(dads: Dad[], label: string, title: string) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  doc.setFontSize(18);
  doc.text("Dadtionary", 40, 40);
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(`${title} · ${dads.length} dads · exported ${new Date().toLocaleString()} · certified by the Disciples of Meat`, 40, 58);
  autoTable(doc, {
    startY: 72,
    head: [["#", "Name", "Category", "Hot", "Cool", "Father", "Rizz", "Score", "Tier", "Added"]],
    body: dads.map((d) => [
      d.id,
      d.name,
      CATEGORY_LABEL[d.category],
      d.hot,
      d.cool,
      d.father_energy,
      d.rizz,
      d.score.toFixed(2),
      d.tier,
      new Date(d.date_added).toLocaleDateString(),
    ]),
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: [200, 67, 27] },
    alternateRowStyles: { fillColor: [255, 244, 239] },
    margin: { left: 40, right: 40 },
  });
  doc.save(`dadtionary-${label}-${stamp()}.pdf`);
}

export function parseImport(text: string): unknown[] {
  const parsed = JSON.parse(text);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.dads)) return parsed.dads;
  throw new Error("Expected a JSON array of dads");
}

import type { Dad } from "./dads";

/** Name substring match, or id prefix match for "123" / "#123". */
export function matches(d: Dad, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const idQ = q.replace(/^#/, "");
  if (/^\d+$/.test(idQ) && String(d.id).startsWith(idQ)) return true;
  return d.name.toLowerCase().includes(q);
}

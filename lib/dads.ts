import seedRaw from "@/data/seed.json";

export type Category = "dad" | "daddy" | "sugar";
export type Tier = "S" | "A" | "B" | "C";

export interface DadInput {
  name: string;
  hot: number;
  cool: number;
  father_energy: number;
  rizz: number;
  category: Category;
}

export interface StoredDad extends DadInput {
  id: number;
  date_added: string;
}

export interface Dad extends StoredDad {
  score: number;
  tier: Tier;
  seed: boolean;
}

/** Entries #1–9676 live in the original chronological list. */
export const LEGACY_COUNT = 9676;
/** First id handed out by this site. */
export const FIRST_NEW_ID = 9677;
export const CATEGORIES: Category[] = ["dad", "daddy", "sugar"];

export const CATEGORY_LABEL: Record<Category, string> = {
  dad: "Dad",
  daddy: "Daddy",
  sugar: "Sugar Daddy",
};

export function calcScore(d: Pick<DadInput, "hot" | "cool" | "father_energy" | "rizz">): number {
  const raw = 0.3 * d.hot + 0.3 * d.cool + 0.2 * d.father_energy + 0.2 * d.rizz;
  return Math.round(raw * 100) / 100;
}

export function calcTier(score: number): Tier {
  if (score >= 8) return "S";
  if (score >= 6) return "A";
  if (score >= 4) return "B";
  return "C";
}

export function hydrate(d: StoredDad, seed = false): Dad {
  const score = calcScore(d);
  return { ...d, score, tier: calcTier(score), seed };
}

export const SEED: Dad[] = (seedRaw as StoredDad[]).map((d) => hydrate(d, true));
const SEED_IDS = new Set(SEED.map((d) => d.id));

const clamp = (n: unknown) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(10, Math.max(1, v)) : 5;
};

/** Validates + normalises anything that claims to be a dad (e.g. from an imported file). */
export function sanitize(x: unknown): StoredDad | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const id = Number(o.id);
  const name = typeof o.name === "string" ? o.name.trim().slice(0, 80) : "";
  if (!Number.isInteger(id) || id < 1 || !name) return null;
  const category = CATEGORIES.includes(o.category as Category) ? (o.category as Category) : "dad";
  const date = typeof o.date_added === "string" && !isNaN(Date.parse(o.date_added))
    ? new Date(o.date_added).toISOString()
    : new Date().toISOString();
  return {
    id,
    name,
    hot: clamp(o.hot),
    cool: clamp(o.cool),
    father_energy: clamp(o.father_energy),
    rizz: clamp(o.rizz),
    category,
    date_added: date,
  };
}

/** Seed + user entries, user entries win on id clash (except seed ids, which are canon). */
export function mergeAll(userDads: StoredDad[]): Dad[] {
  const byId = new Map<number, Dad>();
  for (const d of SEED) byId.set(d.id, d);
  for (const d of userDads) if (!SEED_IDS.has(d.id)) byId.set(d.id, hydrate(d));
  return [...byId.values()];
}

export function nextId(all: { id: number }[]): number {
  return Math.max(FIRST_NEW_ID - 1, ...all.map((d) => d.id)) + 1;
}

export function isSeedId(id: number) {
  return SEED_IDS.has(id);
}

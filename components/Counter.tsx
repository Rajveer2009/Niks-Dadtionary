import { LEGACY_COUNT } from "@/lib/dads";

interface Props {
  added: number;
  sTier: number;
  latestId: number;
}

export default function Counter({ added, sTier, latestId }: Props) {
  const total = LEGACY_COUNT + added;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Stat label="Total dads" value={total.toLocaleString()} big />
      <Stat label="Added here" value={added.toLocaleString()} />
      <Stat label="Latest entry" value={`#${latestId}`} />
      <Stat label="S-tier (on site)" value={sTier.toLocaleString()} />
    </div>
  );
}

function Stat({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div className={`card !p-4 ${big ? "border-meat-500/50 bg-meat-50 dark:border-meat-500/40 dark:bg-meat-900/30" : ""}`}>
      <div className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">{label}</div>
      <div className={`mt-1 font-black tabular-nums ${big ? "text-3xl text-meat-600 dark:text-meat-300" : "text-2xl"}`}>{value}</div>
    </div>
  );
}

import type { Tier } from "@/lib/dads";

const STYLES: Record<Tier, string> = {
  S: "bg-amber-400 text-amber-950 ring-amber-500",
  A: "bg-emerald-500 text-white ring-emerald-600",
  B: "bg-sky-500 text-white ring-sky-600",
  C: "bg-stone-400 text-stone-950 ring-stone-500 dark:bg-stone-600 dark:text-stone-100",
};

export default function TierBadge({ tier, size = "sm" }: { tier: Tier; size?: "sm" | "lg" }) {
  const dims = size === "lg" ? "h-12 w-12 text-2xl" : "h-7 w-7 text-sm";
  return (
    <span className={`inline-flex ${dims} items-center justify-center rounded-lg font-black ring-1 ring-inset ${STYLES[tier]}`} title={`${tier}-tier`}>
      {tier}
    </span>
  );
}

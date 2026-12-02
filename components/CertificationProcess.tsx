"use client";

import { useState } from "react";

const DAD_TEST = [
  "Has said “Hi hungry, I'm Dad” with a straight face",
  "Owns a grill and will defend it with his life",
  "Knows the thermostat setting by heart",
  "Says “ask your mother” to avoid all decisions",
];

export default function CertificationProcess() {
  const [vibe, setVibe] = useState(5);
  const [checks, setChecks] = useState<boolean[]>(DAD_TEST.map(() => false));
  const [summoned, setSummoned] = useState(false);

  const vibePass = vibe > 6;
  const testScore = checks.filter(Boolean).length;
  const testPass = testScore >= 3;
  const approved = summoned && vibePass && testPass;

  const reset = () => {
    setVibe(5);
    setChecks(DAD_TEST.map(() => false));
    setSummoned(false);
  };

  return (
    <section className="card space-y-5" id="certification">
      <div>
        <h2 className="text-xl font-black">📜 The Certification Process</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Not just anyone becomes a Dadtionary dad. Every candidate goes through the sacred four steps of the Disciples of Meat.
        </p>
      </div>

      <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Step n={1} title="Vibe check" status={vibePass ? "pass" : "pending"}>
          <p className="text-sm text-stone-500 dark:text-stone-400">Gut feeling only. Must be above 6/10.</p>
          <div className="mt-2 flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={10}
              value={vibe}
              onChange={(e) => {
                setVibe(Number(e.target.value));
                setSummoned(false);
              }}
              className="flex-1"
              aria-label="Vibe score"
            />
            <span className="w-12 text-right font-black tabular-nums">{vibe}/10</span>
          </div>
          <p className="mt-1 text-xs">{vibePass ? "✅ Immaculate vibes." : "❌ Vibes are mid. Try again after he fires up the grill."}</p>
        </Step>

        <Step n={2} title="Dad test" status={testPass ? "pass" : "pending"}>
          <p className="text-sm text-stone-500 dark:text-stone-400">Pass at least 3 of 4.</p>
          <ul className="mt-2 space-y-1.5">
            {DAD_TEST.map((q, i) => (
              <li key={q}>
                <label className="flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 accent-meat-500"
                    checked={checks[i]}
                    onChange={() => {
                      setChecks(checks.map((c, j) => (j === i ? !c : c)));
                      setSummoned(false);
                    }}
                  />
                  {q}
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs">{testScore}/4 {testPass ? "✅ Certified dad behaviour." : "— keep observing."}</p>
        </Step>

        <Step n={3} title="Approval flow" status={approved ? "pass" : summoned ? "fail" : "pending"}>
          <p className="text-sm text-stone-500 dark:text-stone-400">The Disciples of Meat convene. A vote is cast. Smoke rises from the grill.</p>
          <button className="btn-primary mt-3 w-full" onClick={() => setSummoned(true)} disabled={summoned}>
            🔔 Summon the Disciples
          </button>
          {summoned && (
            <div className="mt-2 space-y-1 text-xs">
              <p>{approved ? "🥩 White smoke! The Disciples approve." : "🚫 Black smoke. Rejected. Fix steps 1–2 and re-summon."}</p>
              <p className="italic text-stone-500 dark:text-stone-400">👁️ Manjot watched. Manjot said nothing. Manjot is bound by an oath not to interfere.</p>
            </div>
          )}
        </Step>

        <Step n={4} title="Entry" status={approved ? "pass" : "locked"}>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Approved candidates are entered into the eternal record with a permanent number.
          </p>
          {approved ? (
            <a href="#add" className="btn-primary mt-3 w-full">✍️ Proceed to entry form</a>
          ) : (
            <p className="mt-3 rounded-lg bg-stone-100 p-2 text-center text-xs dark:bg-stone-800">🔒 Locked until approval</p>
          )}
          <button onClick={reset} className="mt-2 w-full text-xs text-stone-500 underline-offset-2 hover:underline">
            Start over with a new candidate
          </button>
        </Step>
      </ol>
    </section>
  );
}

function Step({
  n,
  title,
  status,
  children,
}: {
  n: number;
  title: string;
  status: "pass" | "fail" | "pending" | "locked";
  children: React.ReactNode;
}) {
  const ring = {
    pass: "border-emerald-500/60",
    fail: "border-red-500/60",
    pending: "border-stone-200 dark:border-stone-800",
    locked: "border-stone-200 opacity-80 dark:border-stone-800",
  }[status];
  return (
    <li className={`rounded-xl border-2 p-4 ${ring}`}>
      <div className="mb-1 flex items-center gap-2">
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-black ${
            status === "pass" ? "bg-emerald-500 text-white" : "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300"
          }`}
        >
          {status === "pass" ? "✓" : n}
        </span>
        <h3 className="font-bold">{title}</h3>
      </div>
      {children}
    </li>
  );
}

"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("dadtionary:theme", next ? "dark" : "light");
    } catch {
      /* ignore */
    }
  };

  return (
    <button onClick={toggle} className="btn-ghost" aria-label="Toggle dark mode" title="Toggle dark mode">
      {dark ? "☀️ Light" : "🌙 Dark"}
    </button>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

interface Stat {
  label: string;
  value: number;
  suffix?: string;
  color: string;
}

function useCountUp(to: number, run: boolean, dur = 1100) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      setN(Math.round(to * e));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, run, dur]);
  return n;
}

export function StatStrip({ stats }: { stats: Stat[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setRun(true)),
      { threshold: 0.4 },
    );
    obs.observe(el);
    const t = setTimeout(() => setRun(true), 1200);
    return () => {
      obs.disconnect();
      clearTimeout(t);
    };
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((s) => (
        <StatCell key={s.label} stat={s} run={run} />
      ))}
    </div>
  );
}

function StatCell({ stat, run }: { stat: Stat; run: boolean }) {
  const n = useCountUp(stat.value, run);
  return (
    <div className="card p-4">
      <div className="mono text-[28px] font-bold leading-none" style={{ color: stat.color }}>
        {n}
        {stat.suffix}
      </div>
      <div className="text-[11.5px] mt-1.5" style={{ color: "var(--text-muted)" }}>
        {stat.label}
      </div>
    </div>
  );
}

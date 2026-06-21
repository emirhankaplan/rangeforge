import Link from "next/link";

export default function NotFound() {
  return (
    <main className="max-w-[1180px] mx-auto px-6 py-24 text-center">
      <div className="mono text-[12px] tracking-[0.14em] uppercase mb-3" style={{ color: "var(--accent-danger)" }}>
        exit 1 · no such atom
      </div>
      <h1 className="text-[clamp(2rem,5vw,3rem)] font-bold tracking-tight mb-3">
        404 <span style={{ color: "var(--text-muted)" }}>· target not in scope</span>
      </h1>
      <p className="max-w-[52ch] mx-auto text-[15px] mb-6" style={{ color: "var(--text-secondary)" }}>
        That route isn&apos;t a provisioned lab. Head back to the range.
      </p>
      <div className="flex justify-center gap-3">
        <Link href="/" className="btn btn-primary focusring">
          ◆ Dashboard
        </Link>
        <Link href="/learn/a5-nuclei" className="btn btn-secondary focusring">
          Resume lesson
        </Link>
      </div>
    </main>
  );
}

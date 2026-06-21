import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveals } from "@/components/util/Reveals";
import { LangTag } from "@/components/ui/Chips";
import { getPath, lessonByModule, openAtomForLesson, paths } from "@/lib/content";
import { pathCurriculum } from "@/lib/content/curriculum";

export function generateStaticParams() {
  return paths.map((p) => ({ code: p.code }));
}

export default function PathPage({ params }: { params: { code: string } }) {
  const path = getPath(params.code);
  const modules = pathCurriculum[params.code.toUpperCase()];
  if (!path || !modules) notFound();

  const pct = Math.round((path.completedModules / path.moduleCount) * 100);

  return (
    <main className="max-w-[1180px] mx-auto px-6 py-12 space-y-10">
      <Reveals />

      <section className="reveal">
        <Link href="/" className="text-[12px] mono" style={{ color: "var(--text-muted)" }}>
          ◂ Dashboard
        </Link>
        <div className="flex items-center gap-3 mt-3 mb-2 flex-wrap">
          <span
            className="mono text-[13px] w-7 h-7 grid place-items-center rounded"
            style={{ background: "var(--bg-inset)", color: "var(--text-secondary)" }}
          >
            {path.code}
          </span>
          {path.language !== "cross" ? (
            <LangTag language={path.language} />
          ) : (
            <span
              className="mono text-[11px] px-2 py-1 rounded"
              style={{ background: "color-mix(in srgb,var(--accent-defense) 13%,transparent)", color: "var(--accent-defense-dim)" }}
            >
              cross
            </span>
          )}
          <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
            belt: {path.belt}
          </span>
        </div>
        <h1 className="text-[clamp(1.8rem,4vw,2.4rem)] font-bold tracking-tight">{path.title}</h1>
        <p className="mt-2 max-w-[70ch] text-[15px]" style={{ color: "var(--text-secondary)" }}>
          {path.blurb}
        </p>
        <div className="mt-4 max-w-[420px]">
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--bg-inset)" }}>
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--accent-primary)" }} />
          </div>
          <div className="flex justify-between mt-1.5 mono text-[11px]" style={{ color: "var(--text-muted)" }}>
            <span>
              {path.completedModules}/{path.moduleCount} modules
            </span>
            <span>{pct}% · {modules.length} in outline</span>
          </div>
        </div>
      </section>

      <section className="reveal space-y-2.5">
        <div className="sec-label mb-2">Modules — click an available module to enter the lab</div>
        {modules.map((m, i) => {
          const lesson = lessonByModule(m.code);
          const openAtom = lesson ? openAtomForLesson(lesson) : undefined;
          const available = Boolean(lesson && openAtom);
          const inner = (
            <div
              className="card p-4 flex items-center gap-4 transition-transform"
              style={{ opacity: available ? 1 : 0.62, cursor: available ? "pointer" : "default" }}
            >
              <span
                className="mono text-[12px] w-10 h-10 grid place-items-center rounded shrink-0"
                style={{
                  background: available ? "color-mix(in srgb,var(--accent-primary) 16%,transparent)" : "var(--bg-inset)",
                  color: available ? "var(--accent-primary)" : "var(--text-muted)",
                }}
              >
                {m.code}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-[15px] font-semibold tracking-tight truncate">{m.title}</h3>
                  <span className="mono text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                    Ch.{m.chapter}
                  </span>
                </div>
                <p className="text-[12.5px] mt-0.5 truncate" style={{ color: "var(--text-secondary)" }}>
                  {m.blurb}
                </p>
              </div>
              <span
                className="mono text-[11px] px-2 py-1 rounded shrink-0"
                style={{
                  background: available ? "color-mix(in srgb,var(--accent-primary) 14%,transparent)" : "var(--bg-inset)",
                  color: available ? "var(--accent-primary-dim)" : "var(--text-muted)",
                }}
              >
                {available ? "open ▸" : "coming soon"}
              </span>
            </div>
          );
          return available ? (
            <Link key={m.code} href={`/learn/${openAtom}`} className="block focusring rounded-[14px]">
              {inner}
            </Link>
          ) : (
            <div key={m.code} title="Content ingestion in progress">
              {inner}
            </div>
          );
        })}
        {modules.every((m) => !lessonByModule(m.code)) && (
          <p className="text-[12.5px] mt-2" style={{ color: "var(--text-muted)" }}>
            This path&apos;s lessons are being ingested from the corpus. The Bash path (A) is the live MVP slice —
            <Link href="/paths/A" className="mono" style={{ color: "var(--accent-info-dim)" }}>
              {" "}open path A ▸
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}

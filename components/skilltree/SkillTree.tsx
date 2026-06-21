import Link from "next/link";
import type { Language, SkillNode, SkillNodeState } from "@/lib/content/types";
import { lessonByModule, openAtomForLesson, skillTree } from "@/lib/content";

const LANG_PATH: Record<Language, string> = {
  bash: "A",
  go: "B",
  graphql: "C",
  csharp: "D",
  python: "E",
  cross: "F",
};

/** Where a skill node navigates: its lesson if authored, else its path page. */
function nodeHref(node: SkillNode): string {
  const lesson = node.moduleCode ? lessonByModule(node.moduleCode) : undefined;
  const atom = lesson ? openAtomForLesson(lesson) : undefined;
  if (atom) return `/learn/${atom}`;
  const code = node.moduleCode && /^[A-G]/.test(node.moduleCode) ? node.moduleCode[0] : LANG_PATH[node.language];
  return `/paths/${code}`;
}

const LANG_VAR: Record<Language, string> = {
  bash: "--lang-bash",
  go: "--lang-go",
  python: "--lang-python",
  csharp: "--lang-csharp",
  graphql: "--lang-graphql",
  cross: "--accent-defense",
};

const STATE_META: Record<SkillNodeState, { glyph: string; color: string; label: string }> = {
  mastered: { glyph: "✓", color: "var(--accent-primary)", label: "mastered" },
  partially_credited: { glyph: "◐", color: "var(--accent-info)", label: "partial credit" },
  available: { glyph: "◌", color: "var(--accent-warn)", label: "available" },
  locked: { glyph: "🔒", color: "var(--text-muted)", label: "locked" },
};

const COLUMNS: { language: Language; title: string }[] = [
  { language: "bash", title: "Bash" },
  { language: "go", title: "Go" },
  { language: "graphql", title: "GraphQL" },
  { language: "csharp", title: "C#" },
  { language: "python", title: "Python" },
];

function NodeChip({ node }: { node: SkillNode }) {
  const sm = STATE_META[node.state];
  const langVar = LANG_VAR[node.language];
  return (
    <Link
      href={nodeHref(node)}
      className="rounded-lg p-3 relative block focusring transition-transform hover:-translate-y-0.5"
      style={{
        background: "var(--bg-raised)",
        border: `1px solid ${
          node.isConvergence
            ? "color-mix(in srgb,var(--accent-defense) 40%,var(--border-subtle))"
            : "var(--border-subtle)"
        }`,
        borderLeft: `3px solid var(${langVar})`,
        opacity: node.state === "locked" ? 0.62 : 1,
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className="w-5 h-5 rounded-full grid place-items-center text-[11px] shrink-0"
          style={{ background: `color-mix(in srgb,${sm.color} 16%,transparent)`, color: sm.color }}
        >
          {sm.glyph}
        </span>
        <span className="text-[12.5px] font-medium leading-tight">{node.label}</span>
        {node.moduleCode && node.moduleCode.length <= 3 && (
          <span className="ml-auto mono text-[10px]" style={{ color: "var(--text-muted)" }}>
            {node.moduleCode}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 mt-1.5 pl-7">
        {node.isConvergence && (
          <span
            className="mono text-[10px] px-1.5 py-0.5 rounded"
            style={{ background: "color-mix(in srgb,var(--accent-defense) 14%,transparent)", color: "var(--accent-defense-dim)" }}
          >
            convergence ×{node.partialCreditWeight}
          </span>
        )}
        {node.requiresEthicsGate && (
          <span
            className="mono text-[10px] px-1.5 py-0.5 rounded inline-flex items-center gap-1"
            style={{ background: "color-mix(in srgb,var(--accent-warn) 14%,transparent)", color: "var(--accent-warn-dim)" }}
          >
            ⬡ ethics gate
          </span>
        )}
      </div>
    </Link>
  );
}

/** The cross-language DAG (PROJECT_PROMPT §9.1), rendered as language spines.
 *  Roots at top → leaves at bottom; convergence + weaponization nodes flagged. */
export function SkillTree() {
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-4 text-[11px]" style={{ color: "var(--text-muted)" }}>
        <span className="sec-label" style={{ marginBottom: 0 }}>
          Cross-language skill DAG
        </span>
        {Object.entries(STATE_META).map(([k, v]) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span style={{ color: v.color }}>{v.glyph}</span>
            {v.label}
          </span>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {COLUMNS.map((col) => {
          const nodes = orderByDag(skillTree.filter((n) => n.language === col.language));
          return (
            <div key={col.language} className="space-y-2.5">
              <div className="mono text-[11px] uppercase tracking-[0.1em] mb-1" style={{ color: `var(${LANG_VAR[col.language]})` }}>
                {col.title}
              </div>
              {nodes.map((n, i) => (
                <div key={n.id} className="relative">
                  {i > 0 && (
                    <div
                      className="absolute left-[10px] -top-2.5 h-2.5 w-px"
                      style={{ background: "var(--border-default)" }}
                    />
                  )}
                  <NodeChip node={n} />
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div className="mt-4 pt-4 text-[12px]" style={{ borderTop: "1px solid var(--border-subtle)", color: "var(--text-secondary)" }}>
        <span className="mono" style={{ color: "var(--accent-defense-dim)" }}>
          Reverse / Bind Shells
        </span>{" "}
        is a convergence node — fully passing it in Bash grants 0.5× partial credit toward its Go &amp; C# siblings, and
        unblocks downstream weaponization once the{" "}
        <span style={{ color: "var(--accent-warn-dim)" }}>⬡ ethics gate</span> is affirmed.
      </div>
    </div>
  );
}

/** crude topological-ish ordering by prereq depth within a language column */
function orderByDag(nodes: SkillNode[]): SkillNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const depth = (id: string, seen = new Set<string>()): number => {
    const n = byId.get(id);
    if (!n || n.prereqs.length === 0) return 0;
    if (seen.has(id)) return 0;
    seen.add(id);
    return 1 + Math.max(0, ...n.prereqs.filter((p) => byId.has(p)).map((p) => depth(p, seen)));
  };
  return [...nodes].sort((a, b) => depth(a.id) - depth(b.id));
}

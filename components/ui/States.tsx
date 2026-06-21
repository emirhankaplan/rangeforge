import { Button } from "./Button";

/** Empty · Loading · Error states, ported from the component library. */
export function EmptyState() {
  return (
    <div
      className="rounded-lg p-6 text-center"
      style={{ border: "1.5px dashed var(--border-default)", background: "var(--bg-raised)" }}
    >
      <div
        className="mx-auto w-12 h-12 rounded-lg grid place-items-center mb-3 mono"
        style={{ background: "var(--bg-inset)", color: "var(--text-muted)" }}
      >
        ⌁
      </div>
      <h4 className="text-[14px] font-semibold mb-1">No range running</h4>
      <p className="text-[12.5px] mb-4" style={{ color: "var(--text-secondary)" }}>
        Spin up ACME and start the kill chain.
      </p>
      <Button variant="primary" className="mx-auto">
        Start the ACME range ▸
      </Button>
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="rounded-lg p-5" style={{ border: "1px solid var(--border-subtle)", background: "var(--bg-raised)" }}>
      <div className="mono text-[12.5px] mb-3" style={{ color: "var(--text-secondary)" }}>
        provisioning ACME range…
      </div>
      <div className="mono text-[12px] mb-4 caret" style={{ color: "var(--accent-info-dim)" }}>
        spinning p-web-01
      </div>
      <div className="space-y-2.5">
        <div className="h-3 rounded shimmer" style={{ width: "90%" }} />
        <div className="h-3 rounded shimmer" style={{ width: "70%" }} />
        <div className="h-3 rounded shimmer" style={{ width: "80%" }} />
      </div>
    </div>
  );
}

export function ErrorState() {
  return (
    <div
      className="rounded-lg p-5"
      style={{
        border: "1px solid color-mix(in srgb,var(--accent-danger) 35%,var(--border-subtle))",
        background: "var(--bg-raised)",
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{ background: "var(--accent-danger)", boxShadow: "0 0 8px -1px var(--accent-danger)" }}
        />
        <span className="mono text-[12.5px]" style={{ color: "var(--accent-danger)" }}>
          exit 1
        </span>
      </div>
      <h4 className="text-[14px] font-semibold mb-1">p-web-01 didn&apos;t respond</h4>
      <p className="text-[12.5px] mb-4" style={{ color: "var(--text-secondary)" }}>
        Rebuild the target or retry the run.
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" style={{ height: "34px" }}>
          Retry
        </Button>
        <Button variant="danger" style={{ height: "34px" }}>
          Force rebuild
        </Button>
      </div>
    </div>
  );
}

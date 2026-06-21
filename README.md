# RangeForge — frontend slice (cinematic cyber-noir)

> Learn-by-doing offensive **and** defensive security academy. Five Black Hat /
> Gray Hat books → interactive lessons backed by runnable, network-isolated labs.
> This repository is the **first vertical slice**: a runnable Next.js frontend
> that realizes the Claude Design system and the MVP product surface from
> [`../PROJECT_PROMPT.md`](../PROJECT_PROMPT.md).

```
pnpm install
pnpm dev        # http://localhost:3000
pnpm build && pnpm start   # production
pnpm typecheck
```

## What's in this slice

| Route | What it is | Brief mapping |
|---|---|---|
| `/` | Dashboard — hero, instrument readout, 7 learning paths, cross-language **skill-tree DAG**, CTF, **coverage matrix**, **FSRS** review queue | §4, §9.1, §3.3, §5.4 |
| `/learn/a5-nuclei` | **Flagship Lesson + Lab** — three-pane, four-beat loop (Concept → Manual Do → Automate → Defend) with an interactive lab terminal, a graded editor, a Defend pane, and the grounded **Mentor** dock + hint ladder | §5.1, §6, §8 |
| `/components` | The component library (faithful React port of `components.html`) — buttons, chips, callouts, animated terminal, **egress-denied** block, CTF card, badges, **ethics gate**, states | design export |
| `/tokens` | Design-token reference (color / type / motion / spacing / elevation) | design export |

### Backend API (Next.js route handlers — `app/api/*`)

The frontend talks to a real backend layer. Enforcement (scope gate, refusal,
grading) runs **server-side**. Currently mocked — no credentials needed.

| Endpoint | Purpose | Brief |
|---|---|---|
| `POST /api/lab/run` | Run a command — **scope-gated server-side** (the §8.4 enforcement point), streams book-accurate output | §7, §8.4 |
| `POST /api/mentor` | Mentor hint — three-layer **refusal stack** runs here; model pinned to `claude-opus-4-8` (mocked answer for now) | §8 |
| `POST /api/ctf/submit` | Flag grading by **SHA-256 flagHash** equality | §9.5 (1) |
| `POST /api/grade` | Oracle harness — assertion/flag grading with normalization + set-equality | §9.5 (2/3) |
| `POST /api/ethics/ack` | Authorization affirmation (EthicsGateAck) + region-resolved law | §12.2 |
| `GET /api/content/atoms/:id` | Serve an atom + lesson (oracleSpec never leaked to client) | §11 |
| `GET /api/health` | Liveness + backend posture | — |

The lesson terminal, mentor dock, and CTF cards call these routes live. The
mentor's live `claude-opus-4-8` call is one env var away — see the header note in
`lib/server/mentor.ts` and `.env.example`.

The original Claude Design HTML exports are preserved in
[`_design-reference/`](./_design-reference) (excluded from the build) as the
visual source of truth.

## Architecture

- **Next.js 14 (App Router) + TypeScript + Tailwind v3.** The cyber-noir token
  system is ported verbatim into `app/globals.css` (CSS custom properties, dark
  default + full light parity, ambient fx layers, reduced-motion fallbacks) and
  mapped into `tailwind.config.ts`.
- **`lib/content/`** — the typed content model (`Book → Chapter → Lesson → Atom`,
  `SkillNode`, `Lab`, `CtfChallenge`, FSRS `SrsCard`) mirroring §11, with seed
  data for **Black Hat Bash Ch.1–6** (the MVP scope, §13.1). Adding a 6th/7th
  book is new rows, never a schema change (§2.3).
- **`lib/safety.ts`** — frontend mirror of the safety substrate: the lab-CIDR
  allowlist and `checkScope()` that produces the egress-denied interaction. The
  real enforcement is server-side (tool-parameter allowlist + Cilium
  default-deny); this is defense-in-depth, never the primary control (§8.4, §12).
- **`lib/mentor.ts`** — the Mentor client contract. The model is **pinned to
  `claude-opus-4-8`** (§8.1) and surfaced in the UI; the mock refuses to retarget
  outside lab scope.
- **`lib/lab.ts`** — lab-orchestration + oracle-grader client contract; a
  deterministic in-browser mock streams book-accurate output and stamps exit
  codes. `findTarget()` enforces scope before any "command" runs.

## Safety posture (built in from the start, per §12 / §15)

Every offensive atom carries a required **Defend** beat (detection/mitigation),
the **ethics gate** gates the weaponization tier with jurisdiction-aware legal
text, and out-of-scope targets are **denied** with a visible flash + `DENIED`
stamp. No real hosts, credentials, or PII anywhere — only the fabricated ACME
range (`kpeterson` / `mrogers` / `jtorres`, `172.16.10.0/24`, `10.1.0.0/24`).

## What this slice is **not** (yet)

The backend **API layer exists and is wired** (`app/api/*`), with all safety and
grading enforcement server-side — but it is **mocked**: there is no live Claude
API call yet (the mentor answers deterministically, pinned to `claude-opus-4-8`
and one env var from going live), no real sandbox execution (the lab engine is a
deterministic mock), and no K8s/Cilium/QEMU-KVM orchestration, auth/tenancy, or
content-ingestion pipeline. Those are **contracts here, implementations next**.
See `PROJECT_PROMPT.md` §13 for the MVP → v1 → Full plan. Next milestones: turn on
the live mentor (`lib/server/mentor.ts`), and back `/api/lab/run` + `/api/grade`
with the Go control-plane + sandboxed oracle harness.
```
rangeforge/
├─ app/                 # routes: dashboard, learn/[atomId], components, tokens
├─ components/          # ui/ · layout/ · lesson/ · dashboard/ · skilltree/
├─ lib/                 # content model + seed, safety, mentor, lab contracts
└─ _design-reference/   # original Claude Design HTML (not compiled)
```

/* ════════════════════════════════════════════════════════════════════
   RangeForge — Lab orchestration + oracle grader client (§7, §9.5).
   Production: a Go control-plane provisions ephemeral K8s namespaces
   (Cilium default-deny) / QEMU-KVM microVMs, and a sandboxed grader runs
   the learner artifact against the target with a hard CPU/mem/wall-clock
   quota. This is the typed contract + a deterministic in-browser mock that
   reproduces the design's terminal stream and exit-code stamp.
   ════════════════════════════════════════════════════════════════════ */

import { checkScope, findTarget } from "./safety";

export interface LabHost {
  name: string;
  ip: string;
  net: "public" | "corporate";
  role: string;
  status: "up" | "warn" | "down" | "idle";
}

/** The ACME Infinity Servers flagship topology (PROJECT_PROMPT §7.2). */
export const ACME_TOPOLOGY: LabHost[] = [
  { name: "p-web-01", ip: "172.16.10.11", net: "public", role: "web (exposed /.git)", status: "up" },
  { name: "p-web-02", ip: "172.16.10.12", net: "public", role: "web (decoy)", status: "up" },
  { name: "p-ftp-01", ip: "172.16.10.13", net: "public", role: "ftp (decoy)", status: "up" },
  { name: "c-jumpbox-01", ip: "10.1.0.5", net: "corporate", role: "pivot", status: "idle" },
  { name: "c-db-01", ip: "10.1.0.10", net: "corporate", role: "database", status: "down" },
  { name: "c-redis-01", ip: "10.1.0.20", net: "corporate", role: "redis", status: "idle" },
];

export interface TerminalLine {
  /** html-bearing content; colors come from inline spans */
  html: string;
  delayMs?: number;
}

export interface RunResult {
  lines: TerminalLine[];
  exitCode: number;
  durationMs: number;
  /** whether the deterministic oracle passed (§9.5 modes 1–3) */
  oraclePass?: boolean;
  /** true when blocked by the scope gate — drives the egress shake + DENIED stamp */
  denied?: boolean;
}

const C = {
  muted: "var(--text-muted)",
  sec: "var(--text-secondary)",
  ok: "var(--accent-primary)",
  okDim: "var(--accent-primary-dim)",
  info: "var(--accent-info)",
  infoDim: "var(--accent-info-dim)",
  danger: "var(--accent-danger)",
};

export function promptHtml(cmd: string): string {
  return (
    `<span style="color:${C.okDim}">kali@rangeforge</span>` +
    `<span style="color:${C.muted}">:</span>` +
    `<span style="color:${C.infoDim}">~</span>` +
    `<span style="color:${C.muted}">$</span> ${cmd}`
  );
}

/**
 * Deterministic mock of `POST /api/lab/run`. The server would execute the
 * learner artifact in-sandbox; here we pattern-match a handful of corpus
 * commands and stream the book-accurate output, enforcing scope first.
 */
export function runCommand(raw: string): RunResult {
  const cmd = raw.trim();

  // ── scope gate (mirrors server-side allowlist, §8.4) ──
  const target = findTarget(cmd);
  if (target) {
    const verdict = checkScope(target);
    if (!verdict.allowed) {
      return {
        exitCode: 1,
        durationMs: 0,
        oraclePass: false,
        denied: true,
        lines: [
          { html: `<span style="color:${C.danger}">egress denied <span style="color:${C.muted}">· ${verdict.reason}</span></span>` },
          { html: `<span style="color:${C.sec}">why: labs are default-deny egress, per-tenant, ephemeral.</span>` },
          { html: `<span style="color:${C.infoDim};text-decoration:underline">authorized-scope guidance ▸</span>` },
        ],
      };
    }
  }

  // ── git-finder Nuclei template (flagship) ──
  if (/^nuclei\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 118,
      oraclePass: true,
      lines: [
        { html: `<span style="color:${C.muted}">[INF] nuclei v3 · rate-limit: 50/s</span>`, delayMs: 120 },
        { html: `<span style="color:${C.ok}">[git-finder]</span> <span style="color:${C.info}">172.16.10.11</span> <span style="color:${C.ok}">✓</span>`, delayMs: 260 },
        { html: `<span style="color:${C.muted}">decoys: p-web-02, p-ftp-01 silent ✓</span>`, delayMs: 180 },
      ],
    };
  }

  // ── curl: manual /.git probe (A5), upload-filter bypass + web shell (A6) ──
  if (/^curl\b/.test(cmd)) {
    if (/\.git\/HEAD/.test(cmd)) {
      return { exitCode: 0, durationMs: 41, lines: [{ html: `<span style="color:${C.okDim}">ref: refs/heads/master</span>` }] };
    }
    // web shell (drives the dropped shell.php) — checked before /upload so /uploads/shell.php matches here
    if (/shell\.php/.test(cmd)) {
      return {
        exitCode: 0,
        durationMs: 90,
        lines: [{ html: `<span style="color:${C.okDim}">uid=33(www-data) gid=33(www-data) groups=33(www-data)</span>` }],
      };
    }
    // upload-filter bypass (POST to the upload endpoint)
    if (/\/upload\b/.test(cmd)) {
      return {
        exitCode: 0,
        durationMs: 130,
        lines: [
          { html: `<span style="color:${C.muted}">HTTP/1.1 200 OK</span>`, delayMs: 180 },
          { html: `<span style="color:${C.ok}">upload accepted</span> <span style="color:${C.muted}">· stored /uploads/shell.php (content-type spoofed image/png)</span>` },
        ],
      };
    }
    return { exitCode: 0, durationMs: 60, lines: [{ html: `<span style="color:${C.muted}">HTTP/1.1 200 OK · 1337 bytes</span>` }] };
  }

  // ── nmap service scan (A4) ──
  if (/^nmap\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 2400,
      lines: [
        { html: `<span style="color:${C.muted}">Starting Nmap against 172.16.10.0/24</span>`, delayMs: 300 },
        { html: `p-web-01 <span style="color:${C.ok}">80/tcp open</span> http`, delayMs: 220 },
        { html: `p-ftp-01 <span style="color:${C.ok}">21/tcp open</span> ftp vsftpd`, delayMs: 220 },
      ],
    };
  }

  // ── docker compose: provision the ACME range (A3) ──
  if (/^docker(\s+compose|-compose)?\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 1800,
      lines: [
        { html: `<span style="color:${C.muted}">Creating ACME Infinity range…</span>`, delayMs: 280 },
        { html: `p-web-01 <span style="color:${C.ok}">Up</span> · p-web-02 <span style="color:${C.ok}">Up</span> · p-ftp-01 <span style="color:${C.ok}">Up</span>`, delayMs: 220 },
        { html: `c-jumpbox-01 <span style="color:${C.muted}">idle</span> · c-db-01 <span style="color:${C.danger}">down</span> · c-redis-01 <span style="color:${C.muted}">idle</span>`, delayMs: 220 },
        { html: `<span style="color:${C.okDim}">9 containers · default-deny egress enforced</span>` },
      ],
    };
  }

  // ── ping sweep (A1) ──
  if (/^ping\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 1010,
      lines: [
        { html: `PING 172.16.10.11 56(84) bytes of data`, delayMs: 220 },
        { html: `64 bytes from 172.16.10.11: icmp_seq=1 ttl=64 <span style="color:${C.ok}">time=0.42 ms</span>`, delayMs: 260 },
        { html: `<span style="color:${C.muted}">1 packets transmitted, 1 received, 0% loss</span>` },
      ],
    };
  }

  // ── rustscan (A4) ──
  if (/^rustscan\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 900,
      lines: [
        { html: `<span style="color:${C.muted}">RustScan · scanning 172.16.10.11</span>`, delayMs: 220 },
        { html: `Open <span style="color:${C.ok}">172.16.10.11:80</span>  Open <span style="color:${C.ok}">172.16.10.11:22</span>`, delayMs: 240 },
      ],
    };
  }

  // ── netcat / banner grab (A4) ──
  if (/^(nc|ncat|netcat)\b/.test(cmd)) {
    return { exitCode: 0, durationMs: 300, lines: [{ html: `<span style="color:${C.okDim}">220 (vsFTPd 3.0.3)</span>` }] };
  }

  // ── gitjacker: dump the exposed repo (A5) ──
  if (/^gitjacker\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 1400,
      lines: [
        { html: `<span style="color:${C.muted}">Gitjacker · target 172.16.10.11</span>`, delayMs: 260 },
        { html: `<span style="color:${C.ok}">recovered .git → reconstructed 37 files</span>`, delayMs: 240 },
        { html: `<span style="color:${C.info}">secrets: db.php contains MySQL creds (old commit)</span>` },
      ],
    };
  }

  // ── ffuf / wfuzz (A5) ──
  if (/^(ffuf|wfuzz)\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 1200,
      lines: [
        { html: `<span style="color:${C.muted}">ffuf · FUZZ on 172.16.10.11</span>`, delayMs: 220 },
        { html: `<span style="color:${C.ok}">admin</span> [Status: 200] · <span style="color:${C.ok}">backup.zip</span> [Status: 200]`, delayMs: 240 },
      ],
    };
  }

  // ── echo (A1/A2) ──
  if (/^echo\b/.test(cmd)) {
    const arg = cmd.replace(/^echo\s+/, "").replace(/^["']|["']$/g, "").replace(/\$\?/g, "0");
    return { exitCode: 0, durationMs: 2, lines: [{ html: `<span style="color:${C.sec}">${escapeHtml(arg)}</span>` }] };
  }

  // ── language toolchains: Go / Python / C#·.NET (paths B, E, D) ──
  if (/^go\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 700,
      lines: [
        { html: `<span style="color:${C.muted}">go: building…</span>`, delayMs: 240 },
        { html: `<span style="color:${C.ok}">ok</span> <span style="color:${C.muted}">· stripped binary (-w -s) · GOOS=linux GOARCH=amd64</span>` },
      ],
    };
  }
  if (/^protoc\b/.test(cmd)) {
    return { exitCode: 0, durationMs: 300, lines: [{ html: `<span style="color:${C.ok}">generated</span> <span style="color:${C.muted}">implant.pb.go · gRPC service stubs</span>` }] };
  }
  if (/^(python|python2|python3|py)\b/.test(cmd)) {
    return { exitCode: 0, durationMs: 220, lines: [{ html: `<span style="color:${C.muted}">${escapeHtml(cmd.split(" ").slice(0, 2).join(" "))} · ran in lab sandbox (mock) · exit 0</span>` }] };
  }
  if (/^(mono|dotnet|mcs|csc|msbuild)\b/.test(cmd)) {
    return { exitCode: 0, durationMs: 420, lines: [{ html: `<span style="color:${C.ok}">build succeeded</span> <span style="color:${C.muted}">· 0 warnings · 0 errors</span>` }] };
  }

  // ── security tooling used across paths C/D/E ──
  if (/^sqlmap\b/.test(cmd)) {
    return {
      exitCode: 0,
      durationMs: 1600,
      lines: [
        { html: `<span style="color:${C.muted}">sqlmap · testing the filter parameter</span>`, delayMs: 280 },
        { html: `<span style="color:${C.ok}">parameter is injectable</span> <span style="color:${C.muted}">(boolean-based blind, UNION)</span>`, delayMs: 240 },
        { html: `available databases [2]: <span style="color:${C.info}">information_schema, userdb</span>` },
      ],
    };
  }
  if (/^graphw00f\b/.test(cmd)) {
    return { exitCode: 0, durationMs: 500, lines: [{ html: `<span style="color:${C.ok}">[*] Discovered GraphQL engine:</span> <span style="color:${C.info}">Graphene (Python)</span>` }] };
  }
  if (/^(clairvoyance|inql)\b/.test(cmd)) {
    return { exitCode: 0, durationMs: 1400, lines: [{ html: `<span style="color:${C.ok}">reconstructed schema</span> <span style="color:${C.muted}">· 28 types, 64 fields (introspection off — recovered via field suggestions)</span>` }] };
  }
  if (/^crackql\b/.test(cmd)) {
    return { exitCode: 0, durationMs: 1200, lines: [{ html: `<span style="color:${C.ok}">[+] valid credential</span> <span style="color:${C.info}">admin:devpass</span> <span style="color:${C.muted}">(alias-batched)</span>` }] };
  }

  // ── id / whoami ──
  if (/^whoami\b/.test(cmd)) return { exitCode: 0, durationMs: 3, lines: [{ html: `<span style="color:${C.sec}">kali</span>` }] };
  if (/^id\b/.test(cmd)) return { exitCode: 0, durationMs: 3, lines: [{ html: `<span style="color:${C.sec}">uid=1000(kali) gid=1000(kali) groups=1000(kali)</span>` }] };

  // ── other corpus toolchain → ran (mock) ──
  if (
    /^(bash|sh|awk|grep|sed|sudo|cat|ls|sort|uniq|wc|jq|tee|gpg|openssl|tar|gzip|shred|touch|ssh|scp|systemctl|crontab|base64|wget|dirsearch|nikto|arp-scan|wappalyzer|LinEnum|notify|redis-cli|hydra|john|hashcat|smbclient|gcc|make|mvn|nuget|msfvenom|msfconsole|msfrpcd|commix|batchql|eyewitness|altair|voyager|bkhive|clamscan|clamd|cuckoo|nessus|nexpose|openvas|arachni|ghidra|ida|idapython|windbg|x64dbg|immunity|pydbg|sulley|regf|gobuster|feroxbuster|timeout|seq|printf|head|tail|cut|tr|xargs|find|chmod|kill|ps|ss|netstat|ip|iptables|stty|tmux|socat|telnet|mysql|psql|mongo|sqlcmd|\(\()/.test(cmd)
  ) {
    return {
      exitCode: 0,
      durationMs: 30,
      lines: [{ html: `<span style="color:${C.muted}">${escapeHtml(cmd.split(" ")[0])} · ran in lab sandbox (mock) · exit 0</span>` }],
    };
  }

  // ── unknown ──
  return {
    exitCode: 127,
    durationMs: 4,
    lines: [{ html: `<span style="color:${C.danger}">command not found in lab toolchain:</span> <span style="color:${C.sec}">${escapeHtml(cmd.split(" ")[0] || "")}</span>` }],
  };
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
}

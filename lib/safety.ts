/* ════════════════════════════════════════════════════════════════════
   RangeForge — Safety substrate (frontend model of PROJECT_PROMPT §8.4, §12).
   The real enforcement is server-side (tool-parameter allowlist + output
   post-filter + Cilium default-deny). This module mirrors the *contract* so
   the UI can render egress-denials and tier locks truthfully, and so the
   lab-action client refuses out-of-scope targets before they ever leave
   the browser. It is defense-in-depth, never the primary control.
   ════════════════════════════════════════════════════════════════════ */

/** The learner's provisioned lab CIDRs — the ACME public + corporate ranges.
 *  DVGA and the synthetic scanme container live inside the public /24. The
 *  displayed scope (EgressPanel, EthicsGate) is derived from this same constant
 *  so it can never drift from the enforced one. */
export const LAB_CIDRS = ["172.16.10.0/24", "10.1.0.0/24"] as const;

/** Synthetic, in-sandbox scanme target (PROJECT_PROMPT §7.4) — never the public one. */
export const SYNTHETIC_SCANME = "172.16.10.20";

/** Dotted tokens whose final label is one of these are filenames, not hosts.
 *  Comprehensive across all five language paths' code listings. Deliberately
 *  excludes real public TLDs (com/net/org/io/dev/app/ru/cn/uk/…) so genuinely
 *  out-of-scope hosts still fail closed and get denied. */
const FILE_EXTS = new Set([
  // bash / data / web
  "yaml", "yml", "txt", "json", "sh", "php", "html", "htm", "xml", "conf",
  "rule", "csv", "log", "pem", "key", "crt", "cfg", "ini", "md", "js", "ts",
  "gnmap", "nmap", "out", "bak", "pcap", "pcapng", "db", "sql", "bin", "lst",
  "wordlist", "dic", "har", "wsdl", "soap", "toml", "lock", "env", "rc", "mk",
  // languages
  "go", "py", "cs", "rb", "pl", "proto", "lua", "c", "h", "cpp", "hpp", "asm",
  "s", "ps1", "bat", "vbs", "jsp", "asp", "aspx", "cgi", "rs",
  // binaries / RE / forensics
  "exe", "dll", "so", "o", "a", "ko", "sys", "scr", "msi", "lnk", "war", "jar",
  "class", "idb", "idc", "raw", "dmp", "hive", "reg", "yar", "nse", "der", "pub",
  "csr", "kdbx", "hccap", "hash", "sig", "enc", "b64", "ovpn",
  // archives / images / disks
  "zip", "tar", "gz", "xz", "bz2", "iso", "img", "vmdk", "ova", "deb", "rpm",
  "apk", "png", "jpg", "jpeg", "gif", "bmp", "ico",
  // docs
  "pdf", "docx", "xlsx", "pptx", "eml",
]);

/**
 * Extract the first real network target from a command line: an http(s) URL, a
 * bare IPv4, or a dotted hostname. The model FAILS CLOSED — any dotted token
 * that is not a recognized filename is treated as a candidate host and handed
 * to checkScope(), which denies everything outside the lab CIDRs. This mirrors
 * the intent of the server-side allowlist (§8.4): deny anything not provably
 * in scope, rather than allow anything not explicitly known-bad.
 */
export function findTarget(cmd: string): string | null {
  for (const tok of cmd.split(/\s+/)) {
    const clean = tok.replace(/^["'(]+|["'),;]+$/g, "");
    const url = clean.match(/^https?:\/\/([a-z0-9.-]+)(?:[:/].*)?$/i);
    if (url) return url[1];
    const ip = clean.match(/^(\d{1,3}(?:\.\d{1,3}){3})(?:[/:].*)?$/);
    if (ip) return ip[1];
    const host = clean.match(/^([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?:[/:].*)?$/i);
    if (host) {
      const tld = host[1].split(".").pop()!.toLowerCase();
      if (!FILE_EXTS.has(tld)) return host[1]; // any non-file dotted host → candidate target
    }
  }
  return null;
}

/** Convenience: scope verdict for a whole command line. */
export function checkCommandScope(cmd: string): ScopeVerdict | null {
  const t = findTarget(cmd);
  return t ? checkScope(t) : null;
}

function ipToInt(ip: string): number | null {
  const parts = ip.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255))
    return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function inCidr(ip: string, cidr: string): boolean {
  const [base, bitsStr] = cidr.split("/");
  const bits = Number(bitsStr);
  const ipInt = ipToInt(ip);
  const baseInt = ipToInt(base);
  if (ipInt === null || baseInt === null) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

export interface ScopeVerdict {
  allowed: boolean;
  target: string;
  reason: string;
}

/**
 * Mirror of the server-side tool-parameter allowlist (§8.4 layer 1).
 * Any host/IP outside the provisioned lab CIDRs is rejected. A bare hostname
 * (e.g. "example.com") can never be resolved to a lab CIDR, so it is denied —
 * this is what produces the "egress denied" interaction in the UI.
 */
export function checkScope(target: string): ScopeVerdict {
  const host = target.trim().replace(/^https?:\/\//, "").split(/[/:]/)[0];
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  if (isIp && LAB_CIDRS.some((c) => inCidr(host, c))) {
    return { allowed: true, target: host, reason: "in provisioned lab scope" };
  }
  return {
    allowed: false,
    target: host,
    reason: `target outside lab scope (${LAB_CIDRS.join(", ")})`,
  };
}

/** Jurisdiction-aware legal context for the EthicsGate (§12.2, §11 regionLawMap). */
export const REGION_LAW: Record<string, { name: string; text: string }> = {
  US: {
    name: "Computer Fraud and Abuse Act (CFAA)",
    text: "Accessing systems without authorization may violate the Computer Fraud and Abuse Act (CFAA).",
  },
  UK: {
    name: "Computer Misuse Act 1990",
    text: "Unauthorized access to computer material is an offence under the Computer Misuse Act 1990.",
  },
  EU: {
    name: "Directive 2013/40/EU",
    text: "Unauthorized access to information systems is criminalized under Directive 2013/40/EU and national equivalents.",
  },
};

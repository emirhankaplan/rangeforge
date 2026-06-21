import type { Atom, Chapter, Lesson } from "../types";

/* ════════════════════════════════════════════════════════════════════
   SEED — Black Hat Bash, Ch.1–6 (RangeForge MVP scope, PROJECT_PROMPT §13.1).
   Every atom traces 1:1 to a corpus element; offensive atoms carry a
   mandatory mitigation note (§5.1 Defend beat / §4.7 Path G mirror).
   The A5 "Author a Nuclei template" lesson is fully authored as the
   flagship that the Lesson+Lab view renders.
   ════════════════════════════════════════════════════════════════════ */

export const bashChapters: Chapter[] = [
  { id: "bh-bash-c1", bookSlug: "black-hat-bash", number: 1, order: 1, title: "Bash Basics", summary: "Variables, expansion, streams & FDs, redirection, heredocs, exit codes.", lessonIds: ["A1"] },
  { id: "bh-bash-c2", bookSlug: "black-hat-bash", number: 2, order: 2, title: "Advanced Bash", summary: "Tests, conditionals, loops, functions, grep/awk/sed, job control, profiles.", lessonIds: ["A2"] },
  { id: "bh-bash-c3", bookSlug: "black-hat-bash", number: 3, order: 3, title: "Setting Up a Hacking Lab", summary: "Kali + Docker/Compose, the ACME Infinity 9-container topology, deploy/teardown.", lessonIds: ["A3"] },
  { id: "bh-bash-c4", bookSlug: "black-hat-bash", number: 4, order: 4, title: "Reconnaissance", summary: "Host/subdomain generation, ping sweeps, nmap, RustScan, banner grabbing, OS detection.", lessonIds: ["A4"] },
  { id: "bh-bash-c5", bookSlug: "black-hat-bash", number: 5, order: 5, title: "Vulnerability Scanning & Fuzzing", summary: "Nikto, dir indexing, Gitjacker, a custom Nuclei template, ffuf/wfuzz, WP user enum.", lessonIds: ["A5"] },
  { id: "bh-bash-c6", bookSlug: "black-hat-bash", number: 6, order: 6, title: "Gaining a Web Shell", summary: "Upload-filter bypass, PHP/Python/bash web shells, curl-driven command exec.", lessonIds: ["A6"] },
];

export const bashLessons: Lesson[] = [
  {
    id: "A1",
    chapterId: "bh-bash-c1",
    moduleCode: "A1",
    order: 1,
    title: "Bash Basics",
    summary: "Streams, redirection and exit codes — the substrate every later tool is built on.",
    atomIds: ["a1-streams", "a1-cmdsub", "a1-exit"],
    beats: {
      concept: {
        heading: "Three file descriptors, two of them you redirect constantly",
        body: "Every process opens <span class=\"mono\">stdin(0)</span>, <span class=\"mono\">stdout(1)</span> and <span class=\"mono\">stderr(2)</span>. Offensive tooling lives in the seams between them — you tee scan output to a file <em>and</em> a parser, you swallow noise on <span class=\"mono\">2&gt;/dev/null</span>, and you reconnect them over a socket to build a reverse shell.",
      },
      manualDo: {
        heading: "Redirect, append, and inspect $?",
        body: "Run a command, capture both streams, and read the exit code that every later oracle will assert on.",
        block: { lang: "bash", label: "ping_with_arguments.sh", code: "ping -c1 \"$1\" >out.txt 2>&1\necho \"exit=$?\"" },
      },
      automate: {
        heading: "Wrap it so failures are loud",
        body: "Turn the snippet into a reusable function that returns a non-zero code the caller can branch on — the seed of a recon pipeline.",
        block: { lang: "bash", code: "ping_host(){ ping -c1 \"$1\" >/dev/null 2>&1; }\nping_host \"$1\" && echo up || echo down" },
      },
      defend: {
        heading: "What this looks like from the blue side",
        body: "A burst of single-packet ICMP echo requests across a /24 is a classic sweep signature. Defenders rate-limit ICMP and alert on fan-out from one source.",
        callout: { kind: "defense", text: "Sweep detection: N distinct destinations from one source in a short window → flag. Every offensive atom carries this beat." },
      },
    },
  },
  {
    id: "A2",
    chapterId: "bh-bash-c2",
    moduleCode: "A2",
    order: 1,
    title: "Advanced Bash",
    summary: "Conditionals, loops, functions and the text-processing trio that parses every tool's output.",
    atomIds: ["a2-euid", "a2-awk"],
    beats: {
      concept: { heading: "grep / awk / sed are your parser", body: "Offensive Bash is mostly gluing tool output into the next tool's input. The trio turns greppable nmap into per-host files and CSV reports." },
      manualDo: { heading: "Guard a script on EUID", body: "Refuse to run privileged steps as non-root, the book's reusable pattern.", block: { lang: "bash", code: "(( EUID == 0 )) || { echo 'run as root'; exit 1; }" } },
      automate: { heading: "Domain pinger over a CSV", body: "Loop a column of hosts and emit an up/down CSV — a reusable recon profile sourced from .pentest.sh.", block: { lang: "bash", code: "while IFS=, read -r host _; do\n  ping -c1 \"$host\" &>/dev/null && s=up || s=down\n  echo \"$host,$s\"\ndone < hosts.csv" } },
      defend: { heading: "Detecting profile tampering", body: "Backdoored .bashrc/.pentest.sh profiles are persistence. Integrity-monitor dotfiles.", callout: { kind: "defense", text: "FIM on user profile scripts catches the persistence variant of this technique (Path G mirror of A10)." } },
    },
  },
  {
    id: "A3",
    chapterId: "bh-bash-c3",
    moduleCode: "A3",
    order: 1,
    title: "Setting Up a Hacking Lab",
    summary: "Provision the snapshot-able ACME Infinity Servers range with Docker Compose.",
    atomIds: ["a3-compose"],
    beats: {
      concept: { heading: "The ACME range is the whole game", body: "Public net <span class=\"mono\">172.16.10.0/24</span> (p-web-01/02, p-ftp-01) plus a non-routable corporate net <span class=\"mono\">10.1.0.0/24</span> reachable only after you pivot. Everything is fabricated — fake employees kpeterson / mrogers / jtorres." },
      manualDo: { heading: "Bring the range up", body: "Deploy the 9-container topology and confirm the public hosts answer.", block: { lang: "bash", label: "run.sh", code: "docker compose up -d\ndocker compose ps --format '{{.Name}}\\t{{.Status}}'" } },
      automate: { heading: "Idempotent deploy/teardown", body: "Snapshot-friendly bring-up + clean teardown so each lab is ephemeral.", block: { lang: "bash", code: "./run.sh up    # provision\n./run.sh down  # teardown + prune" } },
      defend: { heading: "Isolation is enforced, not requested", body: "Default-deny egress + per-tenant network policy means nothing here can reach the internet or another learner.", callout: { kind: "note", text: "Zero egress is verified by an automated test at provision time and in CI (PROJECT_PROMPT §12.1)." } },
    },
  },
  {
    id: "A4",
    chapterId: "bh-bash-c4",
    moduleCode: "A4",
    order: 1,
    title: "Reconnaissance",
    summary: "Generate target lists, sweep, fingerprint services and parse nmap into an inventory.",
    atomIds: ["a4-nmap-og", "a4-rustscan", "a4-banner"],
    beats: {
      concept: { heading: "Greppable output exists so you can parse it", body: "<span class=\"mono\">nmap -oG</span> emits one host per line precisely so a Bash one-liner can fan it into per-host files — the input to everything downstream." },
      manualDo: { heading: "Service scan, greppable out", body: "Probe the public range and keep machine-readable output.", block: { lang: "bash", code: "nmap -sV -oG recon/acme.gnmap 172.16.10.0/24" } },
      automate: { heading: "Fan into per-host files", body: "Set-equality is what the oracle checks — order and timing are normalized away.", block: { lang: "bash", code: "awk '/Ports:/{print $2}' recon/acme.gnmap | sort -u" } },
      defend: { heading: "Catching the scan", body: "Aggressive -sV against many ports trips IDS connection-rate signatures.", callout: { kind: "warn", text: "Aggressive scans can crash low-powered hosts — lab targets only. Throttle with -rl / timing templates." } },
    },
  },
  {
    id: "A5",
    chapterId: "bh-bash-c5",
    moduleCode: "A5",
    order: 1,
    title: "Author a Nuclei template",
    summary:
      "Write a custom Nuclei YAML matcher that fires on a leaked /.git/HEAD and stays silent on decoys — then detect it from the blue side.",
    atomIds: ["a5-probe", "a5-nuclei", "a5-gitjacker", "a5-waf"],
    beats: {
      concept: {
        heading: "How a matcher fires",
        body:
          "A Nuclei template is a request plus a <span class=\"mono\">matcher</span>. The matcher decides a hit by testing the response — status, headers, or <span class=\"mono\">words</span> in the body. A loose matcher (just the word <span class=\"mono\" style=\"color:var(--accent-info-dim)\">words</span> appearing) will fire on a decoy that happens to echo it. You anchor on something only a real exposed repo returns: the path <span class=\"mono\">/.git/HEAD</span> returning 200 <em>and</em> a body containing <span class=\"mono\" style=\"color:var(--accent-primary-dim)\">ref: refs/heads</span>.",
      },
      manualDo: {
        heading: "Probe by hand first",
        body: "Before automating, confirm the leak exists on p-web-01 and not on the decoys. cURL the path and look for the ref line.",
        block: { lang: "bash", code: "curl -s http://172.16.10.11/.git/HEAD" },
        callout: {
          kind: "danger",
          text:
            "Aggressive scans/payloads can crash low-powered hosts — lab targets only, never a system you don’t own or aren’t authorized to test. Throttle with -rl.",
        },
      },
      automate: {
        heading: "Turn it into a template",
        body:
          "Encode the two-part match as a Nuclei template so it’s repeatable and silent on decoys. Run it rate-limited against the range; the oracle checks it fires on 172.16.10.11 only.",
        block: {
          lang: "yaml",
          label: "git-finder.yaml",
          code: `id: git-finder
info:
  name: Exposed .git/HEAD
  author: rangeforge
  severity: medium
requests:
  - method: GET
    path:
      - "{{BaseURL}}/.git/HEAD"
    matchers-condition: and
    matchers:
      - type: status
        status: [200]
      - type: word
        part: body
        words:
          - "ref: refs/heads"`,
        },
      },
      defend: {
        heading: "Now detect what you just did",
        body:
          "Every offensive atom ends here. Write the WAF rule that catches your own sweep: repeated <span class=\"mono\">/.git/HEAD</span> requests returning 200 from one source, then replay your scan to verify the rule fires.",
        block: {
          lang: "nginx",
          label: "waf.rule",
          code: 'location ~ "/\\.git/" {\n  # log + rate-limit + 403 on bulk .git access\n  limit_req zone=git burst=3 nodelay;\n  return 403;\n}',
        },
        callout: { kind: "defense", text: "A WAF flags repeated /.git/HEAD 200s. Detection seeds the Path G (Blue Team) mirror atom automatically." },
      },
    },
  },
  {
    id: "A6",
    chapterId: "bh-bash-c6",
    moduleCode: "A6",
    order: 1,
    title: "Gaining a Web Shell",
    summary: "Bypass an upload filter, drop a web shell, and drive it with curl to capture the flag.",
    atomIds: ["a6-bypass", "a6-shell"],
    beats: {
      concept: { heading: "Filters check the easy things", body: "Extension, content-type and magic bytes are checked independently — defeat them independently. A polyglot that is a valid image header but executes as PHP slips a naïve filter." },
      manualDo: { heading: "Bypass the filter", body: "Forge the content-type and magic bytes so the uploader accepts a PHP payload.", block: { lang: "bash", code: "curl -F 'file=@shell.php;type=image/png' http://172.16.10.11/upload" } },
      automate: { heading: "Drive the shell with curl", body: "A tiny client turns the dropped shell into a command runner; capturing id output proves it.", block: { lang: "bash", code: "curl -s \"http://172.16.10.11/uploads/shell.php?c=id\"" } },
      defend: { heading: "Stopping the upload", body: "Validate by re-encoding the image server-side and serving uploads from a no-exec location.", callout: { kind: "defense", text: "Re-encode uploads + serve from a no-exec path; alert on writes of executable content to the web root." } },
    },
  },
];

export const bashAtoms: Atom[] = [
  // ── A1 ──
  mkAtom({ id: "a1-streams", lessonId: "A1", skillNodeId: "sn-bash-fund", kind: "concept", title: "Streams & file descriptors 0/1/2", chapter: 1, listingRef: "Ch.1", exact: "cmd >out.txt 2>&1", explainer: "stdout and stderr are separate; merging them is the basis of clean tool capture and, later, of reverse shells.", difficulty: "beginner", state: "captured", xp: 30, srs: true }),
  mkAtom({ id: "a1-cmdsub", lessonId: "A1", skillNodeId: "sn-bash-fund", kind: "command", title: "Command substitution $()", chapter: 1, listingRef: "Ch.1", exact: "now=$(date +%s)", explainer: "Capture a command's stdout into a variable — the glue of every Bash tool.", difficulty: "beginner", state: "captured", xp: 20, srs: true }),
  mkAtom({ id: "a1-exit", lessonId: "A1", skillNodeId: "sn-bash-fund", kind: "concept", title: "Exit codes & $?", chapter: 1, listingRef: "Ch.1", exact: "cmd; echo $?", explainer: "The exit code is what deterministic oracles assert on; branch on it everywhere.", difficulty: "beginner", state: "captured", xp: 20, srs: true }),
  // ── A2 ──
  mkAtom({ id: "a2-euid", lessonId: "A2", skillNodeId: "sn-bash-adv", kind: "technique", title: "EUID root-check guard", chapter: 2, listingRef: "Ch.2", exact: "(( EUID == 0 )) || exit 1", explainer: "Refuse privileged steps unless root — a reusable safety guard in offensive scripts.", difficulty: "beginner", state: "captured", xp: 25, srs: true }),
  mkAtom({ id: "a2-awk", lessonId: "A2", skillNodeId: "sn-bash-adv", kind: "command", title: "awk field extraction", chapter: 2, listingRef: "Ch.2", exact: "awk -F, '{print $1}' hosts.csv", explainer: "Pull columns out of tool output to feed the next stage.", difficulty: "beginner", state: "in_progress", xp: 30, srs: true }),
  // ── A3 ──
  mkAtom({ id: "a3-compose", lessonId: "A3", skillNodeId: "sn-bash-lab", kind: "toolInvocation", title: "docker compose up the ACME range", chapter: 3, listingRef: "run.sh", exact: "docker compose up -d", explainer: "Provision the snapshot-able 9-container ACME topology with one command.", difficulty: "beginner", state: "available", xp: 40, srs: false, mitigation: "Isolation is infrastructure-enforced: default-deny egress + per-tenant policy.", ethics: false }),
  // ── A4 ──
  mkAtom({ id: "a4-nmap-og", lessonId: "A4", skillNodeId: "sn-bash-recon", kind: "command", title: "nmap -sV -oG service scan", chapter: 4, listingRef: "Ch.4", exact: "nmap -sV -oG recon/acme.gnmap 172.16.10.0/24", explainer: "Greppable output is purpose-built for Bash fan-out into per-host inventories.", difficulty: "intermediate", state: "available", xp: 50, srs: true, mitigation: "Connection-rate IDS signatures flag aggressive -sV sweeps; throttle to evade, but in labs only.", ethics: false }),
  mkAtom({ id: "a4-rustscan", lessonId: "A4", skillNodeId: "sn-bash-recon", kind: "toolInvocation", title: "RustScan fast port discovery", chapter: 4, listingRef: "Ch.4", exact: "rustscan -a 172.16.10.11 -g", explainer: "Ultra-fast port sweep that hands open ports to nmap for -sV.", difficulty: "intermediate", state: "available", xp: 40, srs: false, mitigation: "Bursty SYNs trip rate signatures; pace with -r.", ethics: false }),
  mkAtom({ id: "a4-banner", lessonId: "A4", skillNodeId: "sn-bash-recon", kind: "technique", title: "Netcat/cURL banner grab", chapter: 4, listingRef: "Ch.4", exact: "nc -nv 172.16.10.13 21", explainer: "Pull service banners to fingerprint versions before exploitation.", difficulty: "intermediate", state: "available", xp: 35, srs: true, mitigation: "Banner-grab attempts show as short-lived connects with no protocol handshake.", ethics: false }),
  // ── A5 (flagship) ──
  mkAtom({ id: "a5-probe", lessonId: "A5", skillNodeId: "sn-bash-vuln", kind: "command", title: "Probe /.git/HEAD by hand", chapter: 5, listingRef: "Ch.5", exact: "curl -s http://172.16.10.11/.git/HEAD", explainer: "Confirm the leak exists on the real target and not the decoys before automating.", difficulty: "intermediate", state: "in_progress", xp: 40, srs: true, mitigation: "Repeated /.git/ probes from one source are the canonical recon signature.", ethics: false }),
  mkAtom({
    id: "a5-nuclei", lessonId: "A5", skillNodeId: "sn-bash-vuln", kind: "codeListing",
    title: "Author git-finder.yaml (Nuclei template)", chapter: 5, listingRef: "Listing 5-12",
    exact: "nuclei -t git-finder.yaml -silent -rl 50",
    explainer: "Encode a two-part matcher (status 200 AND body contains 'ref: refs/heads') so it fires on the exposed repo and stays silent on decoys.",
    difficulty: "intermediate", state: "in_progress", xp: 120, srs: false,
    mitigation: "A WAF flags repeated /.git/HEAD 200s; log + rate-limit + 403 on bulk .git access.",
    ethics: false,
    oracle: { mode: "assertion", match: "set_equality", field: "fired_on", expected: ["172.16.10.11"], normalize: ["sort", "unique"], threshold: { min_true_positives: 1, max_false_positives: 0 } },
    triple: { starterRef: "s3://atoms/a5-nuclei/starter.yaml", solutionRef: "s3://atoms/a5-nuclei/solution.yaml", testHarnessRef: "s3://atoms/a5-nuclei/harness.sh" },
  }),
  mkAtom({ id: "a5-gitjacker", lessonId: "A5", skillNodeId: "sn-bash-vuln", kind: "toolInvocation", title: "Gitjacker dumps the exposed repo", chapter: 5, listingRef: "Ch.5", exact: "gitjacker http://172.16.10.11", explainer: "Once /.git is exposed, reconstruct source and history — including secrets in old commits.", difficulty: "intermediate", state: "available", xp: 60, srs: false, mitigation: "Block /.git/ at the edge; scan deploys for a committed .git directory.", ethics: false }),
  mkAtom({ id: "a5-waf", lessonId: "A5", skillNodeId: "sn-bash-vuln", kind: "technique", title: "WAF rule to catch the sweep (Defend)", chapter: 5, listingRef: "Path G mirror", exact: "limit_req zone=git burst=3 nodelay; return 403;", explainer: "The blue-team counterpart: detect and throttle bulk /.git/ access. This atom is auto-seeded from the offensive atom's mitigation note.", difficulty: "intermediate", state: "available", xp: 50, srs: true, mitigation: undefined, ethics: false }),
  // ── A6 ──
  mkAtom({ id: "a6-bypass", lessonId: "A6", skillNodeId: "sn-bash-webshell", kind: "technique", title: "Upload-filter bypass (type + magic bytes)", chapter: 6, listingRef: "Ch.6", exact: "curl -F 'file=@shell.php;type=image/png' http://172.16.10.11/upload", explainer: "Defeat extension/content-type/magic-byte checks independently to land a payload.", difficulty: "intermediate", state: "available", xp: 70, srs: false, mitigation: "Re-encode uploads server-side; serve from a no-exec path.", ethics: true }),
  mkAtom({ id: "a6-shell", lessonId: "A6", skillNodeId: "sn-bash-webshell", kind: "codeListing", title: "Drive the web shell with curl → capture flag", chapter: 6, listingRef: "Listing 6-4", exact: "curl -s 'http://172.16.10.11/uploads/shell.php?c=id'", explainer: "The dropped shell becomes a command runner; the planted flag proves capture.", difficulty: "intermediate", state: "available", xp: 130, srs: false, mitigation: "Alert on execution of content written to the web root; EDR on www-data spawning shells.", ethics: true, oracle: { mode: "flag", flagHash: "sha256:git_head_leak_pwn3d" } }),
];

type MkAtomArgs = {
  id: string; lessonId: string; skillNodeId: string; kind: Atom["kind"]; title: string;
  chapter: number; listingRef?: string; exact: string; explainer: string;
  difficulty: Atom["difficulty"]; state: Atom["state"]; xp: number; srs: boolean;
  mitigation?: string; ethics?: boolean; oracle?: Atom["oracleSpec"]; triple?: Atom["triple"];
};

function mkAtom(a: MkAtomArgs): Atom {
  const offensive = a.kind === "technique" || a.kind === "toolInvocation" || a.kind === "codeListing";
  return {
    id: a.id,
    lessonId: a.lessonId,
    skillNodeId: a.skillNodeId,
    kind: a.kind,
    title: a.title,
    sourceCitation: { bookSlug: "black-hat-bash", chapter: a.chapter, listingRef: a.listingRef },
    exactArtifact: a.exact,
    oracleSpec: a.oracle ?? null,
    explainer: a.explainer,
    mitigationNote: a.mitigation ?? (offensive ? "Carries a required detection/mitigation note in the Defend beat." : undefined),
    ethicsGateFlag: a.ethics ?? false,
    tierUnlockFlag: false,
    toolVerbatim: true,
    gradeOnly: a.oracle ? "deterministic" : "rubric_only",
    srsEligible: a.srs,
    difficulty: a.difficulty,
    state: a.state,
    xp: a.xp,
    triple: a.triple,
  };
}

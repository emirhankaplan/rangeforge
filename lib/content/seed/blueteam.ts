import type { Atom, Chapter, Lesson } from "../types";

/* ════════════════════════════════════════════════════════════════════
   SEED — Path G · Blue Team Mirror Track (PROJECT_PROMPT §4.7).
   The detection/mitigation counterpart of the offensive atoms. Each
   offensive atom's mandatory mitigation note auto-seeds a mirror here.
   The four-beat loop is reframed for defenders: recognize the signature →
   write the detection by hand → wire it into alerting → verify + tune.
   These atoms are NOT ethics-gated (defensive).
   ════════════════════════════════════════════════════════════════════ */

export const blueteamChapters: Chapter[] = [
  { id: "rf-bt-c4", bookSlug: "rangeforge-blueteam", number: 4, order: 1, title: "Detect Reconnaissance", summary: "Connection-rate IDS signatures for aggressive scans (mirror of A4).", lessonIds: ["G4"] },
  { id: "rf-bt-c5", bookSlug: "rangeforge-blueteam", number: 5, order: 2, title: "WAF Tuning", summary: "Catch bulk /.git/ 200s; log + rate-limit + 403 (mirror of A5).", lessonIds: ["G5"] },
  { id: "rf-bt-c6", bookSlug: "rangeforge-blueteam", number: 6, order: 3, title: "GraphQL Cost & Depth Defenses", summary: "Cost analysis, depth limits, APQ (mirror of C5).", lessonIds: ["G6"] },
  { id: "rf-bt-c7", bookSlug: "rangeforge-blueteam", number: 7, order: 4, title: "NTLM-Spray Lockout Detection", summary: "Password-spray + lockout anomaly detection (mirror of B6).", lessonIds: ["G7"] },
  { id: "rf-bt-c8", bookSlug: "rangeforge-blueteam", number: 8, order: 5, title: "Covert-Exfil Detection", summary: "DNS / HTTP / ICMP exfil signatures (mirror of A13).", lessonIds: ["G8"] },
  { id: "rf-bt-c10", bookSlug: "rangeforge-blueteam", number: 10, order: 6, title: "Hooked-API Anomaly Detection", summary: "Anomaly on hooked API calls / EDR (mirror of E6).", lessonIds: ["G10"] },
  { id: "rf-bt-c11", bookSlug: "rangeforge-blueteam", number: 11, order: 7, title: "Reverse-Shell IDS/EDR Signatures", summary: "Detect /dev/tcp + listener patterns (mirror of A7).", lessonIds: ["G11"] },
];

type BeatSet = Lesson["beats"];

function detectionBeats(
  signature: string,
  detectHeading: string,
  detectBody: string,
  ruleLang: string,
  ruleCode: string,
  ruleLabel: string,
  autoBody: string,
  autoCode: string,
  tuneText: string,
): BeatSet {
  return {
    concept: { heading: "The signature you're hunting", body: signature },
    manualDo: { heading: detectHeading, body: detectBody, block: { lang: ruleLang, label: ruleLabel, code: ruleCode } },
    automate: { heading: "Wire it into alerting", body: autoBody, block: { lang: "yaml", label: "alert.yaml", code: autoCode } },
    defend: {
      heading: "Verify it fires, then tune the noise",
      body: "Replay the attack against your rule, confirm the alert, then tune the threshold so legitimate traffic doesn't drown the signal.",
      callout: { kind: "defense", text: tuneText },
    },
  };
}

export const blueteamLessons: Lesson[] = [
  {
    id: "G4", chapterId: "rf-bt-c4", moduleCode: "G4", order: 1,
    title: "Detect Reconnaissance",
    summary: "Detect aggressive scanning by connection-rate fan-out — the mirror of the Bash recon module.",
    atomIds: ["g4-fanout", "g4-rule"],
    beats: detectionBeats(
      "A scan is one source touching many destinations or many ports in a short window. The attack varies (nmap, RustScan, masscan); the signature — high distinct-destination fan-out per source — does not.",
      "Count distinct destinations per source",
      "Aggregate connection logs by source IP over a sliding window and flag any source whose distinct-destination count crosses a threshold.",
      "sql", "SELECT src, COUNT(DISTINCT dst) d\nFROM conn WHERE ts > now()-interval '60s'\nGROUP BY src HAVING d > 50;", "scan-detect.sql",
      "Promote the query to a streaming rule that fires when fan-out exceeds the threshold.",
      "rule: recon-fanout\nwindow: 60s\ngroup_by: src.ip\ncondition: distinct(dst.ip) > 50\nseverity: medium",
      "Throttle false positives: vuln scanners and monitoring hosts fan out legitimately — allowlist them by source, don't raise the global threshold.",
    ),
  },
  {
    id: "G5", chapterId: "rf-bt-c5", moduleCode: "G5", order: 1,
    title: "WAF Tuning",
    summary: "Catch the exposed-.git probe you authored in A5: repeated /.git/ access returning 200, then rate-limit and 403.",
    atomIds: ["g5-waf", "g5-rule"],
    beats: detectionBeats(
      "The git-finder you built in A5 leaves a trail: repeated requests to <span class=\"mono\">/.git/HEAD</span> and <span class=\"mono\">/.git/config</span> returning 200 from one source. A real visitor never walks a .git directory.",
      "Match bulk .git access at the edge",
      "Write the nginx location rule that logs, rate-limits and 403s any request under /.git/ — this both blocks the dump and creates the alert log.",
      "nginx", "location ~ \"/\\.git/\" {\n  limit_req zone=git burst=3 nodelay;\n  access_log /var/log/waf/git.log warn;\n  return 403;\n}", "waf.rule",
      "Ship the WAF log line as a detection so the SOC sees the probe even though it was blocked.",
      "rule: dotgit-probe\nsource: /var/log/waf/git.log\ncondition: count(path ~ '/.git/') > 3 per src in 30s\nseverity: medium",
      "A single /.git/ hit may be a scanner crumb; alert on the burst (>3) so one-off noise doesn't page anyone.",
    ),
  },
  {
    id: "G6", chapterId: "rf-bt-c6", moduleCode: "G6", order: 1,
    title: "GraphQL Cost & Depth Defenses",
    summary: "The mirror of C5 DoS: reject expensive queries before execution with cost analysis, depth limits and persisted queries (APQ).",
    atomIds: ["g6-depth", "g6-cost"],
    beats: detectionBeats(
      "Circular fragments, deep nesting and field duplication all share one property: the query is cheap to send and expensive to resolve. Defenders score cost <em>before</em> execution, not after the host falls over.",
      "Cap query depth at parse time",
      "Reject any operation whose selection-set depth exceeds a limit, before a single resolver runs.",
      "js", "import depthLimit from 'graphql-depth-limit';\nconst server = new ApolloServer({\n  validationRules: [depthLimit(7)],\n});", "depth-limit.js",
      "Add a cost estimator and alert when a rejected query's estimated cost is abnormally high — that's an attempted DoS, not a clumsy client.",
      "rule: graphql-cost-spike\ncondition: rejected_query.estimated_cost > 10000\nseverity: high",
      "Tune the depth limit to your deepest legitimate query plus headroom; pair with APQ so only known-good operation hashes run in production.",
    ),
  },
  {
    id: "G7", chapterId: "rf-bt-c7", moduleCode: "G7", order: 1,
    title: "NTLM-Spray Lockout Detection",
    summary: "The mirror of B6: detect password spraying by the one-password-many-accounts shape and correlated lockouts.",
    atomIds: ["g7-spray", "g7-rule"],
    beats: detectionBeats(
      "Spraying inverts brute force: one password against many accounts to dodge per-account lockout. The signature is many distinct accounts failing auth from one source in a tight window — often just before a wave of lockouts.",
      "Group failed logons by source, count distinct accounts",
      "Query auth failure events grouped by source and count the distinct target accounts — high distinct-account failure is the spray tell.",
      "sql", "SELECT src, COUNT(DISTINCT account) a\nFROM authlog WHERE result='fail'\n  AND ts > now()-interval '5m'\nGROUP BY src HAVING a > 10;", "spray-detect.sql",
      "Correlate the spray window with subsequent account lockouts to raise confidence and suppress single-user typo noise.",
      "rule: ntlm-spray\nwindow: 5m\ngroup_by: src.ip\ncondition: distinct(account where result=fail) > 10\nseverity: high",
      "Baseline normal failure rates per source; a busy VPN concentrator fails auth legitimately — correlate with lockouts to cut false positives.",
    ),
  },
  {
    id: "G8", chapterId: "rf-bt-c8", moduleCode: "G8", order: 1,
    title: "Covert-Exfil Detection",
    summary: "The mirror of A13: spot data leaving over DNS, HTTP POST or ICMP by volume and entropy, not by destination.",
    atomIds: ["g8-dns", "g8-rule"],
    beats: detectionBeats(
      "Exfil hides in allowed channels. DNS tunneling shows abnormally long, high-entropy subdomains and high query volume to one zone; ICMP exfil shows oversized, payload-bearing echo requests. The channel is allowed — the <em>shape</em> is not.",
      "Score DNS query entropy and volume per client",
      "Aggregate DNS queries per client and flag clients with high average subdomain length/entropy and abnormal query counts to a single second-level domain.",
      "sql", "SELECT client, domain, COUNT(*) q, AVG(length(subdomain)) l\nFROM dnslog WHERE ts > now()-interval '10m'\nGROUP BY client, domain\nHAVING q > 200 AND l > 30;", "dns-exfil.sql",
      "Alert on the combination of high volume + high entropy to one zone — either alone is noisy, together it's a tunnel.",
      "rule: dns-tunnel\ncondition: client.qps_to_zone > 20 AND avg_subdomain_entropy > 3.5\nseverity: high",
      "CDNs and telemetry SDKs generate long DNS labels legitimately — allowlist known high-entropy zones so they don't mask a real tunnel.",
    ),
  },
  {
    id: "G10", chapterId: "rf-bt-c10", moduleCode: "G10", order: 1,
    title: "Hooked-API Anomaly Detection",
    summary: "The mirror of E6 hooking: detect inline API hooks by integrity-checking the first bytes of monitored functions.",
    atomIds: ["g10-prologue", "g10-rule"],
    beats: detectionBeats(
      "An inline hook overwrites a function's prologue with a jump to attacker code. The signature is a mismatch: the first bytes of <span class=\"mono\">PR_Write</span> (or any monitored API) no longer match the on-disk module image — an unexpected <span class=\"mono\">JMP</span>/<span class=\"mono\">INT3</span> where the real prologue should be.",
      "Compare in-memory prologue to the on-disk image",
      "For each monitored export, read the first bytes in memory and compare to the clean bytes from the file on disk; a delta means a hook.",
      "python", "for fn in monitored:\n    live = read_proc(pid, fn.addr, 16)\n    disk = clean_image_bytes(fn.module, fn.rva, 16)\n    if live != disk:\n        alert('inline hook', fn.name)", "hookcheck.py",
      "Run the integrity check on a schedule and emit an EDR event whenever a monitored prologue drifts from its disk image.",
      "rule: inline-api-hook\ncondition: monitored_api.prologue_hash != image.prologue_hash\nseverity: high",
      "JIT engines and legitimate detours (AV, APM agents) also patch prologues — allowlist signed hooking modules so only unknown patchers alert.",
    ),
  },
  {
    id: "G11", chapterId: "rf-bt-c11", moduleCode: "G11", order: 1,
    title: "Reverse-Shell IDS/EDR Signatures",
    summary: "The mirror of A7: detect interactive reverse shells by process lineage and the /dev/tcp pattern, not by payload contents.",
    atomIds: ["g11-lineage", "g11-rule"],
    beats: detectionBeats(
      "The <span class=\"mono\">bash -i >& /dev/tcp/HOST/PORT 0>&1</span> one-liner has two tells: a shell process with its stdio bound to a socket, and an outbound TCP connection from a process that should never make one (a web server, a cron job).",
      "Spot shell stdio bound to a socket",
      "On the host, flag any interactive shell whose file descriptors 0/1/2 point at a network socket — the defining trait of a redirected reverse shell.",
      "bash", "ls -l /proc/$PID/fd | grep -q 'socket' && \\\n  echo \"ALERT: shell $PID has socket-backed stdio\"", "revshell-detect.sh",
      "Promote to an EDR rule on process lineage: a service or scripting interpreter spawning an interactive shell that then connects outbound.",
      "rule: reverse-shell\ncondition: proc.name in (bash,sh,nc,socat)\n  AND proc.parent in (httpd,nginx,cron,php-fpm)\n  AND net.direction = outbound\nseverity: critical",
      "Admin tooling occasionally spawns shells; scope the parent set to services that should never spawn an interactive shell to keep this rule high-fidelity.",
    ),
  },
];

export const blueteamAtoms: Atom[] = [
  mkAtom({ id: "g4-fanout", lessonId: "G4", book: "black-hat-bash", chapter: 4, kind: "concept", title: "Recon signature: destination fan-out", exact: "COUNT(DISTINCT dst) per src over 60s", explainer: "Recognize scanning as high distinct-destination fan-out per source, independent of the tool used.", difficulty: "intermediate", state: "available", xp: 40 }),
  mkAtom({ id: "g4-rule", lessonId: "G4", book: "black-hat-bash", chapter: 4, kind: "command", title: "Fan-out detection rule", exact: "distinct(dst.ip) > 50 in 60s", explainer: "Stream the fan-out query as an alerting rule; allowlist legitimate scanners.", difficulty: "intermediate", state: "available", xp: 50 }),

  mkAtom({ id: "g5-waf", lessonId: "G5", book: "black-hat-bash", chapter: 5, kind: "command", title: "WAF rule for bulk /.git/ access", exact: "limit_req zone=git burst=3 nodelay; return 403;", explainer: "Block and log the exposed-.git probe you built in A5.", difficulty: "intermediate", state: "available", xp: 50 }),
  mkAtom({ id: "g5-rule", lessonId: "G5", book: "black-hat-bash", chapter: 5, kind: "concept", title: "Alert on the probe burst", exact: "count(path ~ '/.git/') > 3 per src in 30s", explainer: "Surface the WAF log as a detection so the SOC sees the recon even when blocked.", difficulty: "intermediate", state: "available", xp: 40 }),

  mkAtom({ id: "g6-depth", lessonId: "G6", book: "black-hat-graphql", chapter: 5, kind: "command", title: "Query depth limit", exact: "validationRules: [depthLimit(7)]", explainer: "Reject over-deep queries at parse time, before any resolver runs.", difficulty: "intermediate", state: "available", xp: 50 }),
  mkAtom({ id: "g6-cost", lessonId: "G6", book: "black-hat-graphql", chapter: 5, kind: "concept", title: "Pre-execution cost analysis + APQ", exact: "estimated_cost > 10000 → reject + alert", explainer: "Score cost before execution and pin production to persisted-query hashes.", difficulty: "advanced", state: "available", xp: 60 }),

  mkAtom({ id: "g7-spray", lessonId: "G7", book: "black-hat-go", chapter: 6, kind: "concept", title: "Spray signature: distinct accounts per source", exact: "distinct(account where result=fail) > 10 in 5m", explainer: "Detect password spraying by the one-password-many-accounts shape.", difficulty: "intermediate", state: "available", xp: 50 }),
  mkAtom({ id: "g7-rule", lessonId: "G7", book: "black-hat-go", chapter: 6, kind: "command", title: "Correlate spray with lockouts", exact: "spray_window ∩ account_lockouts", explainer: "Raise confidence by correlating the spray window with subsequent lockouts.", difficulty: "advanced", state: "available", xp: 60 }),

  mkAtom({ id: "g8-dns", lessonId: "G8", book: "black-hat-bash", chapter: 13, kind: "concept", title: "DNS-tunnel signature: volume × entropy", exact: "qps_to_zone > 20 AND subdomain_entropy > 3.5", explainer: "Spot covert DNS exfil by query volume and subdomain entropy to one zone.", difficulty: "advanced", state: "available", xp: 60 }),
  mkAtom({ id: "g8-rule", lessonId: "G8", book: "black-hat-bash", chapter: 13, kind: "command", title: "DNS exfil detection query", exact: "AVG(length(subdomain)) > 30 AND COUNT(*) > 200", explainer: "Aggregate per client+zone and flag the volume+length combination.", difficulty: "advanced", state: "available", xp: 60 }),

  mkAtom({ id: "g10-prologue", lessonId: "G10", book: "gray-hat-python", chapter: 6, kind: "technique", title: "Prologue integrity check", exact: "live_bytes != disk_image_bytes → hook", explainer: "Detect inline API hooks by comparing in-memory prologue bytes to the on-disk image.", difficulty: "advanced", state: "available", xp: 70 }),
  mkAtom({ id: "g10-rule", lessonId: "G10", book: "gray-hat-python", chapter: 6, kind: "command", title: "EDR rule: prologue drift", exact: "monitored_api.prologue_hash != image.prologue_hash", explainer: "Emit an EDR event when a monitored prologue drifts from its disk image; allowlist signed detours.", difficulty: "advanced", state: "available", xp: 60 }),

  mkAtom({ id: "g11-lineage", lessonId: "G11", book: "black-hat-bash", chapter: 7, kind: "command", title: "Shell stdio bound to a socket", exact: "ls -l /proc/$PID/fd | grep socket", explainer: "Flag interactive shells whose stdio points at a network socket — the reverse-shell trait.", difficulty: "intermediate", state: "available", xp: 50 }),
  mkAtom({ id: "g11-rule", lessonId: "G11", book: "black-hat-bash", chapter: 7, kind: "technique", title: "EDR lineage rule for reverse shells", exact: "shell parent in (httpd,nginx,cron) AND net outbound", explainer: "Detect reverse shells by process lineage rather than payload contents.", difficulty: "advanced", state: "available", xp: 70 }),
];

type MkAtomArgs = {
  id: string; lessonId: string; book: string; chapter: number; kind: Atom["kind"]; title: string;
  exact: string; explainer: string; difficulty: Atom["difficulty"]; state: Atom["state"]; xp: number;
};

function mkAtom(a: MkAtomArgs): Atom {
  return {
    id: a.id,
    lessonId: a.lessonId,
    skillNodeId: "sn-blueteam",
    kind: a.kind,
    title: a.title,
    sourceCitation: { bookSlug: a.book, chapter: a.chapter },
    exactArtifact: a.exact,
    oracleSpec: null,
    explainer: a.explainer,
    // Blue-team atoms ARE the mitigation, so no separate mitigation note.
    ethicsGateFlag: false,
    tierUnlockFlag: false,
    toolVerbatim: true,
    gradeOnly: "rubric_only",
    srsEligible: true,
    difficulty: a.difficulty,
    state: a.state,
    xp: a.xp,
  };
}

import type { Badge, Book, CtfChallenge, LearningPath, SkillNode, SrsCard } from "../types";

/* ════════════════════════════════════════════════════════════════════
   SEED — platform-wide entities. Five fully-analyzed books; the pipeline
   is built for seven (PROJECT_PROMPT §2.3) — the count is data, not code.
   ════════════════════════════════════════════════════════════════════ */

export const books: Book[] = [
  { slug: "black-hat-bash", title: "Black Hat Bash", author: "Dolev Farhi & Nick Aleks", language: "bash", order: 1, chapterCount: 13 },
  { slug: "black-hat-go", title: "Black Hat Go", author: "Tom Steele, Chris Patten & Dan Kottmann", language: "go", order: 2, chapterCount: 14 },
  { slug: "black-hat-graphql", title: "Black Hat GraphQL", author: "Dolev Farhi & Nick Aleks", language: "graphql", order: 3, chapterCount: 10 },
  { slug: "gray-hat-csharp", title: "Gray Hat C#", author: "Brandon Perry", language: "csharp", order: 4, chapterCount: 14 },
  { slug: "gray-hat-python", title: "Gray Hat Python", author: "Justin Seitz", language: "python", order: 5, chapterCount: 12 },
];

export const paths: LearningPath[] = [
  { id: "path-a", code: "A", title: "Bash Offensive Automation", language: "bash", bookSlug: "black-hat-bash", blurb: "Fundamentals → exfiltration kill chain across the ACME range.", belt: "white → black", moduleCount: 13, completedModules: 4 },
  { id: "path-b", code: "B", title: "Go Offensive Tooling", language: "go", bookSlug: "black-hat-go", blurb: "Concurrency primer → gRPC C2 RAT.", belt: "white", moduleCount: 14, completedModules: 0 },
  { id: "path-c", code: "C", title: "GraphQL Attack & Defense", language: "graphql", bookSlug: "black-hat-graphql", blurb: "SDL primer → disclosed CVEs against DVGA.", belt: "white", moduleCount: 10, completedModules: 0 },
  { id: "path-d", code: "D", title: "C#/.NET Security Automation", language: "csharp", bookSlug: "gray-hat-csharp", blurb: "Crash course → registry boot-key forensics.", belt: "white", moduleCount: 14, completedModules: 0 },
  { id: "path-e", code: "E", title: "Python RE & Exploit Dev", language: "python", bookSlug: "gray-hat-python", blurb: "ctypes → PyEmu UPX unpacking.", belt: "white", moduleCount: 12, completedModules: 0 },
  { id: "path-f", code: "F", title: "Cross-Language Red Team Capstone", language: "cross", blurb: "Chained CTF engagements spanning all five languages.", belt: "black", moduleCount: 4, completedModules: 0 },
  { id: "path-g", code: "G", title: "Blue Team Mirror Track", language: "cross", blurb: "The detection/mitigation counterpart of every offensive atom.", belt: "white", moduleCount: 7, completedModules: 0 },
];

/** Cross-language DAG (PROJECT_PROMPT §9.1). Roots are language fundamentals;
 *  convergence nodes grant partial cross-credit; weaponization nodes gate on
 *  the ethics/authorization affirmation. */
export const skillTree: SkillNode[] = [
  // Bash spine (MVP path)
  node("sn-bash-fund", "Bash Basics", "bash", [], ["sn-bash-adv"], "A1", "mastered"),
  node("sn-bash-adv", "Advanced Bash", "bash", ["sn-bash-fund"], ["sn-bash-lab", "sn-bash-recon"], "A2", "mastered"),
  node("sn-bash-lab", "Lab Setup", "bash", ["sn-bash-adv"], ["sn-bash-recon"], "A3", "mastered"),
  node("sn-bash-recon", "Reconnaissance", "bash", ["sn-bash-adv"], ["sn-bash-vuln"], "A4", "mastered"),
  node("sn-bash-vuln", "Vuln Scanning & Fuzzing", "bash", ["sn-bash-recon"], ["sn-bash-webshell"], "A5", "available"),
  node("sn-bash-webshell", "Web Shell", "bash", ["sn-bash-vuln"], ["sn-conv-revshell"], "A6", "locked"),
  // Convergence + weaponization
  { ...node("sn-conv-revshell", "Reverse / Bind Shells", "cross", ["sn-bash-webshell"], ["sn-bash-persist"], "conv", "locked"), isConvergence: true, partialCreditSiblings: ["sn-go-net", "sn-cs-payload"], partialCreditWeight: 0.5 },
  { ...node("sn-bash-persist", "Persistence", "bash", ["sn-conv-revshell"], [], "A10", "locked"), requiresEthicsGate: true },
  // Other language roots (so the DAG reads cross-language)
  node("sn-go-fund", "Go Fundamentals", "go", [], ["sn-go-net"], "B1", "available"),
  node("sn-go-net", "TCP Scanners & Proxies", "go", ["sn-go-fund"], [], "B2", "locked"),
  node("sn-gql-fund", "GraphQL Primer", "graphql", [], ["sn-gql-recon"], "C1", "available"),
  node("sn-gql-recon", "GraphQL Recon", "graphql", ["sn-gql-fund"], [], "C4", "locked"),
  node("sn-cs-fund", "C# Crash Course", "csharp", [], ["sn-cs-payload"], "D1", "available"),
  node("sn-cs-payload", "Payloads", "csharp", ["sn-cs-fund"], [], "D4", "locked"),
  node("sn-py-fund", "Python ctypes", "python", [], ["sn-py-dbg"], "E1", "available"),
  node("sn-py-dbg", "Build a Debugger", "python", ["sn-py-fund"], [], "E3", "locked"),
];

export const ctfChallenges: CtfChallenge[] = [
  { id: "ctf-webshell", title: "Drop a web shell on p-web-01", language: "bash", category: "Web Shell", points: 250, difficulty: "advanced", solves: 38, firstBlood: { initials: "JT", handle: "jtorres" }, state: "in_progress", flagFormat: "RF{________}", flagPlain: "RF{g1t_h34d_l34k_pwn3d}" },
  { id: "ctf-gitleak", title: "Reconstruct ACME source from /.git", language: "bash", category: "Recon", points: 150, difficulty: "intermediate", solves: 71, firstBlood: { initials: "MR", handle: "mrogers" }, state: "available", flagFormat: "RF{________}", flagPlain: "RF{d0tgit_dump3d}" },
  { id: "ctf-pivot", title: "Pivot to the corporate 10.1.0.0/24", language: "bash", category: "Lateral Movement", points: 400, difficulty: "advanced", solves: 9, state: "locked", flagFormat: "RF{________}", flagPlain: "RF{jumpbox_2_db}" },
];

export const badges: Badge[] = [
  { id: "b-nuclei", label: "Authored a Nuclei template", language: "bash", earned: true, criterion: "git-finder.yaml fires on target, silent on decoys" },
  { id: "b-pth", label: "Pass-the-Hash", language: "go", earned: true, criterion: "Authenticate to SMB with a captured NTLM hash" },
  { id: "b-pydbg", label: "Built a pure-Python debugger", language: "python", earned: true, criterion: "my_debugger.py sets an INT3 breakpoint and reads CONTEXT" },
  { id: "b-bootkey", label: "Extracted the boot key", language: "csharp", earned: false, criterion: "Offline SYSTEM-hive boot key matches bkhive" },
  { id: "b-waf", label: "WAF Tuner", language: "cross", earned: false, criterion: "Detection rule catches your own /.git/ sweep (Path G)" },
];

export const srsCards: SrsCard[] = [
  { atomId: "a1-streams", stability: 18.2, difficulty: 3.1, dueInDays: 0, reps: 4, lapses: 0 },
  { atomId: "a4-nmap-og", stability: 6.5, difficulty: 4.0, dueInDays: 0, reps: 2, lapses: 1 },
  { atomId: "a5-probe", stability: 2.1, difficulty: 5.2, dueInDays: 1, reps: 1, lapses: 0 },
  { atomId: "a2-awk", stability: 9.0, difficulty: 3.6, dueInDays: 2, reps: 3, lapses: 0 },
];

function node(
  id: string,
  label: string,
  language: SkillNode["language"],
  prereqs: string[],
  unlocks: string[],
  moduleCode: string,
  state: SkillNode["state"],
): SkillNode {
  return {
    id,
    label,
    language,
    prereqs,
    unlocks,
    isConvergence: false,
    partialCreditSiblings: [],
    partialCreditWeight: 0.5,
    state,
    moduleCode,
    requiresEthicsGate: false,
  };
}

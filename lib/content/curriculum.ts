/* ════════════════════════════════════════════════════════════════════
   RangeForge — full curriculum outline for all 7 learning paths
   (PROJECT_PROMPT §4). Bash Ch.1–6 resolve to fully-authored lessons that
   open in the Lesson+Lab view; everything else is the real module outline
   from the corpus, shown as "coming soon" until ingested. This is what makes
   every path page browsable.
   ════════════════════════════════════════════════════════════════════ */

export interface ModuleOutline {
  code: string;
  title: string;
  chapter: number;
  /** key atoms / build, for the path page subtitle */
  blurb: string;
}

export const pathCurriculum: Record<string, ModuleOutline[]> = {
  A: [
    { code: "A1", title: "Bash Basics", chapter: 1, blurb: "Streams & FDs, redirection, command substitution, exit codes" },
    { code: "A2", title: "Advanced Bash", chapter: 2, blurb: "Conditionals, loops, functions, grep/awk/sed, job control" },
    { code: "A3", title: "Setting Up a Hacking Lab", chapter: 3, blurb: "Kali + Docker, the ACME Infinity 9-container range" },
    { code: "A4", title: "Reconnaissance", chapter: 4, blurb: "nmap -oG, RustScan, banner grabbing, OS detection" },
    { code: "A5", title: "Vuln Scanning & Fuzzing", chapter: 5, blurb: "Nuclei template, Gitjacker, ffuf/wfuzz, Nikto" },
    { code: "A6", title: "Gaining a Web Shell", chapter: 6, blurb: "Upload-filter bypass, curl-driven web shells" },
    { code: "A7", title: "Reverse Shells", chapter: 7, blurb: "/dev/tcp one-liner, nc/socat listeners, TTY upgrade" },
    { code: "A8", title: "Local Enumeration", chapter: 8, blurb: "/etc/passwd, sudo -l, LinEnum, loot report" },
    { code: "A9", title: "Privilege Escalation", chapter: 9, blurb: "SUID/SGID, sudo misconfig, PATH hijack, GTFOBins" },
    { code: "A10", title: "Persistence", chapter: 10, blurb: "cron, systemd timers, rogue authorized_keys" },
    { code: "A11", title: "Lateral Movement", chapter: 11, blurb: "pure-bash scanner, SSH spray, tunneling, pivot" },
    { code: "A12", title: "Defense Evasion", chapter: 12, blurb: "timestomp, shred, base64 obfuscation, traffic blending" },
    { code: "A13", title: "Exfiltration & Counter-Forensics", chapter: 13, blurb: "gpg/openssl, HTTP/DNS/ICMP exfil, secure delete" },
  ],
  B: [
    { code: "B1", title: "Go Fundamentals", chapter: 1, blurb: "GOROOT/GOPATH, goroutines/channels, cross-compile" },
    { code: "B2", title: "TCP Scanners & Proxies", chapter: 2, blurb: "net.Dial, worker pools, TCP proxy, remote-exec" },
    { code: "B3", title: "HTTP Clients", chapter: 3, blurb: "Shodan client, MSGRPC, goquery scraping" },
    { code: "B4", title: "HTTP Servers & Middleware", chapter: 4, blurb: "gorilla/mux, credential harvester, WS keylogger" },
    { code: "B5", title: "DNS", chapter: 5, blurb: "miekg/dns, subdomain brute, DNS tunneling C2" },
    { code: "B6", title: "SMB & NTLM", chapter: 6, blurb: "NTLMSSP, password spray, pass-the-hash, crack" },
    { code: "B7", title: "DB & Filesystem Pillaging", chapter: 7, blurb: "information_schema mining, filepath.Walk secrets" },
    { code: "B8", title: "Raw Packets", chapter: 8, blurb: "gopacket/pcap, FTP cred sniff, SYN scan" },
    { code: "B9", title: "Exploit Porting", chapter: 9, blurb: "FTP overflow fuzzer, port Dirty COW, msfvenom" },
    { code: "B10", title: "Plugins & Lua", chapter: 10, blurb: "buildmode=plugin, gopher-lua, Tomcat guessing" },
    { code: "B11", title: "Crypto Impl & Attacks", chapter: 11, blurb: "hash cracking, AES-CBC, RSA, mutual TLS" },
    { code: "B12", title: "Windows Interaction", chapter: 12, blurb: "syscall, process injection, PE parsing, sRDI" },
    { code: "B13", title: "Steganography", chapter: 13, blurb: "PNG chunks, CRC-32, imgInject" },
    { code: "B14", title: "gRPC C2 RAT", chapter: 14, blurb: "protobuf, implant/admin services, full RAT" },
  ],
  C: [
    { code: "C1", title: "GraphQL Primer", chapter: 1, blurb: "SDL, queries/mutations/subscriptions, introspection" },
    { code: "C2", title: "Lab Setup", chapter: 2, blurb: "DVGA :5013, Altair/Burp/Clairvoyance arsenal" },
    { code: "C3", title: "Attack Surface", chapter: 3, blurb: "query anatomy, WS subscriptions, Threat Matrix" },
    { code: "C4", title: "Reconnaissance", chapter: 4, blurb: "Graphw00f, introspection + Voyager, EyeWitness" },
    { code: "C5", title: "Denial of Service", chapter: 5, blurb: "circular/recursive queries, alias overloading, batching" },
    { code: "C6", title: "Information Disclosure", chapter: 6, blurb: "InQL, field suggestions, Clairvoyance, verbose errors" },
    { code: "C7", title: "Auth/Authz Bypass", chapter: 7, blurb: "JWT alg:none, CrackQL brute, IDOR, XFF spoof" },
    { code: "C8", title: "Injection", chapter: 8, blurb: "SQLi via filter, SQLmap, OS cmd injection, XSS" },
    { code: "C9", title: "Request Forgery & Hijacking", chapter: 9, blurb: "CSRF, SSRF via importPaste, CSWSH" },
    { code: "C10", title: "Disclosed CVEs", chapter: 10, blurb: "ReDoS, GitLab introspection, Agoo, SkyWalking" },
  ],
  D: [
    { code: "D1", title: "C# Crash Course", chapter: 1, blurb: "OOP, delegates, P/Invoke, Mono mcs" },
    { code: "D2", title: "Fuzzing XSS & SQLi", chapter: 2, blurb: "GET/POST/JSON fuzzers, UNION + blind exploits" },
    { code: "D3", title: "SOAP Fuzzing", chapter: 3, blurb: "WSDL parse, per-binding gen, LINQ-to-XML" },
    { code: "D4", title: "Payloads", chapter: 4, blurb: "connect-back/bind/UDP shells, shellcode runner" },
    { code: "D5", title: "Automating Nessus", chapter: 5, blurb: "REST token auth, scan create/launch/poll" },
    { code: "D6", title: "Automating Nexpose", chapter: 6, blurb: "XML-over-HTTP, site/scan, multipart PDF report" },
    { code: "D7", title: "Automating OpenVAS", chapter: 7, blurb: "OMP over raw TLS, framed-XML parse" },
    { code: "D8", title: "Automating Cuckoo", chapter: 8, blurb: "REST-JSON sandbox, upload + poll (EICAR only)" },
    { code: "D9", title: "Automating sqlmap", chapter: 9, blurb: "sqlmap REST-JSON, fuzzer→sqlmap auto-pivot" },
    { code: "D10", title: "Automating ClamAV", chapter: 10, blurb: "libclamav P/Invoke, clamd TCP, EICAR" },
    { code: "D11", title: "Automating Metasploit", chapter: 11, blurb: "MSGPACK RPC, Unreal IRCd, pop Metasploitable 2" },
    { code: "D12", title: "Automating Arachni", chapter: 12, blurb: "REST + MSGPACK RPC, live issue digests" },
    { code: "D13", title: "Decompiling", chapter: 13, blurb: "Mono.Cecil, ICSharpCode.Decompiler, monodis" },
    { code: "D14", title: "Registry Hives", chapter: 14, blurb: "regf header, nk/vk parse, boot-key descramble" },
  ],
  E: [
    { code: "E1", title: "Dev Environment", chapter: 1, blurb: "Python 2.5, ctypes, Structures/Unions, VMware" },
    { code: "E2", title: "Debugger Design", chapter: 2, blurb: "x86 registers, the stack, INT3 0xCC, DR0–DR7" },
    { code: "E3", title: "Build a Windows Debugger", chapter: 3, blurb: "CreateProcess DEBUG, CONTEXT, soft/hw/mem bp" },
    { code: "E4", title: "PyDbg", chapter: 4, blurb: "bp_set callbacks, crash_binning, snapshot/restore" },
    { code: "E5", title: "Immunity", chapter: 5, blurb: "PyCommands, jmp esp search, bad-char filter, DEP" },
    { code: "E6", title: "Hooking", chapter: 6, blurb: "soft (INT3) vs hard hooks, sniff pre-encryption" },
    { code: "E7", title: "DLL/Code Injection", chapter: 7, blurb: "CreateRemoteThread + LoadLibraryA, ADS hiding" },
    { code: "E8", title: "Fuzzing", chapter: 8, blurb: "generation vs mutation, file_fuzzer.py" },
    { code: "E9", title: "Sulley", chapter: 9, blurb: "block primitives, fuzz WarFTPD to EIP control" },
    { code: "E10", title: "Driver Fuzzing", chapter: 10, blurb: "IOCTL via DeviceIoControl, BSOD/snapshot safety" },
    { code: "E11", title: "IDAPython", chapter: 11, blurb: "xrefs to strcpy, coverage bp, stack-frame sizing" },
    { code: "E12", title: "PyEmu", chapter: 12, blurb: "PyCPU/PyMemory, UPX OEP detection + dump" },
  ],
  F: [
    { code: "F1", title: "ACME Full Kill Chain", chapter: 1, blurb: "Bash recon → pivot → corporate compromise" },
    { code: "F2", title: "GraphQL Injection Gauntlet", chapter: 2, blurb: "DVGA SQLi → SSRF → CSWSH chained" },
    { code: "F3", title: "Metasploit-RPC Pop", chapter: 3, blurb: "C# orchestration → pop Metasploitable 2" },
    { code: "F4", title: "Reproduce a Disclosure", chapter: 4, blurb: "versioned unpatched/patched CVE clones" },
  ],
  G: [
    { code: "G4", title: "Detect Reconnaissance", chapter: 4, blurb: "connection-rate IDS signatures for aggressive scans" },
    { code: "G5", title: "WAF Tuning", chapter: 5, blurb: "catch bulk /.git/ 200s; rate-limit + 403" },
    { code: "G6", title: "GraphQL Cost/Depth Defenses", chapter: 6, blurb: "cost analysis, depth limits, APQ" },
    { code: "G7", title: "NTLM-Spray Lockout Detection", chapter: 7, blurb: "spray + lockout anomaly detection" },
    { code: "G8", title: "Covert-Exfil Detection", chapter: 8, blurb: "DNS/HTTP/ICMP exfil signatures" },
    { code: "G10", title: "Hooked-API Anomaly Detection", chapter: 10, blurb: "anomaly on hooked API calls (EDR)" },
    { code: "G11", title: "Reverse-Shell IDS/EDR Signatures", chapter: 11, blurb: "detect /dev/tcp + listener patterns" },
  ],
};

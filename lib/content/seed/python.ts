import type { Atom, Chapter, Lesson } from "../types";

/* ════════════════════════════════════════════════════════════════════
   SEED — Gray Hat Python, Ch.1–12 (RangeForge path E, module codes E1..E12).
   Python 2.5 + ctypes on a 32-bit Windows analysis VM (VMware-isolated).
   Every atom traces 1:1 to a corpus element; offensive atoms carry a
   mandatory mitigation note (§5.1 Defend beat / §4.7 Path G mirror).
   Post-exploitation / injection / driver / evasion atoms set ethics:true.
   ════════════════════════════════════════════════════════════════════ */

export const pythonChapters: Chapter[] = [
  { id: "gh-py-c1", bookSlug: "gray-hat-python", number: 1, order: 1, title: "Setting Up Your Development Environment", summary: "Python 2.5, ctypes cdecl/stdcall, Structures/Unions, byref, the isolated VMware analysis VM.", lessonIds: ["E1"] },
  { id: "gh-py-c2", bookSlug: "gray-hat-python", number: 2, order: 2, title: "Debuggers and Debugger Design", summary: "White/black-box, ring 3 vs ring 0, x86 registers, the stack, INT3 soft / DR0-DR7 hardware / guard-page memory breakpoints.", lessonIds: ["E2"] },
  { id: "gh-py-c3", bookSlug: "gray-hat-python", number: 3, order: 3, title: "Building a Windows Debugger", summary: "CreateProcess DEBUG, toolhelp snapshots, CONTEXT, the debug-event loop, soft/hardware/memory breakpoints, RPM/WPM.", lessonIds: ["E3"] },
  { id: "gh-py-c4", bookSlug: "gray-hat-python", number: 4, order: 4, title: "PyDbg", summary: "bp_set callbacks, smart_dereference, crash_binning, process snapshot/restore.", lessonIds: ["E4"] },
  { id: "gh-py-c5", bookSlug: "gray-hat-python", number: 5, order: 5, title: "Immunity Debugger", summary: "PyCommands, the 13 PyHook types, jmp esp gadget search, bad-char filter, DEP-bypass, anti-anti-debug via the PEB.", lessonIds: ["E5"] },
  { id: "gh-py-c6", bookSlug: "gray-hat-python", number: 6, order: 6, title: "Hooking", summary: "Soft (INT3) vs hard (FastLogHook) hooks, sniffing pre-encryption, heap instrumentation.", lessonIds: ["E6"] },
  { id: "gh-py-c7", bookSlug: "gray-hat-python", number: 7, order: 7, title: "DLL and Code Injection", summary: "CreateRemoteThread + LoadLibraryA, raw shellcode injection, PID patching, NTFS ADS hiding, py2exe.", lessonIds: ["E7"] },
  { id: "gh-py-c8", bookSlug: "gray-hat-python", number: 8, order: 8, title: "Fuzzing", summary: "Generation vs mutation, overflow/integer/format-string classes, page heap, crash + local SMTP notify.", lessonIds: ["E8"] },
  { id: "gh-py-c9", bookSlug: "gray-hat-python", number: 9, order: 9, title: "Sulley", summary: "Block-based primitives, sessions + net/proc monitors, fuzzing WarFTPD USER/PASS to EIP control.", lessonIds: ["E9"] },
  { id: "gh-py-c10", bookSlug: "gray-hat-python", number: 10, order: 10, title: "Fuzzing Windows Drivers", summary: "IOCTL via DeviceIoControl, driverlib static analysis, LogBpHook mutation, BSOD/snapshot safety.", lessonIds: ["E10"] },
  { id: "gh-py-c11", bookSlug: "gray-hat-python", number: 11, order: 11, title: "IDAPython", summary: "Xrefs to dangerous functions + coloring, coverage breakpoints, stack-frame sizing.", lessonIds: ["E11"] },
  { id: "gh-py-c12", bookSlug: "gray-hat-python", number: 12, order: 12, title: "PyEmu", summary: "PyCPU/PyMemory, handler types, emulating a function call, UPX OEP detection + dump.", lessonIds: ["E12"] },
];

export const pythonLessons: Lesson[] = [
  {
    id: "E1",
    chapterId: "gh-py-c1",
    moduleCode: "E1",
    order: 1,
    title: "Setting Up Your Development Environment",
    summary: "ctypes is the bridge from Python to the Win32 API — calling conventions, C types and structures are the substrate for every later tool.",
    atomIds: ["e1-ctypes-load", "e1-structure", "e1-union", "e1-byref"],
    beats: {
      concept: {
        heading: "ctypes is how Python speaks Win32",
        body: "Without writing a C extension, <span class=\"mono\">ctypes</span> lets you load a DLL and call its exports directly. You pick the calling convention — <span class=\"mono\">cdll</span> for cdecl, <span class=\"mono\">windll</span> for stdcall — and you mirror C declarations with <span class=\"mono\">Structure</span> and <span class=\"mono\">Union</span> subclasses. Every debugger and injector in this path is built on these primitives.",
      },
      manualDo: {
        heading: "Call printf through msvcrt",
        body: "Load the C runtime and invoke <span class=\"mono\">printf</span> to prove the cdecl path works inside the analysis VM.",
        block: { lang: "python", label: "printf_demo.py", code: "from ctypes import *\nmsvcrt = cdll.msvcrt\nmsvcrt.printf(b\"Hello from ctypes: %d\\n\", 1337)" },
      },
      automate: {
        heading: "Model a union and read it through byref",
        body: "Define a C union, populate one member, and read another through a pointer passed by reference — the same trick used to marshal CONTEXT and OVERLAPPED structures later.",
        block: { lang: "python", label: "union_demo.py", code: "from ctypes import *\nclass Barley(Union):\n    _fields_ = [(\"barley_long\", c_long), (\"barley_int\", c_int), (\"barley_char\", c_char * 8)]\nvalue = c_int(64)\nmy_barley = Barley(value)\nprint(my_barley.barley_char)" },
      },
      defend: {
        heading: "What a ctypes tool looks like from the host",
        body: "A Python process that dynamically loads <span class=\"mono\">kernel32</span>/<span class=\"mono\">ntdll</span> and resolves debug or memory APIs is itself an indicator. EDR baselines the import set of the interpreter and alerts when a script resolves <span class=\"mono\">DebugActiveProcess</span> or <span class=\"mono\">WriteProcessMemory</span> at runtime.",
        callout: { kind: "defense", text: "Telemetry on python.exe dynamically resolving debug/memory APIs (LoadLibrary + GetProcAddress of WriteProcessMemory/CreateRemoteThread) catches the whole tool family at the source." },
      },
    },
  },
  {
    id: "E2",
    chapterId: "gh-py-c2",
    moduleCode: "E2",
    order: 1,
    title: "Debuggers and Debugger Design",
    summary: "Before building a debugger you need the conceptual blueprint: privilege rings, registers, the stack, and the three breakpoint mechanisms.",
    atomIds: ["e2-int3", "e2-hwbp", "e2-membp"],
    beats: {
      concept: {
        heading: "Three ways to stop a process",
        body: "A debugger pauses execution with breakpoints. A <em>soft</em> breakpoint overwrites a byte with <span class=\"mono\">INT3 (0xCC)</span>; a <em>hardware</em> breakpoint programs the debug registers <span class=\"mono\">DR0-DR7</span> (max four); a <em>memory</em> breakpoint flips a page to <span class=\"mono\">PAGE_GUARD</span>. Each trades stealth, count, and granularity differently.",
      },
      manualDo: {
        heading: "Sketch the soft-breakpoint mechanic",
        body: "Save the original byte, write <span class=\"mono\">0xCC</span>, and on the exception restore it and rewind EIP by one. This is the blueprint Chapter 3 implements concretely.",
        block: { lang: "python", label: "soft_bp_blueprint.py", code: "original_byte = read_mem(address, 1)\nwrite_mem(address, b\"\\xCC\")     # INT3\n# on EXCEPTION_BREAKPOINT: restore byte, set EIP = address" },
      },
      automate: {
        heading: "Choose the breakpoint by intent",
        body: "Encode the selection rule so tooling picks hardware breakpoints for read/write watchpoints and guard-page breakpoints for large regions, keeping the four DR slots scarce.",
        block: { lang: "python", label: "bp_select.py", code: "def pick_bp(kind):\n    return {\n        'exec':  'soft_int3',     # 0xCC, unlimited\n        'rw':    'hardware_dr',   # DR0-DR3, max 4\n        'region':'guard_page',    # PAGE_GUARD\n    }[kind]" },
      },
      defend: {
        heading: "Detecting a debugger on the target",
        body: "Programs detect soft breakpoints by checksumming their own <span class=\"mono\">.text</span> (the <span class=\"mono\">0xCC</span> bytes change the hash) and detect hardware breakpoints by reading the thread CONTEXT for non-zero <span class=\"mono\">DR0-DR3</span>. Defenders and malware alike use these self-checks.",
        callout: { kind: "defense", text: "Self-checksumming code + CONTEXT.DrX inspection reveal both INT3 and hardware breakpoints; guard-page breakpoints leak via timing and STATUS_GUARD_PAGE_VIOLATION rates." },
      },
    },
  },
  {
    id: "E3",
    chapterId: "gh-py-c3",
    moduleCode: "E3",
    order: 1,
    title: "Building a Windows Debugger",
    summary: "Assemble my_debugger.py: spawn under DEBUG, walk threads, read CONTEXT, run the debug-event loop, and set all three breakpoint types.",
    atomIds: ["e3-createprocess", "e3-context", "e3-eventloop", "e3-rpm"],
    beats: {
      concept: {
        heading: "The debug-event loop is the engine",
        body: "<span class=\"mono\">CreateProcess</span> with <span class=\"mono\">DEBUG_PROCESS</span> makes the kernel deliver debug events to your process. You block on <span class=\"mono\">WaitForDebugEvent</span>, dispatch on the event code, and resume with <span class=\"mono\">ContinueDebugEvent</span>. Around that loop you hang thread enumeration, CONTEXT access, and the breakpoint handlers.",
      },
      manualDo: {
        heading: "Spawn a process under the debugger",
        body: "Call <span class=\"mono\">CreateProcessA</span> with the DEBUG flags so the new process halts and reports to <span class=\"mono\">my_debugger.py</span>.",
        block: { lang: "python", label: "my_debugger.py", code: "from ctypes import *\nkernel32 = windll.kernel32\ncreation_flags = 0x00000001  # DEBUG_PROCESS\nkernel32.CreateProcessA(path_to_exe, None, None, None, None,\n                        creation_flags, None, None,\n                        byref(startupinfo), byref(process_information))" },
      },
      automate: {
        heading: "Run the event loop and set an INT3 breakpoint",
        body: "Drive <span class=\"mono\">WaitForDebugEvent</span>/<span class=\"mono\">ContinueDebugEvent</span> and, on a target address, patch <span class=\"mono\">0xCC</span> via <span class=\"mono\">WriteProcessMemory</span> after reading the original byte with <span class=\"mono\">ReadProcessMemory</span>.",
        block: { lang: "python", label: "my_debugger.py", code: "while True:\n    if kernel32.WaitForDebugEvent(byref(debug_event), 100):\n        # dispatch on debug_event.dwDebugEventCode ...\n        kernel32.ContinueDebugEvent(debug_event.dwProcessId,\n                                    debug_event.dwThreadId,\n                                    DBG_CONTINUE)" },
      },
      defend: {
        heading: "Spotting an attach from the blue side",
        body: "A live <span class=\"mono\">CreateProcess(DEBUG_PROCESS)</span> or <span class=\"mono\">DebugActiveProcess</span> against a sensitive binary is anomalous on a server. EDR flags new debug-port creation and the interpreter resolving <span class=\"mono\">WriteProcessMemory</span> to plant <span class=\"mono\">0xCC</span>.",
        callout: { kind: "defense", text: "Audit debug-object handle creation (DebugActiveProcess / DEBUG_PROCESS) on production hosts; cross-process WriteProcessMemory of 0xCC into another image's .text is a high-fidelity breakpoint-injection signal." },
      },
    },
  },
  {
    id: "E4",
    chapterId: "gh-py-c4",
    moduleCode: "E4",
    order: 1,
    title: "PyDbg",
    summary: "Use PyDbg's callbacks, smart_dereference and crash_binning to build a crash analyzer and a process snapshot/restore rewinder.",
    atomIds: ["e4-bpset", "e4-crashbin", "e4-snapshot"],
    beats: {
      concept: {
        heading: "PyDbg turns the engine into callbacks",
        body: "Rather than hand-rolling the event loop, PyDbg registers Python callbacks per event. <span class=\"mono\">bp_set</span> installs a breakpoint with a handler, <span class=\"mono\">smart_dereference</span> resolves register-relative pointers, and <span class=\"mono\">crash_binning</span> packages a fault into a readable report — context, disassembly, and the stack.",
      },
      manualDo: {
        heading: "Set a breakpoint with a callback",
        body: "Attach to the target by PID and register a handler that fires when execution reaches an address.",
        block: { lang: "python", label: "crash_analyzer.py", code: "from pydbg import *\ndbg = pydbg()\ndbg.attach(pid)\ndbg.bp_set(0x00401000, handler=printf_randomizer)\ndbg.run()" },
      },
      automate: {
        heading: "Bin the crash on an access violation",
        body: "On <span class=\"mono\">EXCEPTION_ACCESS_VIOLATION</span>, hand the debugger to <span class=\"mono\">crash_binning</span> to produce a deterministic crash record the fuzzer can triage later.",
        block: { lang: "python", label: "crash_analyzer.py", code: "import utils\ndef av_handler(dbg):\n    crash_bin = utils.crash_binning.crash_binning()\n    crash_bin.record_crash(dbg)\n    print(crash_bin.crash_synopsis())\n    return DBG_EXCEPTION_NOT_HANDLED\ndbg.set_callback(EXCEPTION_ACCESS_VIOLATION, av_handler)" },
      },
      defend: {
        heading: "Crash telemetry is a two-way street",
        body: "The same WER/crash-dump pipeline an attacker harvests for exploitable faults is the defender's early-warning system. Centralized crash reporting flags repeated access violations in one module — the footprint of an active fuzzing campaign.",
        callout: { kind: "defense", text: "Aggregate WER crash buckets centrally: a spike of identical AV crashes in one service over minutes is a fuzzing-in-progress indicator, not random instability." },
      },
    },
  },
  {
    id: "E5",
    chapterId: "gh-py-c5",
    moduleCode: "E5",
    order: 1,
    title: "Immunity Debugger",
    summary: "Write PyCommands that hunt jmp esp gadgets and filter bad characters, and understand DEP-bypass and PEB anti-anti-debug.",
    atomIds: ["e5-pycommand", "e5-jmpesp", "e5-badchar", "e5-peb"],
    beats: {
      concept: {
        heading: "Immunity scripts exploit development",
        body: "Immunity Debugger exposes a Python API and the <span class=\"mono\">PyCommand</span> interface, plus 13 <span class=\"mono\">PyHook</span> types. Exploit writers script the tedious parts: locating a <span class=\"mono\">jmp esp</span> trampoline, validating a payload survives a bad-character filter, and reading the <span class=\"mono\">PEB.BeingDebugged</span> flag to defeat naive anti-debug.",
      },
      manualDo: {
        heading: "Search memory for a jmp esp gadget",
        body: "Use the Immunity search API from a PyCommand to find the <span class=\"mono\">0xFFE4</span> opcode in a non-ASLR module — the classic stack-overflow return target.",
        block: { lang: "python", label: "findinstruction.py", code: "import immlib\ndef main(args):\n    imm = immlib.Debugger()\n    search = imm.searchCommands(\"jmp esp\")\n    for addr, size, page in search:\n        imm.log(\"jmp esp at 0x%08x\" % addr, address=addr)\n    return \"done\"" },
      },
      automate: {
        heading: "Diff the buffer to find mangled bad chars",
        body: "Read the buffer back out of memory and compare it byte-for-byte against the sent payload; the first divergence is the character the target mangles.",
        block: { lang: "python", label: "badchar.py", code: "import immlib\ndef main(args):\n    imm = immlib.Debugger()\n    addr = int(args[1], 16)\n    sent = bytes(range(1, 256))\n    got  = imm.readMemory(addr, len(sent))\n    for i, (a, b) in enumerate(zip(sent, got)):\n        if a != b:\n            imm.log(\"bad char 0x%02x at offset %d\" % (a, i))\n    return \"done\"" },
      },
      defend: {
        heading: "Why these gadgets stopped working",
        body: "DEP/NX makes the stack non-executable so a raw <span class=\"mono\">jmp esp</span> shellcode return fails — pushing attackers to ROP. ASLR randomizes module bases so a hardcoded gadget address is wrong on reboot. Enabling both on the target is the primary mitigation this whole chapter motivates.",
        callout: { kind: "defense", text: "Compile/link with /DYNAMICBASE (ASLR) and /NXCOMPAT (DEP); the static jmp esp gadget and stack shellcode both break, and PEB anti-debug checks are detectable by EDR reading BeingDebugged from sibling processes." },
      },
    },
  },
  {
    id: "E6",
    chapterId: "gh-py-c6",
    moduleCode: "E6",
    order: 1,
    title: "Hooking",
    summary: "Install soft and hard hooks to capture data before it is encrypted, against a self-hosted lab login form.",
    atomIds: ["e6-softhook", "e6-fastloghook", "e6-heap"],
    beats: {
      concept: {
        heading: "Hook before the crypto runs",
        body: "A <em>soft hook</em> uses INT3 and a debugger callback; a <em>hard hook</em> (Immunity's <span class=\"mono\">FastLogHook</span>) patches a jump and logs in-process, fast enough to sit in a hot path. Hooking a write routine <em>before</em> TLS lets you read plaintext credentials from a self-hosted lab login form — the canonical demo.",
      },
      manualDo: {
        heading: "Set a soft hook on the pre-encryption write",
        body: "Place a breakpoint on the function that buffers form data and dump its argument when the hook fires.",
        block: { lang: "python", label: "hippie_easy.py", code: "from immlib import *\ndef hook_callback(hook, regs):\n    imm = Debugger()\n    buf = imm.readMemory(regs['EAX'], 64)   # plaintext before crypto\n    imm.log(\"captured: %r\" % buf)\nhook = imm.getKnowledge(\"prwrite_hook\")" },
      },
      automate: {
        heading: "Install a FastLogHook on the hot path",
        body: "Register a hard hook that logs the target buffer at native speed, suitable for the high-frequency write routine of the lab form.",
        block: { lang: "python", label: "firefox_hook_equiv.py", code: "from immlib import *\nimm = Debugger()\nfast = FastLogHook(imm)\nfast.logFunction(pr_write_addr, 2)   # log 2 args\nfast.logBaseDisplacement(\"ESP\", 8)\nfast.setup()\nfast.hook()" },
      },
      defend: {
        heading: "Detecting an inline hook",
        body: "Inline hooks overwrite the first bytes of a function with a jump or <span class=\"mono\">0xCC</span>. Defenders compare in-memory code pages against the on-disk image (or a known-good hash) and flag any function prologue that no longer matches.",
        callout: { kind: "defense", text: "Memory integrity / hook-detection scanning: diff loaded .text pages vs the clean module image; a patched prologue or stray INT3 on a crypto-adjacent export is a pre-encryption-sniffing hook." },
      },
    },
  },
  {
    id: "E7",
    chapterId: "gh-py-c7",
    moduleCode: "E7",
    order: 1,
    title: "DLL and Code Injection",
    summary: "Inject a DLL with CreateRemoteThread + LoadLibraryA, inject raw shellcode, hide payloads in an NTFS ADS, and package with py2exe.",
    atomIds: ["e7-dllinject", "e7-shellcode", "e7-ads", "e7-py2exe"],
    beats: {
      concept: {
        heading: "Run your code in someone else's process",
        body: "DLL injection allocates the target's memory, writes the DLL path, then calls <span class=\"mono\">CreateRemoteThread</span> pointed at <span class=\"mono\">LoadLibraryA</span>. Code injection skips disk entirely — write raw shellcode and start a thread on it. NTFS Alternate Data Streams hide the payload off the default directory listing.",
      },
      manualDo: {
        heading: "Inject a benign DLL into a target PID",
        body: "Allocate, write the DLL path, and spawn a remote thread at <span class=\"mono\">LoadLibraryA</span> so the target loads your (benign, lab-only) DLL.",
        block: { lang: "python", label: "dll_injector.py", code: "from ctypes import *\nk = windll.kernel32\narg = k.VirtualAllocEx(h_process, 0, len(dll_path), 0x1000, 0x40)\nk.WriteProcessMemory(h_process, arg, dll_path, len(dll_path), 0)\nh_loadlib = k.GetProcAddress(k.GetModuleHandleA(b\"kernel32.dll\"), b\"LoadLibraryA\")\nk.CreateRemoteThread(h_process, None, 0, h_loadlib, arg, 0, None)" },
      },
      automate: {
        heading: "Hide the payload in an Alternate Data Stream",
        body: "Write the file behind a host file's ADS so it is invisible to a plain <span class=\"mono\">dir</span>, then package the loader with py2exe for delivery in the lab.",
        block: { lang: "python", label: "file_hider.py", code: "# write payload into an NTFS ADS (hidden from default dir listing)\nwith open(\"readme.txt:payload.exe\", \"wb\") as ads:\n    ads.write(open(\"payload.exe\", \"rb\").read())\n# python setup.py py2exe   -> standalone loader.exe" },
      },
      defend: {
        heading: "Catching injection and stream hiding",
        body: "Cross-process <span class=\"mono\">CreateRemoteThread</span> whose start address is <span class=\"mono\">LoadLibraryA</span> or RWX shellcode is one of the most-monitored EDR behaviors. ADS-resident executables are surfaced with <span class=\"mono\">dir /R</span> or streams enumeration.",
        callout: { kind: "defense", text: "Alert on cross-process VirtualAllocEx(RWX) + WriteProcessMemory + CreateRemoteThread→LoadLibraryA; enumerate Alternate Data Streams (dir /R) and block execution of stream-resident binaries." },
      },
    },
  },
  {
    id: "E8",
    chapterId: "gh-py-c8",
    moduleCode: "E8",
    order: 1,
    title: "Fuzzing",
    summary: "Build file_fuzzer.py: mutation fuzzing with page heap enabled, capturing crashes and notifying over a local SMTP sink.",
    atomIds: ["e8-mutate", "e8-pageheap", "e8-notify"],
    beats: {
      concept: {
        heading: "Generation vs mutation, and the bug classes",
        body: "<em>Generation</em> fuzzers build inputs from a model; <em>mutation</em> fuzzers corrupt known-good samples. The bugs you hunt are buffer overflows, integer over/underflows, and format-string flaws. Page heap turns silent heap corruption into an immediate, catchable crash.",
      },
      manualDo: {
        heading: "Mutate a seed file and feed the target",
        body: "Read a valid sample, flip bytes at random offsets, and write the mutated case for the target parser to consume.",
        block: { lang: "python", label: "file_fuzzer.py", code: "import random\ndata = bytearray(open(\"seed.bmp\", \"rb\").read())\nfor _ in range(random.randint(1, 10)):\n    data[random.randrange(len(data))] = random.randrange(256)\nopen(\"case.bmp\", \"wb\").write(data)" },
      },
      automate: {
        heading: "Enable page heap, run cases, email on crash",
        body: "Turn on page heap for the target, loop the mutated cases under PyDbg, and on an access violation send a notification to the lab's local SMTP sink — never an external mail server.",
        block: { lang: "python", label: "file_fuzzer.py", code: "import smtplib\n# gflags /p /enable target.exe /full   (page heap on)\ndef notify(synopsis):\n    s = smtplib.SMTP(\"127.0.0.1\", 2525)   # local lab SMTP sink\n    s.sendmail(\"fuzz@lab\", \"analyst@lab\",\n               \"Subject: crash\\n\\n\" + synopsis)\n    s.quit()" },
      },
      defend: {
        heading: "Fuzzing leaves a loud trace",
        body: "A fuzzing campaign produces a torrent of identical or near-identical crashes in one parser. Centralized crash aggregation and a hardened heap (page-heap-equivalent guard pages) both surface this far faster than waiting for a report.",
        callout: { kind: "defense", text: "Aggregate crash dumps by faulting module + offset; a burst of the same bucket from one host is an active fuzz run. Ship parsers with hardened allocators so corruption faults early and visibly." },
      },
    },
  },
  {
    id: "E9",
    chapterId: "gh-py-c9",
    moduleCode: "E9",
    order: 1,
    title: "Sulley",
    summary: "Use Sulley's block-based primitives and session monitors to fuzz WarFTPD's USER/PASS commands to EIP control.",
    atomIds: ["e9-primitives", "e9-session", "e9-eip"],
    beats: {
      concept: {
        heading: "Describe the protocol, let Sulley drive",
        body: "Sulley models a protocol with block-based primitives — <span class=\"mono\">s_static</span>, <span class=\"mono\">s_string</span>, <span class=\"mono\">s_delim</span> — then a <span class=\"mono\">session</span> walks every mutation while network and process monitors watch the target. For WarFTPD on the lab range, fuzzing the <span class=\"mono\">USER</span>/<span class=\"mono\">PASS</span> arguments drives the classic overflow to EIP control.",
      },
      manualDo: {
        heading: "Define the FTP request grammar",
        body: "Hold the verbs static and mark the argument fuzzable so Sulley mutates only the credential field.",
        block: { lang: "python", label: "ftp.py", code: "from sulley import *\ns_initialize(\"user\")\ns_static(\"USER \")\ns_string(\"anonymous\")     # fuzzable\ns_static(\"\\r\\n\")\ns_initialize(\"pass\")\ns_static(\"PASS \")\ns_string(\"anonymous\")     # fuzzable\ns_static(\"\\r\\n\")" },
      },
      automate: {
        heading: "Wire the session and monitors against WarFTPD",
        body: "Point a session at WarFTPD on the lab host, attach the process monitor for crashes, and connect the request graph so the campaign runs unattended.",
        block: { lang: "python", label: "ftp_session.py", code: "from sulley import *\nsess = sessions.session(session_filename=\"ftp.session\")\ntarget = sessions.target(\"172.16.10.13\", 21)\ntarget.netmon = pedrpc.client(\"172.16.10.13\", 26001)\ntarget.procmon = pedrpc.client(\"172.16.10.13\", 26002)\nsess.add_target(target)\nsess.connect(s_get(\"user\"))\nsess.fuzz()" },
      },
      defend: {
        heading: "Detecting a protocol fuzzer on the wire",
        body: "Sulley's traffic is malformed FTP with oversized, high-entropy arguments and frequent server crashes/restarts. A protocol-aware IDS flags commands that violate the FTP grammar, and the process monitor's crash cadence is itself an alarm.",
        callout: { kind: "defense", text: "Protocol-aware NIDS: alert on FTP USER/PASS arguments exceeding sane length or containing non-printable bytes; correlate with repeated daemon restarts from one client to confirm fuzzing." },
      },
    },
  },
  {
    id: "E10",
    chapterId: "gh-py-c10",
    moduleCode: "E10",
    order: 1,
    title: "Fuzzing Windows Drivers",
    summary: "Build ioctl_fuzzer.py: discover IOCTL codes via DeviceIoControl, find them with driverlib, and mutate with a LogBpHook under snapshot safety.",
    atomIds: ["e10-ioctl", "e10-driverlib", "e10-logbphook"],
    beats: {
      concept: {
        heading: "Drivers run in ring 0, so be careful",
        body: "User mode reaches a driver through <span class=\"mono\">DeviceIoControl</span>, identified by an <span class=\"mono\">IOCTL</span> code and a buffer. Fuzzing that interface can BSOD the box, so every run happens on a VMware snapshot you can roll back. <span class=\"mono\">driverlib</span> statically locates valid IOCTL codes; a <span class=\"mono\">LogBpHook</span> mutates the buffer in flight.",
      },
      manualDo: {
        heading: "Send an IOCTL to the device",
        body: "Open the device handle and issue a <span class=\"mono\">DeviceIoControl</span> with a candidate code and an input buffer.",
        block: { lang: "python", label: "ioctl_fuzzer.py", code: "from ctypes import *\nk = windll.kernel32\nh = k.CreateFileA(b\"\\\\\\\\.\\\\TargetDriver\", 0xC0000000, 0, None, 3, 0, None)\nin_buf = b\"A\" * 0x400\nk.DeviceIoControl(h, ioctl_code, in_buf, len(in_buf),\n                  out_buf, len(out_buf), byref(bytes_ret), None)" },
      },
      automate: {
        heading: "Hook the IOCTL path and mutate the buffer",
        body: "Set a <span class=\"mono\">LogBpHook</span> on the <span class=\"mono\">DeviceIoControl</span> call so each invocation's buffer is mutated before it reaches the driver, all from a snapshot you can restore after a BSOD.",
        block: { lang: "python", label: "ioctl_fuzzer.py", code: "from immlib import *\nfrom immutils import *\nclass IOCTLHook(LogBpHook):\n    def run(self, regs):\n        imm = Debugger()\n        buf_ptr = imm.readLong(regs['ESP'] + 0x08)\n        imm.writeMemory(buf_ptr, fuzz_buffer())   # mutate in flight\nhook = IOCTLHook()\nhook.add(\"ioctl\", deviceiocontrol_addr)" },
      },
      defend: {
        heading: "Driver hardening and crash safety",
        body: "Kernel fuzzing is loud: it triggers bug-checks (BSODs) and minidumps. Defenders require signed drivers, validate IOCTL input lengths and probe user buffers, and treat a cluster of crash dumps citing one driver as an attack-surface alarm.",
        callout: { kind: "defense", text: "Enforce Driver Signature Enforcement and validate/ProbeForRead all IOCTL input buffers; repeated bug-check minidumps blaming a single driver from one user-mode caller indicate active IOCTL fuzzing." },
      },
    },
  },
  {
    id: "E11",
    chapterId: "gh-py-c11",
    moduleCode: "E11",
    order: 1,
    title: "IDAPython",
    summary: "Script IDA to color cross-references to dangerous functions, drive coverage breakpoints, and compute stack-frame sizes.",
    atomIds: ["e11-xref", "e11-coverage", "e11-stackcalc"],
    beats: {
      concept: {
        heading: "Automate the static-analysis grind",
        body: "IDAPython exposes IDA's database to Python so you script audits. Walking <span class=\"mono\">CodeRefsTo</span> dangerous functions like <span class=\"mono\">strcpy</span>/<span class=\"mono\">sprintf</span> and coloring those callsites turns a manual hunt into a one-pass triage; stack-frame sizing flags fat locals worth fuzzing.",
      },
      manualDo: {
        heading: "Color every xref to strcpy",
        body: "Resolve the import address, iterate its callers, and paint each call instruction so the dangerous sites jump out in the listing.",
        block: { lang: "python", label: "cross_ref.py", code: "import idautils, idc, ida_name\nea = ida_name.get_name_ea(idc.BADADDR, \"strcpy\")\nfor ref in idautils.CodeRefsTo(ea, 0):\n    idc.set_color(ref, idc.CIC_ITEM, 0x0000FF)   # red = audit me\n    print(\"strcpy call at 0x%08x\" % ref)" },
      },
      automate: {
        heading: "Size each function's stack frame",
        body: "Query the frame structure per function to rank routines by local-buffer size — the ones most likely to hide a stack overflow.",
        block: { lang: "python", label: "stack_calc.py", code: "import idautils, idc, ida_funcs\nfor fea in idautils.Functions():\n    frame = idc.get_func_attr(fea, idc.FUNCATTR_FRSIZE)\n    if frame and frame > 0x100:\n        print(\"0x%08x frame=0x%x  %s\" % (fea, frame, idc.get_func_name(fea)))" },
      },
      defend: {
        heading: "The same script defends the codebase",
        body: "An IDAPython xref-to-<span class=\"mono\">strcpy</span> pass is exactly what a secure-development team runs on its own binaries: enumerate unsafe-function callsites and replace them with bounded variants. The offensive tool becomes a regression gate.",
        callout: { kind: "defense", text: "Run the cross_ref pass in CI on release binaries: any new CodeRefsTo strcpy/sprintf/gets fails the build, forcing strncpy/snprintf and shrinking the very attack surface this chapter maps." },
      },
    },
  },
  {
    id: "E12",
    chapterId: "gh-py-c12",
    moduleCode: "E12",
    order: 1,
    title: "PyEmu",
    summary: "Use PyEmu's PyCPU/PyMemory and handlers to emulate execution, detect a UPX original entry point, and dump an unpacked image.",
    atomIds: ["e12-pyemu", "e12-handler", "e12-upx"],
    beats: {
      concept: {
        heading: "Emulate instead of run",
        body: "PyEmu pairs a <span class=\"mono\">PyCPU</span> with a <span class=\"mono\">PyMemory</span> so you execute x86 without ever running it natively. You register handlers — on instruction, memory access, or register change — to observe behavior. The flagship use is watching a UPX stub unpack and stopping at the original entry point (OEP).",
      },
      manualDo: {
        heading: "Set a memory-write handler",
        body: "Register a handler that fires whenever the unpacking stub writes to the region it is decompressing, so you can watch the real image materialize.",
        block: { lang: "python", label: "upx_unpacker.py", code: "from PyEmu import *\nemu = IDAPyEmu()\ndef mem_write_handler(emu, address, size, value):\n    if in_unpack_region(address):\n        emu.set_register(\"watch\", address)\n    return True\nemu.set_memory_write_handler(mem_write_handler)" },
      },
      automate: {
        heading: "Detect the OEP and dump the unpacked image",
        body: "Drive emulation until control jumps out of the UPX section into freshly written code — that tail jump is the OEP. Dump memory there to recover the locally-packed calc.exe.",
        block: { lang: "python", label: "upx_unpacker.py", code: "emu.set_register(\"EIP\", upx_entry)\nwhile True:\n    eip = emu.get_register(\"EIP\")\n    if eip < upx_section_start or eip > upx_section_end:\n        dump_memory(emu, image_base, image_size)   # OEP reached\n        break\n    emu.execute()" },
      },
      defend: {
        heading: "Packing is a detection signal, not a shield",
        body: "From the defender's chair, a UPX-packed binary with high section entropy and a tiny import table is itself suspicious. The same OEP-dump technique feeds automated unpacking so AV/EDR can scan the real payload rather than the stub.",
        callout: { kind: "defense", text: "Flag high-entropy sections + minimal IAT as a packer indicator; run generic unpackers (emulate-to-OEP, then dump) so signatures match the unpacked image instead of the UPX wrapper." },
      },
    },
  },
];

export const pythonAtoms: Atom[] = [
  // ── E1 ──
  mkAtom({ id: "e1-ctypes-load", lessonId: "E1", skillNodeId: "sn-py-env", kind: "command", title: "Load a DLL with cdll/windll", chapter: 1, listingRef: "Ch.1", exact: "msvcrt = cdll.msvcrt; msvcrt.printf(b\"%d\\n\", 1337)", explainer: "cdll uses cdecl, windll uses stdcall — picking the convention is how ctypes calls the Win32 API directly.", difficulty: "beginner", state: "captured", xp: 30, srs: true }),
  mkAtom({ id: "e1-structure", lessonId: "E1", skillNodeId: "sn-py-env", kind: "concept", title: "ctypes Structure subclass", chapter: 1, listingRef: "Ch.1", exact: "class STARTUPINFO(Structure): _fields_=[(\"cb\", c_ulong)]", explainer: "Mirror C structs with Structure._fields_ to marshal STARTUPINFO/CONTEXT/OVERLAPPED into Win32 calls.", difficulty: "beginner", state: "captured", xp: 25, srs: true }),
  mkAtom({ id: "e1-union", lessonId: "E1", skillNodeId: "sn-py-env", kind: "concept", title: "ctypes Union (Barley demo)", chapter: 1, listingRef: "Ch.1", exact: "class Barley(Union): _fields_=[(\"barley_long\", c_long)]", explainer: "Unions overlay members on the same memory — the basis for reading event records that reinterpret one buffer.", difficulty: "beginner", state: "captured", xp: 25, srs: true }),
  mkAtom({ id: "e1-byref", lessonId: "E1", skillNodeId: "sn-py-env", kind: "concept", title: "Pass by reference with byref()", chapter: 1, listingRef: "Ch.1", exact: "kernel32.WaitForDebugEvent(byref(debug_event), 100)", explainer: "byref() hands a pointer to a ctypes object so the API can fill it in place — used all over the debugger.", difficulty: "beginner", state: "in_progress", xp: 25, srs: true }),
  // ── E2 ──
  mkAtom({ id: "e2-int3", lessonId: "E2", skillNodeId: "sn-py-dbgdesign", kind: "technique", title: "Soft breakpoint via INT3 (0xCC)", chapter: 2, listingRef: "Ch.2", exact: "write_mem(address, b\"\\xCC\")", explainer: "Overwrite one byte with 0xCC; on the breakpoint exception, restore the byte and rewind EIP — unlimited count.", difficulty: "intermediate", state: "available", xp: 40, srs: true, mitigation: "Self-checksumming code detects the altered byte; defenders diff .text against the on-disk hash.", ethics: false }),
  mkAtom({ id: "e2-hwbp", lessonId: "E2", skillNodeId: "sn-py-dbgdesign", kind: "technique", title: "Hardware breakpoint via DR0-DR7", chapter: 2, listingRef: "Ch.2", exact: "context.Dr0 = address; context.Dr7 |= 1", explainer: "Program the debug registers for read/write/exec watchpoints — at most four, but they touch no code bytes.", difficulty: "intermediate", state: "available", xp: 40, srs: true, mitigation: "Anti-debug reads CONTEXT.Dr0-Dr3 for non-zero values; EDR can inspect sibling-thread debug registers.", ethics: false }),
  mkAtom({ id: "e2-membp", lessonId: "E2", skillNodeId: "sn-py-dbgdesign", kind: "technique", title: "Memory breakpoint via PAGE_GUARD", chapter: 2, listingRef: "Ch.2", exact: "VirtualProtectEx(h, addr, size, PAGE_GUARD, byref(old))", explainer: "Flip a page to guard so any access raises STATUS_GUARD_PAGE_VIOLATION — covers large regions cheaply.", difficulty: "intermediate", state: "available", xp: 40, srs: false, mitigation: "Elevated STATUS_GUARD_PAGE_VIOLATION rates and timing skew reveal guard-page breakpoints.", ethics: false }),
  // ── E3 ──
  mkAtom({ id: "e3-createprocess", lessonId: "E3", skillNodeId: "sn-py-windbg", kind: "toolInvocation", title: "CreateProcessA with DEBUG_PROCESS", chapter: 3, listingRef: "my_debugger.py", exact: "kernel32.CreateProcessA(path, ..., 0x1, ...)", explainer: "DEBUG_PROCESS makes the kernel deliver debug events to your process, halting the child for control.", difficulty: "intermediate", state: "available", xp: 50, srs: true, mitigation: "Audit debug-object handle creation on production hosts; DEBUG_PROCESS against a sensitive binary is anomalous.", ethics: false }),
  mkAtom({ id: "e3-context", lessonId: "E3", skillNodeId: "sn-py-windbg", kind: "command", title: "GetThreadContext reads registers", chapter: 3, listingRef: "my_debugger.py", exact: "kernel32.GetThreadContext(h_thread, byref(context))", explainer: "The CONTEXT structure exposes EIP/ESP and the debug registers for inspection and manipulation.", difficulty: "intermediate", state: "available", xp: 40, srs: true, mitigation: "Cross-thread context reads of another image's registers are an attach indicator for EDR.", ethics: false }),
  mkAtom({ id: "e3-eventloop", lessonId: "E3", skillNodeId: "sn-py-windbg", kind: "codeListing", title: "WaitForDebugEvent loop", chapter: 3, listingRef: "my_debugger.py", exact: "kernel32.WaitForDebugEvent(byref(debug_event), 100)", explainer: "Block on the debug event, dispatch on the event code, resume with ContinueDebugEvent — the debugger engine.", difficulty: "intermediate", state: "available", xp: 60, srs: false, mitigation: "Debug-port creation and the resulting event stream are observable; flag debug attaches on servers.", ethics: false }),
  mkAtom({ id: "e3-rpm", lessonId: "E3", skillNodeId: "sn-py-windbg", kind: "technique", title: "ReadProcessMemory / WriteProcessMemory", chapter: 3, listingRef: "my_debugger.py", exact: "kernel32.WriteProcessMemory(h_process, addr, b\"\\xCC\", 1, byref(written))", explainer: "RPM/WPM read and patch the debuggee — used to plant 0xCC and to read CONTEXT-relative buffers.", difficulty: "intermediate", state: "available", xp: 50, srs: true, mitigation: "Cross-process WriteProcessMemory of 0xCC into another image's .text is a high-fidelity injection signal.", ethics: false }),
  // ── E4 ──
  mkAtom({ id: "e4-bpset", lessonId: "E4", skillNodeId: "sn-py-pydbg", kind: "toolInvocation", title: "PyDbg bp_set with callback", chapter: 4, listingRef: "crash_analyzer.py", exact: "dbg.bp_set(0x00401000, handler=printf_randomizer)", explainer: "Register a soft breakpoint with a Python handler, then dbg.run() drives the callback-based event loop.", difficulty: "intermediate", state: "available", xp: 45, srs: true, mitigation: "Same INT3 footprint as a raw soft breakpoint; self-checksumming detects the planted byte.", ethics: false }),
  mkAtom({ id: "e4-crashbin", lessonId: "E4", skillNodeId: "sn-py-pydbg", kind: "codeListing", title: "crash_binning crash synopsis", chapter: 4, listingRef: "crash_analyzer.py", exact: "crash_bin.record_crash(dbg); print(crash_bin.crash_synopsis())", explainer: "Package an access violation into a deterministic record — context, disasm, stack — for fuzzer triage.", difficulty: "intermediate", state: "available", xp: 60, srs: false, mitigation: "Centralized WER aggregation turns the same crash data into a fuzzing-in-progress alarm.", ethics: false }),
  mkAtom({ id: "e4-snapshot", lessonId: "E4", skillNodeId: "sn-py-pydbg", kind: "technique", title: "PyDbg process snapshot/restore", chapter: 4, listingRef: "Ch.4", exact: "dbg.process_snapshot(); dbg.process_restore()", explainer: "Snapshot and rewind process state to replay a faulting path deterministically without relaunching.", difficulty: "advanced", state: "available", xp: 55, srs: false, mitigation: "Repeated rapid snapshot/restore on one process is unusual; correlate with the crash-bucket spike.", ethics: false }),
  // ── E5 ──
  mkAtom({ id: "e5-pycommand", lessonId: "E5", skillNodeId: "sn-py-immunity", kind: "codeListing", title: "Immunity PyCommand skeleton", chapter: 5, listingRef: "Ch.5", exact: "import immlib; def main(args): imm = immlib.Debugger(); return \"done\"", explainer: "PyCommands extend Immunity Debugger with Python; the main(args) entrypoint is the exploit-dev automation hook.", difficulty: "intermediate", state: "available", xp: 50, srs: true, mitigation: "Tooling for exploit development; the resulting exploit is detected via DEP/ASLR and EDR memory scanning.", ethics: true }),
  mkAtom({ id: "e5-jmpesp", lessonId: "E5", skillNodeId: "sn-py-immunity", kind: "technique", title: "Search for jmp esp gadget", chapter: 5, listingRef: "findinstruction.py", exact: "imm.searchCommands(\"jmp esp\")", explainer: "Locate the 0xFFE4 trampoline in a non-ASLR module — the classic return target for a stack overflow.", difficulty: "advanced", state: "available", xp: 70, srs: false, mitigation: "ASLR randomizes module bases so a hardcoded gadget address is wrong on reboot; enable /DYNAMICBASE.", ethics: true }),
  mkAtom({ id: "e5-badchar", lessonId: "E5", skillNodeId: "sn-py-immunity", kind: "technique", title: "Bad-character filter via memory diff", chapter: 5, listingRef: "badchar.py", exact: "for i,(a,b) in enumerate(zip(sent, got)): a != b", explainer: "Read the buffer back and diff against the sent bytes; the first divergence is the char the target mangles.", difficulty: "advanced", state: "available", xp: 65, srs: false, mitigation: "Defensive value is in input validation that rejects the payload entirely before it reaches the buffer.", ethics: true }),
  mkAtom({ id: "e5-peb", lessonId: "E5", skillNodeId: "sn-py-immunity", kind: "technique", title: "PEB.BeingDebugged anti-anti-debug", chapter: 5, listingRef: "Ch.5", exact: "imm.readLong(peb_base + 0x02)  # BeingDebugged", explainer: "Read and clear the PEB BeingDebugged flag to defeat naive IsDebuggerPresent anti-debug checks.", difficulty: "advanced", state: "available", xp: 55, srs: false, mitigation: "Robust anti-debug uses multiple independent checks; EDR reads BeingDebugged from sibling processes.", ethics: true }),
  // ── E6 ──
  mkAtom({ id: "e6-softhook", lessonId: "E6", skillNodeId: "sn-py-hooking", kind: "technique", title: "Soft (INT3) hook on pre-encryption write", chapter: 6, listingRef: "hippie_easy.py", exact: "imm.readMemory(regs['EAX'], 64)  # plaintext pre-crypto", explainer: "Breakpoint the buffering function before TLS to read plaintext credentials from the self-hosted lab login form.", difficulty: "advanced", state: "available", xp: 70, srs: false, mitigation: "Memory integrity scanning diffs loaded .text vs the clean image; a patched crypto-adjacent prologue is the tell.", ethics: true }),
  mkAtom({ id: "e6-fastloghook", lessonId: "E6", skillNodeId: "sn-py-hooking", kind: "codeListing", title: "Immunity FastLogHook (hard hook)", chapter: 6, listingRef: "firefox_hook_equiv.py", exact: "fast = FastLogHook(imm); fast.logFunction(pr_write_addr, 2); fast.hook()", explainer: "A hard hook patches a jump and logs in-process at native speed, fast enough for a hot write routine.", difficulty: "advanced", state: "available", xp: 80, srs: false, mitigation: "Inline-hook scanners flag the overwritten prologue jump; compare in-memory code to the known-good module hash.", ethics: true }),
  mkAtom({ id: "e6-heap", lessonId: "E6", skillNodeId: "sn-py-hooking", kind: "technique", title: "Heap instrumentation hook", chapter: 6, listingRef: "Ch.6", exact: "hook on RtlAllocateHeap / RtlFreeHeap", explainer: "Hook heap routines to trace allocation lifetimes — the basis for use-after-free and overflow analysis.", difficulty: "advanced", state: "available", xp: 60, srs: false, mitigation: "Hardened/segment heaps and allocation guard pages detect the corruption these hooks hunt for.", ethics: true }),
  // ── E7 ──
  mkAtom({ id: "e7-dllinject", lessonId: "E7", skillNodeId: "sn-py-injection", kind: "codeListing", title: "DLL inject via CreateRemoteThread + LoadLibraryA", chapter: 7, listingRef: "dll_injector.py", exact: "k.CreateRemoteThread(h_process, None, 0, h_loadlib, arg, 0, None)", explainer: "Allocate, write the DLL path, and start a remote thread at LoadLibraryA so the target loads your DLL.", difficulty: "advanced", state: "available", xp: 90, srs: false, mitigation: "Alert on cross-process VirtualAllocEx + WriteProcessMemory + CreateRemoteThread→LoadLibraryA — a top EDR signature.", ethics: true }),
  mkAtom({ id: "e7-shellcode", lessonId: "E7", skillNodeId: "sn-py-injection", kind: "technique", title: "Raw shellcode injection", chapter: 7, listingRef: "code_injector.py", exact: "VirtualAllocEx(h, 0, len(sc), 0x1000, 0x40); CreateRemoteThread(...)", explainer: "Skip disk entirely: write RWX shellcode into the target and run a remote thread on it.", difficulty: "advanced", state: "available", xp: 90, srs: false, mitigation: "RWX private memory + thread-start at non-image addresses is a high-fidelity reflective-injection indicator.", ethics: true }),
  mkAtom({ id: "e7-ads", lessonId: "E7", skillNodeId: "sn-py-injection", kind: "technique", title: "Hide payload in NTFS ADS", chapter: 7, listingRef: "file_hider.py", exact: "open(\"readme.txt:payload.exe\", \"wb\")", explainer: "An Alternate Data Stream stores the payload off the default directory listing for stealthy staging.", difficulty: "intermediate", state: "available", xp: 50, srs: true, mitigation: "Enumerate streams with dir /R and block execution of stream-resident binaries.", ethics: true }),
  mkAtom({ id: "e7-py2exe", lessonId: "E7", skillNodeId: "sn-py-injection", kind: "toolInvocation", title: "Package loader with py2exe", chapter: 7, listingRef: "Ch.7", exact: "python setup.py py2exe", explainer: "Bundle the Python injector into a standalone EXE for delivery without a Python install on the target.", difficulty: "intermediate", state: "available", xp: 40, srs: false, mitigation: "py2exe bundles have a recognizable PyInstaller/py2exe stub signature AV can match.", ethics: true }),
  // ── E8 ──
  mkAtom({ id: "e8-mutate", lessonId: "E8", skillNodeId: "sn-py-fuzzing", kind: "codeListing", title: "Mutation fuzzer byte-flip", chapter: 8, listingRef: "file_fuzzer.py", exact: "data[random.randrange(len(data))] = random.randrange(256)", explainer: "Corrupt a known-good sample at random offsets to drive the target parser into overflow/integer/format bugs.", difficulty: "intermediate", state: "available", xp: 50, srs: true, mitigation: "Aggregate crash dumps by faulting module+offset; a burst of one bucket from a host is an active fuzz run.", ethics: false }),
  mkAtom({ id: "e8-pageheap", lessonId: "E8", skillNodeId: "sn-py-fuzzing", kind: "command", title: "Enable page heap with gflags", chapter: 8, listingRef: "Ch.8", exact: "gflags /p /enable target.exe /full", explainer: "Page heap places a guard page after each allocation so heap corruption faults immediately and catchably.", difficulty: "intermediate", state: "available", xp: 40, srs: true, mitigation: "Ship parsers with hardened allocators so corruption faults early and visibly in production too.", ethics: false }),
  mkAtom({ id: "e8-notify", lessonId: "E8", skillNodeId: "sn-py-fuzzing", kind: "codeListing", title: "Email crash to local SMTP sink", chapter: 8, listingRef: "file_fuzzer.py", exact: "smtplib.SMTP(\"127.0.0.1\", 2525).sendmail(...)", explainer: "On an access violation, notify the analyst via the lab's local SMTP sink — never an external mail server.", difficulty: "beginner", state: "available", xp: 30, srs: false, mitigation: "Egress controls confine notifications to the lab sink; default-deny prevents exfil to a real server.", ethics: false }),
  // ── E9 ──
  mkAtom({ id: "e9-primitives", lessonId: "E9", skillNodeId: "sn-py-sulley", kind: "codeListing", title: "Sulley block primitives for FTP", chapter: 9, listingRef: "ftp.py", exact: "s_static(\"USER \"); s_string(\"anonymous\"); s_static(\"\\r\\n\")", explainer: "s_static holds verbs fixed while s_string marks the credential argument fuzzable — the protocol grammar.", difficulty: "intermediate", state: "available", xp: 50, srs: true, mitigation: "Protocol-aware NIDS alerts on USER/PASS arguments that violate the FTP grammar or sane length.", ethics: true }),
  mkAtom({ id: "e9-session", lessonId: "E9", skillNodeId: "sn-py-sulley", kind: "toolInvocation", title: "Sulley session + net/proc monitors", chapter: 9, listingRef: "ftp_session.py", exact: "sess.add_target(target); sess.connect(s_get(\"user\")); sess.fuzz()", explainer: "A session walks every mutation while net and process monitors watch WarFTPD on the lab host for crashes.", difficulty: "advanced", state: "available", xp: 70, srs: false, mitigation: "Correlate malformed FTP traffic with repeated daemon restarts from one client to confirm fuzzing.", ethics: true }),
  mkAtom({ id: "e9-eip", lessonId: "E9", skillNodeId: "sn-py-sulley", kind: "technique", title: "WarFTPD USER/PASS overflow to EIP", chapter: 9, listingRef: "Ch.9", exact: "USER <long-string>  -> EIP = 41414141", explainer: "Fuzzing the credential field overflows the buffer and overwrites the saved return address — EIP control.", difficulty: "advanced", state: "available", xp: 80, srs: false, mitigation: "Patch/replace the vulnerable daemon; DEP/ASLR and a stack canary defeat the resulting EIP-control exploit.", ethics: true }),
  // ── E10 ──
  mkAtom({ id: "e10-ioctl", lessonId: "E10", skillNodeId: "sn-py-driverfuzz", kind: "codeListing", title: "Send IOCTL via DeviceIoControl", chapter: 10, listingRef: "ioctl_fuzzer.py", exact: "k.DeviceIoControl(h, ioctl_code, in_buf, len(in_buf), out_buf, len(out_buf), byref(ret), None)", explainer: "Reach a ring-0 driver from user mode with an IOCTL code and input buffer — the kernel attack surface.", difficulty: "advanced", state: "available", xp: 90, srs: false, mitigation: "Validate and ProbeForRead all IOCTL input buffers; enforce Driver Signature Enforcement.", ethics: true }),
  mkAtom({ id: "e10-driverlib", lessonId: "E10", skillNodeId: "sn-py-driverfuzz", kind: "toolInvocation", title: "driverlib IOCTL discovery", chapter: 10, listingRef: "ioctl_fuzzer.py", exact: "driverlib.find_ioctls(driver_path)", explainer: "Statically locate valid IOCTL codes in the driver so the fuzzer targets real dispatch routines.", difficulty: "advanced", state: "available", xp: 60, srs: false, mitigation: "Minimize and document the IOCTL surface; reject unknown codes in the dispatch routine.", ethics: true }),
  mkAtom({ id: "e10-logbphook", lessonId: "E10", skillNodeId: "sn-py-driverfuzz", kind: "codeListing", title: "LogBpHook mutates IOCTL buffer", chapter: 10, listingRef: "ioctl_fuzzer.py", exact: "class IOCTLHook(LogBpHook): def run(self, regs): imm.writeMemory(buf_ptr, fuzz_buffer())", explainer: "Hook DeviceIoControl and mutate the buffer in flight, all from a VMware snapshot you can roll back after a BSOD.", difficulty: "advanced", state: "available", xp: 90, srs: false, mitigation: "Repeated bug-check minidumps blaming one driver from a single caller indicate active IOCTL fuzzing.", ethics: true }),
  // ── E11 ──
  mkAtom({ id: "e11-xref", lessonId: "E11", skillNodeId: "sn-py-idapython", kind: "codeListing", title: "Color xrefs to strcpy/sprintf", chapter: 11, listingRef: "cross_ref.py", exact: "for ref in idautils.CodeRefsTo(ea, 0): idc.set_color(ref, idc.CIC_ITEM, 0x0000FF)", explainer: "Walk callers of dangerous functions and paint each callsite so audit-worthy code jumps out in the listing.", difficulty: "intermediate", state: "available", xp: 60, srs: true, mitigation: "Run the same pass in CI: any new CodeRefsTo strcpy/sprintf/gets fails the build and forces bounded variants.", ethics: false }),
  mkAtom({ id: "e11-coverage", lessonId: "E11", skillNodeId: "sn-py-idapython", kind: "toolInvocation", title: "Coverage breakpoints in IDA", chapter: 11, listingRef: "func_coverage.py", exact: "for fea in idautils.Functions(): add_bpt(fea)", explainer: "Drop a breakpoint at each function entry to measure which routines a given input actually exercises.", difficulty: "intermediate", state: "available", xp: 50, srs: false, mitigation: "Coverage analysis is dual-use; defenders use it to find unreached (untested) attack surface to harden.", ethics: false }),
  mkAtom({ id: "e11-stackcalc", lessonId: "E11", skillNodeId: "sn-py-idapython", kind: "command", title: "Stack-frame size ranking", chapter: 11, listingRef: "stack_calc.py", exact: "idc.get_func_attr(fea, idc.FUNCATTR_FRSIZE)", explainer: "Rank functions by local-buffer size to surface the routines most likely to hide a stack overflow.", difficulty: "intermediate", state: "available", xp: 50, srs: false, mitigation: "Same metric guides developers to add stack canaries and bounds checks to the fattest frames first.", ethics: false }),
  // ── E12 ──
  mkAtom({ id: "e12-pyemu", lessonId: "E12", skillNodeId: "sn-py-pyemu", kind: "toolInvocation", title: "PyEmu PyCPU/PyMemory emulate", chapter: 12, listingRef: "upx_unpacker.py", exact: "emu = IDAPyEmu(); emu.execute()", explainer: "Execute x86 in a PyCPU over a PyMemory without ever running it natively — safe analysis of hostile code.", difficulty: "advanced", state: "available", xp: 60, srs: true, mitigation: "Emulation is the defensive primitive: AV/sandboxes use it to detonate malware without host risk.", ethics: false }),
  mkAtom({ id: "e12-handler", lessonId: "E12", skillNodeId: "sn-py-pyemu", kind: "codeListing", title: "Memory-write handler in PyEmu", chapter: 12, listingRef: "upx_unpacker.py", exact: "emu.set_memory_write_handler(mem_write_handler)", explainer: "Register a callback on memory writes to watch the UPX stub decompress the real image into place.", difficulty: "advanced", state: "available", xp: 65, srs: false, mitigation: "The handler model is how defensive unpackers observe self-modifying code to recover the true payload.", ethics: false }),
  mkAtom({ id: "e12-upx", lessonId: "E12", skillNodeId: "sn-py-pyemu", kind: "technique", title: "Detect UPX OEP and dump image", chapter: 12, listingRef: "upx_unpacker.py", exact: "if eip < upx_start or eip > upx_end: dump_memory(emu, base, size)", explainer: "The tail jump out of the UPX section into freshly written code is the OEP; dump there to recover the packed calc.exe.", difficulty: "advanced", state: "available", xp: 70, srs: false, mitigation: "High-entropy sections + minimal IAT flag a packer; generic emulate-to-OEP unpackers let signatures match the real image.", ethics: false }),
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
    sourceCitation: { bookSlug: "gray-hat-python", chapter: a.chapter, listingRef: a.listingRef },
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

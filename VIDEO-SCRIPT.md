# QNX Forge — demo video script

**Length: under 3 minutes (target ~2 minutes). Format: screen recording of the laptop Command Prompt (Win+G, then click Record — no Alt key needed). No narration in the recording; a voiceover is added later, so keep the screen clean and let the commands speak.**

## Shot list

### 0:00–0:05 — HOOK (first 5 seconds)
- Command Prompt already open, showing the QNX Forge folder.
- On-screen text card (add in editing, white on dark): **"A QNX 8.0 project in 10 seconds. No toolchain needed."**
- Immediately type the first command. Do not wait, do not introduce yourself.

### 0:05–0:45 — Command 1: scaffold
- Type and run:
  `node qnx-forge.js new demo-hello --template hello`
- Let the full output show: the five created files and the next steps.
- Then type and run:
  `dir demo-hello`
  (Windows) or `ls demo-hello` — show the five files actually exist.
- On-screen text card: **"5 files: buildfile, C source, Makefile, README, licence."**

### 0:45–1:20 — Command 2: validate
- Type and run:
  `node qnx-forge.js check demo-hello`
- Let the `[PASS]` lines scroll. Hold on the final line for 2 seconds:
  `Check finished: 1 error(s), 0 warning(s).`
- On-screen text card: **"1 error — and it is honest: the binary does not exist until you run make with the SDP."**
- (Do not hide the failure. The point is the checker catches it.)

### 1:20–1:50 — Command 3: doctor
- Type and run:
  `node qnx-forge.js doctor`
- Let the `[PASS]` lines show: Node, disk, git, QEMU.
- Hold on the `[WARN] qcc not found` line for 2 seconds.
- On-screen text card: **"qcc is missing because the SDP is not installed here. The tool says so instead of pretending."**

### 1:50–2:10 — End on the generated project
- Open `demo-hello\image.build` in Notepad so the buildfile is visible on screen.
- Scroll slowly past `[virtual=x86_64,multiboot]`, `startup-x86`, `procnto-smp-instr`.
- Final on-screen text card: **"QNX Forge — scaffold it, check it, then build it with the SDP."**
- End card (add in editing): repo URL + "QNX Global Hackathon — Developer Tooling & Host Tools".

## Filming notes
- Record the Command Prompt window only (not the whole desktop).
- Type slowly enough that each command is readable.
- Do not narrate while recording; the voiceover is added afterwards.
- If a command output scrolls too fast, pause 2 seconds before the next command.
- Crop the phone/laptop status bar out in editing.
- Keep the whole video under 3 minutes; if it runs long, cut the `dir`/`ls` step, not the three commands.

## What the video must NOT claim
- It must not show a compile, a boot, or a QEMU run — none happened.
- It must not say the generated code "works on QNX". The honest line is the one on screen: the project is scaffolded and checked; building it needs the SDP 8.0 toolchain.

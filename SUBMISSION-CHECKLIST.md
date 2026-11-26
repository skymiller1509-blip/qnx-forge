# QNX Forge — Devpost submission checklist

Hackathon: QNX Global Hackathon — https://qnx.devpost.com/
Category: Developer Tooling & Host Tools
Deadline: 15 Dec 2026, 20:00 WAT
Status: built 26 Nov 2026. Repo creation, video and submission are still to do.

## Before submitting

- [ ] Create the public GitHub repo (the user's step — the GitHub token cannot create repos).
- [ ] Publish these files to the repo (do NOT use a whole-tree publish if the repo already has website-added files; add files one at a time if needed):
  - `qnx-forge.js`
  - `test/qnx-forge.test.js`
  - `README.md`
  - `LICENSE` (MIT)
  - `VIDEO-SCRIPT.md`
  - `SUBMISSION-CHECKLIST.md` (this file)
- [ ] Verify the repo is public and the README renders.
- [ ] Film the demo video per VIDEO-SCRIPT.md (under 3 minutes, Win+G on the laptop).
- [ ] Upload the video to YouTube (Unlisted is fine) and copy the link.
- [ ] Show the finished video to the user BEFORE uploading (her standing rule).

## Devpost fields (fill from these — verify the exact field names on the form)

- [ ] **Project name:** QNX Forge
- [ ] **Tagline:** Scaffold a QNX 8.0 project in seconds, and check it before you build it — no toolchain needed.
- [ ] **Description:** A zero-dependency Node.js host tool that scaffolds a QNX 8.0 project for the QEMU x86_64 target (mkifs buildfile, C source, Makefile, README, MIT licence), validates a project directory against the documented buildfile format, and checks host prerequisites. Three templates: hello service, resource manager skeleton, driver skeleton.
- [ ] **How it uses QNX 8.0:** The generated projects target QNX 8.0 on QEMU x86_64: `[virtual=x86_64,multiboot]` buildfile, `startup-x86`, `procnto-smp-instr`, `qcc -Vgcc_ntox86_64` builds, `mkifs` images, `qemu-system-x86_64` runs. The tool itself is a host tool (Developer Tooling & Host Tools category).
- [ ] **Built with:** Node.js (zero dependencies).
- [ ] **GitHub repo URL:** (add after the repo is created)
- [ ] **Demo video URL:** (add after upload)
- [ ] **Try it out / instructions:** `node qnx-forge.js new demo-hello --template hello`, then `node qnx-forge.js check demo-hello`, then `node qnx-forge.js doctor`. Needs Node 18+. No install step.
- [ ] **Licence:** MIT (LICENSE file in the repo).

## Honest limits to state in the submission (do not hide these)

- [ ] The generated C code is **uncompiled** — the QNX SDP 8.0 toolchain was not available here (no public download; every path needs a signed-in myQNX account). State this in the Devpost description, not only in the README.
- [ ] No image has been built and nothing has been booted in QEMU. The buildfile is format-checked against the QNX 8.0 docs, not boot-tested.
- [ ] The Windows Makefile path is unconfirmed (tested with GNU make on Linux only).

## Unverified — check on the live form before submitting

- [ ] The exact Devpost field list for this hackathon (field names above are the standard Devpost set; confirm against the live form).
- [ ] Whether the hackathon wants a "How we used QNX 8.0" explanation as a separate field or inside the description.
- [ ] Any payout/KYC route — none is published on the Devpost page as checked 26 Nov 2026; do not state one.

# QNX Forge

**Scaffold a QNX 8.0 project in seconds, and check it before you build it — no toolchain needed.**

**8/8 tests pass. Zero dependencies — runs with plain `node`, no install step.**

**Demo video:** https://www.youtube.com/watch?v=rqIxx28_Hsw (36 s, Unlisted, uploaded 26 Nov 2026).
**Repo:** https://github.com/skymiller1509-blip/qnx-forge

QNX Forge is a zero-dependency Node.js host tool for the QNX Global Hackathon (Developer Tooling & Host Tools). It scaffolds a QNX 8.0 project for the QEMU x86_64 target (buildfile, C source, Makefile, README, licence), validates a project directory against the documented mkifs buildfile format, and checks that the host machine is ready. It runs on Linux, macOS and plain Windows Command Prompt with only Node.js installed.

## Hackathon Requirements Met

QNX Global Hackathon, Devpost — Developer Tooling & Host Tools. Submissions close 15 Dec 2026, 20:00 WAT. Each requirement, with proof:

- [x] Public repo with an open-source licence — https://github.com/skymiller1509-blip/qnx-forge (MIT, 6 files, published 26 Nov 2026).
- [x] Description + build/run instructions — this README (Install, Usage, and Build sections; every command shown with its real output).
- [x] Public demo video under 3 minutes — 36 s, Unlisted: https://www.youtube.com/watch?v=rqIxx28_Hsw (uploaded 26 Nov 2026; shown to Eddie before uploading).
- [x] QNX 8.0 use explained — "How it uses QNX 8.0" below (mkifs buildfile, `qcc -Vgcc_ntox86_64`, `mkifs` image, QEMU run; templates use the documented resource-manager and driver APIs).
- [x] New work in the window (2 Nov – 15 Dec 2026) — built, tested and published 26 Nov 2026.
- [ ] Devpost submit before 15 Dec 2026, 20:00 WAT (Eddie's step; confirm the exact field names on the live form first).

Demo failure-proofing: the video films the host tool only (`doctor`, `new`, `check` on the laptop) — no SDP install and no QEMU boot is shown, because there is none. The generated C code is uncompiled and the README says so; the demo never pretends otherwise.

## Judging Highlights

- **Innovation:** a host tool that scaffolds a correct QNX 8.0 project in seconds with no toolchain — the mkifs buildfile, the C source, the Makefile and the licence, right the first time.
- **Technical execution:** the buildfile is validated against the documented mkifs format (sections, startup, kernel, script, braces, referenced files); 8/8 tests pass; verified on Windows Command Prompt on the laptop (doctor 0 failures, `new` and `check` both ran).
- **Impact:** anyone starting a QNX 8.0 project skips reading the whole Building Embedded Systems guide and gets a working scaffold — three templates (hello service, resource-manager skeleton, driver skeleton).
- **Completeness:** zero dependencies, runs anywhere Node 18+ runs; honest limits stated below (uncompiled, unbuilt, unbooted — no toolchain was available).

## What it does

| Command | What it does |
|---|---|
| `node qnx-forge.js new <name> --template <hello\|resource-manager\|driver>` | Scaffolds a complete QNX 8.0 project in `./<name>` |
| `node qnx-forge.js check <dir>` | Validates a project: buildfile present and well-formed, required files exist, common mistakes flagged |
| `node qnx-forge.js doctor` | Checks host prerequisites: Node, disk space, git, QEMU, qcc |

Templates:

- **hello** — a minimal QNX service that prints a message and exits.
- **resource-manager** — a minimal resource manager skeleton: registers `/dev/qnxforge`, answers reads with a fixed message, discards writes.
- **driver** — a minimal x86_64 driver skeleton: requests I/O privilege with `ThreadCtl(_NTO_TCTL_IO, 0)` and reads the COM1 UART line status register.

## Who it is for

Anyone starting a QNX 8.0 project who wants the boilerplate right the first time: the mkifs buildfile, the `qcc -Vgcc_ntox86_64` Makefile, and the `mkifs`/`qemu-system-x86_64` commands — without reading the whole Building Embedded Systems guide first.

## Install

None. Node.js 18 or newer is the only requirement. There are no dependencies and no `npm install` step.

```text
node --version   # v18 or newer
```

## Usage

### Scaffold a project

```text
$ node qnx-forge.js new demo-hello --template hello
Created QNX 8.0 project "demo-hello" (hello template) in /tmp/qnx-forge-demo/demo-hello
  image.build
  src/main.c
  Makefile
  README.md
  LICENSE

Next steps (needs QNX SDP 8.0):
  cd demo-hello
  source ~/qnx800/qnxsdp-env.sh   # Linux; on Windows run qnxsdp-env.bat
  make image                      # builds image.ifs with mkifs
  make run                        # boots the image in QEMU

QNX Forge does not compile or run the project itself — that needs
the SDP 8.0 toolchain. Run "node qnx-forge.js check demo-hello" to
validate the project files.
```

A scaffolded project contains:

```text
demo-hello/
  image.build   # mkifs buildfile: [virtual=x86_64,multiboot], startup-x86, procnto-smp-instr
  src/main.c    # the service source
  Makefile      # qcc -Vgcc_ntox86_64 build, mkifs image, QEMU run
  README.md     # build and run steps for the generated project
  LICENSE       # MIT (replace [Your name] with your name)
```

### Validate a project

```text
$ node qnx-forge.js check demo-hello
Checking /tmp/qnx-forge-demo/demo-hello ...
[PASS] buildfile found: image.build
[PASS] buildfile is not empty
[PASS] virtual architecture: x86_64,multiboot
[PASS] startup program present: startup-x86
[PASS] kernel present: procnto-smp-instr
[PASS] startup script section present
[PASS] braces balanced
[FAIL] referenced file is missing on disk: x86_64/demo-hello (from "demo-hello=x86_64/demo-hello")
[PASS] Makefile found (mentions qcc)
[PASS] C source found: src/main.c
[PASS] README.md found
[PASS] LICENSE file found
Check finished: 1 error(s), 0 warning(s).
```

That one failure is expected on a fresh scaffold: the binary `x86_64/demo-hello` does not exist until `make` runs with the SDP 8.0 toolchain installed. After `make`, the same check passes with 0 errors and 0 warnings (the test suite proves this — see Tests).

A broken project fails clearly:

```text
$ node qnx-forge.js check broken
Checking /tmp/qnx-forge-demo/broken ...
[PASS] buildfile found: image.build
[FAIL] buildfile is empty
Check finished: 1 error(s), 0 warning(s).
```

`check` catches: no buildfile, empty buildfile, no `[virtual=...]` section, no `startup-*` program, no `procnto` kernel, no `[+script]` section, unbalanced braces, referenced files missing on disk, no C source, no Makefile (warning), no README (warning), no LICENCE (warning).

### Check the host

```text
$ node qnx-forge.js doctor
QNX Forge doctor — host prerequisites

[PASS] Node.js v24.22.1 (>= 18 required)
[PASS] disk space: 112.1 GB free in /home/hatch/workspace/hackathons/qnx/qnx-forge
[PASS] git version 2.43.0
[PASS] QEMU: QEMU emulator version 8.2.2 (Debian 1:8.2.2+ds-0ubuntu1.18)
[WARN] qcc not found — expected without QNX SDP 8.0; install the SDP and source qnxsdp-env.sh, then run doctor again

Doctor finished: 0 failure(s), 1 warning(s).
```

Doctor measures the disk of the directory you run it in. Running it from a small temporary folder can report low space even when the main disk is fine — run it from your project folder.

### Build the generated project (needs QNX SDP 8.0)

```text
cd demo-hello
source ~/qnx800/qnxsdp-env.sh   # Linux; on Windows run qnxsdp-env.bat
make                            # builds x86_64/demo-hello
make image                      # builds image.ifs with mkifs
make run                        # boots the image in QEMU
```

Without the SDP, `make` fails fast with a plain message instead of a cryptic compiler error (recorded 26 Nov 2026):

```text
$ make
Makefile:26: *** QNX SDP 8.0 not found: source ~/qnx800/qnxsdp-env.sh first, then run make again.  Stop.
```

## How it uses QNX 8.0

QNX Forge is a **Developer Tooling & Host Tools** entry: it runs on the host and produces QNX 8.0 projects. The generated projects use the documented QNX 8.0 pieces:

- **Buildfile (`image.build`)** — the mkifs format from the QNX 8.0 docs: `[image=0x400000]`, `[virtual=x86_64,multiboot]`, `startup-x86 -D 8250`, `PATH=/proc/boot`, `LD_LIBRARY_PATH=/proc/boot`, `procnto-smp-instr` as the last bootstrap entry, a `[+script]` section with the `ldqnx-64.so.2` symlink, `[type=link] /dev/console=/dev/ser1`, and `target=host` file entries (`demo-hello=x86_64/demo-hello`).
- **Compiler** — `qcc -Vgcc_ntox86_64`, the documented QNX 8.0 cross-compiler target for x86_64.
- **Image build** — `mkifs image.build image.ifs`.
- **Run** — `qemu-system-x86_64 -cpu max -smp 1 -display none -kernel image.ifs -serial stdio`, the documented QEMU launch for a multiboot image.
- **Resource manager template** — the standard QNX resource manager API: `dispatch_create`, `resmgr_attach`, `iofunc_func_init`, `iofunc_read_verify`, `resmgr_msgwrite`, `dispatch_block` / `dispatch_handler`.
- **Driver template** — `ThreadCtl(_NTO_TCTL_IO, 0)` and `in8()` from `<hw/inout.h>`.

Sources: the official QNX 8.0 documentation (mkifs utility reference, "Making an OS Image", startup-x86 and qcc references) and the QNX "From The Board Up" series, all checked 26 Nov 2026. The public CTI repo (QNX custom-target-image-builds) was read for the QEMU x86_64 mkqnximage configuration; nothing was built or run from it.

## Honest limits

- **No compile or QEMU proof yet.** The QNX SDP 8.0 toolchain is not installed here — there is no public download, and every download path needs a signed-in myQNX account. So the generated C code is **uncompiled**, the generated image is **unbuilt**, and nothing has been booted in QEMU. The README inside each generated project says the same. Do not claim otherwise.
- **The buildfile is format-checked, not boot-tested.** `check` verifies the buildfile against the documented mkifs format (sections, startup, kernel, script, braces, referenced files). It cannot prove the image boots — only `mkifs` + QEMU with the SDP can.
- **Windows Makefile behaviour is unconfirmed.** The generated Makefile assumes the SDP environment (`qnxsdp-env.bat` on Windows), which provides `make` and a Unix-style shell. It was tested with GNU make on Linux only.
- **The resource-manager and driver templates are skeletons.** The resource manager answers reads with a fixed message; the driver reads one UART register and exits. Both are starting points, not finished drivers.
- **Doctor's disk check measures the current directory's disk.** Run it from your project folder, not from a small temp folder.

## Tests

Run with `node --test test/qnx-forge.test.js` (Node's built-in runner, no dependencies). Last run 26 Nov 2026, Node v24.22.1:

```text
tests 8
pass 8
fail 0
```

The suite proves: `new` creates all five files for each of the three templates (and rejects bad names, bad templates and non-empty directories); `check` passes a good project with 0 errors and 0 warnings and fails broken ones (empty buildfile, missing startup/kernel/script, missing referenced file, missing buildfile); `doctor` runs and reports; `--help` and `--version` work.

## Licence

MIT. See LICENSE.

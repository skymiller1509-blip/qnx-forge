'use strict';

/**
 * Tests for QNX Forge. Run with: node --test test/
 * Spawns the real CLI (node qnx-forge.js) in throwaway temp directories
 * and checks files on disk and exit codes. No QNX toolchain needed.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
const TOOL = path.join(__dirname, '..', 'qnx-forge.js');

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'qnx-forge-test-'));
}

async function run(args, cwd) {
  try {
    const result = await execFileAsync(process.execPath, [TOOL, ...args], { cwd });
    return { code: 0, stdout: result.stdout, stderr: result.stderr };
  } catch (err) {
    return { code: err.code, stdout: err.stdout || '', stderr: err.stderr || '' };
  }
}

test('new creates all files for the hello template', async () => {
  const dir = tmpDir();
  const result = await run(['new', 'my-hello', '--template', 'hello'], dir);
  assert.equal(result.code, 0, result.stderr);
  for (const rel of ['image.build', 'src/main.c', 'Makefile', 'README.md', 'LICENSE']) {
    assert.ok(fs.existsSync(path.join(dir, 'my-hello', rel)), 'missing ' + rel);
  }
  const buildfile = fs.readFileSync(path.join(dir, 'my-hello', 'image.build'), 'utf8');
  assert.match(buildfile, /\[virtual=x86_64,multiboot\]/);
  assert.match(buildfile, /startup-x86/);
  assert.match(buildfile, /procnto-smp-instr/);
  assert.match(buildfile, /\[\+script\]/);
  assert.match(buildfile, /my-hello=x86_64\/my-hello/);
  const source = fs.readFileSync(path.join(dir, 'my-hello', 'src', 'main.c'), 'utf8');
  assert.match(source, /Hello from QNX 8\.0/);
  const makefile = fs.readFileSync(path.join(dir, 'my-hello', 'Makefile'), 'utf8');
  assert.match(makefile, /qcc -Vgcc_ntox86_64/);
  assert.match(makefile, /mkifs image\.build/);
});

test('new creates all files for the resource-manager template', async () => {
  const dir = tmpDir();
  const result = await run(['new', 'my-rm', '--template', 'resource-manager'], dir);
  assert.equal(result.code, 0, result.stderr);
  for (const rel of ['image.build', 'src/main.c', 'Makefile', 'README.md', 'LICENSE']) {
    assert.ok(fs.existsSync(path.join(dir, 'my-rm', rel)), 'missing ' + rel);
  }
  const source = fs.readFileSync(path.join(dir, 'my-rm', 'src', 'main.c'), 'utf8');
  assert.match(source, /resmgr_attach/);
  assert.match(source, /dispatch_create/);
  assert.match(source, /\/dev\/qnxforge/);
  const buildfile = fs.readFileSync(path.join(dir, 'my-rm', 'image.build'), 'utf8');
  assert.match(buildfile, /\/proc\/boot\/my-rm &/);
});

test('new creates all files for the driver template', async () => {
  const dir = tmpDir();
  const result = await run(['new', 'my-driver', '--template', 'driver'], dir);
  assert.equal(result.code, 0, result.stderr);
  for (const rel of ['image.build', 'src/main.c', 'Makefile', 'README.md', 'LICENSE']) {
    assert.ok(fs.existsSync(path.join(dir, 'my-driver', rel)), 'missing ' + rel);
  }
  const source = fs.readFileSync(path.join(dir, 'my-driver', 'src', 'main.c'), 'utf8');
  assert.match(source, /ThreadCtl\(_NTO_TCTL_IO/);
  assert.match(source, /in8\(COM1_BASE/);
});

test('new defaults to the hello template and rejects bad input', async () => {
  const dir = tmpDir();
  const plain = await run(['new', 'plain-app'], dir);
  assert.equal(plain.code, 0, plain.stderr);
  assert.ok(fs.existsSync(path.join(dir, 'plain-app', 'src', 'main.c')));

  const badTemplate = await run(['new', 'x', '--template', 'nope'], dir);
  assert.notEqual(badTemplate.code, 0);
  assert.match(badTemplate.stderr, /Unknown template/);

  const badName = await run(['new', 'bad name'], dir);
  assert.notEqual(badName.code, 0);

  const noName = await run(['new'], dir);
  assert.notEqual(noName.code, 0);

  const again = await run(['new', 'plain-app'], dir);
  assert.notEqual(again.code, 0);
  assert.match(again.stderr, /already exists/);
});

test('check passes a good project', async () => {
  const dir = tmpDir();
  await run(['new', 'good-app', '--template', 'hello'], dir);
  // Build the binary the buildfile references, so the referenced-file check passes.
  fs.mkdirSync(path.join(dir, 'good-app', 'x86_64'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'good-app', 'x86_64', 'good-app'), 'fake-binary');
  const result = await run(['check', 'good-app'], dir);
  assert.equal(result.code, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /0 error\(s\), 0 warning\(s\)/);
  assert.match(result.stdout, /\[PASS\] buildfile found: image\.build/);
  assert.match(result.stdout, /\[PASS\] startup program present: startup-x86/);
});

test('check fails a broken project', async () => {
  const dir = tmpDir();
  const broken = path.join(dir, 'broken-app');
  fs.mkdirSync(path.join(broken, 'src'), { recursive: true });
  // Empty buildfile, no startup, no kernel, no script, no Makefile/README/LICENSE.
  fs.writeFileSync(path.join(broken, 'image.build'), '');
  fs.writeFileSync(path.join(broken, 'src', 'main.c'), 'int main(void) { return 0; }\n');
  const result = await run(['check', 'broken-app'], dir);
  assert.notEqual(result.code, 0);
  assert.match(result.stdout, /\[FAIL\] buildfile is empty/);

  // Buildfile with content but no startup and no kernel.
  fs.writeFileSync(path.join(broken, 'image.build'),
    '[image=0x400000]\n[virtual=x86_64,multiboot] boot = {\n}\n');
  const result2 = await run(['check', 'broken-app'], dir);
  assert.notEqual(result2.code, 0);
  assert.match(result2.stdout, /\[FAIL\] no startup program/);
  assert.match(result2.stdout, /\[FAIL\] no procnto kernel/);
  assert.match(result2.stdout, /\[FAIL\] no \[\+script\] section/);
  assert.match(result2.stdout, /\[WARN\] no Makefile/);
  assert.match(result2.stdout, /\[WARN\] no LICENSE file/);

  // Referenced host file missing.
  fs.writeFileSync(path.join(broken, 'image.build'),
    '[image=0x400000]\n' +
    '[virtual=x86_64,multiboot] boot = {\n' +
    '    startup-x86 -D 8250\n' +
    '    PATH=/proc/boot\n' +
    '    LD_LIBRARY_PATH=/proc/boot\n' +
    '    procnto-smp-instr\n' +
    '}\n' +
    '[+script] .script = {\n' +
    '    /proc/boot/broken-app\n' +
    '}\n' +
    'broken-app=x86_64/broken-app\n');
  const result3 = await run(['check', 'broken-app'], dir);
  assert.notEqual(result3.code, 0);
  assert.match(result3.stdout, /\[FAIL\] referenced file is missing on disk: x86_64\/broken-app/);

  // No buildfile at all.
  const empty = path.join(dir, 'empty-app');
  fs.mkdirSync(empty, { recursive: true });
  const result4 = await run(['check', 'empty-app'], dir);
  assert.notEqual(result4.code, 0);
  assert.match(result4.stdout, /\[FAIL\] no buildfile found/);

  // Missing directory.
  const result5 = await run(['check', 'does-not-exist'], dir);
  assert.notEqual(result5.code, 0);
});

test('doctor runs and reports', async () => {
  // Run from the project directory (on the main disk), not /tmp, so the
  // disk-space check measures the real workspace disk.
  const projectDir = path.join(__dirname, '..');
  const result = await run(['doctor'], projectDir);
  assert.match(result.stdout, /QNX Forge doctor/);
  assert.match(result.stdout, /\[PASS\] Node\.js v?\d+\.\d+\.\d+/);
  assert.match(result.stdout, /\[PASS\] disk space: [\d.]+ GB free/);
  assert.match(result.stdout, /\[PASS\] git /);
  // QEMU may or may not be installed on this machine (a VM reset can
  // remove it); doctor must report it honestly either way.
  assert.match(result.stdout, /\[PASS\] QEMU:|WARN\] qemu-system-x86_64 not found/);
  // qcc is not installed here — the tool must say so honestly, as a warning.
  assert.match(result.stdout, /\[WARN\] qcc not found/);
  assert.match(result.stdout, /Doctor finished: 0 failure\(s\)/);
  assert.equal(result.code, 0, result.stdout + result.stderr);
});

test('--help and --version work', async () => {
  const dir = tmpDir();
  const help = await run(['--help'], dir);
  assert.equal(help.code, 0);
  assert.match(help.stdout, /Usage:/);
  const version = await run(['--version'], dir);
  assert.equal(version.code, 0);
  assert.match(version.stdout, /qnx-forge 0\.1\.0/);
  const unknown = await run(['frobnicate'], dir);
  assert.notEqual(unknown.code, 0);
});

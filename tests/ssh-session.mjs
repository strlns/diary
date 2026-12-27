import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { withSession } from '../bin/ssh-session.mjs';

// No SSH credentials or network required. Record the process arguments verbatim.
const tmp = mkdtempSync(join(tmpdir(), 'diary SSH test-'));
const path = process.env.PATH;
try {
  const log = join(tmp, 'calls');
  writeFileSync(
    join(tmp, 'ssh'),
    `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify(args)+'\\n');
if (args.includes('check') && args.includes('broken')) process.exit(1);
`,
    { mode: 0o700 },
  );
  process.env.PATH = tmp + ':' + path;
  const calls = () =>
    readFileSync(log, 'utf8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));
  const sockets = new Set();
  for (const fail of [false, true]) {
    const start = () =>
      withSession('test-host', (args) => {
        const socket = args
          .find((arg) => arg.startsWith('ControlPath='))
          .slice('ControlPath='.length);
        assert.equal(statSync(dirname(socket)).mode & 0o777, 0o700);
        assert.ok(!sockets.has(socket));
        sockets.add(socket);
        assert.ok(args.includes('BatchMode=yes') && args.includes('PreferredAuthentications=none'));
        assert.ok(args.includes('ControlMaster=no'));
        assert.ok(
          calls()
            .at(-2)
            .includes('ControlPath=' + socket),
        );
        if (fail) throw Error('transfer failed');
      });
    if (fail) assert.throws(start, /transfer failed/);
    else start();
    const [master, check, exit] = calls().slice(-3);
    for (const option of [
      'ControlMaster=yes',
      'ControlPersist=120',
      'AddKeysToAgent=no',
      'ForwardAgent=no',
    ]) {
      assert.ok(master.includes(option));
    }
    const socket = [...sockets].at(-1);
    assert.deepEqual(check, ['-S', socket, '-O', 'check', 'test-host']);
    assert.deepEqual(exit, ['-S', socket, '-O', 'exit', 'test-host']);
    assert.ok(!existsSync(dirname(socket)));
  }
  assert.throws(
    () => withSession('broken', () => assert.fail('Unexpected upload')),
    /nicht geteilt/,
  );
  assert.ok(calls().at(-1).includes('exit'));
  console.log('SSH session setup, isolation and cleanup OK');

  // A working control socket does not guarantee that the server runs commands.
  writeFileSync(
    join(tmp, 'ssh'),
    `#!/bin/sh
for last do :; done
case "$last" in
  test-host) exit 0 ;;
  'sh -s')
    case "$SCENARIO" in
      silent) exit 1 ;;
      dropped) exit 0 ;;
      normal) exec sh -s ;;
    esac ;;
  'echo diary-ssh-ok')
    test "$SCENARIO" = dropped || exit 1
    echo diary-ssh-ok ;;
  *) exit 99 ;;
esac
`,
  );
  const target = mkdtempSync('/tmp/diary-target-');
  try {
    function check(scenario, expected, status = 1) {
      const result = spawnSync(process.execPath, ['bin/deploy.mjs', '--check-target'], {
        encoding: 'utf8',
        env: {
          ...process.env,
          SCENARIO: scenario,
          DEPLOYMENT_SSH_HOST: 'test-host',
          DEPLOYMENT_URL: 'https://diary.example.org',
          DEPLOYMENT_PATH: target,
        },
      });
      assert.equal(result.status, status, result.stderr);
      assert.match(result.stdout + result.stderr, expected);
    }
    check('silent', /Auch ein einfacher SSH-Befehl scheitert/);
    check('dropped', /Ein einfacher SSH-Befehl funktioniert/);
    check('normal', /httpdocs fehlt/);
    mkdirSync(join(target, 'httpdocs'));
    check('normal', /Zielprüfung bestanden/, 0);
    assert.deepEqual(readdirSync(join(target, 'httpdocs')), []);
    console.log('Read-only target check and missing SSH confirmations OK');
  } finally {
    rmSync(target, { recursive: true, force: true });
  }
} finally {
  process.env.PATH = path;
  rmSync(tmp, { recursive: true, force: true });
}

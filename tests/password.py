"""Exercise the CLI without external tools, using a disposable account."""
import json
import os
import errno
import select
import shutil
import termios
import time
from pathlib import Path
import sqlite3
import subprocess
import tempfile


def run(action, lines, piped=True, success=True):
    args = ['php', '-d', 'disable_functions=exec,shell_exec,system,passthru,proc_open',
            '-d', 'ffi.enable=0', 'bin/console', 'user:' + action, 'testuser']
    if piped and action != 'delete':
        args.append('--stdin')
    result = subprocess.run(args, env=env, input=lines, capture_output=True, timeout=5)
    assert result.returncode == (0 if success else 1)
    assert b'password-test' not in result.stderr + result.stdout
    assert (b'Login-Passwort' in result.stderr) == (not piped and action != "delete")
    return result.stderr


def test_terminal_without_stty():
    php = shutil.which('php')
    if not any(os.access(path, os.X_OK) for path in ('/usr/bin/bash', '/bin/bash')):
        return
    with tempfile.TemporaryDirectory() as folder:
        owner, terminal = os.openpty()
        child = subprocess.Popen(
            [php, 'bin/console', 'user:add', 'terminaltest'],
            env=dict(os.environ, PATH=folder, DIARY_DATA_DIR=folder),
            stdin=terminal, stdout=terminal, stderr=terminal,
        )
        os.close(terminal)
        try:
            output = b''
            for prompt in (b'Login-Passwort', b'Wiederholen'):
                deadline = time.monotonic() + 5
                while prompt not in output or termios.tcgetattr(owner)[3] & termios.ECHO:
                    assert child.poll() is None and time.monotonic() < deadline, output
                    if select.select([owner], [], [], 0.02)[0]:
                        output += os.read(owner, 4096)
                os.write(owner, b'dummy-terminal-password\n')
            assert child.wait(timeout=5) == 0
            while select.select([owner], [], [], 0)[0]:
                try:
                    more = os.read(owner, 4096)
                    if not more:
                        break
                    output += more
                except OSError as error:
                    if error.errno != errno.EIO:
                        raise
                    break
            assert b'dummy-terminal-password' not in output
            assert termios.tcgetattr(owner)[3] & termios.ECHO
            with sqlite3.connect(folder + '/server.sqlite') as database:
                assert database.execute('SELECT username FROM users').fetchone() == ('terminaltest',)
        finally:
            if child.poll() is None:
                child.kill()
                child.wait()
            os.close(owner)


test_terminal_without_stty()


with tempfile.TemporaryDirectory() as folder:
    env = dict(os.environ, DIARY_DATA_DIR=folder)
    secret = b'password-test-only\n'
    assert b'Abbruch' in run('add', secret, success=False)
    run('add', secret + b'different-test\n', success=False)
    run('add', secret * 2)
    run('password', b'password-test-new\n' * 2, piped=True)
    db = sqlite3.connect(folder + '/server.sqlite')
    uid = db.execute('SELECT id FROM users').fetchone()[0]
    # Exercise both configured limits with synthetic session ages and no wall-clock waits.
    def session_state(idle, age, defaults=False, maximum=None):
        code = r"""
            require 'src/bootstrap.php';
            $db = new Diary\Storage();
            $hash = $db->query('SELECT password_hash FROM users WHERE id=?', [$argv[1]])->fetchColumn();
            $storage = new Symfony\Component\HttpFoundation\Session\Storage\NativeSessionStorage(
                ['name'=>'diary_session'], new Symfony\Component\HttpFoundation\Session\Storage\Handler\NativeFileSessionHandler(diary_storage().'/sessions'));
            $session = new Symfony\Component\HttpFoundation\Session\Session($storage);
            $session->replace(['user'=>['id'=>(int)$argv[1]], 'auth'=>hash('sha256',$hash),
                'csrf'=>'test', 'last_seen'=>time()-$argv[2], 'started'=>time()-$argv[3]]);
            $session->save();
            $_COOKIE['diary_session'] = $session->getId();
            $response = (new Diary\Controller\ApiController(diary_timeout('DIARY_LOGIN_IDLE_SECONDS'), '/'))(
                Symfony\Component\HttpFoundation\Request::create('/api/session', 'GET', [], $_COOKIE), 'session');
            echo $response->getContent();
        """
        settings = env.copy()
        for key in ('DIARY_LOGIN_IDLE_SECONDS', 'DIARY_LOGIN_MAX_SECONDS', 'DIARY_VAULT_IDLE_SECONDS'):
            settings.pop(key, None)
        if defaults:
            code += " if (diary_timeout('DIARY_VAULT_IDLE_SECONDS') !== 3600) exit(1);"
        else:
            settings.update(DIARY_LOGIN_IDLE_SECONDS='120', DIARY_LOGIN_MAX_SECONDS='600')
        if maximum is not None:
            settings['DIARY_LOGIN_MAX_SECONDS'] = str(maximum)
        raw = subprocess.check_output(['php','-r',code,str(uid),str(idle),str(age)], env=settings)
        return json.loads(raw)

    week = 7 * 86400
    assert week - 2 <= session_state(0, 0, defaults=True)['remainingSeconds'] <= week
    assert 58 <= session_state(week - 60, week - 60, defaults=True)['remainingSeconds'] <= 60
    assert session_state(1, week, defaults=True)['user'] is None
    assert 58 <= session_state(week, week, defaults=True, maximum=week + 60)['remainingSeconds'] <= 60
    assert 58 <= session_state(60, 300)['remainingSeconds'] <= 60
    assert 28 <= session_state(30, 570)['remainingSeconds'] <= 30
    assert session_state(121, 300)['user'] is None
    assert session_state(30, 601)['user'] is None
    images = Path(folder) / 'attachments' / str(uid)
    images.mkdir(parents=True)
    image = images / '11111111-1111-4111-8111-111111111111.bin'
    image.write_bytes(b'test')
    db.execute("INSERT INTO profiles VALUES (?,1,'{}')", (uid,))
    db.execute("INSERT INTO vaults VALUES (?, 1, X'01', 'test')", (uid,))
    db.commit()
    run('delete', b'other\n', success=False)
    assert db.execute('SELECT user_id FROM vaults').fetchone()[0] == uid
    assert image.exists()
    run('delete', b'testuser\n')
    assert not images.exists()
    assert not db.execute('SELECT * FROM profiles').fetchone()
    assert not db.execute('SELECT * FROM vaults').fetchone()
    run('add', secret * 2)
    assert db.execute('SELECT id FROM users').fetchone()[0] != uid
print('CLI, account deletion, ID isolation and configured login timeouts OK')

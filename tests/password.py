"""Exercise the CLI without external tools, using a disposable account."""
import json
import os
from pathlib import Path
import sqlite3
import subprocess
import tempfile


def run(action, lines, piped=False, success=True):
    args = ['php', '-d', 'disable_functions=exec,shell_exec,system,passthru,proc_open',
            '-d', 'ffi.enable=0', 'bin/user.php', action, 'testuser']
    if piped:
        args.append('--stdin')
    result = subprocess.run(args, env=env, input=lines, capture_output=True, timeout=5)
    assert result.returncode == (0 if success else 1)
    assert b'password-test' not in result.stderr + result.stdout
    assert (b'Login-Passwort' in result.stderr) == (not piped and action != "delete")
    return result.stderr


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
    def logged_in(idle, age):
        code = r"""
            require 'src/bootstrap.php';
            $db = new Diary\Storage();
            $hash = $db->query('SELECT password_hash FROM users WHERE id=?', [$argv[1]])->fetchColumn();
            session_save_path(diary_storage());
            session_start();
            $_SESSION = ['user'=>['id'=>(int)$argv[1]], 'auth'=>hash('sha256',$hash),
                'csrf'=>'test', 'last_seen'=>time()-$argv[2], 'started'=>time()-$argv[3]];
            (new Diary\Api($db, diary_timeout('DIARY_LOGIN_IDLE_SECONDS',7200),
                diary_timeout('DIARY_LOGIN_MAX_SECONDS',86400)))->handle('/api/session','GET');
        """
        raw = subprocess.check_output(['php','-r',code,str(uid),str(idle),str(age)],
            env=dict(env, DIARY_LOGIN_IDLE_SECONDS='120', DIARY_LOGIN_MAX_SECONDS='600'))
        return json.loads(raw)['user'] is not None

    assert logged_in(60, 300)
    assert not logged_in(121, 300)
    assert not logged_in(30, 601)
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

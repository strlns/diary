"""Exercise the CLI without external tools, using a disposable account."""
import os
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
    assert (b'Login-Passwort' in result.stderr) == (not piped)
    return result.stderr


with tempfile.TemporaryDirectory() as folder:
    env = dict(os.environ, DIARY_DATA_DIR=folder)
    secret = b'password-test-only\n'
    assert b'Abbruch' in run('add', secret, success=False)
    run('add', secret + b'different-test\n', success=False)
    run('add', secret * 2)
    run('password', b'password-test-new\n' * 2, piped=True)
print('CLI prompts, cancellation and password changes without exec or FFI OK')

"""Verify the actual terminal echo flag and output with a disposable CLI account."""
import os, pty, select, subprocess, tempfile, termios

def test_prompt(folder, disabled=False):
    master, slave = pty.openpty()
    env = dict(os.environ, DIARY_DATA_DIR=folder)
    env.pop('TERM', None)
    args = ['php'] + (['-d','disable_functions=exec'] if disabled else [])
    args += ['bin/user.php','add','testuser']
    proc = subprocess.Popen(args,stdin=slave,stdout=slave,stderr=slave,env=env)
    try:
        display = b''
        secret = b'password-test-only'
        def echo():
            return termios.tcgetattr(slave)[3] & termios.ECHO
        if not disabled:
            for marker in (b'Login-Passwort',b'Wiederholen'):
                while marker not in display:
                    assert select.select([master],[],[],3)[0], display
                    display += os.read(master,4096)
                assert not echo()
                os.write(master,secret+b'\n')
        assert proc.wait(timeout=5) == int(disabled)
        while select.select([master],[],[],0)[0]:
            display += os.read(master,4096)
        assert echo() and secret not in display
        if disabled:
            assert b'Login-Passwort' not in display and b'Abbruch' in display
    finally:
        if proc.poll() is None: proc.kill()
        os.close(slave)
        os.close(master)

with tempfile.TemporaryDirectory() as folder:
    test_prompt(folder,True)
    test_prompt(folder)
print('Terminal echo, restoration and missing exec OK')

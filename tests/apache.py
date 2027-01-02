"""Run the packaged app on loopback with temporary Apache and FPM configurations."""
import http.client
from http.cookies import SimpleCookie
import json
import os
from pathlib import Path
import socket
import ssl
import subprocess as sp
import tempfile
import time
from contextlib import contextmanager, ExitStack


@contextmanager
def server(command, ready):
    process = sp.Popen(command, cwd=root, start_new_session=True)
    try:
        for _ in range(100):
            if process.poll() is not None:
                raise RuntimeError(f'{command[0]} exited with {process.returncode}')
            if ready():
                break
            time.sleep(.05)
        else:
            raise TimeoutError(command[0])
        yield
    finally:
        if process.poll() is None:
            process.terminate()
            process.wait(timeout=10)


def listening():
    with socket.socket() as sock:
        return sock.connect_ex(('127.0.0.1', plain)) == 0


def request(port, path, status, headers=None, body=None):
    if port == plain:
        client = http.client.HTTPConnection('127.0.0.1', port, timeout=10)
    else:
        client = http.client.HTTPSConnection('127.0.0.1', port, context=context, timeout=10)
    try:
        client.request('POST' if body else 'GET', path, body, headers or {})
        response = client.getresponse()
        data = response.read()
        assert response.status == status, (path, response.status, status)
        return response.headers, data
    finally:
        client.close()


def cookie(headers, name, *, deleted=False):
    cookies = SimpleCookie()
    for header in headers.get_all('Set-Cookie', []):
        cookies.load(header)
    assert set(cookies) == {name}
    item = cookies[name]
    assert item['secure'] and item['httponly'] and item['samesite'].lower() == 'strict'
    assert item['path'] == '/' and not item['domain']
    if deleted:
        assert item['max-age'] == '0' and item['expires']
    else:
        assert item.value and not item['expires'] and not item['max-age']
    return item.OutputString(attrs=[])


def verify():
    api = '/diary/api/'
    headers, body = request(plain, api+'session', 403)
    assert b'HTTPS erforderlich' in body and 'Set-Cookie' not in headers
    headers, body = request(https, '/diary/', 200)
    assert 'max-age=31536000' in headers['Strict-Transport-Security']
    assert "frame-ancestors 'none'" in headers['Content-Security-Policy']
    assert b'data-vault-idle="3579"' in body
    assert headers['Referrer-Policy'] == 'no-referrer'
    release = sp.check_output(['php', home/'bin/console', 'system:release'], env=env).decode().strip()
    assert headers['X-Diary-Release'] == release and release.encode() in body
    headers, body = request(https, api+'session', 200)
    assert 'no-store' in headers['Cache-Control']
    challenge = cookie(headers, '__Host-diary_login')
    session = json.loads(body)
    assert session['user'] is None and challenge == '__Host-diary_login=' + session['csrf']
    assert 'diary_sub_session=' not in str(headers)
    assert not (data/'sessions').exists() and not (data/'server.sqlite').exists()
    sp.run(['php', home/'bin/console', 'user:add', 'tester', '--stdin'], env=env,
           input=b'local-test-password\n'*2, check=True, capture_output=True)
    assert (data/'server.sqlite').is_file()
    for path in ['/diary-app-data/var/server.sqlite', '/diary/var/server.sqlite',
                 '/diary-app-data/release.json', '/diary-app-data/vendor/autoload.php']:
        request(https, path, 404)
    auth = {'Cookie': challenge, 'X-CSRF-Token': session['csrf'], 'Content-Type': 'application/json'}
    login = json.dumps(dict(username='tester', password='local-test-password'))
    # Each restricted pool must serve PHP but reject its incompatible cookie policy.
    for port in [bad_domain, bad_path]:
        _, body = request(port, api+'session', 200, {'Cookie': challenge})
        assert json.loads(body) == session
        headers, body = request(port, api+'login', 500, auth, login)
        assert 'Serverfehler' in json.loads(body)['error']
        assert 'Set-Cookie' not in headers and not list(data.glob('sessions/sess_*'))
    headers, body = request(https, api+'login', 200, auth, login)
    name = '__Host-diary_sub_session'
    sid = cookie(headers, name)
    assert json.loads(body)['user']['username'] == 'tester'
    assert 603208 <= json.loads(body)['remainingSeconds'] <= 603210
    assert sid.split('=', 1)[1].encode() not in body
    csrf = json.loads(body)['csrf']
    auth = {'Cookie': sid, 'X-CSRF-Token': csrf, 'Content-Type': 'application/json'}
    request(https, api+'vault', 204, auth)
    legacy = sid.removeprefix('__Host-')
    request(https, api+'vault', 403, {**auth, 'Cookie': legacy})
    change = json.dumps(dict(old='local-test-password', next='changed-test-password'))
    headers, _ = request(https, api+'password', 200, auth, change)
    rotated = cookie(headers, name)
    assert rotated != sid
    request(https, api+'vault', 403, auth)
    auth['Cookie'] = rotated
    request(https, api+'vault', 204, auth)
    headers, _ = request(https, api+'logout', 200, auth, '{}')
    cookie(headers, name, deleted=True)
    request(https, api+'vault', 403, auth)


def configure():
    modules = Path(os.getenv('APACHE_MODULES', '/usr/libexec/apache2'))
    names = 'mpm_prefork unixd authz_core dir mime env rewrite headers socache_shmcb ssl proxy proxy_fcgi'
    apache = ''.join(f'LoadModule {name}_module "{modules}/mod_{name}.so"\n' for name in names.split())
    apache += f"""
ServerName localhost
DefaultRuntimeDir "{root}"
PidFile "{root}/httpd.pid"
ErrorLog "{root}/apache.log"
TypesConfig "{os.getenv('APACHE_MIME', '/etc/apache2/mime.types')}"
DocumentRoot "{web}"
<Directory "{web}">
    Require all granted
    Options FollowSymLinks
    AllowOverride All
</Directory>
"""
    fpm = f'[global]\nerror_log = {root}/fpm.log\n'
    for name in ['normal', 'domain', 'path']:
        fpm += f"""
[{name}]
listen = {root}/{name}.sock
pm = static
pm.max_children = 1
clear_env = yes
php_admin_value[open_basedir] = {web}:{home}
php_admin_flag[display_errors] = off
php_admin_flag[file_uploads] = off
"""
        if name == 'domain':
            fpm += 'php_admin_value[session.cookie_domain] = example.invalid\n'
        if name == 'path':
            fpm += 'php_admin_value[session.cookie_path] = /diary/\n'
    for port, pool in [(plain, 'normal'), (https, 'normal'), (bad_domain, 'domain'), (bad_path, 'path')]:
        protocol = 'http' if port == plain else 'https'
        apache += f'Listen 127.0.0.1:{port} {protocol}\n<VirtualHost 127.0.0.1:{port}>\n'
        if port != plain:
            apache += 'SSLEngine on\nSSLCertificateFile cert.pem\nSSLCertificateKeyFile key.pem\n'
        apache += f"""<Files "index.php">
    SetHandler "proxy:unix:{root}/{pool}.sock|fcgi://localhost/"
</Files>
</VirtualHost>
"""
    (root/'httpd.conf').write_text(apache)
    (root/'fpm.conf').write_text(fpm)


if not __debug__ or os.geteuid() == 0:
    raise SystemExit('Run as an ordinary user with Python assertions enabled.')
with tempfile.TemporaryDirectory(prefix='diary-', dir='/tmp') as tmp:
    root = Path(tmp).resolve()
    home, web = root/'diary-app-data', root/'httpdocs'
    data = home/'var'
    env = dict(os.environ, DIARY_DATA_DIR=str(data))
    sp.run(['node', '--input-type=module', '-e',
            "import {assemble} from './bin/build.mjs'; assemble(process.argv[1], 'dist/apache/diary-app-data/vendor');",
            root], check=True, env=dict(env, DIARY_VAULT_IDLE_SECONDS='3579', DIARY_LOGIN_MAX_SECONDS='603210'))
    sp.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
            '-subj', '/CN=localhost', '-addext', 'subjectAltName=IP:127.0.0.1,DNS:localhost',
            '-addext', 'basicConstraints=critical,CA:FALSE', '-keyout', 'key.pem', '-out', 'cert.pem'], cwd=root, check=True, stderr=sp.PIPE)
    context = ssl.create_default_context(cafile=str(root/'cert.pem'))
    # The macOS Apache LibreSSL build rejects newer ClientHello extensions.
    context.maximum_version = ssl.TLSVersion.TLSv1_2
    with ExitStack() as stack:
        sockets = [stack.enter_context(socket.socket()) for _ in range(4)]
        for sock in sockets:
            sock.bind(('127.0.0.1', 0))
        plain, https, bad_domain, bad_path = [sock.getsockname()[1] for sock in sockets]
        configure()
    try:
        with server(['php-fpm', '-F', '-y', root/'fpm.conf'], lambda: (root/'path.sock').exists()), \
             server([os.getenv('HTTPD', 'httpd'), '-X', '-d', root, '-f', root/'httpd.conf'], listening):
            verify()
    except Exception:
        for log in root.glob('*.log'):
            print(log.read_text()[-1500:])
        raise
    print('Apache HTTPS, FPM cookie policy, release, headers and private paths OK')

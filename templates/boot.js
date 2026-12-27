// Limit automatic focus zoom on iOS while preserving zoom controls elsewhere.
if (
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
) {
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) viewport.content += ', maximum-scale=1';
}

// A change notice for a trusted deployment, not an independent signature verifier.
const root = document.getElementById('app');
const { release, integrity } = root.dataset;
const key = 'diary.release.v1';
function start() {
  root.className = '';
  const script = document.createElement('script');
  script.type = 'module';
  script.src = './assets/app.js?v=' + release;
  script.integrity = integrity;
  script.onerror = () => {
    root.textContent = 'App konnte nicht geprüft oder geladen werden. Bitte neu laden.';
  };
  root.replaceChildren();
  document.head.append(script);
}
function accept() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        release,
        date: new Date().toLocaleDateString('de-DE', { dateStyle: 'medium' }),
      }),
    );
  } catch {
    alert('Die Freigabe lässt sich nur für diesen Aufruf übernehmen.');
  }
  start();
}
let previous;
try {
  previous = JSON.parse(localStorage.getItem(key) || 'null');
} catch {
  previous = {};
}
if (previous?.release === release) start();
else if (previous === null) accept();
else {
  const panel = document.createElement('section');
  panel.className = 'panel stack';
  const heading = document.createElement('h1');
  heading.textContent = previous.date
    ? 'Ist dir die Änderung gegenüber der Version vom ' + previous.date + ' bekannt?'
    : 'Gespeicherte Version nicht lesbar';
  const info = document.createElement('p');
  info.textContent =
    'Vergleiche den SHA-256-Wert mit einer unabhängig geprüften Kopie. Bei Unsicherheit abbrechen.';
  const hash = document.createElement('code');
  hash.textContent = release;
  const yes = document.createElement('button');
  yes.className = 'primary';
  yes.textContent = 'Ja, weiter';
  yes.onclick = accept;
  const no = document.createElement('button');
  no.textContent = 'Nein, abbrechen';
  no.onclick = () => {
    panel.textContent = 'Abgebrochen. Der Tresor bleibt gesperrt.';
  };
  panel.append(heading, info, hash, yes, no);
  root.className = 'release';
  root.replaceChildren(panel);
}

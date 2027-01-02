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
// The app bundle is unavailable until this release is accepted.
const languageKey = 'diary.language';
let german = false;
try {
  german = localStorage.getItem(languageKey) === 'de';
} catch {
  /* Use English. */
}
const l = (english, translation) => (german ? translation : english);
document.documentElement.lang = l('en', 'de');
function start() {
  root.className = '';
  const script = document.createElement('script');
  script.type = 'module';
  script.src = './assets/app.js?v=' + release;
  script.integrity = integrity;
  script.onerror = () => {
    root.textContent = l(
      'Could not verify or load the app. Reload the page.',
      'App konnte nicht geprüft oder geladen werden. Bitte neu laden.',
    );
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
        date: new Date().toLocaleDateString(document.documentElement.lang, { dateStyle: 'medium' }),
      }),
    );
  } catch {
    alert(
      l(
        'Approval only applies to this visit.',
        'Die Freigabe lässt sich nur für diesen Aufruf übernehmen.',
      ),
    );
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
  const picker = document.createElement('label');
  picker.className = 'language-picker';
  const label = document.createElement('span');
  const select = document.createElement('select');
  select.add(new Option('English', 'en'));
  select.add(new Option('Deutsch', 'de'));
  picker.append(label, select);
  const info = document.createElement('p');
  const hash = document.createElement('code');
  hash.textContent = release;
  const yes = document.createElement('button');
  yes.className = 'primary';
  yes.onclick = accept;
  const no = document.createElement('button');
  let cancelled = false;
  function refresh() {
    document.documentElement.lang = select.value = l('en', 'de');
    label.textContent = l('Language', 'Sprache');
    heading.textContent = previous.date
      ? l(
          'Do you recognize this change since the version dated ',
          'Ist dir die Änderung gegenüber der Version vom ',
        ) +
        previous.date +
        l('?', ' bekannt?')
      : l('Saved version unreadable', 'Gespeicherte Version nicht lesbar');
    info.textContent = cancelled
      ? l('Cancelled. Your vault remains locked.', 'Abgebrochen. Der Tresor bleibt gesperrt.')
      : l(
          'Compare this SHA-256 value with an independently verified copy. Cancel if unsure.',
          'Vergleiche den SHA-256-Wert mit einer unabhängig geprüften Kopie. Bei Unsicherheit abbrechen.',
        );
    yes.textContent = l('Yes, continue', 'Ja, weiter');
    no.textContent = l('No, cancel', 'Nein, abbrechen');
  }
  select.onchange = () => {
    german = select.value === 'de';
    try {
      localStorage.setItem(languageKey, select.value);
    } catch {
      /* Tab only. */
    }
    refresh();
  };
  no.onclick = () => {
    cancelled = true;
    panel.replaceChildren(picker, info);
    refresh();
  };
  refresh();
  panel.append(picker, heading, info, hash, yes, no);
  root.className = 'release';
  root.replaceChildren(panel);
}

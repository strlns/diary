import { useEffect, useState } from 'preact/hooks';

// A suspended home-screen app can resume without requesting the HTML again.
export function useUpdateAvailable() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const current = document.getElementById('app')!.dataset.release;
    let checking = false;
    async function check() {
      if (document.hidden || checking) return;
      checking = true;
      try {
        const response = await fetch('./', {
          method: 'HEAD',
          cache: 'no-store',
          redirect: 'error',
          signal: AbortSignal.timeout(10000),
        });
        const release = response.headers.get('X-Diary-Release');
        if (response.ok && release && /^[a-f0-9]{64}$/.test(release)) {
          setAvailable(release !== current);
        }
      } catch {
        // A failed check must not interrupt editing or local recovery.
      } finally {
        checking = false;
      }
    }
    function restored(event: PageTransitionEvent) {
      if (event.persisted) void check();
    }
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', restored);
    window.addEventListener('online', check);
    return () => {
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', restored);
      window.removeEventListener('online', check);
    };
  }, []);
  return available;
}

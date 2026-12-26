/* קול הלשון: קישור כל שיעור ב"עדכונים אחרונים בקול הלשון" בסקירה לעמוד השיעור באתר קול הלשון */
(() => {
  'use strict';
  const KH = 'https://www.kolhalashon.com/he/regularSite/playShiur/';
  const khUrl = (x) => (x && (x.url || (x.id ? KH + encodeURIComponent(x.id) : ''))) || '';
  let pending = null;
  const getLatest = () => {
    if (!pending) {
      pending = fetch('data/live.json', { cache: 'no-store' })
        .then((r) => r.json())
        .then((j) => (j && j.sources && j.sources.kolhalashon && j.sources.kolhalashon.latest) || [])
        .catch(() => []);
    }
    return pending;
  };
  const fix = () => {
    const view = document.getElementById('view-overview');
    if (!view || view.hidden) return;
    const card = Array.from(view.querySelectorAll('.src-card')).find((c) => {
      const h = c.querySelector('h3');
      return h && h.textContent.includes('קול הלשון');
    });
    if (!card) return;
    const rows = Array.from(card.querySelectorAll('.feed-row'));
    if (!rows.length) return;
    getLatest().then((list) => {
      rows.forEach((row, i) => {
        const a = row.querySelector('a');
        const item = list[i];
        if (!a || !item) return;
        const href = khUrl(item);
        if (href && a.getAttribute('href') !== href) {
          a.setAttribute('href', href);
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener noreferrer');
        }
      });
    });
  };
  const start = () => {
    fix();
    const view = document.getElementById('view-overview');
    if (!view) return;
    new MutationObserver(() => fix()).observe(view, { childList: true, subtree: true });
    window.addEventListener('hashchange', fix);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* לוח הזמנים מתעדכן אוטומטית מיוטיוב: להציג "מאומת מול יוטיוב" בלי תאריך קבוע */
(() => {
  'use strict';
  const TXT = 'מאומת מול יוטיוב';
  let t = 0;
  const fix = () => {
    document.querySelectorAll('#schedBody .sday-src').forEach((el) => {
      const s = (el.textContent || '').trim();
      if (s.indexOf(TXT) === 0 && s !== TXT) el.textContent = TXT;
    });
  };
  const schedule = () => {
    if (t) return;
    t = setTimeout(() => { t = 0; fix(); }, 60);
  };
  const start = () => {
    fix();
    if (typeof MutationObserver !== 'undefined') {
      try { new MutationObserver(schedule).observe(document.getElementById('main') || document.body, { childList: true, subtree: true }); } catch (_) {}
    }
    window.addEventListener('hashchange', schedule);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

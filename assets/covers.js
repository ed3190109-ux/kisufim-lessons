/* כיסופים · עטיפות: לכל שיעור מתוזמן — יש עטיפה או משולש אזהרה "להעלות עטיפה"
   המקור: data/covers.json (נבנה מתיקיות העטיפות בדרייב: בערגיר ועני 1–33).
   אין דרך לדעת מיוטיוב אם על הסרטון הועלתה תמונה מותאמת (ולוודאי לא לסרטון פרטי שטרם עלה),
   ולכן ההשוואה נעשית מול רשימת העטיפות שקיימות בסדרה. סדרה בלי מעקב = "אין מעקב עטיפות". */
(() => {
  'use strict';

  const URL_COVERS = 'data/covers.json';
  const URL_SCHED = 'data/scheduled.json';
  const ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  const ICON_WARN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.3 20.5h19.4z"/><path d="M12 10.2v4.4"/><path d="M12 17.4v.2"/></svg>';
  const ICON_IMG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 17 5-4.5 8 7 3-2.5 4 3.5"/></svg>';

  const C = { covers: null, sched: null, ready: false, failed: false, timer: 0 };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function normName(s) {
    return String(s || '')
      .replace(/[\u0591-\u05C7]/g, '')
      .replace(/["'`״׳’‘“”]/g, '')
      .replace(/[\s\-–—_.,:·|/\\()]+/g, '')
      .toLowerCase();
  }
  function numOf(v) {
    const m = /^(\d{1,3})$/.exec(String(v == null ? '' : v).trim());
    return m ? +m[1] : null;
  }
  function findSeries(series) {
    const arr = (C.covers && C.covers.series) || [];
    const n = normName(series);
    if (!n) return null;
    for (const s of arr) {
      const names = [s.name].concat(s.aliases || []);
      for (const a of names) {
        const an = normName(a);
        if (!an) continue;
        if (an === n || (an.length >= 6 && (n.indexOf(an) >= 0 || an.indexOf(n) >= 0))) return s;
      }
    }
    return null;
  }
  /* yes | no | unknown */
  function coverState(series, num) {
    const s = findSeries(series);
    const n = numOf(num);
    if (!s || s.known === false) return { state: 'unknown', series: s || null };
    if (n == null) return { state: 'unknown', series: s };
    const nums = Array.isArray(s.nums) ? s.nums.map(Number) : [];
    return { state: nums.indexOf(n) >= 0 ? 'yes' : 'no', series: s, num: n };
  }
  function badgeHtml(series, num, compact) {
    const st = coverState(series, num);
    if (st.state === 'yes') {
      return '<span class="cv-badge is-ok" title="יש עטיפה (לפי ' + esc(st.series && st.series.name) + ')">' + ICON_CHECK + 'עטיפה ✓</span>';
    }
    if (st.state === 'no') {
      return '<span class="cv-badge is-miss" role="status" title="לשיעור ' + esc(st.num) + ' אין עדיין עטיפה בתיקיית העטיפות">' + ICON_WARN + 'להעלות עטיפה</span>';
    }
    if (compact) return '';
    return '<span class="cv-badge is-unk" title="אין רשימת עטיפות לסדרה הזו">אין מעקב עטיפות</span>';
  }

  /* ---------- שליפת נתונים ---------- */
  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  }
  let loading = null;
  function load() {
    if (loading) return loading;
    loading = Promise.all([fetchJson(URL_COVERS), fetchJson(URL_SCHED)]).then(([cov, sch]) => {
      C.covers = cov || { series: [] };
      C.sched = sch || null;
      C.ready = true;
      C.failed = !cov;
      decorate();
    }).catch(() => { C.failed = true; });
    return loading;
  }

  /* ---------- מקורות השיעורים ---------- */
  function liveSched() {
    const g = window.__kisGoogle && window.__kisGoogle.state;
    return g && Array.isArray(g.sched) ? g.sched : null;
  }
  function staticDay(date) {
    const d = C.sched && Array.isArray(C.sched.days) ? C.sched.days.find((x) => x && x.date === date) : null;
    return d || null;
  }
  function lessonAt(dayIso, li) {
    const day = staticDay(dayIso);
    const l = day && Array.isArray(day.lessons) ? day.lessons[Number(li) || 0] : null;
    if (!l) return null;
    const slot = ((C.sched && C.sched.weekly) || []).find((w) => w.key === day.slot) || null;
    return { series: l.series || (slot && slot.series) || '', num: l.num || '', title: l.title || '' };
  }

  /* ---------- קישוט הכרטיסים ---------- */
  function put(el, html, sig) {
    if (!el) return;
    if (el.dataset.cv === sig) return;
    el.dataset.cv = sig;
    el.insertAdjacentHTML('beforeend', html);
  }
  function decorateLive() {
    const live = liveSched();
    if (!live) return;
    const byId = {};
    for (const v of live) byId[v.id] = v;
    document.querySelectorAll('.g-live .g-lesson[data-vid]').forEach((li) => {
      const v = byId[li.getAttribute('data-vid')];
      if (!v) return;
      const series = v.series || '', num = v.num || '';
      const meta = li.querySelector('.g-l-meta');
      if (!meta) return;
      if (meta.dataset.cv === series + '|' + num) return;
      meta.dataset.cv = series + '|' + num;
      const st = coverState(series, num);
      if (st.state === 'unknown' && !series) return;
      meta.insertAdjacentHTML('afterbegin', badgeHtml(series, num));
    });
    const hero = document.querySelector('.g-live .g-next');
    if (hero && live[0]) {
      put(hero, badgeHtml(live[0].series || '', live[0].num || ''), 'hero|' + (live[0].series || '') + '|' + (live[0].num || ''));
    }
  }
  function decorateStatic() {
    if (!C.sched) return;
    document.querySelectorAll('.sless[data-day][data-li]').forEach((row) => {
      const l = lessonAt(row.getAttribute('data-day'), row.getAttribute('data-li'));
      if (!l || !l.series) return;
      const sig = (l.series || '') + '|' + (l.num || '') + '|' + (l.title || '');
      if (row.dataset.cv === sig) return;
      row.dataset.cv = sig;
      const placeholder = !l.num && (!l.title || l.title === 'שיעור שבועי');
      const go = row.querySelector('.sless-go');
      const html = badgeHtml(l.series, l.num, placeholder);
      if (!html) return;
      if (go && go.parentNode === row) go.insertAdjacentHTML('beforebegin', html);
      else row.insertAdjacentHTML('beforeend', html);
    });
    document.querySelectorAll('.sched-next[data-day][data-li]').forEach((card) => {
      const l = lessonAt(card.getAttribute('data-day'), card.getAttribute('data-li'));
      if (!l || !l.series) return;
      const sig = (l.series || '') + '|' + (l.num || '') + '|' + (l.title || '');
      if (card.dataset.cv === sig) return;
      card.dataset.cv = sig;
      const placeholder = !l.num && (!l.title || l.title === 'שיעור שבועי');
      const html = badgeHtml(l.series, l.num, placeholder);
      if (!html) return;
      const tags = card.querySelector('.sn-tags');
      if (tags) tags.insertAdjacentHTML('beforeend', html);
      else card.insertAdjacentHTML('beforeend', html);
    });
  }
  function decorateDetail() {
    const sheet = document.querySelector('.ld-sheet');
    if (!sheet) return;
    const plats = sheet.querySelector('.ld-plats');
    if (!plats || plats.querySelector('.cv-row')) return;
    const seriesEl = sheet.querySelector('.ld-series');
    const badge = sheet.querySelector('.ld-badge b');
    const titleEl = sheet.querySelector('.ld-title');
    const seriesTxt = seriesEl ? String(seriesEl.textContent || '').split('·')[0].trim() : String((titleEl && titleEl.textContent) || '');
    const numTxt = String((badge && badge.textContent) || '').trim();
    if (!seriesTxt) return;
    const st = coverState(seriesTxt, numTxt);
    let cls = 'is-unk', stat = 'אין מעקב עטיפות לסדרה הזו', small = '';
    if (st.state === 'yes') { cls = 'is-ok'; stat = 'יש עטיפה'; small = 'לפי תיקיית העטיפות בדרייב'; }
    else if (st.state === 'no') {
      cls = 'is-miss';
      stat = 'אין עטיפה — להעלות עטיפה';
      small = st.series && st.series.folder ? 'תיקיית העטיפות: <a href="' + esc(st.series.folder) + '" target="_blank" rel="noopener">פתח בדרייב</a>' : '';
    }
    const html = '<div class="ld-plat cv-row ' + cls + '" data-p="cover">' +
      '<span class="ld-pico" aria-hidden="true">' + ICON_IMG + '</span>' +
      '<div class="ld-pmain"><b>עטיפה</b><span class="ld-pstat">' + (cls === 'is-miss' ? ICON_WARN : ICON_CHECK) + esc(stat) + '</span>' +
      (small ? '<small>' + small + '</small>' : '') +
      '</div></div>';
    plats.insertAdjacentHTML('beforeend', html);
  }
  function decorate() {
    try { decorateLive(); } catch (_) {}
    try { decorateStatic(); } catch (_) {}
    try { decorateDetail(); } catch (_) {}
  }
  function schedule() {
    if (C.timer) return;
    C.timer = setTimeout(() => { C.timer = 0; decorate(); }, 120);
  }

  function init() {
    load();
    const root = document.getElementById('main') || document.body;
    if (typeof MutationObserver !== 'undefined' && root) {
      const mo = new MutationObserver(() => schedule());
      mo.observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', () => schedule());
    setInterval(() => { if (C.ready) decorate(); }, 2500);
  }

  window.__kisCovers = {
    state: C, load, decorate, coverState, findSeries, normName, badgeHtml,
    _setData: (cov, sch) => { C.covers = cov; C.sched = sch; C.ready = true; decorate(); },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

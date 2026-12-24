/* כיסופים · שם הסדרה יחד עם מספר השיעור — שכבה מעל google.js ו-detail.js:
   - משלימה שם סדרה ומספר שיעור מכתובת הכותרת האמיתית ביוטיוב ("... | מעשה מבערגיר ועני 34 (בני ברק) | הרב ...")
   - מציגה את שם הסדרה בולט עם המספר בכרטיס "המתוזמן הבא", בשורות הלוח החי ובגיליון השיעור
   הלוח השמור (sched.js) כבר מציג אותם ישירות. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const PLACES = ['ירושלים', 'בני ברק', 'בית שמש', 'רמת גן', 'צפת', 'טבריה', 'אלעד', 'ביתר', 'זום', 'מצפה שמש', 'הר היעלה', 'חוות הנמורה', 'אשדוד', 'פתח תקווה', 'תל אביב', 'חיפה', 'מודיעין'];

  const norm = (s) => String(s || '')
    .replace(/[״׳"'`’“”]/g, '')
    .replace(/[()\[\]{}|｜,.;:!?\-–—_\n\r\t]/g, ' ')
    .replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ')
    .replace(/\s+/g, ' ').trim().toLowerCase();

  const fixQuotes = (s) => String(s || '')
    .replace(/([\u0590-\u05FF])"([\u0590-\u05FF])/g, '$1״$2')
    .replace(/([\u0590-\u05FF])'([\u0590-\u05FF])/g, '$1׳$2')
    .replace(/([\u0590-\u05FF])"(?=\s|$|[)\]. ,:;])/g, '$1״')
    .replace(/([\u0590-\u05FF])'(?=\s|$|[)\]. ,:;])/g, '$1׳');


  /* "ליקוטי מוהר״ן - תורה קי״ב" / "סיפורי מעשיות - מעשה י׳ מבערגיר ועני" / "מעשה מבערגיר ועני" → סדרה + תת-כותרת */
  function splitSeries(left) {
    const raw = String(left || '').replace(/\s+/g, ' ').trim();
    const isNew = /^סדרה חדשה/.test(raw);
    const t = raw.replace(/^סדרה חדשה[!]?\s*/, '').trim();
    const parts = t.split(/\s+[-–—]\s+/).map((x) => x.trim()).filter(Boolean);
    if (parts.length === 1) return { series: t, sub: isNew ? 'סדרה חדשה' : '' };
    const last = parts[parts.length - 1];
    const mm = /^מעשה\s+([\u0590-\u05FF"׳״']{1,3})\s+(מ.+)$/.exec(last);
    if (mm) {
      const sub = parts.slice(0, -1).concat(['מעשה ' + mm[1]]).join(' · ');
      return { series: fixQuotes(('מעשה ' + mm[2]).trim()), sub };
    }
    const rest = parts.slice(1);
    if (isNew) rest.push('סדרה חדשה');
    return { series: fixQuotes(parts[0]), sub: rest.join(' · ') };
  }

  /* כתובת מלאה של סרטון מתוזמן → { series, num, sub, topic, place } */
  function parseLiveTitle(raw) {
    const full = fixQuotes(String(raw || '').replace(/\s+/g, ' ').trim());
    const placeRx = new RegExp('\\((' + PLACES.join('|') + ')[^)]*\\)');
    const pm = placeRx.exec(full);
    const place = pm ? pm[1] : '';
    const clean = (s) => s.replace(placeRx, ' ').replace(/\{\s*\d{1,3}\s*\}/g, ' ').replace(/\s+/g, ' ').replace(/^[\s\-–—|]+|[\s\-–—|]+$/g, '').trim();
    const rawSegs = full.split(/\s*[|｜]\s*/).map((s) => s.trim()).filter(Boolean)
      .filter((s) => !/גבירצמן/.test(s) && !/Gvirtzman/i.test(s) && !/^פשוט לחיות עם השם/.test(s))
      .map(clean).filter(Boolean);
    // "תורה סב 03 - תרומתו החשובה..." → צד שמאל עם המספר, צד ימין הוא הנושא
    const segs = [];
    for (const sg of rawSegs) {
      const m = /^(.{2,60}?)\s+[-–—]\s+(.+)$/.exec(sg);
      if (m && /\d{1,3}\s*$/.test(m[1]) && !/\d{1,3}\s*$/.test(m[2])) { segs.push(m[1].trim()); segs.push(m[2].trim()); }
      else segs.push(sg);
    }

    let series = '', num = '', sub = '', numSeg = '';
    for (const seg of segs) {
      if (series) break;
      const m = /^(.*?)[\s\-–—]*#?\s*(\d{1,3})$/.exec(seg);
      if (!m) continue;
      const left = m[1].replace(/[\s\-–—]+$/, '').trim();
      if (left.length < 2) continue;
      const sp = splitSeries(left);
      if (!sp.series) continue;
      series = sp.series; sub = sp.sub; num = m[2]; numSeg = seg;
    }
    if (!series) {
      for (const seg of segs) {
        if (/משיחות הר|^שיחות הר/.test(seg)) { series = 'שיחות הר״ן'; numSeg = seg; break; }
      }
    }
    let topic = '';
    const used = new Set([norm(series), norm(sub)].filter(Boolean));
    const others = segs.filter((s) => {
      if (s === numSeg) return false;
      const n = norm(s);
      if (!n || used.has(n)) return false;
      if (/^סדרה חדשה/.test(s)) return false;
      if (series && n.indexOf(norm(series)) === 0 && n.length <= norm(series).length + 4) return false;
      return true;
    });
    if (others.length) topic = others.slice().sort((a, b) => b.length - a.length)[0];
    return { series, num, sub: fixQuotes(sub), topic, place };
  }

  function seriesLineOf(v) {
    const bits = [];
    if (v && v.series) bits.push(String(v.series).trim());
    if (v && v.num) bits.push('שיעור ' + String(v.num).trim());
    return bits.filter(Boolean).join(' · ');
  }

  function gState() { return (window.__kisGoogle && window.__kisGoogle.state) || null; }

  /* ==== 1. נתוני הלוח החי: להשלים סדרה/מספר/כותרת מן הכותרת האמיתית ==== */
  function fixLiveData() {
    const g = gState();
    if (!g || !Array.isArray(g.sched) || !g.sched.length) return false;
    let changed = false;
    g.sched.forEach((v) => {
      if (v.__sf) return;
      const p = parseLiveTitle(v.raw || v.title || '');
      if (p.series && v.series !== p.series) { v.series = p.series; changed = true; }
      if (p.num && String(v.num || '') !== String(p.num)) { v.num = p.num; changed = true; }
      if (p.sub !== undefined) v.sub = p.sub;
      if (p.place) v.place = p.place;
      if (p.topic) v.title = p.topic;
      v.__sf = 1;
      changed = true;
    });
    return changed;
  }

  /* ==== 2. כרטיס "המתוזמן הבא" בלוח החי ==== */
  function enhanceNext() {
    const card = $('.g-next');
    if (!card || card.dataset.sfix === '1') return;
    const g = gState();
    const list = (g && g.sched) || [];
    if (!list.length) return;
    const titleEl = card.querySelector('.g-next-title');
    if (!titleEl) return;
    const titleTxt = titleEl.textContent.trim();
    const v = list.find((x) => String(x.title || '').trim() === titleTxt) || list[0];
    const line = seriesLineOf(v);
    if (line) {
      const p = document.createElement('p');
      p.className = 'g-next-series';
      p.innerHTML = (v.series ? '<b>' + esc(v.series) + '</b>' : '') + (v.num ? '<span class="g-num-pill">שיעור ' + esc(v.num) + '</span>' : '');
      titleEl.parentNode.insertBefore(p, titleEl);
    }
    const subEl = card.querySelector('.g-next-sub');
    if (subEl) {
      const durEl = subEl.querySelector('.g-dur');
      const bits = [];
      if (v.sub) bits.push(esc(v.sub));
      if (v.place) bits.push(esc(v.place));
      if (durEl) bits.push(durEl.outerHTML);
      if (bits.length) subEl.innerHTML = bits.join(' · ');
      else subEl.remove();
    }
    card.dataset.sfix = '1';
  }

  /* ==== 3. שורות השיעורים בלוח החי ==== */
  function enhanceRows() {
    const g = gState();
    const list = (g && g.sched) || [];
    if (!list.length) return;
    const byId = {};
    list.forEach((v) => { byId[v.id] = v; });
    $$('#schedBody .g-lesson[data-vid]').forEach((el) => {
      if (el.dataset.sfix === '1') return;
      const v = byId[el.dataset.vid];
      if (!v) return;
      const main = el.querySelector('.g-l-main');
      if (!main) return;
      const titleEl = main.querySelector('.g-l-title');
      const subEl = main.querySelector('.g-l-sub');
      if (v.num) {
        const b = document.createElement('span');
        b.className = 'g-l-num';
        b.textContent = v.num;
        el.insertBefore(b, main);
      }
      const line = seriesLineOf(v);
      if (line) {
        const s = document.createElement('span');
        s.className = 'g-l-series';
        s.textContent = line;
        main.insertBefore(s, titleEl || main.firstChild);
      }
      if (subEl) {
        const bits = [];
        if (v.sub) bits.push(v.sub);
        if (v.place) bits.push(v.place);
        if (bits.length) subEl.textContent = bits.join(' · ');
        else subEl.remove();
      }
      el.dataset.sfix = '1';
    });
  }

  /* ==== 4. גיליון השיעור ==== */
  function cleanSheetSeries(txt) {
    let t = String(txt || '').trim();
    const isNew = /^סדרה חדשה/.test(t);
    if (isNew) t = t.replace(/^סדרה חדשה[!]?\s*/, '').trim();
    if (t.includes('·')) {
      const i = t.indexOf('·');
      return { series: fixQuotes(t.slice(0, i).trim()), sub: fixQuotes(t.slice(i + 1).trim()) };
    }
    if (/\s[-–—]\s/.test(t)) {
      const sp = splitSeries(t);
      const sub = [sp.sub, isNew && !/סדרה חדשה/.test(sp.sub) ? 'סדרה חדשה' : ''].filter(Boolean).join(' · ');
      return { series: sp.series, sub: fixQuotes(sub) };
    }
    return { series: fixQuotes(t), sub: isNew ? 'סדרה חדשה' : '' };
  }
  function enhanceSheet() {
    const body = document.querySelector('#ldBody');
    if (!body) return;
    const seriesEl = body.querySelector('.ld-series');
    if (!seriesEl || seriesEl.dataset.sfix === '1') return;
    seriesEl.dataset.sfix = '1';
    const badgeB = body.querySelector('.ld-badge b');
    const num = badgeB ? badgeB.textContent.trim() : '';
    const isNum = /^\d{1,3}$/.test(num);
    const p = cleanSheetSeries(seriesEl.textContent);
    if (!p.series) return;
    seriesEl.innerHTML = '<b>' + esc(p.series) + '</b>' + (isNum ? ' · שיעור ' + esc(num) : '') + (p.sub ? ' · ' + esc(p.sub) : '');
    seriesEl.classList.add('ld-series-strong');
  }

  /* ==== הפעלה ==== */
  let timer = 0;
  let busy = false;
  function tick() {
    if (busy) return;
    busy = true;
    try {
      let changed = false;
      try { changed = fixLiveData(); } catch (_) {}
      if (changed) {
        const body = document.querySelector('#schedBody');
        if (body) body.dataset.gSig = '';
        try { const K = window.__kisGoogle; if (K && K._sync) K._sync(); } catch (_) {}
      }
      try { enhanceNext(); } catch (_) {}
      try { enhanceRows(); } catch (_) {}
      try { enhanceSheet(); } catch (_) {}
    } finally { busy = false; }
  }
  function schedule() {
    if (timer) return;
    timer = setTimeout(() => { timer = 0; tick(); }, 90);
  }

  function start() {
    tick();
    setInterval(tick, 900);
    if (typeof MutationObserver !== 'undefined') {
      try {
        const mo = new MutationObserver(schedule);
        mo.observe(document.documentElement, { childList: true, subtree: true });
      } catch (_) {}
    }
    window.addEventListener('hashchange', schedule);
  }

  window.__kisSeries = { parseLiveTitle, splitSeries, seriesLineOf, cleanSheetSeries, tick };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

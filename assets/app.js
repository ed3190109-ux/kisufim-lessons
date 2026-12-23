/* כיסופים · ניהול שיעורים — לוגיקת האתר (ללא תלות חיצונית) */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('he-IL');
  const num = (n) => (n == null || Number.isNaN(Number(n)) ? '—' : nf.format(Number(n)));

  const ICONS = {
    overview: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.7 12 3l9 7.7V20a1.5 1.5 0 0 1-1.5 1.5H15v-6.3H9v6.3H4.5A1.5 1.5 0 0 1 3 20z"/></svg>',
    week: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3.5"/><path d="M8 3v4M16 3v4M3 10h18M8.5 14.5h2M13.5 14.5h2M8.5 18h2"/></svg>',
    lessons: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    gaps: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3l1.7 4.6L17 9.3l-4.3 1.7L11 15.6l-1.7-4.6L5 9.3l4.3-1.7z"/><path d="M18.5 14.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3.5"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.7 12 4.7 12 4.7s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8z"/><path d="m10 15 5-3-5-3z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 10.5c2.5-.8 5.2-.5 7.5 1M8.5 13.5c2-.6 4.2-.4 6 .8M9 16.2c1.5-.4 3-.3 4.4.5"/></svg>',
    kol: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    layers: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.6 2.6L16 9.5"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    chevL: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 14.5A8.5 8.5 0 0 1 9.5 3 8.5 8.5 0 1 0 21 14.5z"/></svg>',
    filter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
    install: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 7v6M9.5 10.5 12 13l2.5-2.5M10.5 18.5h3"/></svg>',
  };

  const REASON = {
    'אין סיבה': { label: 'מוכן להעלאה', tone: 'ready' },
    'כבר עלה': { label: 'כבר עלה', tone: 'done' },
    'יש דומה': { label: 'יש דומה', tone: 'gold' },
    'בלי שם': { label: 'בלי כותרת', tone: 'warn' },
    'סדרה מוסתרת': { label: 'סדרה מוסתרת', tone: '' },
    'מוסתר': { label: 'מוסתר', tone: '' },
    'רק אודיו': { label: 'רק אודיו', tone: '' },
    'השלמה': { label: 'להשלמה', tone: 'warn' },
    'חבל לא להעלות': { label: 'לא להעלות', tone: 'bad' },
    'חלקים': { label: 'מחולק לחלקים', tone: 'warn' },
    'כמה מקומות': { label: 'כמה מקומות', tone: '' },
    'תקלה': { label: 'תקלה', tone: 'bad' },
    'כפול': { label: 'כפול', tone: 'bad' },
    'קצר': { label: 'קצר', tone: 'warn' },
    'מסירה אחרת': { label: 'מסירה אחרת', tone: '' },
  };
  const reasonInfo = (r) => REASON[r] || { label: r || 'לא ידוע', tone: '' };

  const SET_TONE = (s) => {
    if (!s) return '';
    if (s.startsWith('עלה כולו')) return 'done';
    if (s.startsWith('עלה בחלקו')) return 'warn';
    if (s.startsWith('סט שלם')) return 'ready';
    if (s.startsWith('שיעורים בודדים')) return 'gold';
    return '';
  };

  const VIEWS = ['overview', 'week', 'lessons', 'gaps', 'settings'];
  const emptyFilters = () => ({ q: '', cat: '', series: '', reason: '', place: '', len: '', media: '', yt: '', sp: '', quick: '', setStatus: '' });

  const S = {
    data: null,
    view: 'overview',
    lessonMode: 'table',
    limit: 60,
    seriesLimit: 48,
    gapsYtQ: '',
    filtersOpen: null,
    highlight: null,
    installPrompt: null,
    f: emptyFilters(),
    sort: { key: 'series', dir: 1 },
  };

  /* ================= pure logic (no DOM) ================= */
  /* @pure:start */
  const PURE = (() => {
    const WEEK_CAPACITY = 2;
    const UNKNOWN_SERIES = 'לא זוהתה התורה';
    const COVERS = {
      'ליקוטי מוהר"ן – תורות': ['#0c4a33', '#17855a'],
      'סיפורי מעשיות': ['#0f5361', '#1a8196'],
      'שאר ספרי רבינו': ['#4a5a1e', '#74892f'],
      'נושאים': ['#134f68', '#1e7f9e'],
      'מועדים והילולות': ['#8a5a12', '#bb8222'],
      'פרשת השבוע': ['#2a6a3e', '#49955b'],
    };
    const FALLBACK = ['#123f30', '#1d7a54'];

    function coverFor(cat) {
      const c = COVERS[cat] || FALLBACK;
      return `--c1:${c[0]};--c2:${c[1]}`;
    }
    function groupKey(r) {
      if (r.series === UNKNOWN_SERIES && r.sub) return 'sub:' + r.sub;
      return r.series + (r.sub ? ' · ' + r.sub : '');
    }
    function groupLabel(r) {
      if (r.series === UNKNOWN_SERIES && r.sub) return r.sub;
      return r.series + (r.sub ? ' · ' + r.sub : '');
    }
    function titleParts(r, groupName) {
      const raw = String(r.title || '').trim();
      const segs = raw.split('|').map((s) => s.trim()).filter(Boolean)
        .filter((s) => !/גבירצמן/.test(s) && !/^הרב\s/.test(s));
      if (segs.length >= 2) return { topic: segs[0], rest: segs.slice(1).join(' · ') };
      if (segs.length === 1) {
        const only = segs[0];
        const gn = groupName || '';
        if (gn && (only.indexOf(gn) !== -1 || (r.series && only.indexOf(r.series) !== -1))) return { topic: '', rest: only };
        return { topic: only, rest: '' };
      }
      return { topic: '', rest: '' };
    }
    function cardText(row, group) {
      const tt = titleParts(row, group.name);
      const bits = [];
      if (tt.topic) {
        bits.push(group.name);
        if (row.num) bits.push('שיעור ' + row.num);
        if (row.sub && group.name.indexOf(row.sub) === -1) bits.push(row.sub);
        return { title: tt.topic, sub: bits.filter(Boolean).join(' · ') };
      }
      if (row.num) bits.push('שיעור ' + row.num);
      bits.push(group.name);
      if (row.sub && group.name.indexOf(row.sub) === -1) bits.push(row.sub);
      return { title: tt.rest || group.name, sub: bits.filter(Boolean).join(' · ') };
    }
    function buildQueue(rows, sets) {
      const setByKey = new Map();
      (sets || []).forEach((s) => {
        const k = groupKey({ series: s.name, sub: s.sub || '' });
        if (!setByKey.has(k)) setByKey.set(k, s);
      });
      const byKey = new Map();
      rows.forEach((r) => {
        const k = groupKey(r);
        let g = byKey.get(k);
        if (!g) {
          g = { key: k, name: groupLabel(r), series: r.series, sub: r.sub || '', cat: r.cat, rows: [], ready: [], set: setByKey.get(k) || null };
          byKey.set(k, g);
        }
        g.rows.push(r);
        if (r.reason === 'אין סיבה' && !r.onYt) g.ready.push(r);
      });
      const list = Array.from(byKey.values()).filter((g) => g.ready.length);
      list.forEach((g) => {
        g.ready.sort((a, b) => (parseInt(a.num, 10) || 9999) - (parseInt(b.num, 10) || 9999) || a.id - b.id);
        g.total = g.rows.length;
        g.readyCount = g.ready.length;
        g.ratio = g.total ? g.readyCount / g.total : 0;
        g.complete = g.readyCount === g.total && g.total >= 2;
        g.single = g.total === 1;
        g.isWhole = !!(g.set && /^סט שלם/.test(g.set.status || ''));
        g.setId = g.set ? g.set.id : 9999;
        g.tier = g.complete ? 0 : (g.single ? 1 : 2);
      });
      const cmpName = (a, b) => String(a.name).localeCompare(String(b.name), 'he');
      list.sort((a, b) => {
        if (a.tier !== b.tier) return a.tier - b.tier;
        if (a.tier === 0) {
          if (a.isWhole !== b.isWhole) return a.isWhole ? -1 : 1;
          if (a.setId !== b.setId) return a.setId - b.setId;
          return a.readyCount - b.readyCount || cmpName(a, b);
        }
        if (a.tier === 1) return a.setId - b.setId || cmpName(a, b);
        return b.ratio - a.ratio || b.readyCount - a.readyCount || cmpName(a, b);
      });
      const flat = [];
      list.forEach((g) => g.ready.forEach((r) => flat.push({ row: r, group: g })));
      return { groups: list, flat, readyCount: flat.length, capacity: WEEK_CAPACITY };
    }
    function weekBuckets(flat, cap) {
      const out = [];
      for (let i = 0; i < flat.length; i += cap) out.push(flat.slice(i, i + cap));
      return out;
    }
    return { WEEK_CAPACITY, coverFor, groupKey, groupLabel, titleParts, cardText, buildQueue, weekBuckets };
  })();
  /* @pure:end */

  /* ---------- helpers ---------- */
  function fmtDateShort(iso) {
    if (!iso) return '';
    const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}.${m[2]}.${String(m[1]).slice(2)}` : iso;
  }
  function fmtUpdated(iso) {
    if (!iso) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return fmtDateShort(iso);
    const d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function durText(min) {
    if (min == null) return '—';
    const h = Math.floor(min / 60), m = min % 60;
    if (h && m) return `${h}:${String(m).padStart(2, '0')} שע׳`;
    if (h) return `${h} שע׳`;
    return `${m} דק׳`;
  }
  function sortSeries(a, b) {
    return a.series.localeCompare(b.series, 'he') || (parseInt(a.num, 10) || 0) - (parseInt(b.num, 10) || 0);
  }
  const mediaLabel = (m) => (m === 'אודיו + וידאו' ? 'וידאו + אודיו' : (m || '—'));

  /* ---------- load & decode ---------- */
  async function loadGz(name, parts) {
    if (!('DecompressionStream' in window)) throw new Error('דפדפן ללא תמיכה ב-gzip');
    const bust = `?v=${Date.now()}`;
    const chunks = [];
    for (let i = 0; i < parts; i++) {
      const r = await fetch(`data/${name}.gz.${i}.b64${bust}`, { cache: 'no-store' });
      if (!r.ok) throw new Error(`${name} ${i} ${r.status}`);
      chunks.push((await r.text()).trim());
    }
    const bin = atob(chunks.join(''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const text = await new Response(stream).text();
    return JSON.parse(text);
  }

  async function loadData() {
    const bust = `?v=${Date.now()}`;
    const files = await fetch(`data/files.json${bust}`, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('files ' + r.status); return r.json(); });
    const [lessons, live, gaps] = await Promise.all([
      loadGz('lessons', files.lessons.parts),
      fetch(`data/live.json${bust}`, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('live ' + r.status); return r.json(); }),
      loadGz('gaps', files.gaps.parts),
    ]);

    const setStatusByName = {};
    (lessons.sets || []).forEach((s) => { if (s.name) setStatusByName[s.name] = s; });

    const rows = lessons.lessons.map((r) => {
      const reason = lessons.reasons[r[9]] || '';
      const yt = lessons.ytStates[r[10]] || '';
      const setInfo = setStatusByName[lessons.seriesNames[r[2]]];
      return {
        id: r[0],
        cat: lessons.categories[r[1]] || '',
        series: lessons.seriesNames[r[2]] || '',
        sub: r[3] || '',
        num: r[4] || '',
        title: r[5] || '',
        place: lessons.places[r[6]] || '',
        dur: r[7],
        media: lessons.medias[r[8]] || '',
        reason,
        ytState: yt,
        onYt: !!yt || reason === 'כבר עלה',
        sp: r[11] === 1,
        setStatus: setInfo ? setInfo.status : '',
      };
    });

    const sets = lessons.sets || [];
    S.data = { lessons, live, gaps, rows, sets, queue: PURE.buildQueue(rows, sets) };
  }

  /* ---------- router ---------- */
  function currentView() {
    const h = (location.hash || '#overview').replace(/^#/, '').split('?')[0];
    return VIEWS.includes(h) ? h : 'overview';
  }
  function setView(v) {
    S.view = v;
    $$('.view').forEach((el) => { el.hidden = el.id !== 'view-' + v; });
    $$('#nav a').forEach((a) => {
      const on = a.dataset.view === v;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (S.data) renderView(v);
    const el = $('#view-' + v);
    if (el) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
    if (!S.highlight) window.scrollTo({ top: 0 });
  }
  function renderView(v) {
    if (v === 'overview') renderOverview();
    else if (v === 'week') renderWeek();
    else if (v === 'lessons') renderLessons();
    else if (v === 'gaps') renderGaps();
    else if (v === 'settings') renderSettings();
  }

  /* ---------- shared bits ---------- */
  function coverTile(row, group, cls) {
    return `<span class="${cls}" style="${PURE.coverFor(row.cat)}">${esc(row.num || '•')}</span>`;
  }

  /* ---------- week view ---------- */
  function qcardHtml(item, step, isNext) {
    const { row, group } = item;
    const ct = PURE.cardText(row, group);
    const ri = reasonInfo(row.reason);
    return `<article class="qcard${isNext ? ' is-next' : ''}" style="--i:${Math.min(step, 8)}">
      <span class="q-step">${step}</span>
      ${coverTile(row, group, 'q-cover')}
      <div class="q-body">
        <p class="q-title">${esc(ct.title)}</p>
        <p class="q-sub">${esc(ct.sub)}</p>
        <div class="q-meta">
          <span class="tag ${ri.tone}">${esc(ri.label)}</span>
          ${row.dur != null ? `<span class="tag">${durText(row.dur)}</span>` : ''}
          ${row.media ? `<span class="tag">${esc(mediaLabel(row.media))}</span>` : ''}
          ${row.place && row.place !== 'לא ידוע' ? `<span class="tag">${esc(row.place)}</span>` : ''}
        </div>
      </div>
    </article>`;
  }

  function renderWeek() {
    const { rows, queue } = S.data;
    const groups = queue.groups;
    const flat = queue.flat;
    const cap = queue.capacity;
    const scheduled = rows.filter((r) => (r.ytState || '').indexOf('מתוזמן') !== -1);
    const readyAll = rows.filter((r) => r.reason === 'אין סיבה' && !r.onYt);
    const completeGroups = groups.filter((g) => g.complete);
    const wholeGroups = completeGroups.filter((g) => g.isWhole);
    const inProgress = rows.filter((r) => r.reason === 'השלמה').length;
    const weeks = PURE.weekBuckets(flat, cap);
    const shown = weeks.slice(0, 3);
    const view = $('#view-week');

    const head = `
      <div class="page-head">
        <div>
          <p class="eyebrow">${ICONS.spark} השבוע הקרוב</p>
          <h1>התור להעלאה</h1>
          <p class="lead">השיעורים הבאים שיעלו ליוטיוב, לפי סדרות שמוכנות. אין תאריך משויך לכל שיעור בגיליון, אז החלוקה לשבועות היא לפי הקצב הרגיל — כ-${cap} העלאות בשבוע.</p>
        </div>
        <a class="btn ghost small" href="#lessons" data-quick="ready">${ICONS.list} כל ${num(readyAll.length)} השיעורים המוכנים</a>
      </div>`;

    if (!flat.length) {
      view.innerHTML = head + `<div class="card card-pad"><p class="muted">אין כרגע שיעורים שמוכנים להעלאה.</p></div>`;
      return;
    }

    const first = flat[0];
    const fr = first.row, fg = first.group;
    const fct = PURE.cardText(fr, fg);
    const fri = reasonInfo(fr.reason);

    const hero = `
      <article class="next-card">
        <svg class="hills" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 130 C 110 60, 220 160, 330 110 S 520 60, 600 110 V200 H0Z" fill="#1f8a5f" opacity=".5"/>
          <path d="M0 165 C 140 110, 260 195, 390 150 S 540 120, 600 150 V200 H0Z" fill="#6fc09d" opacity=".42"/>
        </svg>
        <div class="nc-cover">
          <span class="cn">${esc(fr.num || '•')}</span>
          <span class="cmeta">
            <span class="cs">${esc(fg.name)}</span>
            <span class="cd">${fr.dur != null ? durText(fr.dur) : ''}${fr.media ? ' · ' + esc(mediaLabel(fr.media)) : ''}</span>
          </span>
        </div>
        <div class="nc-body">
          <span class="kicker">${ICONS.play} הבא בתור</span>
          <h2 class="nc-title">${esc(fct.title)}</h2>
          <p class="nc-sub">${esc(fct.sub)}${fct.sub ? ' · ' : ''}${esc(fr.cat)}</p>
          <div class="meta-row">
            <span class="tag ${fri.tone}">${esc(fri.label)}</span>
            ${fr.place && fr.place !== 'לא ידוע' ? `<span class="tag">${esc(fr.place)}</span>` : ''}
            <span class="tag">${fg.complete ? (fg.isWhole ? 'סדרה שלמה מוכנה' : 'כל שיעוריה מוכנים') : `${num(fg.readyCount)} מתוך ${num(fg.total)} בסדרה`}</span>
          </div>
          <div class="nc-actions">
            <a class="btn" href="#lessons" data-open-lesson="${fr.id}">${ICONS.list} הצג ברשימת השיעורים</a>
            <button class="btn ghost" type="button" data-scroll="qgroups">המשך התור ${ICONS.chevL}</button>
          </div>
        </div>
      </article>`;

    const stats = `
      <div class="stat-strip">
        <div class="stat-pill"><span class="sp-ico">${ICONS.checkCircle}</span><span><b>${num(readyAll.length)}</b><span>מוכנים להעלאה</span></span></div>
        <div class="stat-pill gold"><span class="sp-ico">${ICONS.layers}</span><span><b>${num(completeGroups.length)}</b><span>סדרות שכל שיעוריהן מוכנים${wholeGroups.length ? ` (${num(wholeGroups.length)} סט שלם)` : ''}</span></span></div>
        <div class="stat-pill warn"><span class="sp-ico">${ICONS.clock}</span><span><b>${num(scheduled.length)}</b><span>כבר מתוזמנים ביוטיוב</span></span></div>
        <div class="stat-pill"><span class="sp-ico">${ICONS.upload}</span><span><b>${num(inProgress)}</b><span>מסומנים "להשלמה" בגיליון</span></span></div>
      </div>`;

    const weekLabel = (i) => (i === 0 ? 'השבוע הקרוב' : i === 1 ? 'שבוע הבא' : `בעוד ${i} שבועות`);
    let stepNo = 0;
    const track = shown.map((items, i) => {
      const mins = items.reduce((a, x) => a + (x.row.dur || 0), 0);
      const cards = items.map((it) => { stepNo += 1; return qcardHtml(it, stepNo, stepNo === 1); }).join('');
      return `<li class="week-block${i === 0 ? ' is-current' : ''}">
        <span class="wb-dot" aria-hidden="true"></span>
        <div class="wb-head"><span class="wb-name">${weekLabel(i)}</span><span class="wb-meta">${items.length} ${items.length === 1 ? 'שיעור' : 'שיעורים'}${mins ? ' · ' + durText(mins) : ''}</span></div>
        <div class="wb-list">${cards}</div>
      </li>`;
    }).join('');

    const consumed = new Set();
    shown.forEach((items) => items.forEach((it) => consumed.add(it.row.id)));

    const rest = [];
    let restTotal = 0;
    groups.forEach((g, gi) => {
      const rem = g.ready.filter((r) => !consumed.has(r.id));
      if (!rem.length) return;
      restTotal += rem.length;
      rest.push({ g, rem, rank: gi + 1 });
    });

    const qgroupsHtml = rest.map(({ g, rem, rank }) => {
      const lessons = rem.map((r) => {
        const ct = PURE.cardText(r, g);
        return `<div class="qg-lesson"><span class="ql-n">${esc(r.num || '•')}</span><span class="ql-t">${esc(ct.title)}</span><span class="ql-d">${r.dur != null ? durText(r.dur) : ''}</span></div>`;
      }).join('');
      const pill = g.complete ? (g.isWhole ? 'סט שלם' : 'שלמה') : `${num(g.readyCount)}/${num(g.total)}`;
      const sub = [g.cat, g.complete ? `כל ${num(g.total)} השיעורים מוכנים` : `${num(g.readyCount)} מתוך ${num(g.total)} בסדרה מוכנים`, g.set ? g.set.status : ''].filter(Boolean).join(' · ');
      return `<details class="qgroup${g.complete ? ' is-whole' : ''}">
        <summary>
          <span class="qg-rank">${rank}</span>
          <span class="qg-main"><span class="qg-name">${esc(g.name)}</span><span class="qg-sub">${esc(sub)}</span></span>
          <span class="qg-right"><span class="qg-pill">${esc(pill)}</span><span class="qg-pill">${rem.length} בתור</span><span class="qg-caret">${ICONS.chevron}</span></span>
        </summary>
        <div class="qg-body">${lessons}</div>
      </details>`;
    }).join('');

    const scheduledHtml = scheduled.length ? `
      <details class="acc">
        <summary>${ICONS.clock} כבר מתוזמנים ביוטיוב <span class="pill">${num(scheduled.length)}</span><span class="caret">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <p class="gap-note">השיעורים האלה כבר הועלו ליוטיוב במצב מתוזמן, ואינם חלק מהתור שלמעלה.</p>
          <div class="sched-list">
            ${scheduled.map((r) => `<div class="sched-row"><span class="sd">מתוזמן</span><span>${esc(r.title)}</span></div>`).join('')}
          </div>
        </div>
      </details>` : '';

    view.innerHTML = head + hero + stats + `
      <h2 class="section-title">${ICONS.calendar} מסלול ההעלאות <small>${shown.length} השבועות הקרובים · ${cap} העלאות בשבוע</small></h2>
      <ol class="track">${track}</ol>
      <details class="acc how">
        <summary>${ICONS.info} איך נבנה התור <span class="caret">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <ol class="how-list">
            <li><b>מה נכנס:</b> שיעורים שמסומנים בגיליון כ"מוכן להעלאה" ואינם ביוטיוב — ${num(readyAll.length)} שיעורים כרגע.</li>
            <li><b>הסדר:</b> קודם סדרות שכל שיעוריהן מוכנים (${num(completeGroups.length)} כרגע, ולהן הקדמה אם הן "סט שלם" בגיליון ולפי הסדר בגיליון), אחר כך שיעורים בודדים מוכנים, ואחר כך סדרות שהושלמו ברובן — מהקרובה ביותר להשלמה.</li>
            <li><b>השבועות:</b> אין שדה תאריך או תזמון בגיליון, אז החלוקה היא לפי הקצב הרגיל של ${cap} העלאות בשבוע. ${shown.length} השבועות הראשונים מוצגים במסלול, והמשך התור מופיע לפי סדרות.</li>
            <li><b>שיעור שכבר עלה:</b> שיעורים שבגיליון מסומנים "כבר עלה" או שזוהו ביוטיוב אינם נכנסים לתור.</li>
          </ol>
        </div>
      </details>
      ${scheduledHtml}
      <h2 class="section-title" id="qgroups">${ICONS.layers} המשך התור לפי סדרות <small>${num(restTotal)} שיעורים · לפי הסדר</small></h2>
      <div class="qgroups">${qgroupsHtml || '<p class="muted">אין המשך תור — כל השיעורים המוכנים כבר במסלול שלמעלה.</p>'}</div>
    `;
  }

  /* ---------- overview ---------- */
  function renderOverview() {
    const { live, gaps, rows, sets, lessons, queue } = S.data;
    const yt = live.sources.youtube, sp = live.sources.spotify, kh = live.sources.kolhalashon;
    const ready = rows.filter((r) => r.reason === 'אין סיבה');
    const readyOpen = ready.filter((r) => !r.onYt);
    const totalSet = sets.reduce((a, s) => a + (s.total || 0), 0);
    const onYtSet = sets.reduce((a, s) => a + (s.onYt || 0), 0);
    const topSeries = [...sets].filter((s) => s.left > 0).sort((a, b) => b.left - a.left).slice(0, 6);

    const ytLatest = (yt.latest || []).slice(0, 6).map((x) => `
      <div class="feed-row">
        <span class="fdate">${esc(fmtDateShort(x.published))}</span>
        <span class="ftitle"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></span>
      </div>`).join('');

    const spLatest = (sp.latest || []).slice(0, 6).map((x) => `
      <div class="feed-row">
        <span class="fdate">${esc(fmtDateShort(x.date))}</span>
        <span class="ftitle">${esc(x.title)}</span>
        <span class="fdur">${esc(x.dur || '')}</span>
      </div>`).join('');

    const khLatest = (kh.latest || []).slice(0, 6).map((x) => `
      <div class="feed-row">
        <span class="fdate">${esc(x.dur || '')}</span>
        <span class="ftitle"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></span>
      </div>`).join('');

    const readyHtml = readyOpen.slice(0, 7).map((r) => `
      <a class="ready-item" href="#lessons" data-open-lesson="${esc(r.id)}">
        <span class="ri-badge" style="${PURE.coverFor(r.cat)}">${esc(r.num || '•')}</span>
        <span class="ri-main">
          <span class="ri-title">${esc(r.title.replace(/\s*\|\s*הרב.*$/, ''))}</span>
          <span class="ri-sub">${esc(r.series)}${r.sub ? ' · ' + esc(r.sub) : ''} · ${esc(r.cat)}</span>
        </span>
        <span class="ri-meta">${durText(r.dur)}</span>
      </a>`).join('');

    const seriesHtml = topSeries.map((s) => {
      const pct = s.total ? Math.round(((s.onYt || 0) / s.total) * 100) : 0;
      return `<div class="bar-row">
        <span class="bl">${esc(s.name)}${s.sub ? ' · ' + esc(s.sub) : ''}</span>
        <span class="bar-track"><span class="bar-fill" style="--w:${pct}%"></span></span>
        <span class="bv">${num(s.left)} נותרו</span>
      </div>`;
    }).join('');

    let teaser = '';
    if (queue && queue.flat.length) {
      const it = queue.flat[0];
      const ct = PURE.cardText(it.row, it.group);
      const more = queue.flat.length - 1;
      teaser = `<a class="week-teaser" href="#week">
        <span class="wt-cover">${esc(it.row.num || '•')}</span>
        <span class="wt-main">
          <span class="wt-kicker">${ICONS.spark} השבוע הקרוב</span>
          <b>${esc(ct.title)}</b>
          <span class="wt-sub">${esc(it.group.name)}${it.row.num ? ' · שיעור ' + esc(it.row.num) : ''}${it.row.dur != null ? ' · ' + durText(it.row.dur) : ''}${more ? ' · ועוד ' + num(more) + ' בתור' : ''}</span>
        </span>
        <span class="wt-go"><span>למסלול ההעלאות</span> ${ICONS.chevL}</span>
      </a>`;
    }

    const view = $('#view-overview');
    view.innerHTML = `
      <div class="page-head">
        <div>
          <p class="eyebrow">${ICONS.overview} לוח הבקרה</p>
          <h1>מה קורה בכיסופים</h1>
          <p class="lead">תמונת מצב אחת של הערוץ, הספוטיפיי, קול הלשון והתור להעלאה.</p>
        </div>
        <a class="btn ghost small" href="#lessons">${ICONS.list} פתח את רשימת השיעורים</a>
      </div>
      ${teaser}
      <div class="kpis">
        <a class="kpi" href="#overview">
          <span class="kt">${ICONS.youtube} יוטיוב</span>
          <span class="kn">${num(yt.count)}</span>
          <span class="ks">סרטונים ציבוריים בערוץ <b>@kisufim</b></span>
        </a>
        <a class="kpi k-gold" href="#overview">
          <span class="kt">${ICONS.spotify} ספוטיפיי</span>
          <span class="kn">${num(sp.count)}</span>
          <span class="ks">פרקים בתוכנית "הרב דוד גבירצמן - כיסופים"</span>
        </a>
        <a class="kpi k-blue" href="#gaps">
          <span class="kt">${ICONS.kol} קול הלשון</span>
          <span class="kn">${num(kh.count)}</span>
          <span class="ks">שיעורים בדף הרב (3042)</span>
        </a>
        <a class="kpi k-teal" href="#week">
          <span class="kt">${ICONS.upload} שיעורים בהמתנה</span>
          <span class="kn">${num(lessons.meta.total)}</span>
          <span class="ks"><b>${num(lessons.meta.ready)}</b> מוכנים להעלאה · ${num(sets.length)} סדרות במעקב</span>
        </a>
      </div>

      <h2 class="section-title">${ICONS.alert} פערים שדורשים תשומת לב <small>נבדק ${esc(fmtDateShort(gaps.checkedAt))}</small></h2>
      <div class="mini-gaps">
        <a class="mgap" href="#gaps">
          <span class="dot dot-green">${ICONS.spotify}</span>
          <span><span class="num">${num(gaps.spotifyOnly.count)}</span><span class="lbl">בספוטיפיי ואין ביוטיוב</span></span>
        </a>
        <a class="mgap" href="#gaps">
          <span class="dot dot-gold">${ICONS.clock}</span>
          <span><span class="num">${num(gaps.spotifyUncertain.count)}</span><span class="lbl">בספק — גרסה נוספת</span></span>
        </a>
        <a class="mgap" href="#gaps">
          <span class="dot dot-red">${ICONS.youtube}</span>
          <span><span class="num">${num(gaps.youtubeWithoutSpotify.count)}</span><span class="lbl">ביוטיוב בלי אודיו בספוטיפיי</span></span>
        </a>
        <a class="mgap" href="#gaps">
          <span class="dot dot-blue">${ICONS.kol}</span>
          <span><span class="num">${num(gaps.kolhalashon.duplicates.groups)}</span><span class="lbl">קבוצות כפילויות בקול הלשון לבדיקה</span></span>
        </a>
      </div>

      <div class="two-col" style="margin-top:22px">
        <div class="stack">
          <div class="card card-pad">
            <h2 class="section-title" style="margin:0 0 6px">${ICONS.check} מוכנים להעלאה <small>${num(readyOpen.length)} שיעורים</small></h2>
            <div class="ready-list">${readyHtml || '<p class="muted">אין כרגע שיעורים מסומנים כמוכנים להעלאה.</p>'}</div>
            <div style="margin-top:12px"><a class="btn ghost small" href="#lessons" data-quick="ready">לכל השיעורים המוכנים</a></div>
          </div>
          <div class="card card-pad">
            <h2 class="section-title" style="margin:0 0 4px">${ICONS.layers} התקדמות העלאה <small>${num(onYtSet)} מתוך ${num(totalSet)} שיעורים עלו ליוטיוב</small></h2>
            <div class="bar-row">
              <span class="bl">סך הכל לפי הטבלה</span>
              <span class="bar-track"><span class="bar-fill" style="--w:${totalSet ? Math.round((onYtSet / totalSet) * 100) : 0}%"></span></span>
              <span class="bv">${totalSet ? Math.round((onYtSet / totalSet) * 100) : 0}%</span>
            </div>
            ${seriesHtml}
            <div style="margin-top:10px"><a class="btn ghost small" href="#lessons" data-mode="series">לכל ${num(sets.length)} הסדרות</a></div>
          </div>
        </div>

        <div class="stack">
          <div class="card card-pad src-card">
            <h3>${ICONS.youtube} עדכונים אחרונים ביוטיוב</h3>
            <div class="feed">${ytLatest}</div>
          </div>
          <div class="card card-pad src-card">
            <h3>${ICONS.spotify} עדכונים אחרונים בספוטיפיי</h3>
            <div class="feed">${spLatest}</div>
          </div>
          <div class="card card-pad src-card">
            <h3>${ICONS.kol} עדכונים אחרונים בקול הלשון</h3>
            <div class="feed">${khLatest}</div>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- lessons ---------- */
  function filteredLessons() {
    const f = S.f;
    const q = f.q.trim().toLowerCase();
    const len = f.len;
    const rows = S.data.rows.filter((r) => {
      if (f.cat && r.cat !== f.cat) return false;
      if (f.series && r.series !== f.series) return false;
      if (f.reason && r.reason !== f.reason) return false;
      if (f.place && r.place !== f.place) return false;
      if (f.media && r.media !== f.media) return false;
      if (f.yt === 'yes' && !r.onYt) return false;
      if (f.yt === 'no' && r.onYt) return false;
      if (f.sp === 'yes' && !r.sp) return false;
      if (f.sp === 'no' && r.sp) return false;
      if (f.quick === 'ready' && (r.reason !== 'אין סיבה' || r.onYt)) return false;
      if (f.quick === 'done' && !r.onYt) return false;
      if (f.quick === 'complete' && !(r.setStatus || '').startsWith('סט שלם')) return false;
      if (f.quick === 'video' && r.media !== 'אודיו + וידאו' && r.media !== 'וידאו') return false;
      if (f.quick === 'audio' && r.media === 'אודיו') return false;
      if (len) {
        const d = r.dur;
        if (len === 's' && !(d != null && d < 15)) return false;
        if (len === 'm' && !(d != null && d >= 15 && d < 30)) return false;
        if (len === 'l' && !(d != null && d >= 30 && d < 60)) return false;
        if (len === 'xl' && !(d != null && d >= 60)) return false;
      }
      if (q) {
        const hay = `${r.title} ${r.series} ${r.sub} ${r.cat} ${r.place} ${r.num}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const { key, dir } = S.sort;
    const val = (r) => {
      switch (key) {
        case 'num': return parseInt(r.num, 10) || 9999;
        case 'title': return r.title;
        case 'place': return r.place;
        case 'dur': return r.dur == null ? -1 : r.dur;
        case 'media': return r.media;
        case 'reason': return reasonInfo(r.reason).label;
        case 'yt': return r.onYt ? 0 : 1;
        case 'sp': return r.sp ? 0 : 1;
        case 'series':
        default: return r.series;
      }
    };
    const out = rows.slice();
    out.sort((a, b) => {
      if (key === 'series') { const c = sortSeries(a, b); return dir * c || a.id - b.id; }
      const va = val(a), vb = val(b);
      let c;
      if (typeof va === 'string') c = va.localeCompare(vb, 'he');
      else c = va - vb;
      if (c === 0) c = sortSeries(a, b);
      return dir * c || a.id - b.id;
    });
    return out;
  }

  function lessonRowHtml(r) {
    const ri = reasonInfo(r.reason);
    const ytTxt = r.ytState ? r.ytState.replace('נראה שכבר ביוטיוב: ', '') : (r.onYt ? 'ביוטיוב' : '');
    const ytCell = ytTxt ? `<span class="yt-yes">✓ ${esc(ytTxt)}</span>` : '<span class="no">—</span>';
    const spCell = r.sp ? '<span class="sp-yes">✓ נמצא</span>' : '<span class="no">—</span>';
    return `<tr data-id="${r.id}">
      <td class="c-series"><span class="t-title" style="font-size:13px">${esc(r.series || '—')}</span>${r.sub ? `<div class="t-sub">${esc(r.sub)}</div>` : ''}</td>
      <td class="c-num t-num">${esc(r.num || '—')}</td>
      <td class="c-title"><div class="t-title">${esc(r.title)}</div><div class="t-sub">${esc(r.cat)}${r.sub ? ' · ' + esc(r.sub) : ''}</div></td>
      <td class="c-place nowrap">${esc(r.place || '—')}</td>
      <td class="c-dur nowrap t-num">${durText(r.dur)}</td>
      <td class="c-media nowrap"><span class="tag">${esc(mediaLabel(r.media))}</span></td>
      <td class="c-status nowrap"><span class="tag ${ri.tone}">${esc(ri.label)}</span></td>
      <td class="c-yt nowrap${ytTxt ? '' : ' empty'}">${ytCell}</td>
      <td class="c-sp nowrap${r.sp ? '' : ' empty'}">${spCell}</td>
    </tr>`;
  }

  function paintLessons() {
    const rows = filteredLessons();
    const shown = rows.slice(0, S.limit);
    const tbody = $('#lessonsBody');
    if (!tbody) return;
    tbody.innerHTML = shown.map(lessonRowHtml).join('');
    const empty = $('#lessonsEmpty');
    if (empty) empty.hidden = rows.length > 0;
    const count = $('#lessonsCount');
    if (count) count.innerHTML = `מציג <b>${num(shown.length)}</b> מתוך <b>${num(rows.length)}</b> שיעורים (מתוך ${num(S.data.rows.length)})`;
    const more = $('#lessonsMore');
    if (more) more.hidden = rows.length <= shown.length;
    $$('#lessonsTable thead th').forEach((th) => {
      const k = th.dataset.sort;
      th.classList.toggle('sorted', k === S.sort.key);
      const arr = $('.arr', th);
      if (arr) arr.textContent = k === S.sort.key ? (S.sort.dir > 0 ? '▲' : '▼') : '';
    });
    if (S.highlight) requestAnimationFrame(flashHighlight);
  }

  function flashHighlight() {
    if (!S.highlight) return;
    const tr = $(`#lessonsBody tr[data-id="${S.highlight}"]`);
    S.highlight = null;
    if (tr) {
      tr.classList.add('flash');
      tr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => tr.classList.remove('flash'), 2600);
    }
  }

  function filteredSets() {
    const f = S.f;
    const q = f.q.trim().toLowerCase();
    const out = S.data.sets.filter((s) => {
      if (f.cat && s.cat !== f.cat) return false;
      if (f.setStatus && s.status !== f.setStatus) return false;
      if (f.quick === 'complete' && !s.status.startsWith('סט שלם')) return false;
      if (q && !`${s.name} ${s.sub} ${s.cat} ${s.status}`.toLowerCase().includes(q)) return false;
      return true;
    });
    out.sort((a, b) => a.cat.localeCompare(b.cat, 'he') || a.id - b.id);
    return out;
  }

  function paintSeries() {
    const sets = filteredSets();
    const shown = sets.slice(0, S.seriesLimit);
    const grid = $('#seriesGrid');
    if (!grid) return;
    grid.innerHTML = shown.map((s) => {
      const pct = s.total ? Math.round(((s.onYt || 0) / s.total) * 100) : 0;
      return `<div class="series-card">
        <div class="sc-top">
          <h4>${esc(s.name || '—')}${s.sub ? ` <span class="muted" style="font-weight:500;font-size:12px">· ${esc(s.sub)}</span>` : ''}</h4>
          <span class="tag ${SET_TONE(s.status)}">${esc(s.status || '—')}</span>
        </div>
        <div class="sc-cat">${esc(s.cat)}</div>
        <div class="bar-row" style="margin:4px 0 2px">
          <span class="bar-track"><span class="bar-fill" style="--w:${pct}%"></span></span>
          <span class="bv">${pct}%</span>
        </div>
        <div class="nums">
          <span><b>${num(s.total)}</b> בכונן</span>
          <span><b>${num(s.onYt)}</b> עלו ליוטיוב</span>
          <span><b>${num(s.left)}</b> נשארו</span>
          <span><b>${num(s.video)}</b> וידאו</span>
          <span><b>${num(s.audio)}</b> אודיו</span>
        </div>
        ${s.missing ? `<div class="sc-cat" style="margin:8px 0 0">מספרים חסרים: ${esc(s.missing)}</div>` : ''}
      </div>`;
    }).join('');
    const count = $('#seriesCount');
    if (count) count.innerHTML = `מציג <b>${num(shown.length)}</b> מתוך <b>${num(sets.length)}</b> סדרות`;
    const more = $('#seriesMore');
    if (more) more.hidden = sets.length <= shown.length;
  }

  function renderLessons() {
    const L = S.data.lessons;
    const f = S.f;
    const cats = L.categories;
    const seriesOpts = [...L.seriesNames].filter(Boolean).sort((a, b) => a.localeCompare(b, 'he'));
    const reasons = L.reasons;
    const places = L.places;
    const medias = L.medias;
    const setStatuses = [...new Set(S.data.sets.map((s) => s.status).filter(Boolean))];
    if (S.filtersOpen == null) S.filtersOpen = window.matchMedia('(min-width: 861px)').matches;

    const opt = (v, cur, label) => `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(label ?? v)}</option>`;
    const counts = {
      all: S.data.rows.length,
      ready: S.data.rows.filter((r) => r.reason === 'אין סיבה' && !r.onYt).length,
      done: S.data.rows.filter((r) => r.onYt).length,
      complete: S.data.rows.filter((r) => (r.setStatus || '').startsWith('סט שלם')).length,
    };
    const chips = [
      ['', 'הכל', counts.all],
      ['ready', 'מוכנים להעלאה', counts.ready],
      ['done', 'כבר עלה ליוטיוב', counts.done],
      ['complete', 'סדרות שלמות', counts.complete],
    ];
    const activeFilters = ['cat', 'series', 'reason', 'place', 'len', 'media', 'yt', 'sp', 'setStatus'].filter((k) => f[k]).length + (f.quick ? 1 : 0);

    const filtersTable = `
      <div class="filters">
        <div class="field"><label for="fCat">קטגוריה</label><select id="fCat">${opt('', f.cat, 'כל הקטגוריות')}${cats.map((c) => opt(c, f.cat)).join('')}</select></div>
        <div class="field"><label for="fSeries">סדרה</label><select id="fSeries">${opt('', f.series, 'כל הסדרות')}${seriesOpts.map((c) => opt(c, f.series)).join('')}</select></div>
        <div class="field"><label for="fReason">סטטוס</label><select id="fReason">${opt('', f.reason, 'כל הסטטוסים')}${reasons.map((c) => opt(c, f.reason, reasonInfo(c).label)).join('')}</select></div>
        <div class="field"><label for="fPlace">מקום</label><select id="fPlace">${opt('', f.place, 'כל המקומות')}${places.map((c) => opt(c, f.place)).join('')}</select></div>
        <div class="field"><label for="fLen">אורך</label><select id="fLen">${opt('', f.len, 'כל האורכים')}${opt('s', f.len, 'עד 15 דק׳')}${opt('m', f.len, '15–30 דק׳')}${opt('l', f.len, '30–60 דק׳')}${opt('xl', f.len, 'מעל שעה')}</select></div>
        <div class="field"><label for="fMedia">מה קיים</label><select id="fMedia">${opt('', f.media, 'הכל')}${medias.map((c) => opt(c, f.media)).join('')}</select></div>
        <div class="field"><label for="fYt">ביוטיוב</label><select id="fYt">${opt('', f.yt, 'הכל')}${opt('yes', f.yt, 'כן')}${opt('no', f.yt, 'לא')}</select></div>
        <div class="field"><label for="fSp">בספוטיפיי</label><select id="fSp">${opt('', f.sp, 'הכל')}${opt('yes', f.sp, 'כן')}${opt('no', f.sp, 'לא')}</select></div>
        <button class="reset-btn" id="fReset" type="button">איפוס מסננים</button>
      </div>`;

    const filtersSeries = `
      <div class="filters">
        <div class="field"><label for="fCat">קטגוריה</label><select id="fCat">${opt('', f.cat, 'כל הקטגוריות')}${cats.map((c) => opt(c, f.cat)).join('')}</select></div>
        <div class="field"><label for="fSetStatus">מצב הסדרה</label><select id="fSetStatus">${opt('', f.setStatus, 'כל המצבים')}${setStatuses.map((c) => opt(c, f.setStatus)).join('')}</select></div>
        <button class="reset-btn" id="fReset" type="button">איפוס מסננים</button>
      </div>`;

    const view = $('#view-lessons');
    view.innerHTML = `
      <div class="page-head">
        <div>
          <p class="eyebrow">${ICONS.list} רשימת השיעורים</p>
          <h1>מה עוד לא עלה — לפי סדרות ושיעורים</h1>
          <p class="lead">תמונת מצב מהטבלה "שיעורים שעוד לא עלו" (${esc(fmtDateShort(L.meta.generatedAt))}). בלי נתיבי קבצים ובלי הערות פנימיות.</p>
        </div>
        <a class="btn ghost small" href="#week">${ICONS.spark} התור להעלאה</a>
      </div>
      <div class="toolbar">
        <div class="search-box">${ICONS.search}<input type="search" id="fQ" placeholder="חיפוש לפי שם, סדרה, מקום או מספר…" autocomplete="off" value="${esc(f.q)}"></div>
        <div class="seg" role="group" aria-label="תצוגה">
          <button type="button" data-mode="table" class="${S.lessonMode === 'table' ? 'on' : ''}">שיעורים</button>
          <button type="button" data-mode="series" class="${S.lessonMode === 'series' ? 'on' : ''}">סדרות (${num(S.data.sets.length)})</button>
        </div>
      </div>
      ${S.lessonMode === 'table' ? `
        <div class="chips" id="quickChips">
          ${chips.map(([v, l, c]) => `<button type="button" class="chip ${f.quick === v ? 'on' : ''}" data-quick="${v}">${l} <b>${num(c)}</b></button>`).join('')}
        </div>
        <details class="drawer" id="filterDrawer"${S.filtersOpen ? ' open' : ''}>
          <summary>${ICONS.filter} סינון <span class="drawer-badge" data-n="${activeFilters}">${activeFilters || ''}</span></summary>
          ${filtersTable}
        </details>
        <div class="count-line"><span id="lessonsCount"></span><span class="muted">לחיצה על כותרת עמודה ממיינת</span></div>
        <div class="table-wrap">
          <table class="lessons" id="lessonsTable">
            <thead><tr>
              <th data-sort="series"><button type="button">סדרה <span class="arr"></span></button></th>
              <th data-sort="num"><button type="button">מס׳ <span class="arr"></span></button></th>
              <th data-sort="title"><button type="button">שם השיעור <span class="arr"></span></button></th>
              <th data-sort="place"><button type="button">מקום <span class="arr"></span></button></th>
              <th data-sort="dur"><button type="button">אורך <span class="arr"></span></button></th>
              <th data-sort="media"><button type="button">מה קיים <span class="arr"></span></button></th>
              <th data-sort="reason"><button type="button">סטטוס <span class="arr"></span></button></th>
              <th data-sort="yt"><button type="button">יוטיוב <span class="arr"></span></button></th>
              <th data-sort="sp"><button type="button">ספוטיפיי <span class="arr"></span></button></th>
            </tr></thead>
            <tbody id="lessonsBody"></tbody>
          </table>
          <p class="empty-state" id="lessonsEmpty" hidden>לא נמצאו שיעורים שתואמים את המסננים.</p>
        </div>
        <div class="load-more"><button class="btn ghost" id="lessonsMore" type="button">הצג עוד 60</button></div>
      ` : `
        <details class="drawer" id="filterDrawer"${S.filtersOpen ? ' open' : ''}>
          <summary>${ICONS.filter} סינון <span class="drawer-badge" data-n="${activeFilters}">${activeFilters || ''}</span></summary>
          ${filtersSeries}
        </details>
        <div class="count-line"><span id="seriesCount"></span><span class="muted">לפי גיליון "סטים"</span></div>
        <div class="series-grid" id="seriesGrid"></div>
        <div class="load-more"><button class="btn ghost" id="seriesMore" type="button">הצג עוד סדרות</button></div>
      `}
    `;

    if (S.lessonMode === 'table') paintLessons(); else paintSeries();
  }

  /* ---------- gaps ---------- */
  function renderGaps() {
    const { gaps, live } = S.data;
    const q = S.gapsYtQ.trim().toLowerCase();
    const ytItems = gaps.youtubeWithoutSpotify.items
      .filter((x) => !q || (x.title + ' ' + x.url).toLowerCase().includes(q))
      .map((x) => `<div class="gap-item">
        <span class="gd">${esc(x.dur)}</span>
        <span class="gt"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></span>
      </div>`).join('');

    const spotifyOnly = gaps.spotifyOnly.groups.map((g) => `
      <div class="gap-group">
        <h4>${esc(g.title)} <span class="muted" style="font-weight:600;font-size:12px">(${g.items.length})</span></h4>
        ${g.note ? `<div class="gdesc">${esc(g.note)}</div>` : ''}
        ${g.items.map((it) => `<div class="gap-item">
          <span class="gd">${esc(it.dur)}</span>
          <span class="gdate">${esc(it.date)}</span>
          <span class="gt">${esc(it.title)}</span>
        </div>`).join('')}
      </div>`).join('');

    const uncertain = gaps.spotifyUncertain.items.map((it) => `<div class="gap-item">
      <span class="gd">${esc(it.dur)}</span>
      <span class="gdate">${esc(it.date)}</span>
      <span class="gt">${esc(it.title)}</span>
    </div>`).join('');

    const khLatest = (gaps.kolhalashon.latest || []).map((it) => `<div class="kh-row">
      <span class="kd">${esc(it.dur)}</span>
      <span class="kt">${esc(it.title)}</span>
    </div>`).join('');

    const wc = live.weeklyCheck;
    const view = $('#view-gaps');
    view.innerHTML = `
      <div class="page-head">
        <div>
          <p class="eyebrow">${ICONS.gaps} פערים ובדיקות</p>
          <h1>מה חסר, מה מיותר ומה ממתין להחלטה</h1>
          <p class="lead">השוואה בין ספוטיפיי ליוטיוב, עדכוני קול הלשון ותוצאות הבדיקה השבועית.</p>
        </div>
      </div>

      <div class="gap-summary">
        <div class="gap-card"><b>${num(gaps.spotifyOnly.count)}</b><span>בספוטיפיי ואין ביוטיוב</span></div>
        <div class="gap-card"><b>${num(gaps.spotifyUncertain.count)}</b><span>בספק — גרסה נוספת</span></div>
        <div class="gap-card"><b>${num(gaps.youtubeWithoutSpotify.count)}</b><span>ביוטיוב בלי אודיו בספוטיפיי</span></div>
        <div class="gap-card"><b>${num(live.sources.kolhalashon.count)}</b><span>שיעורים בקול הלשון</span></div>
      </div>

      <details class="acc" open>
        <summary>${ICONS.spotify} בספוטיפיי ואין ביוטיוב <span class="pill">${num(gaps.spotifyOnly.count)}</span><span class="caret">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <p class="gap-note">${esc(gaps.spotifyOnly.note)}</p>
          ${spotifyOnly}
        </div>
      </details>

      <details class="acc">
        <summary>${ICONS.clock} בספק — גרסה נוספת של אותה תורה <span class="pill">${num(gaps.spotifyUncertain.count)}</span><span class="caret">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <p class="gap-note">${esc(gaps.spotifyUncertain.note)}</p>
          <div class="gap-group">${uncertain}</div>
        </div>
      </details>

      <details class="acc">
        <summary>${ICONS.youtube} ביוטיוב ואין אודיו בספוטיפיי <span class="pill">${num(gaps.youtubeWithoutSpotify.count)}</span><span class="caret">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <p class="gap-note">נבדק ${esc(fmtDateShort(gaps.youtubeWithoutSpotify.checkedAt))}. שיעורים ארוכים בערוץ שאין להם פרק מקביל בספוטיפיי.</p>
          <div class="search-box" style="margin-bottom:10px">${ICONS.search}<input type="search" id="gapsYtQ" placeholder="חיפוש ברשימת 150 השיעורים…" value="${esc(S.gapsYtQ)}" autocomplete="off"></div>
          <div class="scroll-list" id="gapsYtList">${ytItems || '<p class="muted">אין תוצאות.</p>'}</div>
        </div>
      </details>

      <details class="acc">
        <summary>${ICONS.kol} קול הלשון — עדכונים אחרונים <span class="pill">${num(gaps.kolhalashon.count)}</span><span class="caret">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <p class="gap-note">עודכן ${esc(fmtUpdated(gaps.kolhalashon.updatedAt))}. ${esc(gaps.kolhalashon.duplicates.note)} — ${num(gaps.kolhalashon.duplicates.groups)} קבוצות: ${num(gaps.kolhalashon.duplicates.certain)} ודאיות, ${num(gaps.kolhalashon.duplicates.strong)} חזקות, ${num(gaps.kolhalashon.duplicates.check)} לבדיקה.</p>
          <div class="kh-list">${khLatest}</div>
        </div>
      </details>

      <details class="acc" open>
        <summary>${ICONS.check} בדיקה שבועית — ספוטיפיי מול יוטיוב <span class="pill">${esc(fmtDateShort(wc.date))}</span><span class="caret">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <div class="gap-group" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
            <div><b style="font-size:22px">${num(wc.matched)}</b><div class="gdesc">פרקים עם מקביל ביוטיוב</div></div>
            <div><b style="font-size:22px">${num(wc.spotifyOnly)}</b><div class="gdesc">בלי יוטיוב</div></div>
            <div><b style="font-size:22px">${num(wc.uncertain)}</b><div class="gdesc">בספק</div></div>
            <div><b style="font-size:22px">${num(wc.youtubeWithoutSpotify)}</b><div class="gdesc">יוטיוב בלי ספוטיפיי (${esc(fmtDateShort(wc.youtubeWithoutSpotifyDate))})</div></div>
          </div>
          <div class="stat-note">${ICONS.info}<span>${esc(wc.note)}<br>הבדיקה האוטומטית הבאה: יום שישי ב-09:00.</span></div>
        </div>
      </details>
    `;

    const ytList = $('#gapsYtList');
    const search = $('#gapsYtQ');
    if (search && ytList) {
      search.addEventListener('input', () => {
        S.gapsYtQ = search.value;
        const qq = search.value.trim().toLowerCase();
        ytList.innerHTML = gaps.youtubeWithoutSpotify.items
          .filter((x) => !qq || (x.title + ' ' + x.url).toLowerCase().includes(qq))
          .map((x) => `<div class="gap-item"><span class="gd">${esc(x.dur)}</span><span class="gt"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></span></div>`).join('') || '<p class="muted">אין תוצאות.</p>';
      });
    }
  }

  /* ---------- settings ---------- */
  function renderSettings() {
    const { live, gaps, lessons } = S.data;
    const sv = live.sources;
    const src = (key, name, icon, countLabel) => {
      const s = sv[key];
      return `<div class="card card-pad set-card">
        <h3>${icon} ${name} <span class="pill-ok" style="margin-inline-start:auto"><i></i>${s.ok ? 'מחובר' : 'לא זמין'}</span></h3>
        <dl class="kv">
          <dt>${countLabel}</dt><dd>${num(s.count)}</dd>
          <dt>עודכן</dt><dd>${esc(fmtUpdated(s.updatedAt || live.fetchedAt))}</dd>
        </dl>
        <div class="link-row"><a class="btn ghost small" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">פתח את המקור</a></div>
      </div>`;
    };

    const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    const canInstall = !!S.installPrompt;

    const view = $('#view-settings');
    view.innerHTML = `
      <div class="page-head">
        <div>
          <p class="eyebrow">${ICONS.settings} הגדרות וחיבורים</p>
          <h1>מאיפה מגיעים הנתונים ואיך הם מתעדכנים</h1>
          <p class="lead">האתר סטטי: אין התחברות, אין מסד נתונים ואין שום קוד סוד בקובץ.</p>
        </div>
      </div>

      <h2 class="section-title">${ICONS.install} האפליקציה בטלפון <small>${standalone ? 'פתוחה כאפליקציה' : 'אפשר להוסיף למסך הבית'}</small></h2>
      <div class="card card-pad set-card">
        <h3>${ICONS.install} מראה ותחושה של אפליקציה</h3>
        <p>האתר מותאם לטלפון: ניווט תחתון, כפתורים נוחים לאצבע, ורוחב שמתאים את עצמו למסך. אפשר להוסיף אותו למסך הבית ולפתוח במסך מלא.</p>
        ${canInstall ? `<button class="btn install-btn" id="installBtn" type="button">הוסף למסך הבית</button>` : ''}
        <ul style="margin-top:10px">
          <li><b>אייפון (Safari):</b> כפתור השיתוף → "הוסף למסך הבית".</li>
          <li><b>אנדרואיד (Chrome):</b> תפריט ⋮ → "התקן אפליקציה" או "הוסף למסך הבית".</li>
        </ul>
      </div>

      <h2 class="section-title">${ICONS.refresh} מקורות הנתונים</h2>
      <div class="settings-grid">
        ${src('youtube', 'יוטיוב — הרב דוד גבירצמן - כיסופים', ICONS.youtube, 'סרטונים ציבוריים')}
        ${src('spotify', 'ספוטיפיי — הרב דוד גבירצמן - כיסופים', ICONS.spotify, 'פרקים')}
        ${src('kolhalashon', 'קול הלשון — דף הרב (3042)', ICONS.kol, 'שיעורים')}
        <div class="card card-pad set-card">
          <h3>${ICONS.list} רשימת השיעורים <span class="pill-ok" style="margin-inline-start:auto"><i></i>תמונת מצב</span></h3>
          <dl class="kv">
            <dt>מקור</dt><dd>הגיליון הפרטי "שיעורים שעוד לא עלו"</dd>
            <dt>שיעורים</dt><dd>${num(lessons.meta.total)}</dd>
            <dt>מוכנים להעלאה</dt><dd>${num(lessons.meta.ready)}</dd>
            <dt>סדרות במעקב</dt><dd>${num(lessons.meta.seriesCount)}</dd>
            <dt>עודכן</dt><dd>${esc(fmtDateShort(lessons.meta.generatedAt))}</dd>
          </dl>
          <p style="margin-top:10px">הטבלה באתר היא עותק מוקטן של הגיליון. לא מוצגים בה נתיבי קבצים בכונן, שמות קבצים או הערות פנימיות.</p>
        </div>
      </div>

      <h2 class="section-title">${ICONS.refresh} איך זה מתעדכן</h2>
      <div class="card card-pad set-card">
        <ul>
          <li><b>נתונים חיים (יוטיוב, ספוטיפיי, קול הלשון):</b> נמשכים אוטומטית מהמקורות הציבוריים אל <code>data/live.json</code> פעם ביום על ידי סקריפט מתוזמן ב-GitHub Actions (אפשר גם ידנית: <code>python scripts/refresh_live.py</code>).</li>
          <li><b>רשימת השיעורים:</b> <code>data/lessons…</code> (דחוס) נבנית מהגיליון הפרטי ומתעדכנת בבדיקה השבועית של הצוות.</li>
          <li><b>פערים:</b> <code>data/gaps…</code> — תוצאת ההשוואה האחרונה בין ספוטיפיי ליוטיוב ובדיקת הכפילויות בקול הלשון (${esc(fmtDateShort(gaps.checkedAt))}).</li>
          <li><b>בדיקה שבועית:</b> רצה בימי שישי ב-09:00 ומשווה כל שיעור שעלה ליוטיוב מול ספוטיפיי.</li>
          <li><b>התור להעלאה:</b> מחושב בדפדפן מתוך אותה רשימת שיעורים — בלי קובץ נוסף.</li>
        </ul>
      </div>

      <h2 class="section-title">${ICONS.shield} פרטיות ואבטחה</h2>
      <div class="settings-grid">
        <div class="card card-pad set-card">
          <h3>${ICONS.shield} מה נשמר ומה לא</h3>
          <ul>
            <li>אין אנליטיקס, אין טראקרים ואין סקריפטים או גופנים חיצוניים.</li>
            <li>אין התחברות ואין איסוף פרטים אישיים.</li>
            <li>הוסרו כל המפתחות והסודות שהיו בגרסה הקודמת (Firebase, Captivate, ntfy).</li>
            <li>הנתונים באתר מיועדים לצוות כיסופים בלבד ואינם מופצים לשום מקום אחר.</li>
          </ul>
        </div>
        <div class="card card-pad set-card">
          <h3>${ICONS.info} מה כן מוצג</h3>
          <ul>
            <li>שם השיעור, סדרה, קטגוריה, מספר, מקום, אורך, סוג המדיה והסטטוס.</li>
            <li>מוני הסרטונים, הפרקים והשיעורים ותאריך העדכון האחרון.</li>
            <li>רשימות הפערים והשוואות בלבד.</li>
          </ul>
          <div class="link-row">
            <a class="btn ghost small" href="data/files.json" target="_blank" rel="noopener">data/files.json</a>
            <a class="btn ghost small" href="data/live.json" target="_blank" rel="noopener">data/live.json</a>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- actions ---------- */
  function openLesson(id) {
    S.f = emptyFilters();
    S.f.quick = 'ready';
    S.lessonMode = 'table';
    S.limit = 200;
    S.highlight = id;
    if (S.view === 'lessons') {
      renderLessons();
      const el = $('#view-lessons'); if (el) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
    } else {
      location.hash = '#lessons';
    }
  }

  async function doInstall() {
    const p = S.installPrompt;
    if (!p) return;
    try {
      p.prompt();
      const choice = await p.userChoice;
      S.installPrompt = null;
      if (choice && choice.outcome === 'accepted') { const b = $('#installBtn'); if (b) b.hidden = true; }
    } catch (_) {}
  }

  /* ---------- events ---------- */
  function bindEvents() {
    window.addEventListener('hashchange', () => {
      const v = currentView();
      if (v === S.view && S.data) return;
      setView(v);
    });
    window.addEventListener('scroll', () => {
      const h = $('#siteHeader');
      if (h) h.classList.toggle('scrolled', window.scrollY > 6);
    }, { passive: true });

    const themeBtn = $('#themeBtn');
    const applyTheme = (t) => {
      const real = t === 'auto' ? (new Date().getHours() >= 19 || new Date().getHours() < 6 ? 'dark' : 'light') : t;
      document.documentElement.dataset.theme = real;
      if (themeBtn) themeBtn.innerHTML = real === 'dark' ? ICONS.sun : ICONS.moon;
    };
    let savedTheme = 'auto';
    try { savedTheme = localStorage.getItem('kisTheme') || 'auto'; } catch (_) {}
    applyTheme(savedTheme);
    if (themeBtn) themeBtn.addEventListener('click', () => {
      const cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('kisTheme', next); } catch (_) {}
      applyTheme(next);
    });

    const mq = window.matchMedia('(min-width: 861px)');
    const syncDrawer = () => {
      S.filtersOpen = mq.matches;
      const d = $('#filterDrawer');
      if (d) d.open = mq.matches;
    };
    if (mq.addEventListener) mq.addEventListener('change', syncDrawer);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      S.installPrompt = e;
      const b = $('#installBtn');
      if (b) b.hidden = false;
      if (S.view === 'settings') renderSettings();
    });
    window.addEventListener('appinstalled', () => {
      S.installPrompt = null;
      if (S.view === 'settings') renderSettings();
    });

    const main = $('#main');
    main.addEventListener('toggle', (e) => {
      if (e.target && e.target.id === 'filterDrawer') S.filtersOpen = e.target.open;
    }, true);
    main.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'fQ') {
        S.f.q = t.value;
        S.limit = 60; S.seriesLimit = 48;
        if (S.lessonMode === 'table') paintLessons(); else paintSeries();
      }
    });
    main.addEventListener('change', (e) => {
      const t = e.target;
      const map = { fCat: 'cat', fSeries: 'series', fReason: 'reason', fPlace: 'place', fLen: 'len', fMedia: 'media', fYt: 'yt', fSp: 'sp', fSetStatus: 'setStatus' };
      if (map[t.id]) {
        S.f[map[t.id]] = t.value;
        S.limit = 60; S.seriesLimit = 48;
        if (S.lessonMode === 'table') paintLessons(); else paintSeries();
        const badge = $('#filterDrawer .drawer-badge');
        if (badge) {
          const n = ['cat', 'series', 'reason', 'place', 'len', 'media', 'yt', 'sp', 'setStatus'].filter((k) => S.f[k]).length + (S.f.quick ? 1 : 0);
          badge.dataset.n = String(n);
          badge.textContent = n ? String(n) : '';
        }
      }
    });
    main.addEventListener('click', (e) => {
      const t = e.target.closest('button, a');
      if (!t) return;

      if (t.id === 'installBtn') { doInstall(); return; }
      if (t.dataset.scroll) {
        const target = document.getElementById(t.dataset.scroll);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (t.id === 'fReset') {
        S.f = emptyFilters();
        S.limit = 60; S.seriesLimit = 48;
        renderLessons();
        return;
      }
      if (t.closest('.seg') && t.dataset.mode) {
        S.lessonMode = t.dataset.mode;
        S.limit = 60; S.seriesLimit = 48;
        renderLessons();
        return;
      }
      if (t.id === 'lessonsMore') { S.limit += 60; paintLessons(); return; }
      if (t.id === 'seriesMore') { S.seriesLimit += 48; paintSeries(); return; }
      if (t.closest('#quickChips') && t.dataset.quick != null) {
        S.f.quick = t.dataset.quick;
        $$('#quickChips .chip').forEach((c) => c.classList.toggle('on', c.dataset.quick === S.f.quick));
        S.limit = 60;
        paintLessons();
        return;
      }
      if (t.closest('#lessonsTable thead')) {
        const th = t.closest('th');
        if (!th || !th.dataset.sort) return;
        const k = th.dataset.sort;
        if (S.sort.key === k) S.sort.dir *= -1; else { S.sort.key = k; S.sort.dir = 1; }
        paintLessons();
        return;
      }
      if (t.dataset.openLesson) {
        e.preventDefault();
        openLesson(Number(t.dataset.openLesson));
        return;
      }
      if (t.dataset.quick != null && !t.closest('#quickChips')) {
        S.f = emptyFilters();
        S.f.quick = t.dataset.quick;
        S.lessonMode = 'table';
        S.limit = 60;
        return;
      }
      if (t.dataset.mode && !t.closest('.seg')) {
        S.f = emptyFilters();
        S.lessonMode = t.dataset.mode;
        S.limit = 60; S.seriesLimit = 48;
        return;
      }
    });
  }

  /* ---------- boot ---------- */
  function skeleton() {
    return `<div class="loading" aria-hidden="true">
      <div class="sk" style="width:34%;height:28px"></div>
      <div class="sk" style="width:62%;height:16px"></div>
      <div class="sk" style="width:100%;height:180px;border-radius:24px;margin-top:6px"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
        <div class="sk" style="height:96px;border-radius:20px"></div>
        <div class="sk" style="height:96px;border-radius:20px"></div>
        <div class="sk" style="height:96px;border-radius:20px"></div>
        <div class="sk" style="height:96px;border-radius:20px"></div>
      </div>
    </div>`;
  }

  async function boot() {
    bindEvents();
    const view = currentView();
    S.view = view;
    $$('.view').forEach((el) => { el.hidden = el.id !== 'view-' + view; });
    $$('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.view === view));
    $('#view-' + view).innerHTML = skeleton();
    try {
      await loadData();
      const badge = $('#updatedBadge');
      if (badge) badge.innerHTML = `<i></i>עודכן ${esc(fmtUpdated(S.data.live.fetchedAt))}`;
      renderView(view);
    } catch (err) {
      $('#view-' + view).innerHTML = `<div class="error-card"><b>לא הצלחתי לטעון את הנתונים</b><p>בדוק את החיבור ונסה לרענן.</p><button class="btn" type="button" onclick="location.reload()">רענן</button></div>`;
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

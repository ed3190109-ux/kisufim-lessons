/* כיסופים · פרטי שיעור מתוזמן — גיליון שנפתח בלחיצה על שיעור בלוח הזמנים
   מציג את מספר השיעור, מתי הוא מתוזמן, והסטטוס בכל פלטפורמה: יוטיוב (קישור ישר או סטודיו),
   ספוטיפיי (קישור או "עדיין אין") וקול הלשון. קורא את נתוני האתר ומשלים מהלוח החי כשיש חיבור. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const TZ = 'Asia/Jerusalem';
  const STUDIO = 'https://studio.youtube.com/video/';
  const WATCH = 'https://www.youtube.com/watch?v=';
  const YT_CHANNEL = 'https://www.youtube.com/@kisufim';
  const YT_SEARCH = 'https://www.youtube.com/@kisufim/search?query=';
  const SP_SHOW = 'https://open.spotify.com/show/4Pg193G2e1G7CWjan0jvwT';
  const KH_PLAY = 'https://www.kolhalashon.com/he/regularSite/playShiur/';
  const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1Hlc_OylMQaRTtZXpFnZQ20pPLxPUUoiecgInZOD5l74/edit';

  const PLACES = ['ירושלים', 'בני ברק', 'בית שמש', 'רמת גן', 'צפת', 'טבריה', 'אלעד', 'ביתר', 'זום', 'מצפה שמש', 'הר היעלה', 'חוות הנמורה', 'אשדוד', 'פתח תקווה', 'תל אביב', 'חיפה', 'מודיעין'];

  const ICONS = {
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 16 8M10 8h6v6"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3.5"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.7 12 4.7 12 4.7s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8z"/><path d="m10 15 5-3-5-3z"/></svg>',
    sp: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 10.5c2.5-.8 5.2-.5 7.5 1M8.5 13.5c2-.6 4.2-.4 6 .8M9 16.2c1.5-.4 3-.3 4.4.5"/></svg>',
    kh: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    wait: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7M8 11h5"/></svg>',
  };

  /* ---------- time helpers (Asia/Jerusalem) ---------- */
  let dtf = null;
  function tzParts(ms) {
    if (!dtf) dtf = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const p = {};
    for (const x of dtf.formatToParts(new Date(ms))) if (x.type !== 'literal') p[x.type] = x.value;
    return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute };
  }
  const pad2 = (n) => (n < 10 ? '0' : '') + n;
  const WD = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'];
  function dayLabel(ms) {
    const p = tzParts(ms);
    const wd = new Date(Date.UTC(p.y, p.mo - 1, p.d)).getUTCDay();
    if (wd === 6 && p.h >= 18) return 'מוצאי שבת';
    if (wd === 6) return 'שבת';
    if (wd === 5 && p.h >= 18) return 'ערב שבת';
    return WD[wd];
  }
  const dmy = (ms) => { const p = tzParts(ms); return p.d + '.' + p.mo + '.' + p.y; };
  const dm = (ms) => { const p = tzParts(ms); return p.d + '.' + p.mo; };
  const hm = (ms) => { const p = tzParts(ms); return pad2(p.h) + ':' + pad2(p.mi); };
  function daysUntil(ms) {
    const a = tzParts(Date.now()), b = tzParts(ms);
    return Math.round((Date.UTC(b.y, b.mo - 1, b.d) - Date.UTC(a.y, a.mo - 1, a.d)) / 86400000);
  }
  function relDay(ms) {
    const d = daysUntil(ms);
    if (d === 0) return 'היום';
    if (d === 1) return 'מחר';
    if (d === 2) return 'בעוד יומיים';
    if (d < 0) return d === -1 ? 'אתמול' : 'לפני ' + Math.abs(d) + ' ימים';
    return 'בעוד ' + d + ' ימים';
  }
  function ilMs(dateIso, timeStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateIso || ''));
    if (!m) return 0;
    const t = /^(\d{1,2}):(\d{2})/.exec(String(timeStr || '')) || [0, '20', '45'];
    const want = Date.UTC(+m[1], +m[2] - 1, +m[3], +(t[1] || 20), +(t[2] || 45));
    let guess = want;
    for (let i = 0; i < 4; i++) {
      const p = tzParts(guess);
      const got = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi);
      if (got === want) break;
      guess += (want - got);
    }
    return guess;
  }
  function todayIso() {
    const p = tzParts(Date.now());
    return p.y + '-' + pad2(p.mo) + '-' + pad2(p.d);
  }

  /* ---------- text helpers ---------- */
  function norm(s) {
    return String(s || '')
      .replace(/[״׳"'`’“”]/g, '')
      .replace(/[()\[\]{}|｜,.;:!?\-–—_\n\r\t]/g, ' ')
      .replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  const tokens = (s) => norm(s).split(' ').filter((t) => t.length > 1 && !/^\d+$/.test(t));
  const numKey = (n) => { const s = String(n == null ? '' : n).trim(); return /^\d{1,3}$/.test(s) ? String(parseInt(s, 10)) : ''; };
  const CHAPTER_RX = /(שיחה|תורה)\s+([א-ת]{2,4})(?:\s|$)/;
  function chapterOf(text) {
    const m = CHAPTER_RX.exec(norm(text));
    return m ? m[1] + ' ' + m[2] : '';
  }
  function chapterRaw(text) {
    const m = /(שיחה|תורה)\s+([\u0590-\u05FF"״'׳]{1,5})(?=\s|$)/.exec(String(text || ''));
    return m ? { kind: m[1], text: m[2] } : null;
  }
  function durationText(d) {
    if (d == null || d === '') return '';
    const s = String(d).trim();
    if (!s) return '';
    if (/^\d{1,3}:\d{2}/.test(s)) return s;
    const n = Number(s);
    if (!isFinite(n)) return s;
    if (n >= 60) return Math.floor(n / 60) + ':' + pad2(n % 60);
    return n + ' דק׳';
  }
  function topicOf(title, series) {
    const segs = String(title || '').split(/\s*[|｜]\s*/).map((x) => x.trim()).filter(Boolean)
      .filter((x) => !/גבירצמן/.test(x) && !/^הרב\s+דוד/.test(x) && !/^פשוט לחיות עם השם/.test(x));
    if (!segs.length) return '';
    if (segs.length === 1) {
      const s = segs[0];
      const ns = norm(s);
      if (series && ns === norm(series)) return '';
      if (series && ns.indexOf(norm(series)) === 0 && ns.length <= norm(series).length + 12) return '';
      if (/^(שיעור|שיחה|תורה|מעשה)\s+[\u0590-\u05FF"״'׳]+(\s+\d{1,3})?$/.test(s)) return '';
      return s;
    }
    const isRef = (s) => {
      const ns = norm(s);
      if (series && ns.indexOf(norm(series)) !== -1 && (chapterOf(s) || ns.length <= norm(series).length + 14)) return true;
      if (/^(שיחה|תורה)\s/.test(ns) && chapterOf(s)) return true;
      return false;
    };
    return segs.find((s) => !isRef(s)) || segs[0];
  }

  /* ---------- parse a YouTube title (for the live board) ---------- */
  function parseLiveTitle(raw) {
    const full = String(raw || '').replace(/\s+/g, ' ').trim();
    const placeRx = new RegExp('\\((' + PLACES.join('|') + ')[^)]*\\)');
    let place = '';
    const pm = placeRx.exec(full);
    if (pm) place = pm[1];
    let part = '';
    const partM = /\{\s*(\d{1,3})\s*\}/.exec(full);
    if (partM) part = partM[1];

    const rawSegs = full.split(/\s*[|｜]\s*/).map((s) => s.trim()).filter(Boolean)
      .filter((s) => !/גבירצמן/.test(s) && !/Gvirtzman/i.test(s) && !/^פשוט לחיות עם השם/.test(s));

    // "תורה סב 03 - תרומתו החשובה..." → split on " - " when the left part ends with a number
    const segs = [];
    for (const s of rawSegs) {
      const m = /^(.{2,60}?)\s+-\s+(.+)$/.exec(s);
      if (m && /\d{1,3}\s*$/.test(m[1])) { segs.push(m[1]); segs.push(m[2]); }
      else segs.push(s);
    }
    const strip = (s) => s.replace(placeRx, '').replace(/\{\s*\d{1,3}\s*\}/g, '').replace(/[\s\-–—]+$/, '').replace(/^[\s\-–—]+/, '').trim();
    const cleaned = segs.map(strip).filter(Boolean);

    let num = '', series = '', sub = '', topic = '';
    const HINT = /(תורה|שיחה|מעשה|הר"ן|הרן|ליקוטי|סיפורי|פרשת|מועד|הילול|נשיא|צדיק|שיעור|חיים שיש|אבות|בנים)/;
    for (const s of cleaned) {
      if (/\bשיעור\s+(\d{1,3})\b/.test(s)) { const m = /\bשיעור\s+(\d{1,3})\b/.exec(s); if (!num) num = m[1]; }
      const m = /^(.*?)[\s\-–—]*#?(\d{1,3})$/.exec(s);
      if (m && m[1].trim().length > 1 && HINT.test(m[1])) {
        if (!num) { num = m[2]; series = m[1].replace(/[\s\-–—]+$/, '').trim(); }
      }
    }
    if (!series) {
      for (const s of cleaned) {
        const m = /^(.*?)?(שיחה|תורה)\s+([א-ת"״']{1,5})(?:\s+(\d{1,3}))?/.exec(s);
        if (m && m[3]) {
          sub = (m[2] + ' ' + m[3]).trim();
          if (m[1] && m[1].trim()) series = m[1].trim();
          if (!num && m[4]) num = m[4];
          break;
        }
      }
    }
    if (!series) {
      for (const s of cleaned) {
        const m = /^(.*?)\s*(שיחה|תורה)\s+([א-ת"״']{1,5})/.exec(s);
        if (m && m[3]) { series = (m[1] || '').trim(); sub = (m[2] + ' ' + m[3]).trim(); break; }
      }
    }
    if (!series) {
      // "משיחות הר״ן" suffix
      for (const s of cleaned) {
        if (/משיחות הר/.test(s)) { series = 'שיחות הר״ן'; break; }
      }
    }
    // topic: the longest remaining piece that isn't the series/chapter reference
    const refNorms = new Set([norm(series), norm(series + ' ' + (num || '')), norm(sub), norm(sub + ' ' + (num || ''))].filter(Boolean));
    const others = cleaned.filter((s) => {
      const ns = norm(s);
      if (refNorms.has(ns)) return false;
      if (/^סדרה חדשה/.test(s)) return false;
      if (series && ns.indexOf(norm(series)) === 0 && ns.length <= norm(series).length + 16) return false;
      if (sub && ns.indexOf(norm(sub)) === 0 && ns.length <= norm(sub).length + 16) return false;
      return true;
    });
    if (others.length) {
      topic = others.slice().sort((a, b) => b.length - a.length)[0].replace(/^סדרה חדשה!\s*/, '').trim();
    }
    if (!series && cleaned.length) series = cleaned[0];
    return { num, part, series, sub, topic, place };
  }

  /* ---------- data ---------- */
  const D = { raw: null, loading: null, modal: null, lastFocus: null, open: false, current: null };

  async function loadGz(name, parts) {
    if (!('DecompressionStream' in window)) throw new Error('no-gzip');
    const chunks = [];
    for (let i = 0; i < parts; i++) {
      const r = await fetch(`data/${name}.gz.${i}.b64`, { cache: 'no-store' });
      if (!r.ok) throw new Error(name + ' ' + i + ' ' + r.status);
      chunks.push((await r.text()).trim());
    }
    const bin = atob(chunks.join(''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return JSON.parse(await new Response(stream).text());
  }

  function ensureData() {
    if (D.raw) return Promise.resolve(D.raw);
    if (D.loading) return D.loading;
    D.loading = (async () => {
      const files = await fetch('data/files.json', { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('files ' + r.status); return r.json(); });
      const [lessons, live, gaps, sched] = await Promise.all([
        loadGz('lessons', files.lessons.parts),
        fetch('data/live.json', { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('live ' + r.status); return r.json(); }),
        loadGz('gaps', files.gaps.parts).catch(() => ({})),
        fetch('data/scheduled.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      const rows = (lessons.lessons || []).map((r) => {
        const ytState = (lessons.ytStates || [])[r[10]] || '';
        const reason = (lessons.reasons || [])[r[9]] || '';
        return {
          id: r[0],
          cat: (lessons.categories || [])[r[1]] || '',
          series: (lessons.seriesNames || [])[r[2]] || '',
          sub: r[3] || '',
          num: r[4] || '',
          title: r[5] || '',
          place: (lessons.places || [])[r[6]] || '',
          dur: r[7],
          reason,
          ytState,
          onYt: !!ytState || reason === 'כבר עלה',
          sp: r[11] === 1,
        };
      });
      const kh = [];
      const khSrc = (gaps && gaps.kolhalashon) || {};
      for (const it of khSrc.latest || []) if (it && it.id) kh.push({ id: String(it.id), title: it.title || '', dur: it.dur || '' });
      const liveYt = (live && live.sources && live.sources.youtube) || {};
      const liveSp = (live && live.sources && live.sources.spotify) || {};
      const raw = {
        rows,
        live,
        kh,
        ytLatest: liveYt.latest || [],
        spLatest: liveSp.latest || [],
        gaps,
        sched,
        updatedAt: (live && live.fetchedAt) || '',
        ytUpdated: liveYt.updatedAt || '',
        spUpdated: liveSp.updatedAt || '',
        khUpdated: khSrc.updatedAt || '',
      };
      D.raw = raw;
      return raw;
    })();
    return D.loading;
  }

  function getSchedule() {
    const st = window.__kisSched && window.__kisSched.state;
    if (st && st.schedule) return st.schedule;
    return D.raw && D.raw.sched;
  }
  function getLiveSched() {
    const g = window.__kisGoogle && window.__kisGoogle.state;
    if (g && g.status === 'live' && Array.isArray(g.sched)) return g.sched;
    return null;
  }

  /* ---------- matching ---------- */
  function scoreRow(q, row) {
    const qNum = numKey(q.num);
    const rNum = numKey(row.num);
    if (qNum && rNum && qNum !== rNum) return 0;
    const chap = chapterOf([q.sub, q.title, q.series].join(' '));
    const rn = norm([row.series, row.sub, row.title].join(' '));
    if (chap && rn.indexOf(chap) === -1) return 0;
    if (qNum && !rNum) {
      const t = norm(row.title + ' ' + row.sub);
      if (!new RegExp('(^| )0?' + qNum + '( |$)').test(t)) return 0;
    }
    const qt = tokens([q.series, q.sub, q.title].join(' '));
    if (!qt.length) return 0;
    let hits = 0;
    for (const t of qt) if (rn.indexOf(t) !== -1) hits++;
    const ratio = hits / qt.length;
    if (ratio < 0.6) return 0;
    return ratio + (qNum ? 0.3 : 0) + (chap ? 0.25 : 0);
  }
  function matchRow(q, rows) {
    let best = null, bestScore = 0;
    for (const r of rows) {
      const s = scoreRow(q, r);
      if (s > bestScore) { bestScore = s; best = r; }
    }
    return best;
  }
  function matchLive(q, list) {
    if (!list || !list.length) return null;
    const qNum = numKey(q.num);
    const chap = chapterOf([q.sub, q.title, q.series].join(' '));
    const qt = tokens([q.series, q.sub, q.title].join(' '));
    let best = null, bestScore = 0;
    for (const v of list) {
      const meta = parseLiveTitle(v.raw || v.title);
      const vn = norm([meta.series, meta.sub, meta.topic, v.title, v.raw].join(' '));
      if (chap && vn.indexOf(chap) === -1) continue;
      const vNum = numKey(meta.num || v.num);
      if (qNum && vNum && qNum !== vNum) continue;
      let hits = 0;
      for (const t of qt) if (vn.indexOf(t) !== -1) hits++;
      const ratio = qt.length ? hits / qt.length : 0;
      if (ratio < 0.55) continue;
      const s = ratio + (qNum && vNum === qNum ? 0.4 : 0) + (chap ? 0.3 : 0);
      if (s > bestScore) { bestScore = s; best = v; }
    }
    return best;
  }
  function matchSpotify(q, list) {
    if (!list || !list.length) return null;
    const chap = chapterOf([q.sub, q.title, q.series].join(' '));
    const qt = tokens([q.series, q.sub, q.title].join(' '));
    for (const it of list) {
      const tn = norm(it.title);
      if (chap && tn.indexOf(chap) === -1) continue;
      let hits = 0;
      for (const t of qt) if (tn.indexOf(t) !== -1) hits++;
      if (qt.length && hits / qt.length >= 0.75) return it;
    }
    return null;
  }
  function matchKh(q, list) {
    if (!list || !list.length) return null;
    const chap = chapterOf([q.sub, q.title, q.series].join(' '));
    const qt = tokens([q.series, q.sub, q.title].join(' '));
    let best = null, bestScore = 0;
    for (const it of list) {
      const tn = norm(it.title);
      if (chap && tn.indexOf(chap) === -1) continue;
      let hits = 0;
      for (const t of qt) if (tn.indexOf(t) !== -1) hits++;
      const ratio = qt.length ? hits / qt.length : 0;
      if (ratio >= 0.7 && ratio > bestScore) { bestScore = ratio; best = it; }
    }
    return best;
  }
  function queuedForSeries(series, rows) {
    const target = norm(series);
    if (!target) return null;
    let best = null;
    for (const r of rows) {
      if (r.reason !== 'אין סיבה' || r.onYt) continue;
      const s = norm(r.series);
      const t = norm(r.title);
      if (s !== target && t.indexOf(target) === -1) continue;
      if (!best || r.id < best.id) best = r;
    }
    return best;
  }

  /* ---------- models ---------- */
  function dayNameFor(day, sched) {
    if (day && day.name) return day.name;
    const slot = ((sched && sched.weekly) || []).find((w) => w.key === day.slot);
    if (slot && slot.day) return slot.day;
    const ms = ilMs(day.date, day.time || (sched && sched.time) || '20:45');
    return ms ? dayLabel(ms) : '';
  }
  function slotOf(day, sched) {
    return ((sched && sched.weekly) || []).find((w) => w.key === day.slot) || null;
  }

  function modelFromBoard(day, lesson) {
    const sched = getSchedule();
    const time = day.time || (sched && sched.time) || '20:45';
    const whenMs = ilMs(day.date, time);
    const slot = slotOf(day, sched);
    const series = lesson.series || (slot && slot.series) || '';
    return {
      kind: 'board',
      date: day.date,
      time,
      whenMs,
      dayName: dayNameFor(day, sched),
      series,
      sub: lesson.sub && lesson.sub !== 'שיעור שבועי' ? lesson.sub : '',
      num: lesson.num || '',
      title: lesson.title || '',
      place: lesson.place || '',
      dur: lesson.dur || '',
      videoId: lesson.videoId || '',
      source: day.source || 'board',
      placeholder: !(lesson.num || lesson.title) && !(lesson.sub && lesson.sub !== 'שיעור שבועי'),
      raw: '',
    };
  }

  function modelFromLive(v) {
    const meta = parseLiveTitle(v.raw || v.title);
    const p = tzParts(v.time);
    const date = p.y + '-' + pad2(p.mo) + '-' + pad2(p.d);
    return {
      kind: 'live',
      date,
      time: hm(v.time),
      whenMs: v.time,
      dayName: dayLabel(v.time),
      series: meta.series || v.series || '',
      sub: meta.sub || '',
      num: numKey(meta.num || v.num) ? (meta.num || v.num) : (meta.num || v.num || ''),
      title: meta.topic || v.title || '',
      place: meta.place || '',
      dur: v.dur || '',
      videoId: v.id,
      source: 'youtube',
      placeholder: false,
      raw: v.raw || '',
      publishAt: v.time,
      part: meta.part || '',
    };
  }

  /* ---------- resolution ---------- */
  function resolve(m, data) {
    const now = Date.now();
    const liveSched = getLiveSched();
    let row = null;
    let queued = null;
    let eff = m;

    if (m.placeholder) {
      queued = queuedForSeries(m.series, data.rows);
      if (queued) {
        const qp = parseLiveTitle(queued.title);
        const top = qp.topic || topicOf(queued.title, queued.series);
        eff = Object.assign({}, m, {
          series: qp.series || queued.series || m.series,
          sub: qp.sub || queued.sub || m.sub,
          num: qp.num || queued.num || '',
          title: top || m.title,
          place: queued.place && queued.place !== 'לא ידוע' ? queued.place : m.place,
          dur: durationText(queued.dur) || m.dur,
          fromQueue: true,
          fullText: queued.title,
        });
        row = queued;
      }
    } else {
      row = matchRow({ series: m.series, sub: m.sub, num: m.num, title: m.title }, data.rows);
    }

    // live YouTube scheduled video (by id or by match)
    let liveV = null;
    if (m.videoId && liveSched) liveV = liveSched.find((x) => x.id === m.videoId) || null;
    if (!m.videoId && liveSched && !m.placeholder) liveV = matchLive({ series: eff.series, sub: eff.sub, num: eff.num, title: eff.title }, liveSched);
    if (!m.videoId && liveSched && m.placeholder && queued) liveV = matchLive({ series: eff.series, sub: eff.sub, num: eff.num, title: eff.title }, liveSched);

    const videoId = m.videoId || (liveV && liveV.id) || '';
    const publishMs = liveV ? liveV.time : (m.videoId ? m.whenMs : 0);
    // שיעור עם תאריך עתידי בלוח הזמנים נחשב מתוזמן — גם כשלא נמשך מיוטיוב
    const boardMs = !m.publishAt && m.whenMs ? m.whenMs : 0;
    const ytSchedMs = publishMs && publishMs > now ? publishMs : (boardMs && boardMs > now ? boardMs : 0);
    const isScheduled = !!ytSchedMs;

    // ---- YouTube status ----
    let yt;
    if (videoId) {
      const past = publishMs && publishMs <= now;
      if (past) {
        yt = { cls: 'on', label: 'פורסם ביוטיוב', note: 'פורסם ב-' + dayLabel(publishMs) + ' ' + dm(publishMs) + ' · ' + hm(publishMs), url: WATCH + encodeURIComponent(videoId), btn: 'צפה ביוטיוב' };
      } else if (publishMs) {
        yt = { cls: 'sched', label: 'מתוזמן ליוטיוב', note: 'יפורסם ב-' + dayLabel(publishMs) + ' ' + dmy(publishMs) + ' בשעה ' + hm(publishMs), url: STUDIO + encodeURIComponent(videoId) + '/edit', btn: 'פתח בסטודיו', watch: WATCH + encodeURIComponent(videoId) };
      } else {
        yt = { cls: 'sched', label: 'מתוזמן ליוטיוב', note: 'הסרטון כבר הועלה ופרטי במצב מתוזמן', url: STUDIO + encodeURIComponent(videoId) + '/edit', btn: 'פתח בסטודיו' };
      }
    } else if (row && (row.ytState || row.onYt)) {
      const st = String(row.ytState || '').replace('נראה שכבר ביוטיוב: ', '').trim();
      const isSched = st === 'מתוזמן';
      const isPublic = !st || st === 'ציבורי' || st === 'לא רשום';
      const q = (row.title || eff.title || eff.series || '').split('|')[0].trim();
      yt = {
        cls: isSched ? 'sched' : 'on',
        label: isSched ? 'מתוזמן ליוטיוב' : 'עלה ליוטיוב',
        note: isSched ? 'מסומן בגיליון כמתוזמן' : (st ? 'סטטוס: ' + st : 'מופיע בגיליון כשיעור שעלה'),
      };
      if (row.ytState && isPublic) {
        yt.url = q ? YT_SEARCH + encodeURIComponent(q) : YT_CHANNEL;
        yt.btn = q ? 'חיפוש בערוץ' : 'לערוץ';
      }
    } else if (isScheduled) {
      yt = { cls: 'sched', label: 'מתוזמן ליוטיוב', note: 'מתוזמן לעלייה ב-' + dayLabel(ytSchedMs) + ' ' + dmy(ytSchedMs) + ' בשעה ' + hm(ytSchedMs) };
    } else {
      yt = { cls: 'wait', label: 'טרם עלה', note: 'השיעור עוד לא הועלה ליוטיוב' };
    }

    // ---- Spotify status ----
    let sp;
    const spHit = row && row.sp ? { title: row.title } : matchSpotify({ series: eff.series, sub: eff.sub, title: eff.title }, data.spLatest);
    if (row && row.sp) {
      sp = { cls: 'on', label: 'קיים בספוטיפיי', note: 'השיעור כבר הועלה לספוטיפיי', url: SP_SHOW, btn: 'האזן בספוטיפיי' };
    } else if (spHit && !row) {
      sp = { cls: 'on', label: 'קיים בספוטיפיי', note: spHit.date ? 'עודכן ' + spHit.date : '', url: SP_SHOW, btn: 'האזן בספוטיפיי' };
    } else if (yt && yt.cls === 'sched') {
      sp = { cls: 'sched', label: 'מתוזמן', note: 'יעלה לספוטיפיי אחרי יוטיוב' };
    } else {
      sp = { cls: 'wait', label: 'עדיין אין', note: 'השיעור עוד לא הועלה לספוטיפיי' };
    }

    // ---- Kol Halashon status ----
    let kh;
    const khHit = matchKh({ series: eff.series, sub: eff.sub, title: eff.title }, data.kh);
    if (khHit) {
      kh = { cls: 'on', label: 'קיים בקול הלשון', note: khHit.dur ? 'אורך ' + khHit.dur : '', url: KH_PLAY + encodeURIComponent(khHit.id), btn: 'האזן בקול הלשון' };
    } else {
      kh = { cls: 'wait', label: 'טרם עלה', note: 'לא נמצא בקול הלשון לפי הנתונים האחרונים' };
    }

    return { eff, row, queued, videoId, yt, sp, kh, liveMatched: !!liveV && !m.videoId };
  }

  /* ---------- UI ---------- */
  function modalEl() {
    if (D.modal) return D.modal;
    const el = document.createElement('div');
    el.className = 'ld-backdrop';
    el.id = 'ldModal';
    el.hidden = true;
    el.innerHTML = '<div class="ld-sheet" role="dialog" aria-modal="true" aria-labelledby="ldTitle" tabindex="-1">' +
      '<div class="ld-grip" aria-hidden="true"></div>' +
      '<button class="ld-x" type="button" data-ld-close aria-label="סגור">' + ICONS.x + '</button>' +
      '<div class="ld-scroll" id="ldBody"></div>' +
      '</div>';
    document.body.appendChild(el);
    D.modal = el;
    return el;
  }

  function openSheet() {
    const el = modalEl();
    if (!el.hidden) return;
    D.lastFocus = document.activeElement;
    el.hidden = false;
    document.documentElement.classList.add('ld-open');
    D.open = true;
    requestAnimationFrame(() => el.classList.add('is-in'));
    const sheet = el.querySelector('.ld-sheet');
    if (sheet && sheet.focus) try { sheet.focus({ preventScroll: true }); } catch (_) {}
  }

  function close() {
    if (!D.modal || D.modal.hidden) return;
    D.modal.classList.remove('is-in');
    D.modal.hidden = true;
    document.documentElement.classList.remove('ld-open');
    D.open = false;
    D.current = null;
    if (D.lastFocus && D.lastFocus.focus) try { D.lastFocus.focus({ preventScroll: true }); } catch (_) {}
    D.lastFocus = null;
  }

  function badgeText(eff) {
    const n = String(eff.num || '').trim();
    if (n) return { text: n, label: 'שיעור', long: n.length > 3 };
    const rawText = [eff.sub, eff.fullText || '', eff.title, eff.series].join(' ');
    const ch = chapterRaw(rawText);
    if (ch) return { text: ch.text, label: ch.kind, long: true };
    if (eff.part) return { text: 'חלק ' + eff.part, label: 'שיעור', long: true };
    return { text: '—', label: 'שיעור', long: false };
  }

  function headerHtml(m, eff, res) {
    const b = badgeText(eff);
    const seriesBits = [eff.series, eff.sub].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
    const title = eff.title || eff.series || 'שיעור מתוזמן';
    const chips = [];
    if (eff.place && PLACES.indexOf(eff.place) !== -1) chips.push('<span class="ld-chip">' + esc(eff.place) + '</span>');
    if (eff.dur) chips.push('<span class="ld-chip">' + esc(durationText(eff.dur)) + '</span>');
    if (res && res.yt && res.yt.cls === 'sched') chips.push('<span class="ld-chip is-sched">מתוזמן ליוטיוב</span>');
    else if (res && res.videoId && res.yt && res.yt.cls === 'on') chips.push('<span class="ld-chip">פורסם ביוטיוב</span>');
    const kicker = eff.fromQueue ? 'לפי הגיליון · השיעור הבא בסדרה' : (m.placeholder ? 'לוח ההעלאות' : 'שיעור מתוזמן');
    return '<div class="ld-head">' +
      '<span class="ld-badge' + (b.long ? ' is-long' : '') + '"><span>' + esc(b.label) + '</span><b>' + esc(b.text) + '</b></span>' +
      '<div class="ld-headtx">' +
      '<span class="ld-kicker">' + esc(kicker) + '</span>' +
      '<h3 class="ld-title" id="ldTitle">' + esc(title) + '</h3>' +
      (seriesBits.length && norm(seriesBits.join(' ')) !== norm(title) ? '<p class="ld-series">' + esc(seriesBits.join(' · ')) + '</p>' : '') +
      (chips.length ? '<div class="ld-chips">' + chips.join('') + '</div>' : '') +
      '</div></div>';
  }

  function whenHtml(m) {
    const ms = m.publishAt || m.whenMs;
    if (!ms) return '';
    const label = m.publishAt ? 'מתוזמן ליוטיוב' : 'מועד ההעלאה בלוח';
    return '<div class="ld-when">' +
      '<span class="ld-when-ico" aria-hidden="true">' + ICONS.cal + '</span>' +
      '<span class="ld-when-tx"><b>' + esc(dayLabel(ms)) + ' · ' + esc(dmy(ms)) + '</b>' +
      '<span>' + esc(hm(ms)) + ' · ' + esc(relDay(ms)) + ' · ' + esc(label) + '</span></span>' +
      '</div>';
  }

  function platHtml(key, name, ico, st) {
    const action = st.url
      ? '<a class="ld-go" href="' + esc(st.url) + '" target="_blank" rel="noopener">' + esc(st.btn || 'פתח') + ICONS.ext + '</a>'
      : '';
    const dot = st.cls === 'wait' ? ICONS.wait : ICONS.check;
    return '<div class="ld-plat is-' + st.cls + '" data-p="' + key + '">' +
      '<span class="ld-pico" aria-hidden="true">' + ico + '</span>' +
      '<div class="ld-pmain">' +
      '<b>' + esc(name) + '</b>' +
      '<span class="ld-pstat">' + dot + esc(st.label) + '</span>' +
      (st.note ? '<small>' + esc(st.note) + '</small>' : '') +
      '</div>' +
      action +
      '</div>';
  }

  function bodyHtml(m, eff, res, data) {
    const noteBits = [];
    if (m.kind === 'live') noteBits.push('הלוח החי מיוטיוב');
    else if (res.liveMatched) noteBits.push('אומת מול הלוח החי ביוטיוב');
    else noteBits.push('לפי לוח ההעלאות השמור');
    if (data.ytUpdated || data.spUpdated) noteBits.push('עודכן ' + [data.ytUpdated, data.spUpdated].filter(Boolean).sort().slice(-1)[0]);
    return headerHtml(m, eff, res) + whenHtml(m) +
      '<div class="ld-plats">' +
      platHtml('yt', 'YouTube', ICONS.yt, res.yt) +
      platHtml('sp', 'ספוטיפיי', ICONS.sp, res.sp) +
      platHtml('kh', 'קול הלשון', ICONS.kh, res.kh) +
      '</div>' +
      '<p class="ld-foot">' + ICONS.book + '<span>' + esc(noteBits.join(' · ')) + '</span></p>';
  }

  function paint(html) {
    const body = $('#ldBody', modalEl());
    if (body) body.innerHTML = html;
  }

  function showLoading(m) {
    openSheet();
    const eff = Object.assign({}, m);
    paint(headerHtml(m, eff, {}) + whenHtml(m) +
      '<div class="ld-plats ld-plats-load"><div class="ld-skel"></div><div class="ld-skel"></div><div class="ld-skel"></div></div>');
  }
  function showError(m, e) {
    openSheet();
    paint(headerHtml(m, Object.assign({}, m), {}) + whenHtml(m) +
      '<div class="ld-err">לא הצלחתי לטעון את נתוני השיעורים עכשיו. נסה שוב בעוד רגע.</div>');
  }

  async function openModel(m) {
    D.current = m;
    showLoading(m);
    try {
      const data = await ensureData();
      if (D.current !== m) return;
      const res = resolve(m, data);
      paint(bodyHtml(m, res.eff, res, data));
    } catch (e) {
      if (D.current === m) showError(m, e);
    }
  }

  function openBoard(date, li) {
    const sched = getSchedule();
    if (!sched || !Array.isArray(sched.days)) { ensureData().then(() => openBoard(date, li)).catch(() => {}); return; }
    const day = sched.days.find((d) => d.date === date);
    if (!day) return;
    const lessons = day.lessons || [];
    const lesson = lessons[li] || lessons[0] || {};
    openModel(modelFromBoard(day, lesson));
  }

  function openSlot(slotKey) {
    const sched = getSchedule();
    if (!sched || !Array.isArray(sched.days)) { ensureData().then(() => openSlot(slotKey)).catch(() => {}); return; }
    const slot = (sched.weekly || []).find((w) => w.key === slotKey) || null;
    const days = (sched.days || []).filter((d) => d.slot === slotKey && d.date).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const today = todayIso();
    const next = days.find((d) => d.date >= today) || days[0];
    if (next) { openBoard(next.date, 0); return; }
    // no scheduled day — show the series as a placeholder
    openModel({
      kind: 'board', date: '', time: (sched.time || '20:45'), whenMs: 0,
      dayName: slot && slot.day ? slot.day : '', series: (slot && slot.series) || '', sub: '', num: '', title: '',
      place: '', dur: '', videoId: '', source: 'board', placeholder: true, raw: '',
    });
  }

  function openLive(vid) {
    const list = getLiveSched();
    const v = list && list.find((x) => x.id === vid);
    if (!v) { ensureData().then(() => openLive(vid)).catch(() => {}); return; }
    openModel(modelFromLive(v));
  }

  /* ---------- events ---------- */
  function bind() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.classList && t.classList.contains('ld-backdrop')) { close(); return; }
      if (t.closest('[data-ld-close]')) { close(); return; }
      if (t.closest('a')) return;
      const trig = t.closest('[data-ld-open]');
      if (trig) {
        if (trig.dataset.ldOpen === 'slot') { e.preventDefault(); openSlot(trig.dataset.slot); return; }
        e.preventDefault();
        openBoard(trig.dataset.day, +(trig.dataset.li || 0));
        return;
      }
      const gl = t.closest('.g-lesson[data-vid]');
      if (gl && !t.closest('button')) { e.preventDefault(); openLive(gl.dataset.vid); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && D.open) { e.preventDefault(); close(); return; }
      if (e.key === 'Enter' || e.key === ' ') {
        const t = e.target;
        if (t && t.matches && t.matches('[data-ld-open], .g-lesson[data-vid]') && t.tagName !== 'BUTTON' && t.tagName !== 'A') {
          e.preventDefault();
          t.click();
        }
      }
    });
    window.addEventListener('hashchange', () => { if (D.open) close(); });
    // add keyboard access to the live board rows when google.js draws them
    if (typeof MutationObserver !== 'undefined') {
      const root = $('#main');
      if (root) {
        const mo = new MutationObserver(() => enhance());
        mo.observe(root, { childList: true, subtree: true });
      }
    }
  }
  function enhance() {
    $$('.g-lesson[data-vid]').forEach((el) => {
      if (el.dataset.ldEnh === '1') return;
      el.dataset.ldEnh = '1';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.classList.add('ld-row');
    });
  }

  function preload() { ensureData().catch(() => {}); }

  window.__kisDetail = { openBoard, openSlot, openLive, close, _resolve: resolve, _matchRow: matchRow, _parse: parseLiveTitle };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  function init() {
    bind();
    setTimeout(preload, 1800);
    window.addEventListener('load', () => setTimeout(preload, 600));
  }
})();

/* כיסופים · חיבור לגוגל: לוח מתוזמנים חי מיוטיוב, דחייה אמיתית בשבוע, קריאת הגיליון ויומן שינויים
   - התחברות עם Google Identity Services (טוקן בדפדפן, בלי שום סוד בקוד)
   - החיבור נשמר ב-localStorage ומתחדש לבד (שקט, ללא מסך הסכמה) כל עוד חשבון הגוגל מחובר בדפדפן
   - רק חשבון שמנהל את ערוץ כיסופים (חשבון המותג "קרוב השם") יכול להתחבר ולבצע פעולות; כל השאר צופים בלבד
   - הערוץ UCarFl_c_N1X-PqpiStJxwHA הוא חשבון מותג ("קרוב השם") — הבדיקה היא הרשאת ניהול אמיתית: mine=true מחזיר את הערוץ, או שפלייליסט ההעלאות מחזיר סרטונים לא-ציבוריים */
(() => {
  'use strict';

  const CLIENT_ID = '487752207548-dg5afikpktreu9k0j5fqfq77rgmqeh1i.apps.googleusercontent.com';
  const CHANNEL_ID = 'UCarFl_c_N1X-PqpiStJxwHA';
  const UPLOADS_ID = 'UU' + CHANNEL_ID.slice(2);
  const OWNER_EMAIL = 'ed3190109@gmail.com';
  const SHEET_ID = '1Hlc_OylMQaRTtZXpFnZQ20pPLxPUUoiecgInZOD5l74';
  const SHEET_URL = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit';
  const DRIVE_TAB = 'יומן מהאתר';
  const YT_CHANNEL_URL = 'https://www.youtube.com/@kisufim';
  const PERMISSIONS_URL = 'https://myaccount.google.com/permissions';
  const SCOPES = [
    'openid', 'email',
    'https://www.googleapis.com/auth/youtube',
    'https://www.googleapis.com/auth/spreadsheets',
  ].join(' ');
  const TZ = 'Asia/Jerusalem';
  const LS_KEY = 'kisGoogle';
  const YT = 'https://www.googleapis.com/youtube/v3/';
  const SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets/';
  const WD = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'];
  const MAX_UP_PAGES = 30;

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('he-IL');
  const num = (n) => nf.format(Number(n) || 0);

  const ICONS = {
    g: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 12.2c0-.7-.1-1.2-.2-1.8H12v3.5h5.4c-.1.9-.7 2.2-2 3.1l3.1 2.4c1.9-1.7 3.1-4.3 3.1-7.2z"/><path d="M12 22c2.7 0 4.9-.9 6.5-2.4l-3.1-2.4c-.9.6-2 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5C4.8 19.8 8.1 22 12 22z"/><path d="M6.4 14.1c-.2-.6-.3-1.3-.3-2.1s.1-1.5.3-2.1L3.2 7.4C2.4 8.9 2 10.4 2 12s.4 3.1 1.2 4.6l3.2-2.5z"/><path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 3 14.7 2 12 2 8.1 2 4.8 4.2 3.2 7.4l3.2 2.5C7.2 7.6 9.4 5.9 12 5.9z"/></svg>',
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.4 8.2A6.5 6.5 0 0 0 6.1 9.7 5 5 0 0 0 7 19.7h10.5a4.7 4.7 0 0 0 .9-9.3z"/><path d="M4 4l16 16"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20 3v4h-4"/></svg>',
    shift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20 3v4h-4"/><path d="M12 8v4.2l2.8 1.7"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    sheet: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M4 9h16M4 15h16M10 3v18"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 16 8M10 8h6v6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/></svg>',
  };

  /* ===================== state ===================== */
  const G = {
    status: 'off',        // off | connecting | live | needs | error
    tok: '', exp: 0, email: '', name: '',
    wasConnected: false,  // there is a saved connection in this browser
    sched: null,          // [{id,time,publishAt,raw,title,series,num,dur,durSec}]
    fetchedAt: 0,
    loadingLive: false,
    error: '', errorRaw: '',
    diag: null, apiHost: '', boardSrc: '',
    sheet: null, sheetAt: 0, sheetErr: '', sheetErrRaw: '',
    snapHtml: null,
    busy: false,
    modalOpen: '',
  };

  let refreshing = null;
  let gisPromise = null;
  let loadingLivePromise = null;
  let syncing = false;
  let syncTimer = 0;

  /* ===================== time helpers ===================== */
  let dtf = null;
  function tzParts(ms) {
    if (!dtf) {
      dtf = new Intl.DateTimeFormat('en-GB', {
        timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
      });
    }
    const p = {};
    for (const x of dtf.formatToParts(new Date(ms))) {
      if (x.type !== 'literal') p[x.type] = x.value;
    }
    return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
  }
  function tzWeekday(y, mo, d) { return new Date(Date.UTC(y, mo - 1, d)).getUTCDay(); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayLabel(ms) {
    const p = tzParts(ms);
    const wd = tzWeekday(p.y, p.mo, p.d);
    if (wd === 6 && p.h >= 18) return 'מוצאי שבת';
    if (wd === 6) return 'שבת';
    if (wd === 5 && p.h >= 18) return 'ערב שבת';
    return WD[wd];
  }
  function dateShort(ms) { const p = tzParts(ms); return p.d + '.' + p.mo + '.' + p.y; }
  function timeHM(ms) { const p = tzParts(ms); return pad2(p.h) + ':' + pad2(p.mi); }
  function fullWhen(ms) { return dayLabel(ms) + ' ' + dateShort(ms) + ' · ' + timeHM(ms); }
  function nowStamp() { const ms = Date.now(); return dateShort(ms) + ' ' + timeHM(ms); }
  function daysUntil(ms) {
    const a = tzParts(Date.now()), b = tzParts(ms);
    const da = Date.UTC(a.y, a.mo - 1, a.d), db = Date.UTC(b.y, b.mo - 1, b.d);
    return Math.round((db - da) / 86400000);
  }
  function relDay(ms) {
    const d = daysUntil(ms);
    if (d <= 0) return 'היום';
    if (d === 1) return 'מחר';
    if (d === 2) return 'בעוד יומיים';
    return 'בעוד ' + d + ' ימים';
  }
  // מוסיף ימים לתאריך ושעה בשעון ישראל, ושומר על אותה שעה מקומית גם במעבר שעון
  function addDaysLocal(iso, days) {
    const ms = Date.parse(iso);
    if (!isFinite(ms)) return '';
    const p = tzParts(ms);
    const want = Date.UTC(p.y, p.mo - 1, p.d + days, p.h, p.mi, p.s);
    let guess = want;
    for (let i = 0; i < 4; i++) {
      const q = tzParts(guess);
      const got = Date.UTC(q.y, q.mo - 1, q.d, q.h, q.mi, q.s);
      const diff = want - got;
      if (!diff) break;
      guess += diff;
    }
    return new Date(guess).toISOString().replace(/\.\d+Z$/, '.0Z');
  }
  function isoDurSec(iso) {
    const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(String(iso || ''));
    if (!m) return 0;
    return (+(m[1] || 0) * 86400) + (+(m[2] || 0) * 3600) + (+(m[3] || 0) * 60) + (+(m[4] || 0));
  }
  function durSec(iso) { return isoDurSec(iso); }
  function fmtDur(sec) {
    if (!sec) return '';
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return h + ':' + pad2(m) + ':' + pad2(s);
    return m + ':' + pad2(s);
  }

  /* ===================== title parser ===================== */
  function parseTitle(raw) {
    const full = String(raw || '').replace(/\s+/g, ' ').trim();
    const parts = full.split(/\s*\|\s*/).filter(Boolean);
    const clean = parts.filter((p) => !/^הרב\s+דוד\s+גבירצמן/.test(p) && !/^הרב דוד גבירצמן\s*-?\s*כיסופים/.test(p));
    let series = '', num = '', place = '';
    const rest = [];
    for (const p of clean) {
      const pl = p.match(/^(.*?)\s*\(([^)]{2,30})\)\s*$/);
      const core = pl && /^(.*?)[\s\-–—]*#?\s*(\d{1,3})\s*$/.test(pl[1].trim()) ? pl[1].trim() : p;
      const m = core.match(/^(.*?)[\s\-–—]*#?\s*(\d{1,3})\s*$/);
      if (!series && m && m[1].trim().length > 1) {
        series = m[1].replace(/[\s\-–—]+$/, '').trim(); num = m[2];
        if (pl && core !== p) place = pl[2].trim();
      } else rest.push(p);
    }
    let main = rest.slice().sort((a, b) => b.length - a.length)[0] || '';
    if (!main) main = clean[0] || full;
    if (series && main === series) { main = full; }
    return { full, title: main, series, num, place };
  }

  /* ===================== GIS / token ===================== */
  function loadGis() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (!gisPromise) {
      gisPromise = new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.defer = true;
        s.onload = () => setTimeout(ok, 0);
        s.onerror = () => { gisPromise = null; no(err('gis_load')); };
        document.head.appendChild(s);
      });
    }
    return gisPromise;
  }
  function err(code, extra) { const e = new Error(code); e.code = code; if (extra) Object.assign(e, extra); return e; }

  function requestToken(prompt) {
    return loadGis().then(() => new Promise((ok, no) => {
      let c;
      try {
        c = google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: SCOPES,
          callback: (r) => { if (r && r.error) no(err(r.error, { detail: r.error_description || '' })); else ok(r); },
          error_callback: (e) => no(err((e && e.type) || 'popup')),
        });
      } catch (e) { no(err('gis_init')); return; }
      try { c.requestAccessToken({ prompt: prompt }); } catch (e) { no(err('gis_request')); }
    }));
  }

  function revoke(tok) {
    try {
      if (window.google && google.accounts && google.accounts.oauth2 && tok) google.accounts.oauth2.revoke(tok, () => {});
    } catch (_) {}
  }

  /* ===================== saved state ===================== */
  function restore() {
    try {
      const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (s && s.tok && s.exp) {
        G.tok = s.tok; G.exp = s.exp; G.email = s.email || ''; G.name = s.name || '';
        G.wasConnected = true;
        G.status = G.exp > Date.now() + 30000 ? 'live' : 'needs';
      }
    } catch (_) {}
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ tok: G.tok, exp: G.exp, email: G.email, name: G.name })); } catch (_) {}
  }
  function forget() {
    try { localStorage.removeItem(LS_KEY); } catch (_) {}
    G.tok = ''; G.exp = 0; G.email = ''; G.name = ''; G.sched = null; G.sheet = null; G.sheetAt = 0;
    G.fetchedAt = 0; G.wasConnected = false; G.error = ''; G.errorRaw = ''; G.sheetErr = ''; G.sheetErrRaw = ''; G.diag = null; G.apiHost = ''; G.boardSrc = '';
  }

  /* ===================== errors ===================== */
  function rawErr(e) {
    if (!e) return '';
    const bits = [];
    if (e.code) bits.push(e.code);
    if (e.status) bits.push('HTTP ' + e.status);
    if (e.reason) bits.push(e.reason);
    if (e.detail) bits.push(e.detail);
    if (e.message && e.message !== e.code) bits.push(String(e.message).slice(0, 160));
    return bits.filter(Boolean).join(' · ');
  }
  function isPermErr(e) {
    const s = (((e && e.reason) || '') + ' ' + ((e && e.message) || '')).toLowerCase();
    return /permission|forbidden|does not have/.test(s);
  }
  function humanErr(e) {
    const code = (e && e.code) || '';
    const api = (e && e.api) || '';
    const s = (code + ' ' + ((e && (e.reason || '')) || '') + ' ' + ((e && (e.message || '')) || '')).toLowerCase();
    if (code === 'wrong_channel') return 'החשבון שבחרת בגוגל אינו מנהל את ערוץ כיסופים. לחץ "התחבר עם גוגל" ובמסך של גוגל בחר את חשבון המותג "קרוב השם" (חשבון היוטיוב של הערוץ) ואשר את כל ההרשאות.';
    if (code === 'wrong_account') return 'החשבון שנבחר אינו מורשה — רק חשבון שמנהל את ערוץ כיסופים יכול להתחבר.';
    if (code === 'access_denied') return 'גוגל לא אישרה את ההרשאות (או שהן בוטלו). לחץ "התחבר עם גוגל" שוב, בחר את "קרוב השם" ואשר את כל ההרשאות.';
    if (code === 'popup_closed' || code === 'popup_closed_by_user') return 'חלון ההתחברות של גוגל נסגר לפני הסוף.';
    if (code === 'popup_failed_to_open' || code === 'popup') return 'הדפדפן חסם את חלון ההתחברות — אפשר שוב בלחיצה על הכפתור.';
    if (code === 'interaction_required' || code === 'login_required' || code === 'consent_required') return 'צריך לחבר מחדש את גוגל (לחיצה אחת)';
    if (code === 'gis_load') return 'לא נטען חיבור גוגל — בדוק את האינטרנט ונסה שוב.';
    if (/quota|dailylimitexceeded|quotaexceeded/.test(s)) return 'נגמרה המכסה היומית של יוטיוב — מוצג המידע השמור עד מחר.';
    if (/ratelimit|toomanyrequests|userratelimit/.test(s)) return 'יוטיוב מגביל כרגע בקשות — ננסה שוב בעוד דקה.';
    if (/insufficient|scope/.test(s)) {
      if (api === 'sheets') return 'חסרה הרשאת גיליונות לגוגל — לחץ "התחבר מחדש" ואשר את כל ההרשאות (כולל גיליונות).';
      return 'חסרה הרשאה — לחץ "התחבר מחדש" ואשר את כל ההרשאות.';
    }
    if (/permission|forbidden|does not have/.test(s)) {
      if (api === 'sheets') return 'אין לחשבון המחובר הרשאה לגיליון "שיעורים שעוד לא עלו" (הגיליון בבעלות ed3190109@gmail.com). הלוח החי מיוטיוב ממשיך לעבוד.';
      if (api === 'youtube') return 'אין לחשבון המחובר הרשאת ניהול בערוץ כיסופים. התנתק והתחבר שוב ובחר את חשבון המותג "קרוב השם".';
      return 'אין הרשאה לביצוע הפעולה בחשבון הזה.';
    }
    if (/videoNotFound|not found|404/.test(s)) return 'הסרטון לא נמצא ביוטיוב (אולי נמחק או שעבר לערוץ אחר).';
    if (/401|invalid.*credential|unauth|invalid_grant/.test(s) || (e && e.status === 401)) return 'החיבור לגוגל פג — לחיצה אחת מחודשת.';
    if (/failed to fetch|network|load failed|offline/.test(s)) return 'הדפדפן לא הצליח לפנות ליוטיוב (כשל רשת או חסימה). נסה שוב; אם זה חוזר — שלח את הקוד שבסוגריים.';
    if (code === 'fetch_failed') return 'הדפדפן לא הצליח לפנות ליוטיוב (כשל רשת או חסימה). נסה שוב; אם זה חוזר — שלח את הקוד שבסוגריים.';
    return (e && (e.message || e.code)) || 'שגיאה';
  }

  /* ===================== API ===================== */
  async function tokenFetch(url, tok, opts) {
    return fetch(url, Object.assign({}, opts || {}, { headers: Object.assign({ Authorization: 'Bearer ' + tok }, (opts && opts.headers) || {}) }));
  }
  /* ניסיון חוזר אחד כשהדפדפן מדווח על כשל רשת רגעי ("Failed to fetch"),
     ואז ניסיון במארח הרשמי החלופי של יוטיוב (youtube.googleapis.com) — אם חוסם/רשת חוסמים דווקא את www.googleapis.com/youtube/v3/videos */
  function altApiUrl(url) {
    const u = String(url || '');
    if (u.indexOf('https://www.googleapis.com/youtube/') === 0) return u.replace('https://www.googleapis.com/', 'https://youtube.googleapis.com/');
    return '';
  }
  async function tokenFetchRetry(url, tok, opts) {
    try { return await tokenFetch(url, tok, opts); }
    catch (e) {
      await new Promise((r) => setTimeout(r, 500));
      try { return await tokenFetch(url, tok, opts); }
      catch (e2) {
        const alt = altApiUrl(url);
        if (alt) {
          try {
            const r = await tokenFetch(alt, tok, opts);
            G.apiHost = 'youtube.googleapis.com';
            return r;
          } catch (e3) {}
        }
        const ne = err('fetch_failed', { detail: 'req: ' + String(url).replace(/^https:\/\/www\.googleapis\.com\//, '').slice(0, 90) });
        throw ne;
      }
    }
  }
  async function parseErr(r, apiName) {
    let j = null;
    try { j = await r.json(); } catch (_) {}
    const first = j && j.error && Array.isArray(j.error.errors) ? j.error.errors[0] : null;
    const e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
    e.status = r.status;
    e.reason = (first && first.reason) || (j && j.error && j.error.status) || '';
    if (apiName) e.api = apiName;
    return e;
  }
  function apiNameOf(url) {
    if (url.indexOf(SHEETS) === 0) return 'sheets';
    if (url.indexOf(YT) === 0 || url.indexOf('https://youtube.googleapis.com/youtube/v3/') === 0) return 'youtube';
    return '';
  }
  async function api(url, opts, retry) {
    const tok = G.tok;
    const apiName = apiNameOf(url);
    if (G.apiHost === 'youtube.googleapis.com') { const a = altApiUrl(url); if (a) url = a; }
    let r = await tokenFetchRetry(url, tok, opts);
    if (r.status === 401 && retry !== false) {
      const ok = await autoRefresh(false);
      if (ok) r = await tokenFetchRetry(url, G.tok, opts);
    }
    if (!r.ok) { const e = await parseErr(r, apiName); if (r.status === 401) e.auth = true; throw e; }
    return r.json();
  }
  const yt = (p, o) => api(YT + p, o);

  /* ===================== identity ===================== */
  /* בדיקת הרשאה אמיתית: החשבון שמנהל את ערוץ כיסופים הוא חשבון המותג "קרוב השם".
     קודם בודקים mine=true — הערוץ של החשבון שאליו הונפק הטוקן חייב להיות ערוץ כיסופים.
     גיבוי: קריאת סטטוסים מפלייליסט ההעלאות — סרטון לא-ציבורי נראה רק למי שיש לו הרשאת ניהול.
     בדיקת זהות המייל לבדה אינה הוכחה: טוקן של החשבון האישי קורא את הערוץ הציבורי וחוזר בלי שגיאה. */
  async function verifyChannelAccess(tok) {
    let mineNote = '';
    try {
      const rm = await tokenFetchRetry(YT + 'channels?part=id,snippet&mine=true', tok);
      if (rm.ok) {
        const mj = await rm.json();
        const mc = mj && mj.items && mj.items[0];
        if (mc && mc.id === CHANNEL_ID) return { ch: mc, via: 'mine' };
        mineNote = mc ? ('החשבון מחובר לערוץ "' + ((mc.snippet && mc.snippet.title) || '') + '" ולא לכיסופים') : 'אין ערוץ לחשבון הזה';
      } else {
        const me = await parseErr(rm, 'youtube');
        mineNote = 'mine=true: ' + (me.reason || me.message || ('HTTP ' + rm.status));
      }
    } catch (e) { mineNote = 'mine=true: ' + (e && (e.message || e.code)); }

    try {
      const rc = await tokenFetch(YT + 'channels?part=id,contentDetails,snippet&id=' + CHANNEL_ID, tok);
      if (rc.ok) {
        const chJson = await rc.json();
        const ch = chJson && chJson.items && chJson.items[0];
        const up = ch && ch.contentDetails && ch.contentDetails.relatedPlaylists && ch.contentDetails.relatedPlaylists.uploads;
        if (ch && ch.id === CHANNEL_ID && up) {
          const rp = await tokenFetchRetry(YT + 'playlistItems?part=status,contentDetails&maxResults=50&playlistId=' + encodeURIComponent(up), tok);
          if (rp.ok) {
            const pj = await rp.json();
            const items = (pj && pj.items) || [];
            if (items.some((it) => it.status && it.status.privacyStatus && it.status.privacyStatus !== 'public')) {
              return { ch, via: 'private-items' };
            }
            if (!mineNote) mineNote = 'פלייליסט ההעלאות מחזיר רק סרטונים ציבוריים';
          } else if (!mineNote) {
            const pe = await parseErr(rp, 'youtube');
            mineNote = 'playlistItems: ' + (pe.reason || pe.message || ('HTTP ' + rp.status));
          }
        }
      }
    } catch (_) {}

    const e = err('wrong_channel');
    if (mineNote) e.detail = mineNote;
    throw e;
  }
  async function acceptToken(r) {
    const tok = r && r.access_token;
    if (!tok) throw err('no_token');
    const exp = Date.now() + ((r.expires_in || 3600) * 1000) - 60000;
    let ui = null;
    try {
      const ru = await tokenFetchRetry('https://www.googleapis.com/oauth2/v3/userinfo', tok);
      if (ru.ok) ui = await ru.json();
    } catch (_) {}
    const email = String((ui && ui.email) || '').toLowerCase();
    // אין דוחים לפי מייל: חשבון המותג "קרוב השם" הוא שמנהל את הערוץ, והמייל שלו אינו ed3190109@gmail.com.
    // ההרשאה נבדקת לפי ניהול אמיתי של הערוץ (verifyChannelAccess).
    const acc = await verifyChannelAccess(tok).catch((e) => {
      if (e && e.code === 'wrong_channel') e.detail = 'חשבון: ' + (email || 'ללא מייל') + (e.detail ? ' · ' + e.detail : '');
      revoke(tok); throw e;
    });
    const ch = acc.ch;
    G.tok = tok; G.exp = exp;
    G.email = email || (ch.snippet && ch.snippet.title) || OWNER_EMAIL;
    G.name = (ch.snippet && ch.snippet.title) || (ui && ui.name) || '';
    G.status = 'live'; G.error = ''; G.errorRaw = ''; G.wasConnected = true;
    save();
  }

  /* ===================== silent renewal ===================== */
  function autoRefresh(reload) {
    if (!G.wasConnected && !G.email) return Promise.resolve(false);
    if (refreshing) return refreshing;
    refreshing = (async () => {
      try {
        const r = await requestToken('');
        await acceptToken(r);
        if (reload !== false) {
          await loadLive(true);
          sheetSoft(true);
        }
        return true;
      } catch (e) {
        const code = e && e.code;
        if (code === 'wrong_account' || code === 'wrong_channel') { G.status = 'error'; G.error = humanErr(e); G.errorRaw = rawErr(e); }
        else if (!(G.status === 'live' && Date.now() < G.exp)) { G.status = 'needs'; }
        return false;
      } finally {
        refreshing = null;
        scheduleSync();
      }
    })();
    return refreshing;
  }

  async function connectClick() {
    if (G.busy) return;
    if (refreshing) { try { await refreshing; } catch (_) {} if (G.status === 'live') return; }
    G.busy = true;
    G.status = 'connecting'; G.error = ''; G.errorRaw = '';
    sync();
    try {
      let r;
      // כמו באתר הקודם שעבד: קודם מבקשים הסכמה מלאה (select_account consent) כדי שאפשר יהיה לבחור את חשבון המותג "קרוב השם"
      try { r = await requestToken('select_account consent'); }
      catch (e) {
        if (e && (e.code === 'access_denied' || e.code === 'popup_closed' || e.code === 'popup_closed_by_user')) throw e;
        r = await requestToken('select_account');
      }
      await acceptToken(r);
      await loadLive(true);
      sheetSoft(true);
    } catch (e) {
      const code = e && e.code;
      if (code === 'wrong_channel' || code === 'wrong_account') { G.status = 'error'; G.error = humanErr(e); G.errorRaw = rawErr(e); }
      else { G.status = G.wasConnected ? 'needs' : 'off'; G.error = humanErr(e); G.errorRaw = rawErr(e); }
    }
    G.busy = false;
    sync();
  }

  function disconnectClick() {
    revoke(G.tok);
    forget();
    G.status = 'off'; G.error = '';
    sync();
  }

  /* ===================== YouTube: live scheduled ===================== */
  async function uploadsItems(up, state) {
    const out = [];
    let token = '', pages = 0, publicRun = 0;
    while (true) {
      let u = YT + 'playlistItems?part=snippet,contentDetails,status&maxResults=50&playlistId=' + encodeURIComponent(up);
      if (token) u += '&pageToken=' + encodeURIComponent(token);
      let j = null;
      try { j = await yt(u.slice(YT.length)); }
      catch (e) {
        if (!out.length) { if (e && !e.step) e.step = 'playlistItems page ' + (pages + 1); throw e; }
        if (state) state.partial = 'playlistItems page ' + (pages + 1) + ': ' + rawErr(e);
        break;
      }
      const its = (j && j.items) || [];
      let priv = 0;
      for (const it of its) if (it.status && it.status.privacyStatus === 'private') priv++;
      for (const it of its) out.push(it);
      if (priv === 0) publicRun++; else publicRun = 0;
      token = (j && j.nextPageToken) || '';
      pages++;
      if (!token || publicRun >= 2 || pages >= MAX_UP_PAGES) break;
    }
    return out;
  }

  function buildScheduled(vids, now) {
    const list = [];
    for (const v of vids) {
      const st = v.status || {};
      if (st.privacyStatus !== 'private' || !st.publishAt) continue;
      const t = Date.parse(st.publishAt);
      if (!isFinite(t) || t < now - 5 * 60000) continue;
      const raw = (v.snippet && v.snippet.title) || '';
      const p = parseTitle(raw);
      const sec = isoDurSec(v.contentDetails && v.contentDetails.duration);
      list.push({
        id: v.id, time: t, publishAt: st.publishAt, raw,
        title: p.title, series: p.series, num: p.num, dur: fmtDur(sec), durSec: sec,
      });
    }
    list.sort((a, b) => a.time - b.time);
    return list;
  }

  /* גיבוי: בניית הלוח מפריטי פלייליסט ההעלאות (יש בהם privacyStatus; publishAt לא תמיד קיים בהם) */
  function buildScheduledFromItems(items, now, durById) {
    const list = [];
    for (const it of items) {
      const st = it.status || {};
      if (st.privacyStatus !== 'private' || !st.publishAt) continue;
      const t = Date.parse(st.publishAt);
      if (!isFinite(t) || t < now - 5 * 60000) continue;
      const vid = (it.contentDetails && it.contentDetails.videoId) || (it.snippet && it.snippet.resourceId && it.snippet.resourceId.videoId) || it.id || '';
      const raw = (it.snippet && it.snippet.title) || '';
      const p = parseTitle(raw);
      const sec = (durById && durById[vid]) || 0;
      list.push({
        id: vid, time: t, publishAt: st.publishAt, raw,
        title: p.title, series: p.series, num: p.num, dur: fmtDur(sec), durSec: sec,
      });
    }
    list.sort((a, b) => a.time - b.time);
    return list;
  }

  /* עותק סטטי של המתוזמנים (data/scheduled.json) — נמשך מיוטיוב על ידי פאלי.
     משמש כשה-browser חוסם את videos.list: הלוח עדיין מציג את השיעורים ואת תאריכיהם. */
  async function loadSnapshot() {
    try {
      const r = await fetch('data/scheduled.json', { cache: 'no-store' });
      if (!r.ok) return null;
      const j = await r.json();
      const rows = (j && j.items) || (Array.isArray(j) ? j : []);
      const now = Date.now();
      const list = [];
      for (const x of rows) {
        const t = Date.parse((x && (x.publishAt || x.time)) || '');
        if (!isFinite(t) || t < now - 5 * 60000) continue;
        const raw = (x && (x.raw || x.title)) || '';
        const p2 = parseTitle(raw);
        const sec = (x && x.durSec) || 0;
        list.push({ id: x.id, time: t, publishAt: x.publishAt || new Date(t).toISOString(), raw,
          title: p2.title, series: p2.series, num: p2.num, dur: fmtDur(sec), durSec: sec });
      }
      list.sort((a, b) => a.time - b.time);
      return { items: list, at: (j && j.at) || '' };
    } catch (_) { return null; }
  }

  function loadLive(force) {
    if (G.status !== 'live' && G.status !== 'error') return Promise.resolve(null);
    if (loadingLivePromise) return loadingLivePromise;
    if (!force && G.sched && Date.now() - G.fetchedAt < 90000) return Promise.resolve(G.sched);
    loadingLivePromise = (async () => {
      G.loadingLive = true; scheduleSync();
      let step = 'init';
      try {
        // פלייליסט ההעלאות של הערוץ ידוע מראש (UU + שאר המזהה) — לא צריך לקרוא קודם ל-channels
        step = 'uploads playlist';
        const up = UPLOADS_ID;
        const us = {};
        const items = await uploadsItems(up, us);
        step = 'build';
        const now = Date.now();
        const priv = items.filter((it) => it.status && it.status.privacyStatus === 'private');
        const withPub = priv.filter((it) => it.status && it.status.publishAt);
        // אבחון גלוי: כמה פריטים נקראו, כמה פרטיים, כמה עם publishAt, ומה קרה בקריאות videos.list
        const D = {
          at: nowStamp(), items: items.length, priv: priv.length, withPub: withPub.length,
          sched: 0, group: 0, single: 0, host: G.apiHost || 'googleapis', err: '', sample: '', probe: '', snap: 0,
        };
        D.sample = items.slice(0, 3).map((it) => {
          const t = (it.snippet && it.snippet.title) || '';
          const ps = (it.status && it.status.privacyStatus) || 'no-status';
          const pa = it.status && it.status.publishAt ? ' ' + it.status.publishAt : '';
          return t.slice(0, 26) + ' [' + ps + pa + ']';
        }).join(' | ');
        // publishAt לא קיים ב-playlistItems (רק privacyStatus) — לכן קוראים ל-videos.list על הסרטונים הפרטיים:
        // G1 קבוצה רגילה · G2 קבוצה עם פסיקים מקודדים ובלי contentDetails · S בודד part=status בלבד
        const ids = priv.map((it) => (it.contentDetails && it.contentDetails.videoId) || (it.snippet && it.snippet.resourceId && it.snippet.resourceId.videoId) || '').filter(Boolean);
        const rawById = {};
        for (const it of priv) {
          const vid = (it.contentDetails && it.contentDetails.videoId) || (it.snippet && it.snippet.resourceId && it.snippet.resourceId.videoId) || '';
          if (vid) rawById[vid] = (it.snippet && it.snippet.title) || '';
        }
        const vids = [];
        D.probe = '';
        if (ids.length && !withPub.length) {
          // ניסיונות לבקשה: G1 group רגיל · G2 group עם פסיקים מקודדים ובלי contentDetails · S בודד עם part=status בלבד
          let singleFails = 0;
          let mode = '';
          for (let i = 0; i < ids.length; i += 10) {
            const chunk = ids.slice(i, i + 10);
            step = 'videos.list ' + (i + 1) + '-' + Math.min(i + 10, ids.length);
            let done = false;
            if (!mode || mode === 'g1') {
              try {
                const j = await yt('videos?part=status,snippet,contentDetails&id=' + chunk.join(','));
                const got = (j && j.items) || [];
                D.group += got.length; for (const v of got) vids.push(v);
                mode = 'g1'; done = true; if (i === 0) D.probe = (D.probe || '') + 'g1:ok ';
              } catch (e) { D.err = rawErr(e); if (i === 0) D.probe = (D.probe || '') + 'g1:fail '; }
            }
            if (!done && (!mode || mode === 'g2')) {
              try {
                const j2 = await yt('videos?part=status&id=' + encodeURIComponent(chunk.join(',')));
                const got2 = (j2 && j2.items) || [];
                D.group += got2.length; for (const v of got2) vids.push(v);
                mode = 'g2'; done = true; if (i === 0) D.probe = (D.probe || '') + 'g2:ok ';
              } catch (e2) { D.err = rawErr(e2); if (i === 0) D.probe = (D.probe || '') + 'g2:fail '; }
            }
            if (!done) {
              for (const id of chunk) {
                if (singleFails >= 2) break;
                try {
                  const j1 = await yt('videos?part=status&id=' + encodeURIComponent(id));
                  const v1 = j1 && j1.items && j1.items[0];
                  if (v1) { D.single++; vids.push(v1); if (!/s:/.test(D.probe)) D.probe = (D.probe || '') + 's:ok '; }
                  else { singleFails++; if (!/s:/.test(D.probe)) D.probe = (D.probe || '') + 's:empty '; }
                } catch (_) { singleFails++; D.single++; if (!/s:/.test(D.probe)) D.probe = (D.probe || '') + 's:fail '; }
              }
            }
          }
        }
        let sched = buildScheduled(vids, now);
        for (const v of sched) {
          if (!v.raw && rawById[v.id]) { v.raw = rawById[v.id]; const p2 = parseTitle(v.raw); v.title = p2.title; v.series = p2.series; v.num = p2.num; }
        }
        if (!sched.length) sched = buildScheduledFromItems(items, now, null);
        let src = sched.length ? 'live' : '';
        if (!sched.length && priv.length) {
          const sn = await loadSnapshot();
          D.snap = sn ? sn.items.length : 0;
          if (sn && sn.items.length) { sched = sn.items; src = 'snapshot'; D.snapAt = sn.at || ''; }
        }
        D.sched = sched.length;
        D.host = G.apiHost || 'googleapis';
        G.diag = D;
        step = 'done';
        G.sched = sched;
        G.fetchedAt = now; G.status = 'live';
        G.boardSrc = src;
        if (src === 'snapshot') {
          G.error = 'הלוח מוצג מהעותק האחרון שפאלי משך מיוטיוב (עודכן ' + (D.snapAt || '—') + ') — בדפדפן הזה videos.list נחסם.';
          G.errorRaw = D.err + (D.probe ? ' · ' + D.probe : '') + ' · items=' + D.items + ' priv=' + D.priv + ' publishAt=' + D.withPub + ' group=' + D.group + ' single=' + D.single + ' host=' + D.host;
        }
        else if (!sched.length && priv.length && D.err) {
          G.error = 'נמצאו ' + priv.length + ' סרטונים פרטיים בערוץ, אבל קריאת תאריכי הפרסום שלהם נכשלה (videos.list נחסם בדפדפן).';
          G.errorRaw = D.err + (D.probe ? ' · ' + D.probe : '') + ' · items=' + D.items + ' priv=' + D.priv + ' publishAt=' + D.withPub + ' group=' + D.group + ' single=' + D.single + ' host=' + D.host;
        }
        else if (us.partial) { G.error = 'חלק מרשימת השיעורים לא נטען — הלוח מציג את מה שנקרא.'; G.errorRaw = us.partial; }
        else { G.error = ''; G.errorRaw = ''; }
      } catch (e) {
        if (e && !e.detail) e.detail = 'שלב: ' + step;
        else if (e && e.detail && !/שלב:/.test(String(e.detail))) e.detail = 'שלב: ' + step + ' · ' + e.detail;
        G.error = humanErr(e); G.errorRaw = rawErr(e);
        if (e && e.code === 'wrong_channel') G.status = 'error';
        else if (e && e.auth) G.status = 'needs';
        else if (isPermErr(e) && !G.sched) G.status = 'error'; // אין הרשאת ניהול לערוץ — לא מציגים "אין מתוזמנים" מטעה
        else if (!G.sched) G.status = 'live'; // הטוקן תקין, שליפת הנתונים נכשלה — נשארים מחוברים ומציגים את השמור
        if (!G.sched) G.sched = null;
      } finally {
        G.loadingLive = false; loadingLivePromise = null; sheetSoft(false); scheduleSync();
      }
      return G.sched;
    })();
    return loadingLivePromise;
  }

  /* ===================== Google Sheet ===================== */
  function sheetSoft(force) {
    if (G.status !== 'live') return;
    if (!force && G.sheet && Date.now() - G.sheetAt < 5 * 60000) return;
    loadSheet(!!force).catch(() => {});
  }
  let sheetPromise = null;
  function loadSheet(force) {
    if (sheetPromise) return sheetPromise;
    if (!force && G.sheet && Date.now() - G.sheetAt < 5 * 60000) return Promise.resolve(G.sheet);
    sheetPromise = (async () => {
      try {
        G.sheetErr = ''; G.sheetErrRaw = '';
        const range = encodeURIComponent("'שיעורים'!A1:Q2000");
        const j = await api(SHEETS + SHEET_ID + '/values/' + range + '?valueRenderOption=FORMATTED_VALUE');
        const rows = (j && j.values) || [];
        const head = rows[0] || [];
        const idx = {
          name: head.indexOf('שם מעודכן') >= 0 ? head.indexOf('שם מעודכן') : 5,
          reason: head.indexOf('סוג הסיבה') >= 0 ? head.indexOf('סוג הסיבה') : 8,
          dur: 10, path: head.indexOf('מיקום בכונן') >= 0 ? head.indexOf('מיקום בכונן') : 16,
          cat: 1, series: 2, sub: 3,
        };
        const byReason = {};
        const ready = [];
        let total = 0;
        for (let i = 1; i < rows.length; i++) {
          const r = rows[i] || [];
          const name = String(r[idx.name] || '').trim();
          if (!name) continue;
          total++;
          const reason = String(r[idx.reason] || '').trim() || 'לא מסווג';
          byReason[reason] = (byReason[reason] || 0) + 1;
          if (reason === 'אין סיבה') {
            ready.push({
              name,
              cat: String(r[idx.cat] || ''), series: String(r[idx.series] || ''), sub: String(r[idx.sub] || ''),
              path: String(r[idx.path] || ''), dur: String(r[idx.dur] || ''),
            });
          }
        }
        G.sheet = { total, byReason, ready, at: Date.now() };
        G.sheetAt = Date.now(); G.sheetErr = ''; G.sheetErrRaw = '';
      } catch (e) {
        G.sheetErr = humanErr(e); G.sheetErrRaw = rawErr(e);
      } finally {
        sheetPromise = null; scheduleSync();
      }
      return G.sheet;
    })();
    return sheetPromise;
  }

  async function sheetLog(rows) {
    if (!rows.length) return 0;
    let titles = [];
    try {
      const meta = await api(SHEETS + SHEET_ID + '?fields=sheets.properties(title)');
      titles = ((meta && meta.sheets) || []).map((s) => s.properties && s.properties.title).filter(Boolean);
    } catch (_) {}
    const tab = "'" + DRIVE_TAB + "'";
    if (titles.indexOf(DRIVE_TAB) < 0) {
      try {
        await api(SHEETS + SHEET_ID + ':batchUpdate', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requests: [{ addSheet: { properties: { title: DRIVE_TAB } } }] }),
        });
        await api(SHEETS + SHEET_ID + '/values/' + encodeURIComponent(tab + '!A1') + '?valueInputOption=RAW', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ values: [['מתי (שעון ישראל)', 'מזהה סרטון', 'שם השיעור', 'תזמון לפני', 'תזמון אחרי', 'מי']] }),
        });
      } catch (_) {}
    }
    const stamp = nowStamp();
    const values = rows.map((r) => [stamp, r.id, r.title || '', fullWhen(Date.parse(r.from)), fullWhen(Date.parse(r.to)), G.email || OWNER_EMAIL]);
    await api(SHEETS + SHEET_ID + '/values/' + encodeURIComponent(tab + '!A1') + ':append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values }),
    });
    return values.length;
  }

  /* ===================== live board HTML ===================== */
  function groupDays(list) {
    const groups = [];
    for (const v of list) {
      const p = tzParts(v.time);
      const key = p.y + '-' + p.mo + '-' + p.d + ' ' + pad2(p.h) + ':' + pad2(p.mi);
      let g = groups[groups.length - 1];
      if (!g || g.key !== key) {
        g = { key, time: v.time, h: p.h, dateStr: dateShort(v.time), day: dayLabel(v.time), lessons: [] };
        groups.push(g);
      }
      g.lessons.push(v);
    }
    return groups;
  }

  function lessonLine(v) {
    const subBits = [];
    if (v.series) subBits.push(v.series + (v.num ? ' ' + v.num : ''));
    const sub = subBits.join(' · ');
    const meta = [];
    if (v.dur) meta.push('<span class="g-dur">' + ICONS.clock + esc(v.dur) + '</span>');
    meta.push('<a class="g-open" href="https://studio.youtube.com/video/' + encodeURIComponent(v.id) + '/edit" target="_blank" rel="noopener" title="פתח ב-YouTube Studio">' + ICONS.ext + '<span>סטודיו</span></a>');
    return '<li class="g-lesson" data-vid="' + esc(v.id) + '">' +
      '<div class="g-l-main">' +
      '<b class="g-l-title" title="' + esc(v.raw) + '">' + esc(v.title) + '</b>' +
      (sub ? '<span class="g-l-sub">' + esc(sub) + '</span>' : '') +
      '</div>' +
      '<div class="g-l-meta">' + meta.join('') + '</div>' +
      '</li>';
  }

  function liveBoardHtml(list, loading) {
    if (loading && !list) {
      return '<div class="g-loading"><span class="g-spin"></span> טוען את השיעורים המתוזמנים מיוטיוב…</div>';
    }
    list = list || [];
    if (!list.length) {
      const D = G.diag;
      if (D && D.priv > 0 && D.sched === 0) {
        return '<div class="g-empty"><div>' +
          '<b>נמצאו ' + num(D.priv) + ' סרטונים פרטיים בערוץ, אבל לא הצלחתי לקרוא את תאריכי הפרסום שלהם</b>' +
          '<span>' + esc('הקריאה ליוטיוב על מצב הסרטונים (videos.list) נחסמה בדפדפן (Failed to fetch), גם במארח החלופי. נסה שוב.') + '</span>' +
          '<span class="g-err-raw" dir="ltr">(אבחון: items=' + D.items + ' priv=' + D.priv + ' publishAt=' + D.withPub + ' group=' + D.group + ' single=' + D.single + ' host=' + esc(D.host) + ' probe=' + esc(D.probe || '') + (D.err ? ' · ' + esc(D.err) : '') + ')</span>' +
          '<span><button class="g-btn ghost" id="gLiveRetry" type="button">נסה שוב</button></span>' +
          '</div></div>';
      }
      return '<div class="g-empty">' + ICONS.clock +
        '<div><b>אין כרגע שיעורים מתוזמנים ביוטיוב</b><span>הנתונים נקראו ישירות מיוטיוב כרגע.' +
        (D ? ' <span class="g-err-raw" dir="ltr">(items=' + D.items + ' priv=' + D.priv + ' publishAt=' + D.withPub + ')</span>' : '') +
        '</span></div></div>';
    }
    const next = list[0];
    const days = groupDays(list);
    const hero = '<article class="g-next">' +
      '<div class="g-next-kicker">' + ICONS.play + ' המתוזמן הבא</div>' +
      '<div class="g-next-when"><b>' + esc(dayLabel(next.time)) + '</b><span>' + esc(dateShort(next.time)) + '</span><span class="g-next-time">' + esc(timeHM(next.time)) + '</span><span class="g-next-rel">' + esc(relDay(next.time)) + '</span></div>' +
      '<h3 class="g-next-title">' + esc(next.title) + '</h3>' +
      '<div class="g-next-sub">' + [next.series ? esc(next.series + (next.num ? ' ' + next.num : '')) : '', next.dur ? '<span class="g-dur">' + ICONS.clock + esc(next.dur) + '</span>' : ''].filter(Boolean).join(' · ') + '</div>' +
      '</article>';
    const items = days.map((d) => {
      const isNext = d.time === next.time;
      return '<li class="g-day' + (isNext ? ' is-next' : '') + '">' +
        '<div class="g-day-h" style="--i:' + days.indexOf(d) + '">' +
        '<div class="g-day-date"><b>' + esc(d.day) + '</b><span>' + esc(d.dateStr) + '</span></div>' +
        '<span class="g-time">' + ICONS.clock + esc(timeHM(d.time)) + '</span>' +
        '</div>' +
        '<ul class="g-day-list">' + d.lessons.map(lessonLine).join('') + '</ul>' +
        '</li>';
    }).join('');
    return '<section class="g-live" data-g-live="1">' + hero +
      '<ol class="g-days">' + items + '</ol>' +
      '<p class="g-foot">' + ICONS.info + ' נתונים חיים מיוטיוב — ' + num(list.length) + ' שיעורים מתוזמנים (פרטיים עם תאריך פרסום). עודכן ' + esc(timeHM(G.fetchedAt || Date.now())) + '.</p>' +
      (G.diag ? '<p class="g-foot g-diag" dir="ltr">diag: items=' + G.diag.items + ' priv=' + G.diag.priv + ' publishAt=' + G.diag.withPub + ' sched=' + G.diag.sched + ' group=' + G.diag.group + ' single=' + G.diag.single + ' host=' + esc(G.diag.host) + ' src=' + esc(G.boardSrc || '') + ' probe=' + esc(G.diag.probe || '') + ' snap=' + (G.diag.snap || 0) + '</p>' : '') +
      '</section>';
  }

  /* ===================== connection bar ===================== */
  function barState() {
    if (G.status === 'connecting') return { cls: 'is-busy', html: '<span class="g-spin"></span><span class="g-bar-txt">מתחבר לגוגל…</span>' };
    if (G.status === 'live') {
      const who = esc(G.email || OWNER_EMAIL);
      return {
        cls: 'is-on',
        html: '<span class="g-dot"></span>' +
          '<span class="g-bar-txt"><b>מחובר לגוגל</b> · ' + who + ' · מתחדש לבד</span>' +
          '<span class="g-bar-actions">' +
          '<button class="g-btn ghost" id="gRefresh" type="button">' + ICONS.refresh + '<span>רענן מיוטיוב</span></button>' +
          '<button class="g-btn ghost" id="gDisconnect" type="button">התנתק</button>' +
          '</span>',
      };
    }
    if (G.status === 'needs') {
      return {
        cls: 'is-warn',
        html: '<span class="g-ico">' + ICONS.g + '</span>' +
          '<span class="g-bar-txt"><b>החיבור לגוגל פג</b> — לחיצה אחת מחדשת בלי לבחור חשבון.</span>' +
          '<span class="g-bar-actions"><button class="g-btn" id="gConnect" type="button">' + ICONS.refresh + '<span>חדש חיבור</span></button></span>',
      };
    }
    if (G.status === 'error') {
      return {
        cls: 'is-err',
        html: '<span class="g-ico">' + ICONS.off + '</span>' +
          '<span class="g-bar-txt"><b>לא מחובר.</b> ' + esc(G.error || '') +
          (G.errorRaw ? ' <span class="g-err-raw" dir="ltr">(' + esc(G.errorRaw) + ')</span>' : '') + '</span>' +
          '<span class="g-bar-actions"><button class="g-btn" id="gConnect" type="button">' + ICONS.g + '<span>התחבר עם גוגל</span></button></span>',
      };
    }
    return {
      cls: '',
      html: '<span class="g-ico">' + ICONS.g + '</span>' +
        '<span class="g-bar-txt"><b>צפייה בלבד.</b> מציג את הלוח השמור. <button class="g-link" id="gConnect" type="button">התחבר עם גוגל</button> כדי לראות את המתוזמנים האמיתיים ולדחות בשבוע.</span>' +
        (G.error ? '<span class="g-err">' + esc(G.error) + '</span>' : ''),
    };
  }

  function renderBar(bar) {
    const st = barState();
    const sig = G.status + '|' + G.email + '|' + (G.error || '') + '|' + (G.errorRaw || '') + '|' + (G.loadingLive ? '1' : '0') + '|' + st.cls;
    if (bar.dataset.sig === sig) return;
    bar.dataset.sig = sig;
    bar.className = 'g-bar ' + st.cls;
    let extra = '';
    if (G.status === 'live' && G.loadingLive && !G.sched) extra = '<span class="g-bar-note">' + '<span class="g-spin"></span> טוען מיוטיוב…</span>';
    else if (G.status === 'live' && G.error) extra = '<span class="g-bar-note is-warn">' + esc(G.error) + (G.errorRaw ? ' <span class="g-err-raw" dir="ltr">(' + esc(G.errorRaw) + ')</span>' : '') + '</span>';
    bar.innerHTML = st.html + extra;
    const bc = bar.querySelector('#gConnect');
    if (bc) bc.addEventListener('click', connectClick);
    const br = bar.querySelector('#gRefresh');
    if (br) br.addEventListener('click', () => { if (G.status === 'live') { G.busy = true; sync(); loadLive(true).then(() => { G.busy = false; sheetSoft(true); sync(); }); } });
    const bd = bar.querySelector('#gDisconnect');
    if (bd) bd.addEventListener('click', disconnectClick);
  }

  /* ===================== drive card ===================== */
  function driveCardHtml() {
    if (G.status !== 'live') return '';
    if (G.sheetErr && !G.sheet) {
      return '<div class="g-drive" id="gDrive"><div class="g-drive-h">' + ICONS.sheet + '<b>הגיליון "שיעורים שעוד לא עלו"</b></div><p class="g-drive-err">' + esc(G.sheetErr) + '</p>' +
        (G.sheetErrRaw ? '<p class="g-drive-raw" dir="ltr">' + esc(G.sheetErrRaw) + '</p>' : '') + '</div>';
    }
    if (!G.sheet) {
      return '<div class="g-drive" id="gDrive"><div class="g-drive-h">' + ICONS.sheet + '<b>הגיליון "שיעורים שעוד לא עלו"</b><span class="g-spin sm"></span></div></div>';
    }
    const s = G.sheet;
    const chips = Object.keys(s.byReason).sort((a, b) => s.byReason[b] - s.byReason[a]).slice(0, 5)
      .map((k) => '<span class="g-chip' + (k === 'אין סיבה' ? ' is-ok' : '') + '">' + esc(k) + ' <b>' + num(s.byReason[k]) + '</b></span>').join('');
    const ready = s.ready.slice(0, 60).map((r) => '<li><span class="g-d-name">' + esc(r.name) + '</span>' +
      (r.dur ? ' <span class="g-d-dur">' + esc(r.dur) + '′</span>' : '') +
      (r.path ? '<span class="g-d-path" dir="ltr">' + esc(r.path) + '</span>' : '') + '</li>').join('');
    const more = s.ready.length > 60 ? '<li class="g-d-more">ועוד ' + num(s.ready.length - 60) + ' בגיליון</li>' : '';
    return '<div class="g-drive" id="gDrive">' +
      '<div class="g-drive-h">' + ICONS.sheet + '<b>הגיליון "שיעורים שעוד לא עלו"</b>' +
      '<span class="g-drive-total">' + num(s.total) + ' שיעורים</span>' +
      '<a class="g-open" href="' + SHEET_URL + '" target="_blank" rel="noopener">' + ICONS.ext + '<span>פתח את הגיליון</span></a></div>' +
      '<div class="g-chips">' + chips + '</div>' +
      (s.ready.length ? '<details class="g-ready"><summary>מיקום בכונן של ' + num(s.ready.length) + ' השיעורים המוכנים (אין סיבה)</summary><ul class="g-ready-list">' + ready + more + '</ul></details>' : '') +
      '<p class="g-drive-foot">' + ICONS.info + ' נקרא חי מהגיליון שלך. כל דחייה בשבוע נרשמת אוטומטית בלשונית "' + esc(DRIVE_TAB) + '" בגיליון.</p>' +
      '</div>';
  }

  /* ===================== modals ===================== */
  function modalEl() {
    let m = document.getElementById('gModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'gModal'; m.className = 'g-modal-backdrop'; m.hidden = true;
      m.innerHTML = '<div class="g-modal" role="dialog" aria-modal="true" aria-labelledby="gModalT">' +
        '<div class="g-modal-h"><h3 id="gModalT"></h3><button class="g-modal-x" id="gModalX" type="button" aria-label="סגור">' + ICONS.x + '</button></div>' +
        '<div class="g-modal-b" id="gModalB"></div><div class="g-modal-f" id="gModalF"></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', (e) => { if (e.target === m && !G.busy) closeModal(); });
      m.querySelector('#gModalX').addEventListener('click', () => { if (!G.busy) closeModal(); });
    }
    return m;
  }
  function openModal(title, bodyHtml, footHtml) {
    const m = modalEl();
    m.querySelector('#gModalT').textContent = title;
    m.querySelector('#gModalB').innerHTML = bodyHtml;
    m.querySelector('#gModalF').innerHTML = footHtml || '';
    m.hidden = false;
    document.documentElement.classList.add('g-modal-open');
  }
  function closeModal() {
    const m = document.getElementById('gModal');
    if (m) m.hidden = true;
    document.documentElement.classList.remove('g-modal-open');
    G.modalOpen = '';
  }

  function shiftPlan(list) {
    return list.map((v) => ({ v, from: v.publishAt, to: addDaysLocal(v.publishAt, 7), collision: null }));
  }
  function detectCollisions(plan, all) {
    const taken = {};
    for (const v of all) {
      if (plan.some((p) => p.v.id === v.id)) continue;
      taken[Math.round(v.time / 1000)] = v;
    }
    for (const p of plan) {
      const t = Math.round(Date.parse(p.to) / 1000);
      if (taken[t]) p.collision = taken[t];
    }
    return plan;
  }

  async function openShiftModal() {
    if (G.status !== 'live' || G.busy) return;
    if (!G.sched) {
      await loadLive(true);
    }
    const all = (G.sched || []).filter((v) => v.time > Date.now());
    if (!all.length) {
      openModal('אין מה לדחות', '<p class="g-p">אין כרגע שיעורים מתוזמנים בעתיד ביוטיוב.</p>', '<button class="g-btn ghost" id="gShiftCancel" type="button">סגור</button>');
      const c = document.getElementById('gShiftCancel'); if (c) c.addEventListener('click', closeModal);
      return;
    }
    const plan = detectCollisions(shiftPlan(all), G.sched || []);
    const rows = plan.map((p, i) => {
      const v = p.v;
      return '<li class="g-sh-row" data-i="' + i + '">' +
        '<label class="g-sh-lab"><input type="checkbox" class="g-sh-cb" data-i="' + i + '" checked>' +
        '<span class="g-sh-txt"><b>' + esc(v.title) + '</b>' +
        (v.series ? '<span class="g-sh-sub">' + esc(v.series + (v.num ? ' ' + v.num : '')) + (v.dur ? ' · ' + esc(v.dur) : '') + '</span>' : '') +
        '<span class="g-sh-move"><span class="g-sh-old">' + esc(fullWhen(v.time)) + '</span><span class="g-sh-arrow">→</span><span class="g-sh-new">' + esc(fullWhen(Date.parse(p.to))) + '</span></span>' +
        (p.collision ? '<span class="g-sh-warn">יתנגש עם "' + esc(p.collision.title) + '" שקיים באותו מועד</span>' : '') +
        '</span></label></li>';
    }).join('');
    const body = '<p class="g-p">הדחייה תבוצע <b>באמת ביוטיוב</b>: כל שיעור שנבחר יזוז בשבוע קדימה (אותה שעה, אותו יום בשבוע) ויתפרסם בתאריך החדש. אפשר לבטל אחר כך ידנית ב-YouTube Studio.</p>' +
      '<ul class="g-sh-list">' + rows + '</ul>' +
      '<p class="g-p g-sh-note">' + ICONS.info + ' הדחייה תירשם גם כשורה בלשונית "' + esc(DRIVE_TAB) + '" בגיליון. שימו לב: אם השיעור כבר נשלח להפצה בספוטיפיי, התזמון שם הוא נפרד.</p>';
    const foot = '<button class="g-btn ghost" id="gShiftCancel" type="button">ביטול</button>' +
      '<button class="g-btn danger" id="gShiftGo" type="button">' + ICONS.shift + '<span>דחה בשבוע ביוטיוב (' + plan.length + ')</span></button>';
    openModal('דחיית השיעורים המתוזמנים בשבוע', body, foot);
    G.modalOpen = 'shift';
    const modal = modalEl();
    const cancel = modal.querySelector('#gShiftCancel'); if (cancel) cancel.addEventListener('click', closeModal);
    const go = modal.querySelector('#gShiftGo'); if (go) go.addEventListener('click', () => {
      const sel = Array.from(modal.querySelectorAll('.g-sh-cb')).filter((c) => c.checked).map((c) => +c.dataset.i);
      if (!sel.length) return;
      const chosen = sel.map((i) => plan[i]);
      if (chosen.some((p) => p.collision)) { alert('יש שיעור שמתנגש במועד קיים — הסר אותו או בחר את כולם כדי לדחות יחד.'); return; }
      runShift(chosen, all);
    });
    const cbs = modal.querySelectorAll('.g-sh-cb');
    cbs.forEach((cb) => cb.addEventListener('change', () => {
      const sel = Array.from(cbs).filter((c) => c.checked);
      go.disabled = !sel.length;
      go.querySelector('span').textContent = 'דחה בשבוע ביוטיוב (' + sel.length + ')';
    }));
  }

  async function performShift(plan, onStep) {
    const results = [];
    for (const p of plan) {
      const v = p.v;
      if (onStep) onStep(v.id, 'run', 'מזיז…');
      try {
        const cur = await yt('videos?part=status&id=' + encodeURIComponent(v.id));
        const st = (cur && cur.items && cur.items[0] && cur.items[0].status) || null;
        if (!st || !st.publishAt) throw err('not_scheduled');
        const to = addDaysLocal(st.publishAt, 7);
        const status = { privacyStatus: st.privacyStatus || 'private', publishAt: to };
        ['license', 'embeddable', 'publicStatsViewable', 'selfDeclaredMadeForKids', 'madeForKids', 'containsSyntheticMedia'].forEach((k) => {
          if (st[k] !== undefined) status[k] = st[k];
        });
        await yt('videos?part=status', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: v.id, status }),
        });
        if (onStep) onStep(v.id, 'ok', '✓ נדחה ל-' + dateShort(Date.parse(to)) + ' ' + timeHM(Date.parse(to)));
        results.push({ id: v.id, ok: true, from: st.publishAt, to, title: v.raw || v.title });
      } catch (e) {
        const msg = humanErr(e);
        if (onStep) onStep(v.id, 'bad', '✗ ' + msg);
        results.push({ id: v.id, ok: false, err: msg, title: v.raw || v.title });
      }
    }
    return results;
  }

  async function runShift(chosen, all) {
    if (G.busy) return;
    G.busy = true;
    const modal = modalEl();
    const plan = detectCollisions(shiftPlan(chosen.map((p) => p.v)), all || G.sched || []);
    const setRow = (id, cls, txt) => {
      const row = modal.querySelector('.g-sh-row[data-i="' + chosen.findIndex((p) => p.v.id === id) + '"]');
      if (!row) return;
      row.classList.remove('is-ok', 'is-bad', 'is-run'); row.classList.add(cls);
      let st = row.querySelector('.g-sh-state');
      if (!st) { st = document.createElement('span'); st.className = 'g-sh-state'; row.querySelector('.g-sh-txt').appendChild(st); }
      st.textContent = txt;
    };
    modal.querySelectorAll('.g-sh-cb').forEach((c) => { c.disabled = true; });
    const go = modal.querySelector('#gShiftGo'); if (go) { go.disabled = true; go.innerHTML = '<span class="g-spin sm"></span><span>דוחה ביוטיוב…</span>'; }
    const cancel = modal.querySelector('#gShiftCancel'); if (cancel) cancel.disabled = true;

    const results = await performShift(plan, (id, kind, txt) => {
      setRow(id, kind === 'run' ? 'is-run' : kind === 'ok' ? 'is-ok' : 'is-bad', txt);
    });
    const okN = results.filter((r) => r.ok).length, badN = results.length - okN;
    let logLine = '';
    if (okN) {
      try { await sheetLog(results.filter((r) => r.ok)); logLine = 'הדחייה נרשמה בלשונית "' + DRIVE_TAB + '" בגיליון.'; G.sheetAt = 0; }
      catch (e) { logLine = 'הדחייה בוצעה, אבל הרישום בגיליון לא הצליח: ' + humanErr(e); }
    }
    let summary;
    if (badN === 0) summary = '<div class="g-done ok">' + ICONS.check + '<b>נדחו ' + okN + ' שיעורים בשבוע ביוטיוב.</b>' + (logLine ? '<span>' + esc(logLine) + '</span>' : '') + '</div>';
    else if (okN === 0) summary = '<div class="g-done bad"><b>הדחייה לא בוצעה (' + badN + ' שגיאות).</b><span>ראה את השגיאה בכל שורה. לא שונה תזמון ביוטיוב.</span></div>';
    else summary = '<div class="g-done warn"><b>נדחו ' + okN + ' שיעורים, ' + badN + ' נכשלו.</b>' + (logLine ? '<span>' + esc(logLine) + '</span>' : '') + '</div>';
    const b = modal.querySelector('#gModalB');
    b.insertAdjacentHTML('afterbegin', summary);
    const f = modal.querySelector('#gModalF');
    f.innerHTML = '<button class="g-btn" type="button" id="gShiftDone">סגור</button>';
    const dn = f.querySelector('#gShiftDone'); if (dn) dn.addEventListener('click', closeModal);
    G.busy = false;
    if (okN) {
      G.busy = true;
      await loadLive(true);
      G.busy = false;
      sheetSoft(true);
    }
    scheduleSync();
  }

  /* ===================== DOM mounting ===================== */
  function ensureUI() {
    const view = document.getElementById('view-week');
    if (view && !view.hidden) {
      const sec = view.querySelector('#schedSection') || view;
      const body = view.querySelector('#schedBody');
      if (body) {
        let bar = view.querySelector('#gBar');
        if (!bar || !bar.isConnected) {
          bar = document.createElement('div');
          bar.id = 'gBar'; bar.className = 'g-bar';
          const head = sec.querySelector('.week-sec-head');
          if (head && head.parentNode) head.parentNode.insertBefore(bar, head);
          else sec.insertBefore(bar, sec.firstChild);
        }
        renderBar(bar);
        applyLive(view, body, sec);
        applyDrive(sec, body);
        applyStats(view);
      }
    }
    ensureSettings();
  }

  function liveErrorHtml() {
    return '<div class="g-empty"><div>' +
      '<b>לא הצלחתי לקרוא את השיעורים המתוזמנים מיוטיוב</b>' +
      '<span>' + esc(G.error || '') + '</span>' +
      (G.errorRaw ? '<span class="g-err-raw" dir="ltr">(' + esc(G.errorRaw) + ')</span>' : '') +
      '<span><button class="g-btn ghost" id="gLiveRetry" type="button">נסה שוב</button></span>' +
      '</div></div>';
  }
  function applyLive(view, body, sec) {
    if (G.status === 'live' && !G.sched && !G.loadingLive && G.error) {
      if (body.dataset.gLive !== '1') G.snapHtml = body.innerHTML;
      const sig = 'err|' + G.error + '|' + G.errorRaw;
      if (body.dataset.gLive !== '1' || body.dataset.gSig !== sig) {
        body.innerHTML = liveErrorHtml();
        body.dataset.gSig = sig;
        const rb = body.querySelector('#gLiveRetry');
        if (rb) rb.addEventListener('click', () => { G.error = ''; G.errorRaw = ''; loadLive(true); sync(); });
      }
      body.dataset.gLive = '1';
      return;
    }
    if (G.status === 'live' && (G.sched || G.loadingLive)) {
      if (body.dataset.gLive !== '1') G.snapHtml = body.innerHTML;
      const html = G.sched ? liveBoardHtml(G.sched) : liveBoardHtml(null, true);
      const sig = (G.fetchedAt || 0) + ':' + (G.sched ? G.sched.length : 'x') + ':' + (G.loadingLive ? 'L' : '') + ':' + html.length;
      if (body.dataset.gLive !== '1' || body.dataset.gSig !== sig) {
        body.innerHTML = html;
        body.dataset.gSig = sig;
        const rb2 = body.querySelector('#gLiveRetry');
        if (rb2) rb2.addEventListener('click', () => { G.error = ''; G.errorRaw = ''; loadLive(true); sync(); });
      }
      body.dataset.gLive = '1';
    } else if (body.dataset.gLive === '1') {
      body.innerHTML = G.snapHtml || '';
      delete body.dataset.gLive;
      delete body.dataset.gSig;
    }
  }

  function applyDrive(sec, body) {
    let d = sec.querySelector('#gDrive');
    if (G.status !== 'live') { if (d) d.remove(); return; }
    const html = driveCardHtml();
    if (!html) { if (d) d.remove(); return; }
    if (!d) {
      d = document.createElement('div');
      d.innerHTML = html;
      d = d.firstElementChild;
      body.parentNode.insertBefore(d, body.nextSibling);
    } else if (d.dataset.sig !== html.length + ':' + (G.sheetAt || 0) + ':' + (G.sheetErr || '').length + ':' + (G.sheetErrRaw || '').length) {
      const t = document.createElement('div'); t.innerHTML = html;
      d.replaceWith(t.firstElementChild);
      d = sec.querySelector('#gDrive');
    }
    if (d) d.dataset.sig = html.length + ':' + (G.sheetAt || 0) + ':' + (G.sheetErr || '').length + ':' + (G.sheetErrRaw || '').length;
  }

  function applyStats(view) {
    if (G.status !== 'live' || !G.sched) return;
    const pill = view.querySelector('.stat-pill.warn');
    if (!pill) return;
    const b = pill.querySelector('b'), lbl = b && b.nextElementSibling;
    if (b && b.dataset.gstat !== '1') {
      const n = G.sched.length;
      b.textContent = num(n); b.dataset.gstat = '1';
      if (lbl && lbl.tagName === 'SPAN') lbl.textContent = n === 1 ? 'מתוזמן ביוטיוב' : 'מתוזמנים ביוטיוב';
    }
  }

  function settingsCardHtml() {
    const st = G.status;
    let stateLine, action;
    if (st === 'live') {
      stateLine = '<span class="g-set-state is-on"><i></i>מחובר כ-' + esc(G.email || OWNER_EMAIL) + '</span>';
      action = '<button class="g-btn ghost" id="gSetDisconnect" type="button">התנתק מהאתר</button>';
    } else if (st === 'connecting') {
      stateLine = '<span class="g-set-state"><span class="g-spin sm"></span>מתחבר…</span>'; action = '';
    } else if (st === 'needs') {
      stateLine = '<span class="g-set-state is-warn"><i></i>החיבור פג — צריך חידוש</span>';
      action = '<button class="g-btn" id="gSetConnect" type="button">חדש חיבור לגוגל</button>';
    } else {
      stateLine = '<span class="g-set-state"><i></i>לא מחובר — צפייה בלבד</span>';
      action = '<button class="g-btn" id="gSetConnect" type="button">' + ICONS.g + '<span>התחבר עם גוגל</span></button>';
    }
    return '<h2 class="section-title">' + ICONS.g + ' חיבור לגוגל (לבעל האתר בלבד)</h2>' +
      '<div class="card card-pad set-card g-setcard" id="gSetCard">' +
      '<h3>' + ICONS.g + ' חיבור החשבון <span class="g-set-right">' + stateLine + '</span></h3>' +
      '<p>האתר מתחבר ישירות ליוטיוב ולגיליון עם חשבון המותג <b>"קרוב השם"</b> (החשבון שמנהל את ערוץ כיסופים) — לקרוא מיוטיוב אילו שיעורים באמת מתוזמנים (גם פרטיים), לדחות אותם בשבוע, ולקרוא את הגיליון "שיעורים שעוד לא עלו". במסך הבחירה של גוגל בוחרים את <b>"קרוב השם"</b>, לא את החשבון האישי.</p>' +
      '<ul>' +
      '<li><b>רק מנהל הערוץ:</b> רק חשבון שמנהל את ערוץ כיסופים (חשבון המותג "קרוב השם", שנבחר במסך של גוגל) יכול להתחבר ולבצע פעולות. חשבון שאינו מנהל את הערוץ נדחה, ושאר חברי הצוות רואים את הלוח השמור במצב צפייה בלבד.</li>' +
      '<li><b>מתחברים פעם אחת:</b> החיבור נשמר בדפדפן הזה (localStorage) והטוקן של גוגל מתחדש לבד בשקט כל עוד את/ה מחובר לחשבון הגוגל בדפדפן. אין סיסמה ואין מפתח סודי בקוד.</li>' +
      '<li><b>מה נגיש:</b> ניהול ערוץ כיסופים ביוטיוב (קריאה ודחיית תזמון) והגיליון "שיעורים שעוד לא עלו" (קריאה וכתיבת יומן שינויים בלשונית "' + esc(DRIVE_TAB) + '"). האתר לא נוגע בשאר הדרייב.</li>' +
      '<li><b>אפשר לבטל:</b> "התנתק" מוחק את החיבור מהדפדפן ומבטל את הטוקן; אפשר גם לבטל את ההרשאה בחשבון גוגל תחת <a href="' + PERMISSIONS_URL + '" target="_blank" rel="noopener">אפליקציות צד שלישי</a>.</li>' +
      '<li><b>פרטיות:</b> הטוקן נשמר רק בדפדפן שלך ואינו נשלח לשום שרת של האתר (אין שרת). הטוקן נמחק בלחיצה על "התנתק".</li>' +
      '</ul>' +
      (G.error ? '<p class="g-set-err">' + esc(G.error) + '</p>' : '') +
      (G.errorRaw ? '<p class="g-set-raw" dir="ltr">' + esc(G.errorRaw) + '</p>' : '') +
      (G.diag ? '<p class="g-set-raw">אבחון יוטיוב: ' + G.diag.items + ' פריטים · ' + G.diag.priv + ' פרטיים · ' + G.diag.withPub + ' עם publishAt · ' + G.diag.sched + ' מתוזמנים · videos.list קבוצה ' + G.diag.group + ' / בודד ' + G.diag.single + ' · מארח ' + esc(G.diag.host) + ' · מקור ' + esc(G.boardSrc || '') + ' · בדיקה ' + esc(G.diag.probe || '') + ' · snap ' + (G.diag.snap || 0) + ' · ' + esc(G.diag.at) + '</p>' : '') +
      (G.diag && G.diag.sample ? '<p class="g-set-raw" dir="ltr">' + esc(G.diag.sample) + '</p>' : '') +
      (action ? '<div class="g-set-actions">' + action + '</div>' : '') +
      '</div>';
  }

  function ensureSettings() {
    const view = document.getElementById('view-settings');
    if (!view || view.hidden) return;
    const head = view.querySelector('.page-head');
    if (!head) return;
    const sig = G.status + '|' + G.email + '|' + (G.error || '') + '|' + (G.errorRaw || '') + '|' + (G.diag ? (G.diag.at + G.diag.sched + G.diag.group + G.diag.single + (G.diag.probe || '')) : '');
    let wrap = view.querySelector('#gSetWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'gSetWrap';
      head.parentNode.insertBefore(wrap, head.nextSibling);
    }
    if (wrap.dataset.sig !== sig) {
      wrap.dataset.sig = sig;
      wrap.innerHTML = settingsCardHtml();
      const bc = wrap.querySelector('#gSetConnect'); if (bc) bc.addEventListener('click', connectClick);
      const bd = wrap.querySelector('#gSetDisconnect'); if (bd) bd.addEventListener('click', disconnectClick);
      const lead = head.querySelector('.lead');
      if (lead && /אין התחברות/.test(lead.textContent)) {
        lead.textContent = 'האתר סטטי. החיבור לגוגל (לקריאת המתוזמנים ולביצוע פעולות) שמור רק בדפדפן של בעל האתר.';
      }
    }
  }

  function sync() {
    if (syncing) return;
    syncing = true;
    try { ensureUI(); } catch (_) {}
    syncing = false;
  }
  function scheduleSync(delay) {
    if (syncTimer) return;
    syncTimer = setTimeout(() => { syncTimer = 0; sync(); }, delay == null ? 40 : delay);
  }

  function watch() {
    const main = document.getElementById('main') || document.body;
    if (typeof MutationObserver !== 'undefined' && main) {
      const mo = new MutationObserver(() => {
        // מתעורר גם משינויי DOM של week2/sched — ממתין שיסיימו ואז מוודא שהחיבור והלוח החי במקומם
        const view = document.getElementById('view-week');
        if (view && !view.hidden && !view.querySelector('#gBar')) scheduleSync(120);
        else scheduleSync(60);
      });
      mo.observe(main, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', () => scheduleSync(150));
  }

  /* ===================== events ===================== */
  function bindGlobal() {
    // "דחה בשבוע": כשיש חיבור חי — דחייה אמיתית ביוטיוב (עוקף את מודאל ההסבר של האתר)
    document.addEventListener('click', (e) => {
      const t = e.target;
      const b = t && t.closest ? t.closest('#shiftWeekBtn') : null;
      if (!b) return;
      if (G.status !== 'live') return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      openShiftModal();
    }, true);

    // כל נגיעה בעמוד מחדשת טוקן שפג/עומד לפוג (יש התייחסות ל"מחוות משתמש" של הדפדפן)
    document.addEventListener('pointerdown', (e) => {
      const t = e.target;
      const onConnect = t && t.closest ? t.closest('#gConnect, #gSetConnect') : null;
      if (onConnect) { try { loadGis(); } catch (_) {} return; } // נטען את ספריית גוגל רגע לפני הלחיצה
      if (G.busy || refreshing) return;
      if (G.status === 'needs') autoRefresh(true);
      else if (G.status === 'live' && G.exp && Date.now() > G.exp - 5 * 60000) autoRefresh(true);
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && G.modalOpen && !G.busy) closeModal();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || G.busy) return;
      if (G.status === 'needs') autoRefresh(true);
      else if (G.status === 'live' && G.exp && Date.now() > G.exp - 5 * 60000) autoRefresh(true);
      else if (G.status === 'live' && self_fresh()) loadLive(true);
      scheduleSync();
    });

    // חידוש שקט קבוע כל דקה: כל עוד הטוקן עומד לפוג (פחות מ-10 דקות) מנסים לחדש בלי מסך
    setInterval(() => {
      if (G.busy || refreshing) return;
      const now = Date.now();
      if (G.status === 'live' && G.exp && now > G.exp - 10 * 60000) autoRefresh(true);
      else if (G.status === 'live' && G.sched && now - G.fetchedAt > 10 * 60000 && document.visibilityState === 'visible' && !G.busy) {
        loadLive(true);
      }
    }, 60000);

    // רשת חירום: אם week2/sched ציירו מחדש את המסך וה-bar נעלם — מחזירים אותו
    setInterval(() => { if (!syncing) sync(); }, 3000);
  }
  function self_fresh() { return G.sched && Date.now() - G.fetchedAt > 5 * 60000; }

  /* ===================== init ===================== */
  function init() {
    restore();
    bindGlobal();
    watch();
    sync();
    if (G.status === 'live') {
      loadLive(true);
      sheetSoft(false);
    }
  }

  window.__kisGoogle = {
    state: G, parseTitle, addDaysLocal, buildScheduled, liveBoardHtml, fullWhen, dayLabel,
    fmtDur, isoDurSec, shiftPlan, detectCollisions, settingsCardHtml, driveCardHtml, performShift, sheetLog, autoRefresh,
    connectClick, disconnectClick, openShiftModal, loadLive, loadSheet, sheetLog,
    acceptToken, connect: connectClick, humanErr, rawErr, verifyChannelAccess, buildScheduledFromItems, loadSnapshot,
    _setToken: (tok, exp, email) => { G.tok = tok; G.exp = exp; G.email = email; G.wasConnected = true; G.status = 'live'; G.wasConnected = true; },
    _setSched: (list) => { G.sched = list; G.fetchedAt = Date.now(); G.status = 'live'; },
    _sync: sync,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

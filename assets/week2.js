/* כיסופים · השבוע והבחירה — שכבת שיפור מעל app.js (בלי לגעת ב-app.js) */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('he-IL');
  const num = (n) => (n == null || Number.isNaN(Number(n)) ? '—' : nf.format(Number(n)));

  const ICONS = {
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3l1.7 4.6L17 9.3l-4.3 1.7L11 15.6l-1.7-4.6L5 9.3l4.3-1.7z"/><path d="M18.5 14.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3.5"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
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
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 16 8M10 8h6v6"/></svg>',
    shift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20 3v4h-4"/><path d="M12 8v4.2l2.8 1.7"/></svg>',
  };

  const PICK_KEY = 'kisPick';
  const PALLY_WA = 'https://wa.me/16285295290?text=';
  const URGENT_TEXT = 'צריך להעלות';
  const WEEK_CAPACITY = 2;
  const UNKNOWN_SERIES = 'לא זוהתה התורה';
  const SOURCES = {
    yt: 'https://www.youtube.com/@kisufim',
    sp: 'https://open.spotify.com/show/4Pg193G2e1G7CWjan0jvwT',
    kol: 'https://www.kolhalashon.com/he/regularSite/ravs/3042',
    sheet: 'https://docs.google.com/spreadsheets/d/1Hlc_OylMQaRTtZXpFnZQ20pPLxPUUoiecgInZOD5l74/edit',
  };
  const COVERS = {
    'ליקוטי מוהר"ן – תורות': ['#0c4a33', '#17855a'],
    'סיפורי מעשיות': ['#0f5361', '#1a8196'],
    'שאר ספרי רבינו': ['#4a5a1e', '#74892f'],
    'נושאים': ['#134f68', '#1e7f9e'],
    'מועדים והילולות': ['#8a5a12', '#bb8222'],
    'פרשת השבוע': ['#2a6a3e', '#49955b'],
  };
  const FALLBACK = ['#123f30', '#1d7a54'];
  const urgentBadge = (small) => `<span class="badge-urgent${small ? ' sm' : ''}"><i class="bu-dot" aria-hidden="true"></i>${URGENT_TEXT}</span>`;

  /* ---------- helpers (same logic as app.js) ---------- */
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
  function weekBuckets(flat, cap) {
    const out = [];
    for (let i = 0; i < flat.length; i += cap) out.push(flat.slice(i, i + cap));
    return out;
  }
  function durText(min) {
    if (min == null) return '—';
    const h = Math.floor(min / 60), m = min % 60;
    if (h && m) return `${h}:${String(m).padStart(2, '0')} שע׳`;
    if (h) return `${h} שע׳`;
    return `${m} דק׳`;
  }
  const mediaLabel = (m) => (m === 'אודיו + וידאו' ? 'וידאו + אודיו' : (m || '—'));
  const reasonInfo = (r) => ({ label: r === 'אין סיבה' ? 'מוכן להעלאה' : (r || 'לא ידוע'), tone: r === 'אין סיבה' ? 'ready' : '' });

  function buildGroups(rows, sets) {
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
      g.complete = g.readyCount === g.total && g.total >= 2;
      g.single = g.total === 1;
      g.isWhole = !!(g.set && /^סט שלם/.test(g.set.status || ''));
      const hasOnYt = g.rows.some((r) => r.onYt);
      g.inProgress = g.readyCount > 0 && (hasOnYt || /עלה בחלקו/.test((g.set && g.set.status) || ''));
      g.ready.forEach((r) => { r.needUpload = g.inProgress; });
    });
    return { groups: list, capacity: WEEK_CAPACITY };
  }

  /* ---------- state ---------- */
  const ST = {
    loaded: false,
    rows: [],
    sets: [],
    groups: [],
    groupOfRow: new Map(),
    groupByKey: new Map(),
    rowById: new Map(),
    pick: [],
    pickMode: 'series',
    pickQ: '',
    pickFilter: '',
    pickLimit: 24,
    pickOpen: new Set(),
  };
  let mainEl = null;

  /* ---------- data ---------- */
  async function loadGz(name, parts) {
    if (!('DecompressionStream' in window)) throw new Error('no gzip');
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
    const lessons = await loadGz('lessons', files.lessons.parts);
    const rows = lessons.lessons.map((r) => {
      const reason = lessons.reasons[r[9]] || '';
      const yt = lessons.ytStates[r[10]] || '';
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
      };
    });
    const sets = lessons.sets || [];
    const q = buildGroups(rows, sets);
    const groupOfRow = new Map();
    const groupByKey = new Map();
    q.groups.forEach((g) => {
      groupByKey.set(g.key, g);
      g.ready.forEach((r) => groupOfRow.set(r.id, g));
    });
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(PICK_KEY) || '[]'); } catch (_) { saved = []; }
    const pick = Array.isArray(saved) ? Array.from(new Set(saved.map(Number).filter((n) => groupOfRow.has(n)))) : [];
    ST.rows = rows;
    ST.sets = sets;
    ST.groups = q.groups;
    ST.groupOfRow = groupOfRow;
    ST.groupByKey = groupByKey;
    ST.rowById = new Map(rows.map((r) => [r.id, r]));
    ST.pick = pick;
    ST.loaded = true;
  }

  /* ---------- pick helpers ---------- */
  function savePick() {
    try { localStorage.setItem(PICK_KEY, JSON.stringify(ST.pick)); } catch (_) {}
  }
  function pickItems() {
    const out = [];
    ST.pick.forEach((id) => {
      const r = ST.rowById.get(id);
      const g = ST.groupOfRow.get(id);
      if (r && g) out.push({ row: r, group: g });
    });
    return out;
  }
  function addPick(ids) {
    const set = new Set(ST.pick);
    let changed = false;
    ids.forEach((id) => {
      if (!set.has(id) && ST.groupOfRow.has(id)) { ST.pick.push(id); set.add(id); changed = true; }
    });
    if (changed) savePick();
    return changed;
  }
  function removePick(ids) {
    const drop = new Set(ids.map(Number));
    const before = ST.pick.length;
    ST.pick = ST.pick.filter((id) => !drop.has(id));
    if (ST.pick.length !== before) savePick();
  }
  function togglePickId(id) {
    if (ST.pick.includes(id)) removePick([id]); else addPick([id]);
  }
  function togglePickGroup(key) {
    const g = ST.groupByKey.get(key);
    if (!g) return;
    const ids = g.ready.map((r) => r.id);
    const all = ids.length && ids.every((id) => ST.pick.includes(id));
    if (all) removePick(ids); else addPick(ids);
  }
  function pickGroupsSorted() {
    const score = (g) => (g.inProgress ? 0 : g.complete ? (g.isWhole ? 1 : 2) : 3);
    return ST.groups.slice().sort((a, b) => score(a) - score(b) || b.readyCount - a.readyCount || String(a.name).localeCompare(String(b.name), 'he'));
  }

  /* ---------- scheduled ---------- */
  function scheduledRows() {
    return ST.rows.filter((r) => (r.ytState || '').indexOf('מתוזמן') !== -1);
  }
  function scheduledCardsHtml(scheduled) {
    if (!scheduled.length) {
      return `<div class="sched-empty">
        <span class="se-ico" aria-hidden="true">${ICONS.clock}</span>
        <div><b>אין כרגע שיעורים מתוזמנים ביוטיוב</b><span>כשתוזמן העלאה חדשה היא תופיע כאן ראשונה.</span></div>
      </div>`;
    }
    const cards = scheduled.map((r, i) => {
      const tt = titleParts(r, '');
      const title = tt.topic || r.title;
      const bits = [];
      if (tt.topic && tt.rest) bits.push(tt.rest);
      else {
        bits.push(r.series);
        if (r.num) bits.push('שיעור ' + r.num);
      }
      if (r.place && r.place !== 'לא ידוע') bits.push(r.place);
      return `<article class="sched-card" style="--i:${i}">
        <span class="sc-ico" aria-hidden="true">${ICONS.clock}</span>
        <div class="sc-body">
          <div class="sc-tags"><span class="tag warn">מתוזמן ביוטיוב</span>${r.dur != null ? `<span class="tag">${durText(r.dur)}</span>` : ''}${r.media ? `<span class="tag">${esc(mediaLabel(r.media))}</span>` : ''}</div>
          <h3 class="sc-title">${esc(title)}</h3>
          <p class="sc-sub">${esc(bits.filter(Boolean).join(' · '))}</p>
        </div>
      </article>`;
    }).join('');
    return `<div class="sched-grid">${cards}</div>`;
  }

  /* ---------- urgent (series in progress) ---------- */
  function urgentSectionHtml(urgentGroups) {
    if (!urgentGroups.length) return '';
    const total = urgentGroups.reduce((a, g) => a + g.ready.length, 0);
    const cards = urgentGroups.map((g) => {
      const allSel = g.ready.length && g.ready.every((r) => ST.pick.includes(r.id));
      const sub = [g.cat, `${g.readyCount} מתוך ${g.total} מוכנים`, g.set && g.set.status ? g.set.status : ''].filter(Boolean).join(' · ');
      const names = g.ready.slice(0, 2).map((r) => cardText(r, g).title).filter(Boolean).join(' · ');
      const moreN = g.ready.length - 2;
      return `<article class="urgent-card">
        <div class="uc-head">
          <span class="uc-cover" style="${coverFor(g.cat)}">${esc(g.ready.length)}</span>
          <div class="uc-main">
            <b class="uc-name">${esc(g.name)}</b>
            <span class="uc-sub">${esc(sub)}</span>
          </div>
        </div>
        ${names ? `<p class="uc-more">המשך: ${esc(names)}${moreN > 0 ? ` · ועוד ${num(moreN)}` : ''}</p>` : ''}
        <div class="uc-foot">
          ${urgentBadge(false)}
          <button class="pg-btn${allSel ? ' on' : ''}" type="button" data-pg-pick="${esc(g.key)}">${allSel ? 'נבחר ✓' : 'בחר סדרה'}</button>
        </div>
      </article>`;
    }).join('');
    return `<section id="urgentSection">
      <h2 class="section-title urgent-title">${ICONS.alert} צריך להעלות <small>${num(total)} שיעורים שממשיכים סדרות שכבר עלו בהן שיעורים</small></h2>
      <div class="urgent-grid">${cards}</div>
    </section>`;
  }

  /* ---------- pick area: hero + chosen + weeks ---------- */
  function qcardHtml(item, step, isNext) {
    const { row, group } = item;
    const ct = cardText(row, group);
    const ri = reasonInfo(row.reason);
    return `<article class="qcard${isNext ? ' is-next' : ''}" style="--i:${Math.min(step, 8)}">
      <span class="q-step">${step}</span>
      <span class="q-cover" style="${coverFor(row.cat)}">${esc(row.num || '•')}</span>
      <div class="q-body">
        <p class="q-title">${esc(ct.title)}</p>
        <p class="q-sub">${esc(ct.sub)}</p>
        <div class="q-meta">
          ${row.needUpload ? urgentBadge(true) : ''}
          <span class="tag ${ri.tone}">${esc(ri.label)}</span>
          ${row.dur != null ? `<span class="tag">${durText(row.dur)}</span>` : ''}
          ${row.media ? `<span class="tag">${esc(mediaLabel(row.media))}</span>` : ''}
          ${row.place && row.place !== 'לא ידוע' ? `<span class="tag">${esc(row.place)}</span>` : ''}
        </div>
      </div>
    </article>`;
  }

  function paintPickArea() {
    const el = $('#pickArea');
    if (!el) return;
    const items = pickItems();
    const statN = $('#pickStatN');
    if (statN) statN.textContent = num(items.length);
    const cap = WEEK_CAPACITY;
    if (!items.length) {
      el.innerHTML = `<div class="pick-empty">
        <span class="pe-ico" aria-hidden="true">${ICONS.play}</span>
        <div class="pe-main">
          <span class="pe-kicker">הבא בתור</span>
          <h2>אתה בוחר מה יעלה</h2>
          <p>האתר לא בוחר בשבילך. בחר סדרה שלמה או שיעורים בודדים מהרשימה למטה — והם יופיעו כאן כבא בתור ולפי שבועות (${cap} העלאות בשבוע).</p>
        </div>
        <button class="btn" type="button" data-scroll="chooser">${ICONS.upload} בחר מה יעלה</button>
      </div>`;
      return;
    }
    const first = items[0];
    const fr = first.row, fg = first.group;
    const fct = cardText(fr, fg);
    const weeks = weekBuckets(items, cap);
    const weeksCount = weeks.length;

    const hero = `<article class="next-card">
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
        <span class="kicker">${ICONS.play} הבא בתור · הבחירה שלך</span>
        <h2 class="nc-title">${esc(fct.title)}</h2>
        <p class="nc-sub">${esc(fct.sub)}${fct.sub ? ' · ' : ''}${esc(fr.cat)}</p>
        <div class="meta-row">
          ${fr.needUpload ? urgentBadge(false) : ''}
          <span class="tag ready">מוכן להעלאה</span>
          <span class="tag">${num(items.length)} ${items.length === 1 ? 'שיעור' : 'שיעורים'} בבחירה</span>
          <span class="tag">${weeksCount === 1 ? 'שבוע אחד' : `${weeksCount} שבועות`}</span>
          ${fr.place && fr.place !== 'לא ידוע' ? `<span class="tag">${esc(fr.place)}</span>` : ''}
        </div>
        <div class="nc-actions">
          <a class="btn" href="#lessons" data-open-lesson="${fr.id}">${ICONS.list} הצג ברשימת השיעורים</a>
          <button class="btn ghost" type="button" data-scroll="chooser">${ICONS.layers} שנה בחירה</button>
        </div>
      </div>
    </article>`;

    const chosenRows = items.map((it, i) => {
      const ct = cardText(it.row, it.group);
      const sub = [it.group.name, it.row.num ? 'שיעור ' + it.row.num : '', it.row.dur != null ? durText(it.row.dur) : ''].filter(Boolean).join(' · ');
      return `<div class="chosen-item${it.row.needUpload ? ' is-urgent' : ''}">
        <span class="ci-n">${i + 1}</span>
        <button class="ci-main" type="button" data-open-lesson="${it.row.id}">
          <span class="ci-t">${esc(ct.title)}</span>
          <span class="ci-s">${esc(sub)}</span>
        </button>
        ${it.row.needUpload ? urgentBadge(true) : ''}
        <button class="ci-x" type="button" data-unpick="${it.row.id}" aria-label="הסר מהבחירה">${ICONS.close}</button>
      </div>`;
    }).join('');

    const shownWeeks = weeks.slice(0, 4);
    let stepNo = 0;
    const weekLabel = (i) => (i === 0 ? 'השבוע הקרוב' : i === 1 ? 'שבוע הבא' : `בעוד ${i} שבועות`);
    const track = shownWeeks.map((weekItems, i) => {
      const mins = weekItems.reduce((a, x) => a + (x.row.dur || 0), 0);
      const cards = weekItems.map((it) => { stepNo += 1; return qcardHtml(it, stepNo, stepNo === 1); }).join('');
      return `<li class="week-block${i === 0 ? ' is-current' : ''}">
        <span class="wb-dot" aria-hidden="true"></span>
        <div class="wb-head"><span class="wb-name">${weekLabel(i)}</span><span class="wb-meta">${weekItems.length} ${weekItems.length === 1 ? 'שיעור' : 'שיעורים'}${mins ? ' · ' + durText(mins) : ''}</span></div>
        <div class="wb-list">${cards}</div>
      </li>`;
    }).join('');
    const hiddenCount = Math.max(0, items.length - shownWeeks.length * cap);

    el.innerHTML = hero + `
      <h2 class="section-title">${ICONS.check} הבחירה שלך <small>${num(items.length)} ${items.length === 1 ? 'שיעור' : 'שיעורים'} · ${weeksCount === 1 ? 'שבוע אחד' : `${weeksCount} שבועות`} · נשמר בדפדפן</small></h2>
      <div class="chosen-card">
        <div class="chosen-head">
          <div><b>מה יופיע בתור</b><span>לחיצה על שיעור פותחת אותו ברשימה; אפשר להסיר ולהחליף</span></div>
          <button class="btn ghost small" id="pickClear" type="button">נקה בחירה</button>
        </div>
        <div class="chosen-list">${chosenRows}</div>
      </div>
      <h2 class="section-title">${ICONS.calendar} מסלול ההעלאות <small>לפי הבחירה שלך · ${cap} העלאות בשבוע</small></h2>
      <ol class="track">${track}</ol>
      ${hiddenCount > 0 ? `<p class="pick-more-note">ועוד ${num(hiddenCount)} ${hiddenCount === 1 ? 'שיעור' : 'שיעורים'} בהמשך הבחירה.</p>` : ''}`;
  }

  /* ---------- chooser ---------- */
  function lessonBtnHtml(r, g, set, showSeries) {
    const sel = set.has(r.id);
    const ct = cardText(r, g);
    return `<button type="button" class="pick-lesson${sel ? ' on' : ''}" data-pick-id="${r.id}" aria-pressed="${sel ? 'true' : 'false'}">
      <span class="pl-check" aria-hidden="true">${ICONS.check}</span>
      <span class="pl-n">${esc(r.num || '•')}</span>
      <span class="pl-main">
        <span class="pl-t">${esc(ct.title)}</span>
        <span class="pl-sub">${esc(showSeries ? g.name : (ct.sub || r.cat))}</span>
      </span>
      ${r.needUpload ? urgentBadge(true) : ''}
      <span class="pl-d">${r.dur != null ? durText(r.dur) : ''}</span>
    </button>`;
  }

  function groupCardHtml(g, set) {
    const allSel = g.ready.length && g.ready.every((r) => set.has(r.id));
    const open = ST.pickOpen.has(g.key);
    const sub = [g.cat, g.complete ? (g.isWhole ? 'סט שלם · כל השיעורים מוכנים' : 'כל השיעורים מוכנים') : `${g.readyCount} מתוך ${g.total} בסדרה`, g.set && g.set.status ? g.set.status : ''].filter(Boolean).join(' · ');
    return `<div class="pick-group${open ? ' open' : ''}${allSel ? ' is-picked' : ''}" data-gkey="${esc(g.key)}">
      <div class="pg-head">
        <button class="pg-toggle" type="button" data-pg-toggle aria-expanded="${open ? 'true' : 'false'}">
          <span class="pg-cover" style="${coverFor(g.cat)}">${esc(g.readyCount)}</span>
          <span class="pg-main">
            <span class="pg-name-row"><span class="pg-name">${esc(g.name)}</span>${g.inProgress ? urgentBadge(true) : ''}</span>
            <span class="pg-sub">${esc(sub)}</span>
          </span>
          <span class="pg-caret" aria-hidden="true">${ICONS.chevron}</span>
        </button>
        <button class="pg-btn${allSel ? ' on' : ''}" type="button" data-pg-pick="${esc(g.key)}">${allSel ? 'נבחר ✓' : 'בחר סדרה'}</button>
      </div>
      <div class="pg-body"${open ? '' : ' hidden'}>${g.ready.map((r) => lessonBtnHtml(r, g, set, false)).join('')}</div>
    </div>`;
  }

  function paintChooser() {
    const body = $('#chooserBody');
    if (!body) return;
    const q = ST.pickQ.trim().toLowerCase();
    const set = new Set(ST.pick);
    if (ST.pickMode === 'lessons') {
      const all = [];
      ST.groups.forEach((g) => g.ready.forEach((r) => all.push({ r, g })));
      const list = all.filter(({ r, g }) => {
        if (ST.pickFilter === 'urgent' && !r.needUpload) return false;
        if (ST.pickFilter === 'complete' && !g.complete) return false;
        if (q) {
          const hay = `${r.title} ${g.name} ${r.cat} ${r.num}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      list.sort((a, b) => (a.g.inProgress === b.g.inProgress ? 0 : a.g.inProgress ? -1 : 1)
        || String(a.g.name).localeCompare(String(b.g.name), 'he')
        || (parseInt(a.r.num, 10) || 9999) - (parseInt(b.r.num, 10) || 9999)
        || a.r.id - b.r.id);
      const shown = list.slice(0, ST.pickLimit);
      body.innerHTML = shown.length
        ? `<div class="pick-lessons">${shown.map(({ r, g }) => lessonBtnHtml(r, g, set, true)).join('')}</div>` + (list.length > shown.length ? `<div class="load-more"><button class="btn ghost" id="pickMore" type="button">הצג עוד</button></div>` : '')
        : `<p class="muted pick-none">${all.length ? 'לא נמצאו שיעורים שמתאימים לחיפוש.' : 'אין כרגע שיעורים מוכנים להעלאה.'}</p>`;
      return;
    }
    let groups = pickGroupsSorted();
    if (ST.pickFilter === 'urgent') groups = groups.filter((g) => g.inProgress);
    if (ST.pickFilter === 'complete') groups = groups.filter((g) => g.complete);
    if (q) groups = groups.filter((g) => `${g.name} ${g.cat} ${g.set ? g.set.status : ''} ${g.ready.map((r) => r.title).join(' ')}`.toLowerCase().includes(q));
    if (!groups.length && !q && !ST.pickFilter) { body.innerHTML = '<p class="muted pick-none">אין כרגע שיעורים מוכנים להעלאה.</p>'; return; }
    const shown = groups.slice(0, ST.pickLimit);
    body.innerHTML = shown.length
      ? `<div class="pick-groups">${shown.map((g) => groupCardHtml(g, set)).join('')}</div>` + (groups.length > shown.length ? `<div class="load-more"><button class="btn ghost" id="pickMore" type="button">הצג עוד סדרות</button></div>` : '')
      : `<p class="muted pick-none">לא נמצאו סדרות שמתאימות לחיפוש.</p>`;
  }

  function syncPickUI() {
    paintPickArea();
    const set = new Set(ST.pick);
    $$('#chooserBody .pick-lesson').forEach((b) => {
      const on = set.has(Number(b.dataset.pickId));
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('#chooserBody .pick-group').forEach((card) => {
      const g = ST.groupByKey.get(card.dataset.gkey);
      if (!g) return;
      const all = g.ready.length && g.ready.every((r) => set.has(r.id));
      card.classList.toggle('is-picked', !!all);
      const btn = $('.pg-btn', card);
      if (btn) { btn.classList.toggle('on', !!all); btn.textContent = all ? 'נבחר ✓' : 'בחר סדרה'; }
    });
    $$('#urgentSection .urgent-card').forEach((card) => {
      const btn = $('.pg-btn', card);
      if (!btn) return;
      const g = ST.groupByKey.get(btn.dataset.pgPick);
      if (!g) return;
      const all = g.ready.length && g.ready.every((r) => set.has(r.id));
      btn.classList.toggle('on', !!all);
      btn.textContent = all ? 'נבחר ✓' : 'בחר סדרה';
    });
  }

  function renderWeek() {
    const view = $('#view-week');
    if (!view) return;
    const scheduled = scheduledRows();
    const readyAll = ST.rows.filter((r) => r.reason === 'אין סיבה' && !r.onYt);
    const pickGroups = pickGroupsSorted();
    const urgentGroups = pickGroups.filter((g) => g.inProgress);
    const urgentCount = urgentGroups.reduce((a, g) => a + g.ready.length, 0);
    const completeGroups = ST.groups.filter((g) => g.complete);

    const head = `
      <div class="page-head">
        <div>
          <p class="eyebrow">${ICONS.spark} השבוע</p>
          <h1>מה בתור להעלאה</h1>
          <p class="lead">קודם מה שכבר מתוזמן ליוטיוב, ואחריו — מה שאתה בוחר. האתר לא בוחר בשבילך; הבחירה נשמרת בדפדפן.</p>
        </div>
        <a class="btn ghost small" href="#lessons" data-quick="ready">${ICONS.list} כל ${num(readyAll.length)} השיעורים המוכנים</a>
      </div>`;

    const stats = `
      <div class="stat-strip">
        <div class="stat-pill warn"><span class="sp-ico">${ICONS.clock}</span><span><b>${num(scheduled.length)}</b><span>מתוזמנים ביוטיוב</span></span></div>
        <div class="stat-pill bad"><span class="sp-ico">${ICONS.alert}</span><span><b>${num(urgentCount)}</b><span>צריך להעלות · המשך סדרות</span></span></div>
        <div class="stat-pill"><span class="sp-ico">${ICONS.checkCircle}</span><span><b>${num(readyAll.length)}</b><span>מוכנים להעלאה</span></span></div>
        <div class="stat-pill gold"><span class="sp-ico">${ICONS.upload}</span><span><b id="pickStatN">${num(pickItems().length)}</b><span>בבחירה שלך</span></span></div>
      </div>`;

    const schedHead = `
      <div class="week-sec-head">
        <h2 class="section-title">${ICONS.clock} מתוזמן ליוטיוב${scheduled.length ? ` <small>${num(scheduled.length)} ${scheduled.length === 1 ? 'שיעור' : 'שיעורים'} בדרך</small>` : ''}</h2>
        <button class="shift-btn" id="shiftWeekBtn" type="button" aria-haspopup="dialog" title="דחה את השיעורים המתוזמנים בשבוע">${ICONS.shift}<span>דחה בשבוע</span></button>
      </div>
      ${scheduledCardsHtml(scheduled)}`;

    const chooserHead = `
      <section id="chooser">
        <h2 class="section-title">${ICONS.layers} בחר מה יעלה <small>${num(readyAll.length)} שיעורים · ${num(ST.groups.length)} סדרות</small></h2>
        <p class="pick-hint">בחר סדרה שלמה או שיעורים בודדים. מה שתבחר יסומן כבא בתור ויסתדר לשבועות לפי ${WEEK_CAPACITY} העלאות בשבוע.</p>
        <div class="pick-toolbar">
          <div class="search-box">${ICONS.search}<input type="search" id="pickQ" placeholder="חיפוש סדרה או שיעור…" autocomplete="off" value="${esc(ST.pickQ)}"></div>
          <div class="seg" id="pickSeg" role="group" aria-label="תצוגת בחירה">
            <button type="button" data-pick-mode="series" class="${ST.pickMode === 'series' ? 'on' : ''}">לפי סדרות</button>
            <button type="button" data-pick-mode="lessons" class="${ST.pickMode === 'lessons' ? 'on' : ''}">כל השיעורים</button>
          </div>
        </div>
        <div class="chips" id="pickChips">
          <button type="button" class="chip${ST.pickFilter === '' ? ' on' : ''}" data-pick-filter="">הכל <b>${num(ST.pickMode === 'series' ? ST.groups.length : readyAll.length)}</b></button>
          <button type="button" class="chip chip-urgent${ST.pickFilter === 'urgent' ? ' on' : ''}" data-pick-filter="urgent">${URGENT_TEXT} <b>${num(urgentCount)}</b></button>
          <button type="button" class="chip${ST.pickFilter === 'complete' ? ' on' : ''}" data-pick-filter="complete">סדרות שלמות <b>${num(ST.pickMode === 'series' ? completeGroups.length : completeGroups.reduce((a, g) => a + g.ready.length, 0))}</b></button>
        </div>
        <div id="chooserBody"></div>
      </section>`;

    const how = `
      <details class="acc how">
        <summary>${ICONS.info} איך זה עובד <span class="caret">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <ol class="how-list">
            <li><b>מתוזמן ליוטיוב:</b> שיעורים שכבר הועלו ליוטיוב במצב מתוזמן — ${num(scheduled.length)} כרגע. אם אין — אין כרגע מתוזמנים.</li>
            <li><b>צריך להעלות:</b> שיעורים שממשיכים סדרה שכבר עלו בה שיעורים ליוטיוב (או שסומנה בגיליון "עלה בחלקו") — מסומנים באדום.</li>
            <li><b>הבחירה שלך:</b> אתה בוחר סדרה שלמה או שיעורים בודדים מתוך ${num(readyAll.length)} השיעורים המוכנים. אין תור אוטומטי והאתר לא בוחר בשבילך.</li>
            <li><b>השבועות:</b> הבחירה מסודרת לפי ${WEEK_CAPACITY} העלאות בשבוע (אין תאריך בגיליון). 4 השבועות הראשונים מוצגים במסלול.</li>
            <li><b>שמירה:</b> הבחירה נשמרת רק בדפדפן הזה (localStorage) ואינה נשלחת לשום מקום.</li>
          </ol>
        </div>
      </details>`;

    view.innerHTML = `<span data-w2-mark hidden></span>` + head + stats
      + `<section id="schedSection">${schedHead}</section>`
      + `<section id="pickArea"></section>`
      + urgentSectionHtml(urgentGroups)
      + chooserHead
      + how;

    paintPickArea();
    paintChooser();
  }

  /* ---------- overview patch: pick teaser + icon links to sources ---------- */
  function teaserHtml() {
    const pickNow = pickItems();
    const scheduledN = scheduledRows().length;
    const readyN = ST.rows.filter((r) => r.reason === 'אין סיבה' && !r.onYt).length;
    if (pickNow.length) {
      const it = pickNow[0];
      const ct = cardText(it.row, it.group);
      const more = pickNow.length - 1;
      return `<a class="week-teaser" data-w2="1" href="#week">
        <span class="wt-cover">${esc(it.row.num || '•')}</span>
        <span class="wt-main">
          <span class="wt-kicker">${ICONS.spark} הבא בתור · הבחירה שלך</span>
          <b>${esc(ct.title)}</b>
          <span class="wt-sub">${esc(it.group.name)}${it.row.num ? ' · שיעור ' + esc(it.row.num) : ''}${it.row.dur != null ? ' · ' + durText(it.row.dur) : ''}${more ? ' · ועוד ' + num(more) + ' בבחירה' : ''}</span>
        </span>
        <span class="wt-go"><span>לבחירה ולתור</span> ${ICONS.chevL}</span>
      </a>`;
    }
    return `<a class="week-teaser" data-w2="1" href="#week">
      <span class="wt-cover">${scheduledN ? num(scheduledN) : '•'}</span>
      <span class="wt-main">
        <span class="wt-kicker">${ICONS.spark} השבוע</span>
        <b>${scheduledN ? `${num(scheduledN)} שיעורים מתוזמנים ליוטיוב` : 'אין כרגע מתוזמנים ליוטיוב'}</b>
        <span class="wt-sub">אתה בוחר מה יעלה אחריהם מתוך ${num(readyN)} השיעורים המוכנים</span>
      </span>
      <span class="wt-go"><span>בחר מה יעלה</span> ${ICONS.chevL}</span>
    </a>`;
  }
  function sourceFor(text) {
    if (text.indexOf('יוטיוב') !== -1) return { url: SOURCES.yt, name: 'יוטיוב' };
    if (text.indexOf('ספוטיפיי') !== -1) return { url: SOURCES.sp, name: 'ספוטיפיי' };
    if (text.indexOf('קול הלשון') !== -1) return { url: SOURCES.kol, name: 'קול הלשון' };
    if (text.indexOf('שיעורים בהמתנה') !== -1) return { url: SOURCES.sheet, name: 'הגיליון בדרייב' };
    return null;
  }
  function iconLink(svg, url, name) {
    const a = document.createElement('a');
    a.className = 'icon-link';
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.title = 'פתח ב' + name;
    a.setAttribute('aria-label', 'פתח ב' + name);
    svg.replaceWith(a);
    a.appendChild(svg);
    a.insertAdjacentHTML('beforeend', `<span class="ico-ext" aria-hidden="true">${ICONS.ext}</span>`);
    return a;
  }
  function patchSources() {
    const view = $('#view-overview');
    if (!view || view.hidden) return;
    // KPI cards: static card, only the icon links out
    $$('a.kpi', view).forEach((a) => {
      if (a.dataset.w2) return;
      const div = document.createElement('div');
      div.className = a.className + ' is-static';
      div.innerHTML = a.innerHTML;
      div.dataset.w2 = '1';
      a.replaceWith(div);
    });
    $$('.kpi', view).forEach((card) => {
      if (card.dataset.w2 === 'links') return;
      const kt = $('.kt', card);
      if (!kt) return;
      const src = sourceFor(kt.textContent);
      if (!src) return;
      const svg = $('svg', kt);
      if (!svg || svg.closest('.icon-link')) { card.dataset.w2 = 'links'; return; }
      iconLink(svg, src.url, src.name);
      card.dataset.w2 = 'links';
    });
    // feed cards headers: only the small icon links out
    $$('.src-card', view).forEach((card) => {
      if (card.dataset.w2) return;
      const h3 = $('h3', card);
      if (!h3) return;
      const src = sourceFor(h3.textContent);
      if (!src) return;
      const svg = $('svg', h3);
      if (!svg) return;
      iconLink(svg, src.url, src.name);
      card.dataset.w2 = '1';
    });
  }
  function patchOverview() {
    const view = $('#view-overview');
    if (!view || view.hidden) return;
    if (!view.querySelector('.week-teaser[data-w2]')) {
      const tmp = document.createElement('div');
      tmp.innerHTML = teaserHtml();
      const fresh = tmp.firstElementChild;
      if (fresh) {
        const old = view.querySelector('.week-teaser');
        if (old) old.replaceWith(fresh);
        else {
          const head = view.querySelector('.page-head');
          if (head) head.insertAdjacentElement('afterend', fresh);
        }
      }
    }
    patchSources();
  }
  function patchSettings() {
    const view = $('#view-settings');
    if (!view || view.hidden) return;
    $$('li', view).forEach((li) => {
      if (li.dataset.w2) return;
      if (li.textContent.indexOf('התור להעלאה:') !== -1) {
        li.dataset.w2 = '1';
        li.innerHTML = '<b>הבחירה בתור:</b> נשמרת רק בדפדפן שלך (localStorage) ואינה נשלחת לשום מקום. אין תור אוטומטי — אתה בוחר מה יעלה.';
      }
    });
  }

  /* ---------- modal (shift a week) + floating chat to Pally ---------- */
  function openShiftModal() {
    const m = $('#shiftModal');
    if (!m) return;
    m.hidden = false;
    document.body.classList.add('modal-open');
    const btn = $('#shiftClose');
    if (btn) btn.focus();
  }
  function closeShiftModal() {
    const m = $('#shiftModal');
    if (!m || m.hidden) return;
    m.hidden = true;
    document.body.classList.remove('modal-open');
  }
  function copyShiftMsg(btn) {
    const msgEl = $('#shiftMsg');
    const txt = msgEl ? msgEl.textContent.trim() : '';
    const done = () => {
      if (!btn) return;
      const old = btn.textContent;
      btn.textContent = 'הועתק ✓';
      setTimeout(() => { btn.textContent = old; }, 1800);
    };
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else if (btn) btn.textContent = 'סמן והעתק ידנית';
      } catch (_) { if (btn) btn.textContent = 'סמן והעתק ידנית'; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(fallback);
    else fallback();
  }
  function pallyChatSet(open) {
    const chat = $('#pallyChat'), fab = $('#pallyFab'), msg = $('#pallyMsg');
    if (!chat) return;
    chat.hidden = !open;
    if (fab) {
      fab.classList.toggle('open', open);
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (open && msg) setTimeout(() => { try { msg.focus(); } catch (_) {} }, 30);
  }
  function pallyChatSend() {
    const msg = $('#pallyMsg');
    const text = ((msg && msg.value) || '').trim() || 'היי פאלי';
    const url = PALLY_WA + encodeURIComponent(text);
    try {
      const a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (_) { try { window.location.href = url; } catch (_) {} }
    if (msg) msg.value = '';
    pallyChatSet(false);
  }

  /* ---------- events ---------- */
  function attachHandlers() {
    mainEl = $('#main');

    const shiftModal = $('#shiftModal');
    if (shiftModal) {
      shiftModal.addEventListener('click', (e) => {
        if (e.target === shiftModal) { closeShiftModal(); return; }
        const b = e.target.closest('button');
        if (!b) return;
        if (b.id === 'shiftModalX' || b.id === 'shiftClose') closeShiftModal();
        else if (b.id === 'shiftCopy') copyShiftMsg(b);
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeShiftModal(); pallyChatSet(false); }
    });

    const pallyFab = $('#pallyFab');
    const pallyChat = $('#pallyChat');
    if (pallyFab && pallyChat) {
      pallyFab.addEventListener('click', () => pallyChatSet(pallyChat.hidden));
      pallyChat.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.id === 'pallyChatClose') pallyChatSet(false);
        else if (b.id === 'pallySend') pallyChatSend();
      });
      pallyChat.addEventListener('keydown', (e) => {
        const t = e.target;
        if (t && t.id === 'pallyMsg' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); pallyChatSend(); }
      });
    }

    if (!mainEl) return;
    mainEl.addEventListener('click', (e) => {
      const t = e.target.closest('button, a');
      if (!t) return;
      if (t.id === 'shiftWeekBtn') { openShiftModal(); return; }
      if (t.id === 'pickClear') { ST.pick = []; savePick(); syncPickUI(); return; }
      if (t.id === 'pickMore') { ST.pickLimit += 24; paintChooser(); return; }
      if (t.dataset.pickId != null) { togglePickId(Number(t.dataset.pickId)); syncPickUI(); return; }
      if (t.dataset.unpick != null) { removePick([Number(t.dataset.unpick)]); syncPickUI(); return; }
      if (t.dataset.pgPick != null) { togglePickGroup(t.dataset.pgPick); syncPickUI(); return; }
      if (t.dataset.pgToggle != null) {
        const card = t.closest('.pick-group');
        if (card) {
          const open = !card.classList.contains('open');
          card.classList.toggle('open', open);
          t.setAttribute('aria-expanded', open ? 'true' : 'false');
          const body = $('.pg-body', card);
          if (body) body.hidden = !open;
          if (open) ST.pickOpen.add(card.dataset.gkey); else ST.pickOpen.delete(card.dataset.gkey);
        }
        return;
      }
      if (t.dataset.pickFilter != null) {
        ST.pickFilter = t.dataset.pickFilter;
        ST.pickLimit = 24;
        $$('#pickChips .chip').forEach((c) => c.classList.toggle('on', c.dataset.pickFilter === ST.pickFilter));
        paintChooser();
        return;
      }
      if (t.dataset.pickMode != null) {
        ST.pickMode = t.dataset.pickMode;
        ST.pickLimit = 24;
        ST.pickFilter = '';
        if (ST.loaded) renderWeek();
        return;
      }
    });
    mainEl.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'pickQ') {
        ST.pickQ = t.value;
        ST.pickLimit = 24;
        paintChooser();
      }
    });
  }

  /* ---------- re-render hooks ---------- */
  function refreshAll() {
    try { ensureWeek(); } catch (_) {}
    try { patchOverview(); } catch (_) {}
    try { patchSettings(); } catch (_) {}
  }
  function ensureWeek() {
    const view = $('#view-week');
    if (!view || view.hidden || !ST.loaded) return;
    if (view.querySelector('[data-w2-mark]')) return;
    renderWeek();
  }
  function observe() {
    if (typeof MutationObserver !== 'undefined') {
      const root = $('#main');
      if (root) {
        const mo = new MutationObserver(() => refreshAll());
        mo.observe(root, { childList: true, subtree: true });
      }
    }
    window.addEventListener('hashchange', () => setTimeout(refreshAll, 0));
  }

  async function init() {
    attachHandlers();
    observe();
    try {
      await loadData();
      refreshAll();
    } catch (_) { /* app.js's own view stays as fallback */ }
  }

  window.__kisWeek2 = { refresh: refreshAll, state: ST, pickItems, addPick, removePick, togglePickId, togglePickGroup, renderWeek, paintChooser, paintPickArea, syncPickUI, patchSources, patchOverview };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

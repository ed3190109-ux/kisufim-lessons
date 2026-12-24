/* כיסופים · לוח הזמנים — שכבת שיפור מעל week2.js: המתוזמנים לפי יום ושעה (data/scheduled.json) */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('he-IL');
  const num = (n) => (n == null || Number.isNaN(Number(n)) ? '—' : nf.format(Number(n)));

  const ICONS = {
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3.5"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7M8 11h5"/></svg>',
    shift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20 3v4h-4"/><path d="M12 8v4.2l2.8 1.7"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3l1.7 4.6L17 9.3l-4.3 1.7L11 15.6l-1.7-4.6L5 9.3l4.3-1.7z"/><path d="M18.5 14.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/></svg>',
    chevL: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>',
  };
  const MONTHS_HE = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];

  const ST = { schedule: null, loaded: false, ready: false };

  function parseDay(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return null;
    return { y: +m[1], mo: +m[2], d: +m[3] };
  }
  function dmShort(iso) {
    const p = parseDay(iso);
    return p ? `${p.d}.${p.mo}` : '';
  }
  function monthLabel(iso) {
    const p = parseDay(iso);
    if (!p) return '';
    return `${MONTHS_HE[p.mo - 1]} ${p.y}`;
  }
  function slotInfo(key) {
    const w = (ST.schedule && ST.schedule.weekly) || [];
    return w.find((x) => x.key === key) || null;
  }
  function dayNameFor(day) {
    if (day && day.name) return day.name;
    const slot = slotInfo(day && day.slot);
    if (slot && slot.day) return slot.day;
    const p = parseDay(day && day.date);
    if (!p) return '';
    const wd = new Date(p.y, p.mo - 1, p.d).getDay();
    return ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'][wd];
  }
  function todayIso() {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  }
  function schedDays() {
    const s = ST.schedule;
    if (!s || !Array.isArray(s.days)) return [];
    return s.days.filter((d) => d && d.date).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }
  /* הבא בתור = התאריך הקרוב ביותר שעוד לא עבר (לפי סדר תאריכים אמיתי), לא "תאריך הבחירה" שבקובץ */
  function schedFeatured() {
    const days = schedDays();
    if (!days.length) return null;
    const today = todayIso();
    const upcoming = days.filter((d) => d.date >= today);
    const day = upcoming[0] || days[days.length - 1];
    return { day, lesson: (day.lessons || [])[0] || {} };
  }
  /* תצוגת שיעור: שם הסדרה ומספר השיעור בנפרד מן הכותרת */
  function schedLessonView(lesson, day) {
    const l = lesson || {};
    const slot = slotInfo(day && day.slot);
    const series = String(l.series || (slot && slot.series) || '').trim();
    const numTxt = String(l.num || '').trim();
    const sub = String(l.sub || '').trim();
    const realSub = sub && sub !== 'שיעור שבועי' ? sub : '';
    const titleTxt = String(l.title || '').trim();
    const title = titleTxt || realSub || 'שיעור שבועי';
    const subLine = titleTxt && realSub ? realSub : '';
    const seriesLine = [series, numTxt ? 'שיעור ' + numTxt : ''].filter(Boolean).join(' · ');
    const src = (day && day.source) === 'youtube' ? 'מתוזמן ליוטיוב' : 'בלוח ההעלאות';
    return {
      series, num: numTxt, seriesLine, title, sub: subLine,
      place: String(l.place || '').trim(), dur: String(l.dur || '').trim(), src,
    };
  }
  function schedLessonLine(l, day) {
    const v = schedLessonView(l, day);
    const bits = [];
    if (v.title && v.sub) bits.push(v.sub);
    if (v.place) bits.push(v.place);
    if (!v.title && !v.seriesLine) bits.push('שיעור מתוזמן');
    return { title: v.title || v.series || 'שיעור מתוזמן', sub: bits.filter(Boolean).join(' · '), dur: v.dur };
  }

  function schedWeeklyHtml() {
    const w = (ST.schedule && ST.schedule.weekly) || [];
    if (!w.length) return '';
    const cards = w.map((s) => `<button type="button" class="sws" data-ld-open="slot" data-slot="${esc(s.key || '')}" aria-label="${esc(s.day || '')} ${esc(s.series || '')} — פרטי השיעור">
      <span class="sws-ico" aria-hidden="true">${ICONS.calendar}</span>
      <span class="sws-main"><b>${esc(s.day)}</b><span>${esc(s.series || '')}</span></span>
      <span class="sws-time">${esc(s.time || '20:45')}</span>
    </button>`).join('');
    const t = (ST.schedule && ST.schedule.time) || '20:45';
    return `<div class="sched-weekly">${cards}</div>
      <p class="sched-repeat">${ICONS.clock} שיעור חדש עולה בכל מוצאי שבת ובכל יום שלישי בשעה ${esc(t)}</p>`;
  }
  function schedHeroHtml(feat) {
    if (!feat) return '';
    const { day, lesson } = feat;
    const v = schedLessonView(lesson, day);
    const seriesHtml = v.seriesLine
      ? `<p class="sn-seriesline">${v.series ? `<b>${esc(v.series)}</b>` : ''}${v.num ? `<span>שיעור ${esc(v.num)}</span>` : ''}</p>`
      : '';
    const tags = [`<span class="tag">${esc(v.src)}</span>`];
    if (v.place) tags.push(`<span class="tag">${esc(v.place)}</span>`);
    if (v.dur) tags.push(`<span class="tag">${esc(v.dur)}</span>`);
    const aria = [v.seriesLine, v.title].filter(Boolean).join(' — ') || 'שיעור מתוזמן';
    return `<article class="sched-next" data-ld-open="board" data-day="${esc(day.date)}" data-li="0" role="button" tabindex="0" aria-label="${esc(aria)} — פרטי השיעור">
      <svg class="sn-hills" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 130 C 110 60, 220 160, 330 110 S 520 60, 600 110 V200 H0Z" fill="#1f8a5f" opacity=".5"/>
        <path d="M0 165 C 140 110, 260 195, 390 150 S 540 120, 600 150 V200 H0Z" fill="#6fc09d" opacity=".42"/>
      </svg>
      <div class="sn-body">
        <span class="sn-kicker">${ICONS.clock} השיעור המתוזמן הבא</span>
        ${seriesHtml}
        <h3 class="sn-title">${esc(v.title)}</h3>
        ${v.sub ? `<p class="sn-series">${esc(v.sub)}</p>` : ''}
        <div class="sn-tags">${tags.join('')}</div>
      </div>
      <div class="sn-when">
        <span class="wday">${esc(dayNameFor(day))}</span>
        <span class="wdate">${esc(dmShort(day.date))}</span>
        <span class="wtime">${ICONS.clock}${esc(day.time || '20:45')}</span>
      </div>
    </article>`;
  }
  function schedTimelineHtml(feat) {
    const days = schedDays();
    if (!days.length) return '';
    const featDate = feat ? feat.day.date : '';
    let lastMonth = '';
    const items = [];
    days.forEach((day, i) => {
      const ml = monthLabel(day.date);
      if (ml && ml !== lastMonth) { lastMonth = ml; items.push(`<li class="st-month"><span>${esc(ml)}</span></li>`); }
      const lessons = day.lessons || [];
      const rows = lessons.map((lesson, li) => {
        const v = schedLessonView(lesson, day);
        const badge = v.num ? `<span class="sless-num">${esc(v.num)}</span>` : `<span class="sless-num is-ico">${ICONS.book}</span>`;
        const aria = [v.seriesLine, v.title].filter(Boolean).join(' — ') || 'שיעור מתוזמן';
        const seriesHtml = v.seriesLine
          ? `<span class="sless-series">${esc(v.series)}${v.series && v.num ? ' · ' : ''}${v.num ? 'שיעור ' + esc(v.num) : ''}</span>`
          : '';
        return `<div class="sless" data-ld-open="board" data-day="${esc(day.date)}" data-li="${li}" role="button" tabindex="0" aria-label="${esc(aria)} — פרטי השיעור">
          ${badge}
          <div class="sless-main">
            ${seriesHtml}
            ${v.title ? `<b class="sless-title">${esc(v.title)}</b>` : ''}
            ${v.sub ? `<span class="sless-sub">${esc(v.sub)}</span>` : ''}
          </div>
          ${v.dur ? `<span class="sless-dur">${esc(v.dur)}</span>` : ''}
          <span class="sless-go" aria-hidden="true">${ICONS.chevL}</span>
        </div>`;
      }).join('');
      const isNext = day.date === featDate;
      const src = day.source === 'youtube' ? 'מאומת מול יוטיוב · 23.12' : 'לפי לוח ההעלאות';
      items.push(`<li class="sday${isNext ? ' is-next' : ''}" style="--i:${Math.min(i, 12)}">
        <span class="sday-dot" aria-hidden="true"></span>
        <article class="sday-card" data-day="${esc(day.date)}">
          <header class="sday-head" data-ld-open="board" data-day="${esc(day.date)}" data-li="0" role="button" tabindex="0">
            <div class="sday-when">
              <h4 class="sday-day">${esc(dayNameFor(day))}</h4>
              <span class="sday-date">${esc(dmShort(day.date))}</span>
            </div>
            <span class="sday-time">${ICONS.clock}${esc(day.time || '20:45')}</span>
          </header>
          <div class="sday-lessons">${rows}</div>
          <div class="sday-foot">${isNext ? '<span class="tag ready">המתוזמן הבא</span>' : ''}<span class="sday-src">${esc(src)}</span></div>
        </article>
      </li>`);
    });
    return `<ol class="sched-tl">${items.join('')}</ol>`;
  }
  function schedBodyHtml() {
    const s = ST.schedule;
    const days = schedDays();
    if (!s || !days.length) return '';
    const feat = schedFeatured();
    const foot = s && s.sourceNote ? `<p class="sched-foot">${esc(s.sourceNote)}</p>` : '';
    return schedWeeklyHtml() + schedHeroHtml(feat) + schedTimelineHtml(feat) + foot;
  }
  function schedSectionHtml() {
    const days = schedDays();
    if (!days.length) return '';
    const total = days.reduce((a, d) => a + ((d.lessons || []).length), 0);
    const last = dmShort(days[days.length - 1].date);
    return `<div class="week-sec-head">
        <h2 class="section-title">${ICONS.clock} לוח הזמנים <small>${num(total)} ${total === 1 ? 'שיעור' : 'שיעורים'} מתוזמנים${last ? ` · עד ${esc(last)}` : ''}</small></h2>
        <button class="shift-btn" id="shiftWeekBtn" type="button" aria-haspopup="dialog" title="דחה את השיעורים המתוזמנים בשבוע">${ICONS.shift}<span>דחה בשבוע</span></button>
      </div>
      <div id="schedBody">${schedBodyHtml()}</div>`;
  }
  function teaserHtml() {
    const feat = schedFeatured();
    if (!feat) return '';
    const v = schedLessonView(feat.lesson, feat.day);
    const total = schedDays().reduce((a, d) => a + ((d.lessons || []).length), 0);
    const more = Math.max(0, total - 1);
    return `<span class="wt-cover">${esc(v.num || '•')}</span>
      <span class="wt-main">
        <span class="wt-kicker">${ICONS.spark} השבוע · המתוזמן הבא</span>
        ${v.seriesLine ? `<span class="wt-series">${esc(v.series)}${v.num ? ` · שיעור ${esc(v.num)}` : ''}</span>` : ''}
        <b>${esc(v.title || v.series || 'שיעור מתוזמן')}</b>
        <span class="wt-sub">${esc(dayNameFor(feat.day))} · ${esc(dmShort(feat.day.date))} · ${esc(feat.day.time || '20:45')}${v.place ? ' · ' + esc(v.place) : ''}${more ? ' · ועוד ' + num(more) + ' בלוח' : ''}</span>
      </span>
      <span class="wt-go"><span>ללוח הזמנים</span> ${ICONS.chevL}</span>`;
  }

  function patchSchedSection() {
    const sec = $('#view-week #schedSection');
    if (!sec) return;
    if (sec.dataset.sched === '1') return;
    const html = schedSectionHtml();
    if (!html) return;
    sec.innerHTML = html;
    sec.dataset.sched = '1';
  }
  function patchWeekTexts() {
    const view = $('#view-week');
    if (!view || view.hidden) return;
    const b = view.querySelector('.stat-pill.warn b');
    if (b && b.dataset.sched !== '1') {
      const total = schedDays().reduce((a, d) => a + ((d.lessons || []).length), 0);
      if (total) {
        b.textContent = num(total);
        const lbl = b.nextElementSibling;
        if (lbl && lbl.tagName === 'SPAN') lbl.textContent = 'מתוזמנים בלוח';
        b.dataset.sched = '1';
      }
    }
    const h1 = view.querySelector('.page-head h1');
    if (h1 && h1.dataset.sched !== '1' && schedDays().length) {
      h1.dataset.sched = '1';
      h1.textContent = 'מה מתוזמן ומה בתור';
    }
    const lead = view.querySelector('.page-head .lead');
    if (lead && lead.dataset.sched !== '1' && schedDays().length) {
      lead.dataset.sched = '1';
      lead.textContent = 'מה מתוזמן ליוטיוב לפי יום ושעה — ואחריו מה שאתה בוחר להעלות. האתר לא בוחר בשבילך; הבחירה נשמרת בדפדפן.';
    }
    const li = view.querySelector('.how-list li');
    if (li && li.dataset.sched !== '1' && schedDays().length) {
      li.dataset.sched = '1';
      const total = schedDays().reduce((a, d) => a + ((d.lessons || []).length), 0);
      li.innerHTML = `<b>לוח הזמנים:</b> השיעורים שכבר הועלו ליוטיוב במצב מתוזמן, לפי היום והשעה — מוצאי שבת ויום שלישי בשעה 20:45 · ${num(total)} מועדים בלוח.`;
    }
  }
  function patchTeaser() {
    const view = $('#view-overview');
    if (!view || view.hidden) return;
    const a = view.querySelector('.week-teaser');
    if (!a || a.dataset.sched === '1') return;
    const state = (window.__kisWeek2 && window.__kisWeek2.state) || null;
    if (state && state.pick && state.pick.length) return;
    const html = teaserHtml();
    if (!html) return;
    a.innerHTML = html;
    a.dataset.sched = '1';
  }

  function refresh() {
    if (!ST.ready) return;
    try { patchSchedSection(); } catch (_) {}
    try { patchWeekTexts(); } catch (_) {}
    try { patchTeaser(); } catch (_) {}
  }

  function observe() {
    if (typeof MutationObserver !== 'undefined') {
      const root = $('#main');
      if (root) {
        let t = 0;
        const mo = new MutationObserver(() => {
          if (t) return;
          t = setTimeout(() => { t = 0; refresh(); }, 0);
        });
        mo.observe(root, { childList: true, subtree: true });
      }
    }
    window.addEventListener('hashchange', () => setTimeout(refresh, 30));
  }

  async function init() {
    observe();
    try {
      const r = await fetch(`data/scheduled.json?v=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) return;
      const s = await r.json();
      if (!s || !Array.isArray(s.days) || !s.days.length) return;
      ST.schedule = s;
      ST.ready = true;
      refresh();
      setTimeout(refresh, 250);
      setTimeout(refresh, 900);
    } catch (_) { /* week2's fallback stays */ }
  }

  window.__kisSched = { state: ST, schedDays, schedFeatured, schedLessonView, schedBodyHtml, schedSectionHtml, teaserHtml, refresh };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

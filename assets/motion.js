/* כיסופים · תנועה חיה: פס גלילה, חשיפה בגלילה וספירת מספרים — קל, בלי ספריות */
(() => {
  'use strict';
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* פס התקדמות גלילה בכותרת */
  const header = document.getElementById('siteHeader');
  let bar = null;
  if (header && !reduce) {
    bar = document.createElement('span');
    bar.id = 'moProgress';
    bar.setAttribute('aria-hidden', 'true');
    header.appendChild(bar);
    let ticking = false;
    const upd = () => {
      ticking = false;
      const h = document.documentElement;
      const max = (h.scrollHeight - window.innerHeight);
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd, { passive: true });
    upd();
  }

  if (reduce) return;

  /* ספירת מספרים ב-KPI (פעם אחת לכל אלמנט) */
  const animateNum = (el) => {
    if (el.dataset.moCounted) return;
    const raw = (el.textContent || '').trim();
    if (!/^\d[\d,.\u200f\s]*$/.test(raw)) return;
    const target = parseInt(raw.replace(/[^\d]/g, ''), 10);
    if (!isFinite(target) || target <= 0) return;
    el.dataset.moCounted = '1';
    const dur = 700, t0 = performance.now();
    const fmt = new Intl.NumberFormat('he-IL');
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt.format(Math.round(target * e));
      if (k < 1) requestAnimationFrame(step);
      else el.textContent = fmt.format(target);
    };
    requestAnimationFrame(step);
  };

  /* חשיפה עדינה בגלילה + ספירה */
  const revealed = new WeakSet();
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        el.classList.add('in');
        io.unobserve(el);
        const kn = el.querySelector && el.querySelector('.kn');
        if (kn) animateNum(kn);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  }
  const REV_SEL = '.card, .src-card, .stat-pill';
  const scan = (root) => {
    if (!root || root.nodeType !== 1) return;
    if (root.querySelectorAll) root.querySelectorAll('.kpi .kn').forEach(animateNum);
    const nodes = [];
    if (root.matches && root.matches(REV_SEL)) nodes.push(root);
    if (root.querySelectorAll) root.querySelectorAll(REV_SEL).forEach((n) => nodes.push(n));
    for (const el of nodes) {
      if (revealed.has(el)) continue;
      revealed.add(el);
      if (io) {
        el.classList.add('mo-rev');
        io.observe(el);
      }
      const kn = el.querySelector && el.querySelector('.kn');
      if (kn && !io) animateNum(kn);
    }
  };
  scan(document.body);

  /* תוכן שמתרנדר מחדש (לשוניות) — סורקים בעדינות */
  const main = document.getElementById('main');
  if (main && 'MutationObserver' in window) {
    let pending = false;
    const mo = new MutationObserver((muts) => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        for (const m of muts) {
          for (const n of m.addedNodes) if (n.nodeType === 1) scan(n);
        }
      });
    });
    mo.observe(main, { childList: true, subtree: true });
  }

  /* אם משהו נשאר מוסתר מכל סיבה — מגלים אחרי רגע */
  setTimeout(() => {
    document.querySelectorAll('.mo-rev:not(.in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) el.classList.add('in');
    });
  }, 1400);
})();

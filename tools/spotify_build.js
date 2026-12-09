// בונה פלייליסטים בחשבון ספוטיפיי של המשתמש – רץ בדף open.spotify.com (מחובר).
// קלט: window.__KIS = { token, eps:[כותרות הפרקים לפי סדר התאריכים ב-Captivate] }
// כל פלייליסט = סדרה (אותה חלוקה כמו capPlName באפליקציה), השיעורים לפי הסדר.
(async () => {
  const SHOW = '4Pg193G2e1G7CWjan0jvwT';
  const { token, eps } = window.__KIS;
  const H = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  const api = async (u, o = {}) => {
    for (let i = 0; i < 5; i++) {
      const r = await fetch(u.startsWith('http') ? u : 'https://api.spotify.com/v1' + u, { headers: H, ...o });
      if (r.status === 429) { await new Promise(s => setTimeout(s, (+r.headers.get('retry-after') || 2) * 1000)); continue; }
      return r.status === 204 ? {} : r.json();
    }
  };
  const norm = t => String(t || '').replace(/\.{3}|…/g, '').replace(/["'״׳]/g, '').replace(/\s+/g, ' ').trim();
  // 1. כל הפרקים של הפודקאסט בספוטיפיי
  const sp = {}; let url = `/shows/${SHOW}/episodes?limit=50&market=IL`;
  while (url) { const j = await api(url); (j.items || []).forEach(e => { if (e) sp[norm(e.name)] = e.uri; }); url = j.next; }
  // 2. קיבוץ לפי סדרה
  const MOED = [['אלול', /אלול/], ['ראש השנה', /ראש השנה|ר"ה/], ['יום כיפור', /כיפור|יוה"כ/], ['סוכות', /סוכות|שמחת תורה/], ['חנוכה', /חנוכה/], ['ט"ו בשבט', /ט"ו בשבט/], ['פורים', /פורים/], ['פסח', /פסח|ליל הסדר|ניסן/], ['ל"ג בעומר', /ל"ג בעומר/], ['שבועות', /שבועות|סיון/], ['בין המצרים ותשעה באב', /בין המצרים|תשעה באב|ת"ב/], ['הילולות', /הילולת|הילולא/]];
  const ALIAS = { 'מעשה מחכם ותם': 'סיפורי מעשיות - מעשה ט\' מחכם ותם', 'תורה נד -': 'ליקוטי מוהר"ן - תורה נ"ד', 'אבידת בת מלך': 'סיפורי מעשיות - מעשה א\' מאבידת בת מלך (סדרה ב)', 'שיחת חברים ע"פ תורה ס"ו': 'שיחת חברים' };
  const name = t => {
    if (/פרשת |כתבו עליך בפרשה/.test(t)) return 'פרשת השבוע';
    const p = t.split('|').map(x => x.trim()); const mid = p.length >= 3 ? p.slice(1, -1).join(' | ') : p[0];
    if (/^.*שיחות הר"ן/.test(mid)) return 'שיחות הר"ן';
    const m = mid.match(/^(.*?)\s+(\d+)\s*$/);
    if (m && !/^(פסח|חנוכה|פורים|ראש השנה|ל"ג בעומר|בין המצרים|אלול|שביעי של פסח|פסח שני)/.test(m[1])) return ALIAS[m[1].trim()] || m[1].trim();
    const mo = MOED.find(([, re]) => re.test(t)); return mo ? mo[0] : 'שיעורים נוספים';
  };
  const G = new Map(), miss = [];
  for (const t of eps) { const uri = sp[norm(t)]; if (!uri) { miss.push(t); continue; } const n = name(t); if (!G.has(n)) G.set(n, []); G.get(n).push(uri); }
  // 3. פלייליסטים קיימים בחשבון (לא יוצרים כפול – מעדכנים)
  const me = await api('/me'); const mine = {}; url = '/me/playlists?limit=50';
  while (url) { const j = await api(url); (j.items || []).forEach(p => { if (p && p.owner.id === me.id) mine[norm(p.name)] = p.id; }); url = j.next; }
  const out = [];
  for (const [n, uris] of G) {
    let id = mine[norm(n)];
    if (!id) { const p = await api(`/users/${me.id}/playlists`, { method: 'POST', body: JSON.stringify({ name: n, public: true, description: 'שיעורים מפי הרב דוד גבירצמן - כיסופים' }) }); id = p.id; }
    await api(`/playlists/${id}/tracks`, { method: 'PUT', body: JSON.stringify({ uris: uris.slice(0, 100) }) });
    for (let i = 100; i < uris.length; i += 100) await api(`/playlists/${id}/tracks`, { method: 'POST', body: JSON.stringify({ uris: uris.slice(i, i + 100) }) });
    out.push(n + ' – ' + uris.length);
  }
  window.__KIS_OUT = { done: out, miss };
})();

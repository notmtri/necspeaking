/* Faculty Hub demo: a channel in the university portal. Plain JS, no build step beyond build.py.
   Personas: a newcomer (Sofia), a volunteer buddy (James) and the hub admin (Mai).
   Everything a viewer does is kept in this browser only. */

Object.assign(ICONS, {
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  car: '<path d="M5 16V12l2-5h10l2 5v4"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="16" r="1"/><circle cx="16.5" cy="16" r="1"/>',
  grid: '<rect x="4" y="4" width="4" height="4" rx="1"/><rect x="10" y="4" width="4" height="4" rx="1"/><rect x="16" y="4" width="4" height="4" rx="1"/><rect x="4" y="10" width="4" height="4" rx="1"/><rect x="10" y="10" width="4" height="4" rx="1"/><rect x="16" y="10" width="4" height="4" rx="1"/><rect x="4" y="16" width="4" height="4" rx="1"/><rect x="10" y="16" width="4" height="4" rx="1"/><rect x="16" y="16" width="4" height="4" rx="1"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  dash: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  dots: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  list2: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
});

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const uid = p => p + Math.random().toString(36).slice(2, 8);
const TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayAt = n => { const d = new Date(TODAY); d.setDate(d.getDate() + n); return d; };
const fmt = n => { const d = dayAt(n); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
const fmtShort = n => { const d = dayAt(n); return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
const ddmm = n => { const d = dayAt(n); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`; };
const ago = h => h < 1 ? 'just now' : h < 24 ? `${Math.round(h)} h` : h < 48 ? 'yesterday' : `${Math.round(h / 24)} days ago`;
const PRICE = ['', '$', '$$', '$$$', '$$$$'];
const PRICE_L = ['', 'Inexpensive', 'Moderate', 'Expensive', 'Very expensive'];
const cat = id => CATS.find(c => c.id === id);
const catShort = id => cat(id).short || cat(id).name;
const person = id => { const p = PEOPLE.find(x => x.id === id); if (!p) return { id, first: '?', last: '', tone: '#888' }; const o = typeof S !== 'undefined' && S.prof && S.prof[id]; return o ? { ...p, ...o } : p; };
const nm = id => { const p = person(id); return `${p.first} ${p.last}`; };
const nmShort = id => { const p = person(id); return `${p.first} ${p.last[0]}.`; };
const ini = id => { const p = person(id); return (p.first[0] + (p.last[0] || '')).toUpperCase(); };
const av = (id, cls = '') => `<span class="av ${cls}" style="background:${person(id).tone}">${ini(id)}</span>`;
/* avatar that opens the person's card */
const avb = (id, cls = '') => `<button class="av-b" data-act="who" data-id="${id}" aria-label="${esc(nm(id))}">${av(id, cls)}</button>`;
const whoName = (id, short) => `<button class="linkbtn nm-b" data-act="who" data-id="${id}">${esc(short ? nmShort(id) : nm(id))}</button>`;
const mailOf = id => `${person(id).first}.${person(id).last}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + '@' + BRAND.domain;

/* ---------- state ---------- */
const KEY = 'faculty-hub-demo-v1';
function fresh() {
  return {
    role: 'sofia', rec: {}, recBy: {}, hidden: {}, edits: {}, extra: [], checked: {},
    reports: REPORTS.map(r => ({ ...r })), suggestions: [], req: [
      { id: 'rq0', seeker: 'lena', buddy: 'priya', msg: 'Hi Priya, I’d love some help finding a yoga class and a tailor!', status: 'accepted', day: -1 },
    ],
    posts: POSTS.map(p => ({ ...p, going: (p.going || []).slice(), comments: p.comments.slice() })),
    hiddenPosts: {}, ck: { 'c1-0': true, 'c1-1': true, 'c2-0': true, 'c2-1': true },
    cfg: Object.fromEntries(PEOPLE.filter(p => p.buddy).map(p => [p.id, { ...p.buddy, showNat: !!p.showNat }])),
    questions: [{ id: 'q0', by: 'sofia', topic: 'Pay & tax', to: 'HR', text: 'Do I need a tax code before my first salary?', day: -4, answer: 'No. HR registers it for you in your first month; your first payslip uses the standard rate until then. · HR International' }],
    notifs: NOTIFS.map(n => ({ ...n, id: uid('n'), read: false })),
    pf: { cat: '', q: '', max: '', price: '', rec3: false }, sel: null,
    bf: { nat: '', lang: '', college: '', interest: '', avail: true },
    upload: null, kind: 'plan', open: {}, nav: {}, prof: {}, theme: 'light', lang: 'en', collapsed: false, hrGoing: false,
  };
}
let S = load();
function load() { try { const r = localStorage.getItem(KEY); if (r) return Object.assign(fresh(), JSON.parse(r)); } catch (e) { /* storage blocked */ } return fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } }
const me = () => person(S.role);
const isAdmin = () => S.role === 'admin';

/* places = seed + extra, with edits/hidden applied */
function allPlaces() {
  return [...PLACES, ...PLACE_HIDDEN, ...S.extra].map(p => {
    const e = S.edits[p.id] ? { ...p, ...S.edits[p.id] } : { ...p };
    e.hidden = p.id in S.hidden ? S.hidden[p.id] : !!p.hidden;
    e.recs = (p.recs || 0) + (S.recBy[p.id] || 0) + (S.rec[p.id] ? 1 : 0);
    return e;
  });
}
const livePlaces = () => allPlaces().filter(p => !p.hidden);
const placeById = id => allPlaces().find(p => p.id === id);
const statusOf = p => p.hidden ? 'hid' : p.checked < -183 ? 'due' : 'live';
const STATUS_L = { live: 'Live', due: 'Re-check due', hid: 'Hidden' };

function notify(to, text, go) { S.notifs.unshift({ id: uid('n'), to, text, go, read: false }); }
const myNotifs = () => S.notifs.filter(n => n.to === S.role);
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3200); }

/* buddy helpers */
const cfgOf = id => S.cfg[id] || {};
const activeReq = id => S.req.find(r => r.seeker === id && ['asked', 'accepted', 'confirmed'].includes(r.status));
const loadOf = id => (cfgOf(id).load || 0) + S.req.filter(r => r.buddy === id && ['asked', 'accepted', 'confirmed'].includes(r.status)).length;
const freeOf = id => Math.max(0, (cfgOf(id).cap || 0) - loadOf(id));
const volunteers = () => PEOPLE.filter(p => cfgOf(p.id).on && p.id !== S.role);
function matchTags(seeker, b) {
  const s = person(seeker), out = [];
  if (b.college === s.college) out.push(['Same college', true, 'college', b.college]);
  b.langs.forEach(l => out.push([l, s.langs.includes(l) && l !== 'English', 'lang', l]));
  b.interests.forEach(i => out.push([i, s.interests.includes(i), 'interest', i]));
  if (cfgOf(b.id).showNat && b.nat) out.push([b.nat, b.nat === s.nat, 'nat', b.nat]);
  out.push([b.area, b.area === s.area]);
  return out;
}
const matchScore = (seeker, b) => matchTags(seeker, b).filter(t => t[1]).length;

/* ---------- routing ---------- */
function route() { const h = location.hash.replace(/^#\/?/, '') || 'home'; return h.split(/[\/-]/); }
const toHash = h => '#' + String(h).replace(/^#\/?/, '').replace(/\//g, '-');
const fixLinks = html => html.replace(/(href|data-go)="#\/([^"]*)"/g, (m, a, x) => `${a}="#${x.replace(/\//g, '-')}"`);
function go(h) { h = toHash(h); if (location.hash === h || (h === '#home' && !location.hash)) render(); else location.hash = h; }
let lastHash = null, keepScroll = false;
window.addEventListener('hashchange', () => { closeSide(); closeModal(); render(); if (!keepScroll) window.scrollTo(0, 0); keepScroll = false; });

/* ---------- shell ---------- */
const NAV = () => {
  const r = S.role, items = [
    ['', [['home', 'Dashboard', 'dash'], ['profile', 'My profile', 'user']]],
    ['Information hub', [['guides', 'Official guides', 'shield'], ['places', 'Places', 'pin'], ['living', 'Living in Hanoi', 'book'], ['checklist', 'First 90 days', 'list'], ['ask', 'Ask a question', 'help'], ['contacts', 'Who to contact', 'phone']]],
    ['Community', [['buddy', 'Buddy programme', 'link', buddyBadge()], ['social', 'Social hub', 'chat']]],
  ];
  if (r === 'admin') items.push(['Manage', [['manage/places', 'Places', 'map'], ['manage/upload', 'Bulk upload', 'upload'], ['manage/buddies', 'Buddy matches', 'users', adminBuddyCount()], ['manage/reports', 'Reports', 'flag', openReports().length]]]);
  return items;
};
function buddyBadge() { return S.role !== 'admin' ? S.req.filter(r => r.buddy === S.role && r.status === 'asked').length : 0; }
const adminBuddyCount = () => S.req.filter(r => r.status === 'accepted').length;
const openReports = () => [...S.reports.filter(r => !r.done), ...S.suggestions.filter(s => !s.done)];

function shell(content) {
  const [p0, p1] = route(), cur = p0 === 'manage' ? 'manage/' + (p1 || 'places') : p0;
  const unread = myNotifs().filter(n => !n.read).length;
  const nav = NAV().map(([g, its]) => {
    const closed = g && S.nav[g];
    return `${g ? `<button class="nav-grp ${closed ? 'closed' : ''}" data-act="grp" data-g="${esc(g)}">${esc(tr(g))}${ic('chev', 'sm')}</button>` : ''}
    ${closed ? '' : its.map(([h, l, i, c]) => `<a class="nav-a ${cur === h ? 'on' : ''}" href="#/${h}">${ic(i)}${esc(tr(l))}${c ? `<span class="cnt">${c}</span>` : ''}</a>`).join('')}`;
  }).join('');
  return `<div class="shell ${S.collapsed ? 'collapsed' : ''}">
  <aside class="rail" aria-label="Portal">
    <a class="mark ${BRAND.mark ? 'img' : ''}" href="#/home" title="Home">${BRAND.mark ? `<img src="${BRAND.mark}" alt="${esc(BRAND.name)}">` : `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 9l15 22L35 9h-7l-8 12-8-12z" fill="#fff"/></svg>`}</a>
    <button class="rail-btn ${S.collapsed ? 'on' : ''}" title="${S.collapsed ? 'Show menu' : 'Hide menu'}" data-act="collapse" aria-pressed="${S.collapsed}">${ic('panel')}</button>
    <button class="rail-btn" title="Notifications" data-act="bell" id="bell">${ic('bell')}${unread ? `<span class="dot">${unread}</span>` : ''}</button>
    <button class="rail-btn" title="Channels" data-act="apps" id="apps">${ic('grid')}</button>
    <div class="brand-v">${esc(BRAND.rail)}</div>
    <div class="modes" role="group" aria-label="Theme"><button class="${S.theme !== 'dark' ? 'on' : ''}" data-act="theme" data-v="light" title="Light">${ic('sun', 'sm')}</button><button class="${S.theme === 'dark' ? 'on' : ''}" data-act="theme" data-v="dark" title="Dark">${ic('moon', 'sm')}</button></div>
    <div class="modes" role="group" aria-label="Language"><button class="${S.lang === 'vi' ? 'on' : ''}" data-act="lang" data-v="vi" title="Tiếng Việt">VI</button><button class="${S.lang !== 'vi' ? 'on' : ''}" data-act="lang" data-v="en" title="English">EN</button></div>
  </aside>
  <aside class="side" id="side">
    <div class="side-h">${BRAND.logo ? `<img class="logo" src="${BRAND.logo}" alt="${esc(BRAND.name)}">` : ''}<h1>Faculty Hub</h1><small>${S.lang === 'vi' ? 'Một kênh của ' + esc(BRAND.portalVi) : 'A channel of the ' + esc(BRAND.portal)}</small></div>
    <nav>${nav}</nav>
    <div class="demo-hint">Demo · click to switch persona</div>
    <button class="me-card" data-act="persona" id="mecard">${av(S.role)}<span><span class="nm">${esc(nm(S.role))}</span><span class="rl">${esc(roleLabel(S.role))}</span></span><span class="sw">${ic('swap', 'sm')}</span></button>
  </aside>
  <div class="main-wrap">
    <div class="topbar"><button data-act="menu" aria-label="Menu">${ic('menu')}</button><b>Faculty Hub</b><button data-act="bell" id="bell2" aria-label="Notifications">${ic('bell')}${unread ? `<span class="dot">${unread}</span>` : ''}</button></div>
    <main class="main">${content}</main>
  </div>
</div>
<button class="demo-pill" data-act="persona" id="pill">${av(S.role)}${esc(person(S.role).first)} · switch</button>`;
}
const VI = { Dashboard: 'Trang chủ', 'My profile': 'Hồ sơ của tôi', 'Information hub': 'Thông tin', 'Official guides': 'Hướng dẫn chính thức', Places: 'Địa điểm', 'Living in Hanoi': 'Sống ở Hà Nội', 'First 90 days': '90 ngày đầu', 'Ask a question': 'Đặt câu hỏi', 'Who to contact': 'Liên hệ', Community: 'Cộng đồng', 'Buddy programme': 'Chương trình bạn đồng hành', 'Social hub': 'Mạng xã hội', Manage: 'Quản lý', 'Bulk upload': 'Tải lên hàng loạt', 'Buddy matches': 'Ghép bạn đồng hành', Reports: 'Báo cáo', Home: 'Trang chủ' };
const tr = t => S.lang === 'vi' && VI[t] ? VI[t] : t;
const roleLabel = id => id === 'admin' ? 'Hub admin · Faculty Affairs' : id === 'sofia' ? 'New faculty · arrived 12 days ago' : 'Faculty · volunteer buddy';

/* ---------- pages ---------- */
function pageHome() {
  const r = S.role, p = me();
  const done = ckDone(), total = ckTotal();
  const plans = upcoming().slice(0, 3);
  let cta = '', kicker = '';
  if (r === 'sofia') { kicker = `Day 12 of your first 90 · ${fmtShort(0)}`; cta = `<button class="cta" data-go="#/checklist">${done} of ${total} first steps done</button>`; }
  else if (r === 'james') { const n = buddyBadge(); kicker = `${fmtShort(0)} · ${BRAND.years(p.years)}`; cta = n ? `<button class="cta" data-go="#/buddy">${n} newcomer asked you</button>` : `<button class="cta" data-go="#/social">${plans.length} plans this week</button>`; }
  else { kicker = `${fmtShort(0)} · Faculty Affairs`; cta = `<button class="cta" data-go="#/manage/reports">${openReports().length + adminBuddyCount()} items to review</button>`; }
  const q = S.homeQ || '';
  return `<div class="page-h"><h2>${tr('Home')}</h2></div>
  <div class="grid g-main">
    <div class="stack">
      <section class="hero ${BRAND.photo ? 'photo' : ''}"${BRAND.photo ? ` style="--photo:url(${BRAND.photo})"` : ''}><div class="title">Welcome to Hanoi</div><div class="k">${esc(kicker)}</div><h3>Hello, ${esc(nm(r))}. ${r === 'sofia' ? 'Glad you’re here' : 'Welcome back'}</h3>${cta}</section>
      <section class="card"><div class="card-b">
        <div class="search">${ic('search')}<input class="input" id="homeq" placeholder="Search guides, places and contacts: “work permit”, “dentist”, “Wi-Fi”" value="${esc(q)}" autocomplete="off"></div>
        <div id="homeres">${q ? searchResults(q) : ''}</div>
        <div class="qtiles mt">
          ${qtile('shield', '#FBF3E2', '#A9761B', 'Visas & work permits', 'Official guide · HR', '#/guides/visa')}
          ${qtile('file', '#FBF3E2', '#A9761B', 'Tax & banking', 'Official guide · HR', '#/guides/tax')}
          ${qtile('phone', '#EAF0FA', '#1F5BB8', 'Who to contact', 'HR · IT support', '#/contacts')}
          ${qtile('heart', '#E7F3EF', '#2E7D6B', 'Healthcare near you', `${countCat('health')} places`, '#/places/health')}
          ${qtile('home', '#F1ECFA', '#7B4FB8', 'Housing & areas', `${countCat('housing')} places`, '#/places/housing')}
          ${qtile('book', '#FCEFE3', '#D9822B', 'Schools & childcare', `${countCat('schools')} places`, '#/places/schools')}
        </div></div></section>
      <section class="card"><div class="card-h"><h3>Coming up</h3><span class="date">${ddmm(0)}/${dayAt(0).getFullYear()}</span><span class="sp"></span><a href="#/social">See more</a></div>
        <div class="card-b tight">${plans.map(po => `<div class="cal-row" data-act="plan" data-id="${po.id}" role="button" tabindex="0">
          <div class="tm">${ddmm(po.at[0])}<small>${esc(po.at[1])}</small></div><div class="bar"></div>
          <div class="ttl">${esc(planTitle(po))}<small>${esc(po.place)} · ${po.going.length} going</small></div><span class="pill">${po.hr ? 'HR event' : 'Plan'}</span></div>`).join('') || '<div class="empty">No plans yet.</div>'}</div></section>
    </div>
    <div class="stack">
      ${r === 'admin' ? adminSummary() : buddySummary()}
      ${r === 'sofia' ? `<section class="card"><div class="card-h"><h3>First 90 days</h3><span class="sp"></span><a href="#/checklist">Open</a></div><div class="card-b">
        <div class="row small"><span>${done} of ${total} steps</span><span class="sp"></span><span class="muted">${Math.round(done / total * 100)}%</span></div><div class="prog mt"><i style="width:${done / total * 100}%"></i></div>
        <div class="small muted mt">Next: ${esc(nextStep())}</div></div></section>` : ''}
      <section class="card"><div class="card-h"><h3>Emergency contact &amp; hotline</h3></div><div class="card-b"><div class="hot">
        ${hot('alert', 'Police', '113', true)}${hot('zap', 'Fire', '114', true)}${hot('heart', 'Ambulance', '115', true)}${hot('shield', 'Campus security', '(+84) 24 0000 3300')}
        ${hot('users', 'HR · International', CONTACTS[0].phone)}${hot('key', 'IT support', CONTACTS[1].phone)}</div></div></section>
    </div>
  </div>`;
}
const qtile = (i, bg, fg, t, s, h) => `<button class="qtile" data-go="${h}"><span class="ico" style="background:${bg};color:${fg}">${ic(i)}</span><span><b>${esc(t)}</b><span>${esc(s)}</span></span></button>`;
const hot = (i, t, n, em) => `<button class="tile ${em ? 'em' : ''}" data-act="call" data-t="${esc(t)}" data-n="${esc(n)}">${ic(i, 'sm')}<b>${esc(t)}</b><span>${esc(n)}</span></button>`;
const countCat = c => livePlaces().filter(p => p.cat === c).length;
const planTitle = po => po.title || po.text.split(/[.:;]/)[0];
function upcoming() {
  const list = S.posts.filter(p => p.kind === 'plan' && !S.hiddenPosts[p.id]);
  list.push({ id: 'hr1', kind: 'plan', hr: true, title: 'New Year lunch for faculty', text: '', at: [dayAt(0).getMonth() === 11 ? 31 - dayAt(0).getDate() : 6, '12:00'], place: 'Campus dining hall', going: Array(21).fill('x') });
  return list.sort((a, b) => a.at[0] - b.at[0]);
}
function buddySummary() {
  const r = S.role;
  if (r === 'sofia') {
    const q = activeReq('sofia');
    const body = !q ? `<p class="small" style="margin:0 0 12px">Volunteers who have been here at least six months help newcomers settle in. Choose one from the list.</p><a class="btn p sm" href="#/buddy">Choose a buddy</a>`
      : `<div class="row">${avb(q.buddy, 'sm')}<span><b>${whoName(q.buddy)}</b> (${esc(person(q.buddy).college)})<br><span class="small muted">${q.status === 'confirmed' ? 'Confirmed · say hello!' : q.status === 'accepted' ? 'Accepted · waiting for the coordinator' : 'Asked · waiting for a reply'}</span></span></div>`;
    return `<section class="card"><div class="card-h"><h3>Your buddy</h3></div><div class="card-b">${body}</div></section>`;
  }
  const asks = S.req.filter(q => q.buddy === r && q.status === 'asked'), mine = S.req.filter(q => q.buddy === r && ['accepted', 'confirmed'].includes(q.status));
  return `<section class="card"><div class="card-h"><h3>Buddy programme</h3><span class="sp"></span><span class="pill ${cfgOf(r).on ? 'green' : ''}">${cfgOf(r).on ? 'Volunteering' : 'Not volunteering'}</span></div><div class="card-b">
    ${asks.map(q => `<div class="row">${av(q.seeker, 'sm')}<span><b>${esc(nm(q.seeker))}</b> asked you to be their buddy</span></div>`).join('') || `<div class="small muted">${freeOf(r)} of ${cfgOf(r).cap || 0} places free · ${mine.length} newcomer${mine.length === 1 ? '' : 's'} with you</div>`}
    <a class="btn sm mt" href="#/buddy">Open</a></div></section>`;
}
function adminSummary() {
  return `<section class="card"><div class="card-h"><h3>To review</h3></div><div class="card-b"><div class="hot">
    <a class="tile" href="#/manage/reports"><small>Reports &amp; suggestions</small><b>${openReports().length}</b></a>
    <a class="tile" href="#/manage/buddies"><small>Matches to confirm</small><b>${adminBuddyCount()}</b></a>
    <a class="tile" href="#/manage/places"><small>Places live</small><b>${livePlaces().length}</b></a>
    <a class="tile" href="#/manage/places"><small>Re-check due</small><b>${allPlaces().filter(p => statusOf(p) === 'due').length}</b></a></div></div></section>`;
}
function searchResults(q) {
  const t = q.toLowerCase().trim(); if (!t) return '';
  const hit = s => String(s).toLowerCase().includes(t);
  const res = [
    ...GUIDES.filter(g => hit(g.title) || hit(g.lead) || g.docs.some(hit)).map(g => ['Official guide', g.title, '#/guides/' + g.id]),
    ...livePlaces().filter(p => hit(p.name) || hit(p.type) || hit(catShort(p.cat))).map(p => [catShort(p.cat), p.name, '#/places/' + p.cat + '/' + p.id]),
    ...LIVING.filter(g => hit(g.title) || hit(g.lead)).map(g => ['Living in Hanoi', g.title, '#/living/' + g.id]),
    ...CONTACTS.filter(c => hit(c.name) || hit(c.who)).map(c => ['Contact', c.name, '#/contacts']),
  ];
  if (/wi-?fi|password|email|account|laptop|projector/.test(t)) res.push(['Contact', 'IT support', '#/contacts']);
  return `<div class="card-b tight" style="padding:6px 0 0">${res.slice(0, 7).map(([k, l, h]) => `<a class="side-it" style="display:block;padding:10px 4px" href="${h}"><small>${esc(k)}</small>${esc(l)}</a>`).join('') || `<div class="small muted" style="padding:10px 4px">Nothing found. <a href="#/ask">Ask a question</a> instead.</div>`}</div>`;
}

function pageGuides(id) {
  const g = GUIDES.find(x => x.id === id) || GUIDES[0];
  return `<div class="crumb">Information hub</div><div class="page-h"><h2>Official guides</h2><span class="sub">Written and kept up to date by HR</span></div>
  <div class="grid g-guide">
    <section class="card toc" style="padding:10px">${GUIDES.map(x => `<a class="${x.id === g.id ? 'on' : ''}" href="#/guides/${x.id}">${esc(x.short)}</a>`).join('')}</section>
    <section class="card doc"><div class="card-b" style="padding:24px 28px">
      <span class="badge-src">${ic('shield', 'sm')}Official · HR</span>
      <h2>${esc(g.title)}</h2><div class="meta">Updated ${fmt(g.updated)} by HR · Sample text for the demo; HR provides the final wording</div>
      <p class="lead">${esc(g.lead)}</p>
      <h4>Steps</h4><ol>${g.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <h4>What you need</h4><ul>${g.docs.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <div class="row mt"><a class="btn sm" href="#/ask">${ic('help', 'sm')}Ask HR about this</a><span class="small muted">Was this clear? <button class="linkbtn" data-act="helpful">Yes</button> · <button class="linkbtn" data-act="helpful">Not really</button></span></div>
    </div></section>
    <div class="stack right">${contactCards('hr')}</div>
  </div>`;
}
function contactCards(only) {
  const list = only ? CONTACTS.filter(c => c.id === only) : CONTACTS;
  return `<section class="card"><div class="card-h"><h3>Who to contact</h3></div><div class="card-b tight">${list.map(c => `<div class="contact"><b>${esc(c.name)}</b><span>${esc(c.who)}</span><span>${ic('phone', 'sm')} ${esc(c.phone)}</span><span>${ic('mail', 'sm')} <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></span><span class="muted">${esc(c.hours)}</span></div>`).join('')}</div></section>`;
}
function pageContacts() {
  return `<div class="crumb">Information hub</div><div class="page-h"><h2>Who to contact</h2><span class="sub">Kept in sync with the staff directory</span></div>
  <div class="grid g-2">${CONTACTS.map(c => `<section class="card"><div class="card-b" style="padding:22px 24px">
    <div class="row"><span class="ico" style="width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:${c.id === 'hr' ? '#FBF3E2;color:#A9761B' : '#EAF0FA;color:#1F5BB8'}">${ic(c.id === 'hr' ? 'users' : 'key')}</span><span><b style="font-size:17px">${esc(c.name)}</b><br><span class="small muted">${esc(c.who)}</span></span></div>
    <div class="kv mt"><div><small>Phone</small><span>${esc(c.phone)}</span></div><div><small>Email</small><span><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></span></div><div><small>Hours</small><span>${esc(c.hours)}</span></div><div><small>Or</small><span><a href="#/ask">Ask a question here</a></span></div></div>
  </div></section>`).join('')}</div>
  <div class="note-box mt">In an emergency call 113 (police), 114 (fire) or 115 (ambulance). Campus security: (+84) 24 0000 3300.</div>`;
}

function pageLiving(id) {
  const g = LIVING.find(x => x.id === id) || LIVING[0];
  return `<div class="crumb">Information hub</div><div class="page-h"><h2>Living in Hanoi</h2><span class="sub">Practical tips from colleagues, checked by the hub team</span></div>
  <div class="grid g-guide">
    <section class="card toc" style="padding:10px">${LIVING.map(x => `<a class="${x.id === g.id ? 'on' : ''}" href="#/living/${x.id}">${esc(x.title)}</a>`).join('')}</section>
    <section class="card doc"><div class="card-b" style="padding:24px 28px">
      <span class="badge-src comm">${ic('users', 'sm')}Community guide</span>
      <h2>${esc(g.title)}</h2><div class="meta">Checked ${fmt(-21)} by the hub team</div>
      <p class="lead">${esc(g.lead)}</p><ul>${g.body.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <div class="row mt"><a class="btn sm" href="#/social">${ic('chat', 'sm')}Share a tip in the social hub</a></div>
    </div></section>
    <div class="stack right"><section class="card"><div class="card-h"><h3>Related places</h3></div><div class="card-b tight">${relatedPlaces(g.id)}</div></section></div>
  </div>`;
}
function relatedPlaces(id) {
  const map = { emergency: 'health', firstweek: 'shops', around: 'transport', seasons: 'shops', tet: 'shops', etiquette: 'food', language: 'sports' };
  return livePlaces().filter(p => p.cat === map[id]).slice(0, 4).map(p => `<a class="side-it" style="display:block;padding:12px 0" href="#/places/${p.cat}/${p.id}">${esc(p.name)}<small>${esc(p.type)} · ${esc(p.area)}</small></a>`).join('') || '<div class="empty">None yet.</div>';
}

const ckTotal = () => CHECKLIST.reduce((n, g) => n + g.items.length, 0);
const ckDone = () => Object.values(S.ck).filter(Boolean).length + (activeReq('sofia') && !S.ck['c1-2'] ? 1 : 0);
function nextStep() { for (const g of CHECKLIST) for (let i = 0; i < g.items.length; i++) if (!ckIs(g.id, i)) return g.items[i][0]; return 'All done!'; }
const ckIs = (g, i) => !!S.ck[`${g}-${i}`] || (g === 'c1' && i === 2 && !!activeReq('sofia'));
function pageChecklist() {
  const done = ckDone(), total = ckTotal();
  return `<div class="crumb">Information hub</div><div class="page-h"><h2>Your first 90 days</h2><span class="sp"></span><span class="pill blue">${done} of ${total} done</span></div>
  <div class="grid g-main"><div class="stack">${CHECKLIST.map(g => `<section class="card"><div class="card-h"><h3>${esc(g.when)}</h3></div><div class="card-b tight">
    ${g.items.map(([t, s], i) => `<label class="ck ${ckIs(g.id, i) ? 'done' : ''}"><input type="checkbox" data-act="ck" data-k="${g.id}-${i}" ${ckIs(g.id, i) ? 'checked' : ''}><span><b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}</span></label>`).join('')}</div></section>`).join('')}</div>
    <div class="stack"><section class="card"><div class="card-b"><div class="prog"><i style="width:${done / total * 100}%"></i></div><p class="small muted">Ticks are private to you. The checklist comes from HR’s onboarding steps and colleagues’ advice.</p></div></section>${buddySummary()}</div></div>`;
}

function pageAsk() {
  const mine = S.questions.filter(q => q.by === S.role);
  return `<div class="crumb">Information hub</div><div class="page-h"><h2>Ask a question</h2><span class="sub">We send it to the right team</span></div>
  <div class="grid g-main"><div class="stack"><section class="card"><form class="card-b" data-form="ask">
    <div class="fld"><label>What is it about?</label><select class="input" name="topic">
      <option value="HR">Permits, visas, contract, pay or tax → HR</option><option value="IT">Accounts, Wi-Fi, email, classrooms → IT support</option><option value="community">Life in Hanoi → ask colleagues in the social hub</option></select></div>
    <div class="fld"><label>Your question</label><textarea class="input" name="text" required placeholder="e.g. Can my partner work in Vietnam on a dependant card?"></textarea></div>
    <div class="row"><span class="small muted">HR and IT reply within two working days.</span><span class="sp"></span><button class="btn p">${ic('send', 'sm')}Send</button></div>
  </form></section>
  <section class="card"><div class="card-h"><h3>My questions</h3></div><div class="card-b tight">${mine.map(q => `<div class="queue"><span class="pill ${q.answer ? 'green' : 'gold'}">${q.answer ? 'Answered' : 'Sent to ' + esc(q.to)}</span><div class="bd"><b>${esc(q.text)}</b><span>${esc(q.topic)} · ${fmt(q.day)}</span>${q.answer ? `<div class="cmt mt">${esc(q.answer)}</div>` : ''}</div></div>`).join('') || '<div class="empty">No questions yet.</div>'}</div></section></div>
  <div class="stack">${contactCards()}</div></div>`;
}

/* ---------- places ---------- */
function filteredPlaces() {
  const f = S.pf, t = f.q.toLowerCase().trim();
  return livePlaces().filter(p => (!f.cat || p.cat === f.cat) && (!t || [p.name, p.type, p.area, catShort(p.cat)].some(s => s.toLowerCase().includes(t)))
    && (!f.max || p.min <= +f.max) && (!f.price || p.price <= +f.price) && (!f.rec3 || p.recs >= 3)).sort((a, b) => b.recs - a.recs);
}
function pagePlaces(catId, sel, fresh) {
  if (fresh) { S.pf.cat = CATS.some(c => c.id === catId) ? catId : ''; S.sel = sel || null; }
  const list = filteredPlaces(), p = S.sel ? placeById(S.sel) : null;
  const f = S.pf;
  return `<div class="crumb">Information hub</div><div class="page-h"><h2>Places colleagues recommend</h2><span class="sub">Ocean Park, Gia Lâm and Long Biên</span><span class="sp"></span><button class="btn sm" data-act="suggest">${ic('plus', 'sm')}Suggest a place</button></div>
  <div class="places">
    <div class="plist"><div class="tools">
      <div class="search">${ic('search')}<input class="input" id="pq" placeholder="Search: dentist, phở, badminton…" value="${esc(f.q)}" autocomplete="off"></div>
      <div class="chips"><button class="chip ${!f.cat ? 'on' : ''}" data-act="pcat" data-c="">All</button>${CATS.map(c => `<button class="chip ${f.cat === c.id ? 'on' : ''}" data-act="pcat" data-c="${c.id}"><span class="d" style="background:${c.color}"></span>${esc(catShort(c.id))}</button>`).join('')}</div>
      <div class="chips">
        <select class="chip" data-act="pmax" aria-label="Distance"><option value="">Any distance</option>${[10, 20, 30].map(m => `<option value="${m}" ${+f.max === m ? 'selected' : ''}>≤ ${m} min from campus</option>`).join('')}</select>
        <select class="chip" data-act="pprice" aria-label="Price"><option value="">Price: any</option>${[1, 2, 3].map(n => `<option value="${n}" ${+f.price === n ? 'selected' : ''}>Up to ${PRICE[n]}</option>`).join('')}</select>
        <button class="chip ${f.rec3 ? 'on' : ''}" data-act="prec3">Recommended by 3+</button></div>
    </div>
    <div class="res">${list.map(x => `<button class="pl ${S.sel === x.id ? 'sel' : ''}" data-act="psel" data-id="${x.id}"><b>${esc(x.name)}</b><span class="m"><span class="rec">${ic('heart', 'sm')}${x.recs} faculty</span><span>${PRICE[x.price]}</span><span>${x.offMap ? (x.cat === 'transport' ? 'App / service' : esc(x.addr)) : x.min + ' min'}</span><span>${esc(x.type)}</span></span></button>`).join('') || '<div class="empty">No places match. Try fewer filters, or suggest one.</div>'}
    <p class="small muted">${list.length} place${list.length === 1 ? '' : 's'}. Public schools are not listed: lessons there are in Vietnamese.</p></div></div>
    <div class="map" id="map" data-act="mapbg">${mapSvg()}
      ${list.filter(x => !x.offMap).map(x => `<button class="pin ${S.sel === x.id ? 'sel' : ''}" style="left:${x.x}%;top:${x.y}%" data-act="psel" data-id="${x.id}" title="${esc(x.name)}"><span class="h" style="background:${cat(x.cat).color}">${x.recs}</span><span class="t"></span></button>`).join('')}
      <div class="campus" style="left:77%;top:86%">${esc(BRAND.short)} campus</div>
      ${p ? placeCard(p) : ''}
      <div class="legend"><span>Numbers show how many colleagues recommend each place. Map service provided by IT.</span></div>
    </div>
  </div>`;
}
function mapSvg() {
  return `<svg class="base" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <rect width="100" height="100" fill="#EEF1EA"/>
    <path d="M60 46 Q62 44 66 44 L92 44 Q95 44 95 47 L95 90 Q95 93 92 93 L64 93 Q60 93 60 90 Z" fill="#DDEAD2"/>
    <path d="M-2 18 C 10 30, 14 46, 8 62 S 12 92, 22 104" fill="none" stroke="#B9D3EC" stroke-width="7"/>
    <ellipse cx="79" cy="58" rx="6" ry="4" fill="#C7DDF1"/>
    <path d="M14 10 L 98 82" stroke="#F3D88B" stroke-width="2.6"/>
    <path d="M0 48 L 100 40" stroke="#fff" stroke-width="1.8"/><path d="M48 0 L 56 100" stroke="#fff" stroke-width="1.6"/>
    <path d="M30 100 L 64 52 L 100 58" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M20 30 L 44 46" stroke="#fff" stroke-width="1.2"/>
  </svg>
  <span class="area-l" style="left:30%;top:13%">Long Biên</span><span class="area-l" style="left:40%;top:62%">Gia Lâm</span><span class="area-l" style="left:84%;top:40%">Ocean Park</span><span class="area-l" style="left:2%;top:70%;opacity:.7">← Central Hanoi</span>`;
}
function placeCard(p) {
  const c = cat(p.cat), mine = !!S.rec[p.id];
  const gq = encodeURIComponent(p.name + ', ' + p.addr);
  return `<div class="pcard" role="dialog" aria-label="${esc(p.name)}" data-act="keep"><div class="hd"><button class="x" data-act="pclose" aria-label="Close">${ic('x', 'sm')}</button>
    <div class="cat" style="color:${c.color}">${esc(c.name)} · ${esc(p.type)}</div><h4>${esc(p.name)}</h4>
    <div class="r"><span class="rec">${ic('heart', 'sm')}Recommended by ${p.recs} faculty</span></div>
    <div class="r"><span>${esc(p.addr)}</span></div>
    <div class="r"><span>${PRICE[p.price]} · ${PRICE_L[p.price]}</span>${p.min && !p.offMap ? `<span>${p.min} min by car from campus</span>` : ''}${p.hours ? `<span>${esc(p.hours)}</span>` : ''}</div></div>
    <div class="bd">${p.tips.length ? p.tips.map(([t, w]) => `<div class="tipq">“${esc(t)}”<i>${esc(w)}</i></div>`).join('') : '<div class="small muted">No tips yet. Recommend it and add yours.</div>'}</div>
    <div class="ft"><button class="btn sm ${mine ? 'rec-on' : 'dark'}" data-act="prec" data-id="${p.id}">${ic('heart', 'sm')}${mine ? 'You recommend this' : 'I recommend this too'}</button>
      <a class="btn sm" href="https://www.google.com/maps/search/?api=1&query=${gq}" target="_blank" rel="noopener">Open in Google Maps ${ic('ext', 'sm')}</a></div>
    <div class="meta">Checked ${fmt(p.checked)} · <button data-act="preport" data-id="${p.id}">Report outdated information</button><br>Recommendations come from colleagues, not from the university.</div></div>`;
}

/* ---------- buddy ---------- */
function pageBuddy() {
  const r = S.role;
  if (r === 'admin') return `<div class="page-h"><h2>Buddy programme</h2></div><div class="note-box">As hub admin, confirm matches in <a href="#/manage/buddies">Manage › Buddy matches</a>.</div>`;
  if (r === 'sofia') { const q = activeReq('sofia'); return q ? buddyStatus(q) : buddyList(); }
  return buddyVolunteer();
}
function buddyList() {
  const f = S.bf, seeker = 'sofia';
  const opts = (k, vals) => `<option value="">${k}</option>` + [...new Set(vals)].sort().map(v => `<option ${f[keyOf(k)] === v ? 'selected' : ''}>${esc(v)}</option>`).join('');
  const vols = volunteers();
  let list = vols.filter(b => (!f.nat || (cfgOf(b.id).showNat && b.nat === f.nat)) && (!f.lang || b.langs.includes(f.lang)) && (!f.college || b.college === f.college) && (!f.interest || b.interests.includes(f.interest)) && (!f.avail || freeOf(b.id) > 0));
  list.sort((a, b) => matchScore(seeker, b) - matchScore(seeker, a) || freeOf(b.id) - freeOf(a.id));
  return `<div class="crumb">Community</div><div class="page-h"><h2>Choose your buddy</h2><span class="sub">${vols.length} volunteer buddies · best matches first</span></div>
  <div class="fbar">
    <select class="${f.nat ? 'on' : ''}" data-act="bf" data-k="nat" aria-label="Nationality">${opts('Nationality', vols.filter(b => cfgOf(b.id).showNat && b.nat).map(b => b.nat))}</select>
    <select class="${f.lang ? 'on' : ''}" data-act="bf" data-k="lang" aria-label="Language">${opts('Language', vols.flatMap(b => b.langs))}</select>
    <select class="${f.college ? 'on' : ''}" data-act="bf" data-k="college" aria-label="College">${opts('College', vols.map(b => b.college))}</select>
    <select class="${f.interest ? 'on' : ''}" data-act="bf" data-k="interest" aria-label="Interests">${opts('Interests', vols.flatMap(b => b.interests))}</select>
    <button class="chip ${f.avail ? 'on' : ''}" data-act="bavail">${f.avail ? ic('check', 'sm') : ''}Available only</button></div>
  ${f.nat || f.lang || f.college || f.interest ? `<div class="row" style="margin:-6px 0 14px"><span class="small muted">Filtered</span><button class="btn sm" data-act="bclear">${ic('x', 'sm')}Clear filters</button></div>` : ''}<div class="note-box" style="margin-bottom:18px">Buddies are volunteers who have been here at least six months. Ask one; they have three days to accept, then the buddy coordinator confirms and introduces you. Green tags are what you have in common.</div>
  <div class="bgrid">${list.map(b => { const free = freeOf(b.id); return `<div class="bud" data-act="who" data-id="${b.id}" role="button" tabindex="0" aria-label="About ${esc(nm(b.id))}"><div class="top">${av(b.id)}<div><div class="nm">${esc(nmShort(b.id))}</div><div class="sb">${esc(b.college)} · ${esc(b.title)} · ${esc(BRAND.years(b.years))}</div></div></div>
    <div class="tags">${matchTags(seeker, b).map(tagHtml).join('')}</div>
    <q>${esc(cfgOf(b.id).note || '')}</q>
    <div class="ft"><span>${free} of ${cfgOf(b.id).cap} place${cfgOf(b.id).cap === 1 ? '' : 's'} free</span><button class="btn dark sm" data-act="bask" data-id="${b.id}" ${free ? '' : 'disabled'}>Ask ${esc(b.first)}</button></div></div>`; }).join('') || '<div class="empty">No volunteers match these filters.</div>'}</div>`;
}
const tagHtml = ([t, m, k, v]) => k ? `<button class="tg ${m ? 'm' : ''}" data-act="tagf" data-k="${k}" data-v="${esc(v)}" title="Show buddies with ${esc(v)}">${esc(t)}</button>` : `<span class="tg ${m ? 'm' : ''}">${esc(t)}</span>`;
const keyOf = k => ({ Nationality: 'nat', Language: 'lang', College: 'college', Interests: 'interest' }[k]);
function buddyStatus(q) {
  const b = person(q.buddy), st = q.status;
  const steps = [['You asked ' + b.first, 'Day ' + (12 + q.day)], [b.first + ' accepts', st === 'asked' ? 'Waiting · the request expires after 3 days' : 'Accepted'], ['The coordinator confirms', st === 'confirmed' ? 'Confirmed' : 'Usually within a working day'], ['Introduction', 'You both get each other’s contact details'], ['Check-in after three weeks', 'A short “how is it going?” from the coordinator'], ['Programme ends at day 90', 'Many buddies stay friends']];
  const idx = st === 'asked' ? 1 : st === 'accepted' ? 2 : 4;
  return `<div class="crumb">Community</div><div class="page-h"><h2>Your buddy</h2></div>
  <div class="grid g-main"><div class="stack">
    <section class="card"><div class="card-b" style="padding:22px 24px"><div class="row">${avb(b.id, 'lg')}<div><div style="font-size:21px;font-weight:700">${whoName(b.id)}</div><div class="muted">${esc(b.college)} · ${esc(b.title)} · ${esc(BRAND.years(b.years))}</div>
      <div class="tags">${matchTags('sofia', b).filter(t => t[1]).map(([t]) => `<span class="tg m">${esc(t)}</span>`).join('')}</div></div></div>
      ${st === 'confirmed' ? `<div class="kv mt"><div><small>Email</small><span><a href="mailto:${mailOf(b.id)}">${mailOf(b.id)}</a></span></div><div><small>Suggested first step</small><span>Coffee on campus this week</span></div></div>
        <div class="row mt"><a class="btn p" href="mailto:${mailOf(b.id)}">${ic('mail', 'sm')}Say hello</a><a class="btn" href="#/social">Find a plan to join together</a></div>`
      : `<p class="small muted mt">Your message: “${esc(q.msg)}”</p><button class="btn sm danger" data-act="bcancel" data-id="${q.id}">Cancel request</button>`}
    </div></section></div>
    <div class="stack"><section class="card"><div class="card-h"><h3>How it works</h3></div><div class="card-b"><div class="steps">${steps.map(([t, s], i) => `<div class="step ${i < idx ? 'done' : i === idx ? 'now' : ''}"><span class="n">${i < idx ? ic('check', 'sm') : i + 1}</span><span><b>${esc(t)}</b><span>${esc(s)}</span></span></div>`).join('')}</div></div></section></div></div>`;
}
function buddyVolunteer() {
  const r = S.role, c = cfgOf(r), p = me();
  const asks = S.req.filter(q => q.buddy === r && q.status === 'asked'), mine = S.req.filter(q => q.buddy === r && ['accepted', 'confirmed'].includes(q.status));
  return `<div class="crumb">Community</div><div class="page-h"><h2>Buddy programme</h2></div>
  <div class="grid g-main"><div class="stack">
    <section class="card"><div class="card-h"><h3>Requests</h3></div><div class="card-b tight">${asks.map(q => `<div class="queue">${avb(q.seeker)}<div class="bd"><b>${whoName(q.seeker)}</b><span>${esc(person(q.seeker).college)} · ${esc(person(q.seeker).title)} · arrived ${-person(q.seeker).joined} days ago</span><div class="cmt mt">“${esc(q.msg)}”</div><div class="small muted mt">Expires in ${3 + q.day} days if you don’t answer</div></div>
      <div class="row"><button class="btn p sm" data-act="baccept" data-id="${q.id}">Accept</button><button class="btn sm" data-act="bdecline" data-id="${q.id}">Decline</button></div></div>`).join('') || '<div class="empty">No requests right now.</div>'}</div></section>
    <section class="card"><div class="card-h"><h3>Your newcomers</h3></div><div class="card-b tight">${mine.map(q => `<div class="queue">${avb(q.seeker)}<div class="bd"><b>${whoName(q.seeker)}</b><span>${q.status === 'confirmed' ? 'Confirmed · <a href="mailto:' + mailOf(q.seeker) + '">' + mailOf(q.seeker) + '</a>' : 'You accepted · waiting for the coordinator'}</span></div></div>`).join('') || '<div class="empty">None yet.</div>'}</div></section>
    <section class="card"><div class="card-h"><h3>New colleagues who arrived recently</h3></div><div class="card-b tight">${PEOPLE.filter(x => x.isNew).map(x => `<div class="queue">${avb(x.id, 'sm')}<div class="bd"><b>${whoName(x.id)}</b><span>${esc(x.college)} · arrived ${-x.joined} days ago${activeReq(x.id) ? ' · has a buddy' : ''}</span></div></div>`).join('')}<p class="small muted">From the staff directory: start dates only. Newcomers choose their buddy; you can say hello in the social hub.</p></div></section>
  </div>
  <div class="stack"><section class="card"><div class="card-h"><h3>I’m happy to be a buddy</h3><span class="sp"></span><label class="switch"><input type="checkbox" data-act="bon" ${c.on ? 'checked' : ''}><span></span></label></div>
    <form class="card-b" data-form="bcfg">
      <div class="fld"><label>How many newcomers at once?</label><select class="input" name="cap">${[1, 2, 3].map(n => `<option ${c.cap === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="fld"><label>A short note for newcomers</label><textarea class="input" name="note" maxlength="140">${esc(c.note || '')}</textarea></div>
      <label class="row small" style="margin-bottom:12px"><input type="checkbox" name="showNat" ${c.showNat ? 'checked' : ''}> Show my nationality (${esc(p.nat)}) on my buddy card</label>
      <div class="small muted" style="margin-bottom:12px">Languages, interests and area come from <a href="#/profile">your profile</a>: ${esc(p.langs.join(', '))} · ${esc(p.interests.join(', '))} · ${esc(p.area)}.</div>
      <button class="btn p sm">Save</button></form></section></div></div>`;
}

/* ---------- social hub ---------- */
function pageSocial() {
  const posts = S.posts.filter(p => !S.hiddenPosts[p.id]);
  const k = S.kind;
  return `<div class="crumb">Community</div><div class="page-h"><h2>Social hub</h2><span class="sub">Plans, questions and tips from colleagues</span></div>
  <div class="grid g-social"><section class="card">
    <form class="composer" data-form="post">
      <textarea class="input" name="text" required placeholder="${k === 'plan' ? 'Who’s in? e.g. Badminton on Sunday morning, beginners welcome' : k === 'question' ? 'Ask colleagues, e.g. Where do you buy good bread?' : 'Share a tip, e.g. The campus bank desk is faster than the branch'}" style="min-height:70px"></textarea>
      ${k === 'plan' ? `<div class="two mt"><div class="fld"><label>When</label><div class="two"><input class="input" type="date" name="date" value="${isoAt(3)}" required><input class="input" type="time" name="time" value="09:00"></div></div><div class="fld"><label>Where and how many</label><div class="two"><input class="input" name="place" placeholder="Place" required><input class="input" type="number" name="spots" min="2" max="50" value="6" aria-label="Spots"></div></div></div>` : ''}
      <div class="row mt"><button type="button" class="chip ${k === 'plan' ? 'on' : ''}" data-act="kind" data-k="plan">Plan · who’s in?</button><button type="button" class="chip ${k === 'question' ? 'on' : ''}" data-act="kind" data-k="question">Question</button><button type="button" class="chip ${k === 'tip' ? 'on' : ''}" data-act="kind" data-k="tip">Tip</button><span class="sp"></span><button class="btn p">Post</button></div>
    </form>
    ${posts.map(postHtml).join('')}
  </section>
  <div class="stack"><section class="card"><div class="card-h"><h3>Coming up</h3></div>${upcoming().map(po => `<div class="side-it" data-act="plan" data-id="${po.id}" role="button" tabindex="0">${esc(planTitle(po))}<small>${fmtShort(po.at[0])} · ${po.hr ? 'organised by HR · ' : ''}${po.going.length} going${po.spots ? ` · ${Math.max(0, po.spots - po.going.length - 1)} spots left` : ''}</small></div>`).join('')}</section>
    <section class="card"><div class="card-h"><h3>Community rules</h3></div><div class="card-b small muted">Posts are visible to faculty only. Be kind; no selling or advertising. Plans are personal, not university events. Anyone can report a post; the hub team reviews reports within one working day.</div></section></div></div>`;
}
const isoAt = n => { const d = dayAt(n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const placeLink = name => { const p = livePlaces().find(x => x.name === name); return p ? `<button class="linkbtn" data-act="goplace" data-id="${p.id}">${esc(name)}</button>` : esc(name); };
function focusPost() { const el = S.focus && document.getElementById('post-' + S.focus); S.focus = null; if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1800); } }
function hrModal() {
  const po = upcoming().find(x => x.id === 'hr1');
  openModal(mshell(po.title, `<span class="badge-src">${ic('shield', 'sm')}Organised by HR</span><div class="kv mt"><div><small>When</small><span>${fmtShort(po.at[0])}, ${po.at[1]}</span></div><div><small>Where</small><span>${esc(po.place)}</span></div><div><small>Going</small><span>${po.going.length + (S.hrGoing ? 1 : 0)} colleagues</span></div><div><small>Families</small><span>Partners and children welcome</span></div></div><p class="small muted">An official event: HR posts these, faculty can’t edit them.</p>`,
    `<button type="button" class="btn" data-act="close">Close</button><button type="button" class="btn ${S.hrGoing ? 'rec-on' : 'p'}" data-act="hrgo">${S.hrGoing ? 'You’re going · cancel' : 'I’m going'}</button>`));
}
function whoModal(id) {
  const p = person(id), c = cfgOf(id), vol = c.on, free = freeOf(id), seeker = S.role === 'sofia' && !activeReq('sofia');
  const posts = S.posts.filter(x => x.by === id && !S.hiddenPosts[x.id]);
  openModal(mshell(nm(id), `<div class="row">${av(id, 'lg')}<div><div style="font-size:19px;font-weight:700">${esc(nm(id))}</div><div class="muted">${esc(p.college)} · ${esc(p.title || '')}</div><div class="small muted">${p.isNew ? `Arrived ${-p.joined} days ago` : p.years ? esc(BRAND.years(p.years)) : ''}</div></div></div>
    <div class="kv mt"><div><small>Languages</small><span>${esc((p.langs || []).join(', ') || '–')}</span></div><div><small>Interests</small><span>${esc((p.interests || []).join(', ') || '–')}</span></div><div><small>Area</small><span>${esc(p.area || '–')}</span></div>${(c.showNat || p.showNat) && p.nat ? `<div><small>Nationality</small><span>${esc(p.nat)}</span></div>` : ''}<div><small>Email</small><span>${esc(mailOf(id))}</span></div><div><small>Buddy</small><span>${vol ? `Volunteer · ${free} of ${c.cap} places free` : p.isNew ? (activeReq(id) ? 'Has a buddy' : 'Looking for a buddy') : 'Not volunteering'}</span></div></div>
    ${c.note ? `<div class="cmt mt">“${esc(c.note)}”</div>` : ''}${posts.length ? `<div class="small muted mt">${posts.length} post${posts.length === 1 ? '' : 's'} in the social hub</div>` : ''}`,
    `<button type="button" class="btn" data-act="copy" data-v="${esc(mailOf(id))}">${ic('mail', 'sm')}Copy email</button>${seeker && vol && free && id !== S.role ? `<button type="button" class="btn p" data-act="bask" data-id="${id}">Ask ${esc(p.first)} to be your buddy</button>` : `<button type="button" class="btn p" data-act="close">Done</button>`}`));
}
function profileForm() {
  const p = me(), c = cfgOf(p.id);
  const areas = ['Ocean Park', 'Gia Lâm (other)', 'Long Biên', 'Central Hanoi', 'Tây Hồ'];
  openModal(mshell('Edit what colleagues see', `<div class="fld"><label>Languages</label><input class="input" name="langs" value="${esc((p.langs || []).join(', '))}"><div class="hint">Separate with commas</div></div>
    <div class="fld"><label>Interests</label><input class="input" name="interests" value="${esc((p.interests || []).join(', '))}"><div class="hint">Separate with commas. These help newcomers find a buddy who shares them.</div></div>
    <div class="fld"><label>Where you live</label><select class="input" name="area">${areas.map(x => `<option ${p.area === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    ${p.nat ? `<label class="row small"><input type="checkbox" name="showNat" ${c.showNat || p.showNat ? 'checked' : ''}> Show my nationality (${esc(p.nat)}) to colleagues</label>` : ''}`,
    `<button type="button" class="btn" data-act="close">Cancel</button><button class="btn p">Save</button>`, 'prof'));
}
function postHtml(po) {
  const mine = po.going && po.going.includes(S.role), own = po.by === S.role;
  const left = po.spots ? po.spots - po.going.length - 1 : 0;
  const open = S.open[po.id];
  return `<article class="post" id="post-${po.id}">${avb(po.by)}<div>
    <div class="who"><b>${whoName(po.by, true)}</b> · ${esc(person(po.by).college)} · ${ago(po.ago)}<span class="sp"></span>${own ? '' : `<button class="linkbtn" data-act="report" data-id="${po.id}" title="Report">${ic('flag', 'sm')}</button>`}</div>
    <p><span class="kind k-${po.kind}">${po.kind}</span>${esc(po.text)}</p>
    ${po.kind === 'plan' ? `<div class="when"><span>${ic('calendar', 'sm')}${fmtShort(po.at[0])}, ${esc(po.at[1])}</span><span>${ic('pin', 'sm')}${placeLink(po.place)}</span><span>${ic('users', 'sm')}${po.going.length + 1} of ${po.spots}</span></div>` : ''}
    <div class="acts">${po.kind === 'plan' ? (own ? '<span class="pill green">Your plan</span>' : mine ? `<button class="btn sm rec-on" data-act="join" data-id="${po.id}">${ic('check', 'sm')}You’re in · leave</button>` : `<button class="btn dark sm" data-act="join" data-id="${po.id}" ${left > 0 ? '' : 'disabled'}>${left > 0 ? 'I’m in' : 'Full'}</button>`) : `<button class="btn sm" data-act="cmts" data-id="${po.id}">${po.kind === 'question' ? 'Answer' : 'Reply'}</button>`}
      ${po.going && po.going.length ? `<button class="faces linkbtn" data-act="going" data-id="${po.id}" title="Who’s going">${po.going.slice(0, 4).map(g => av(g, 'xs')).join('')}<span>${po.going.length} going</span></button>` : ''}
      <span class="sp"></span>${po.place && po.kind !== 'plan' ? `<span>Linked place: ${placeLink(po.place)}</span>` : ''}<button class="linkbtn" data-act="cmts" data-id="${po.id}">${po.comments.length} comment${po.comments.length === 1 ? '' : 's'}</button></div>
    ${open ? `<div class="comments">${po.comments.map(([w, t]) => `<div class="cmt"><b>${esc(nmShort(w))}</b> ${esc(t)}</div>`).join('')}<form class="row" data-form="cmt" data-id="${po.id}"><input class="input" name="t" placeholder="Write a reply…" required style="flex:1"><button class="btn sm">Reply</button></form></div>` : ''}
  </div></article>`;
}

/* ---------- profile ---------- */
function pageProfile() {
  const p = me();
  return `<div class="page-h"><h2>My profile</h2></div>
  <div class="grid" style="grid-template-columns:minmax(0,340px) minmax(0,1fr);align-items:start" id="profgrid">
    <section class="card"><div class="card-b" style="padding:24px">${av(p.id, 'lg')}<div class="small muted mt">${p.admin ? 'Staff' : 'Faculty'}</div><div style="font-size:21px;font-weight:700">${esc(nm(p.id))}</div><div class="small">${mailOf(p.id)}</div><span class="pill green mt">Active</span>
      <div class="sec-t mt" style="margin-top:22px">${ic('info', 'sm')}General information</div>
      <div class="kv" style="grid-template-columns:1fr"><div><small>College / unit</small><span>${esc(p.college)}</span></div><div><small>Title</small><span>${esc(p.title)}</span></div><div><small>Start date</small><span>${fmt(p.joined || -400)}</span></div></div>
      <p class="small muted">From the staff directory. To change these, contact HR.</p></div></section>
    <section class="card"><div class="card-b" style="padding:24px">
      <div class="sec-t">${ic('users', 'sm')}Shown to colleagues in the Faculty Hub<span class="sp"></span><button class="btn sm" data-act="pedit2">${ic('edit', 'sm')}Edit</button></div>
      <div class="kv"><div><small>Languages</small><span>${esc((p.langs || []).join(', ') || '–')}</span></div><div><small>Interests</small><span>${esc((p.interests || []).join(', ') || '–')}</span></div><div><small>Area</small><span>${esc(p.area || '–')}</span></div><div><small>Nationality</small><span>${p.nat ? esc(p.nat) + (p.showNat || cfgOf(p.id).showNat ? '' : ' · <span class="muted">hidden from colleagues</span>') : '–'}</span></div></div>
      <div class="note-box mt">Nationality is optional and shown only if you agree. You can change these at any time.</div>
      ${p.buddy || p.isNew ? `<div class="sec-t mt" style="margin-top:22px">${ic('link', 'sm')}Buddy programme</div><p class="small">${p.isNew ? 'You can choose a buddy until day 90.' : cfgOf(p.id).on ? `Volunteering · up to ${cfgOf(p.id).cap} newcomers` : 'Not volunteering'} · <a href="#/buddy">Open</a></p>` : ''}
    </div></section></div>`;
}

/* ---------- manage (admin) ---------- */
function pageManage(tab) {
  if (!isAdmin()) return `<div class="empty">Only the hub admin can open this page. <a href="#" data-act="persona">Switch persona</a></div>`;
  tab = tab || 'places';
  const tabs = [['places', 'Places'], ['upload', 'Bulk upload'], ['buddies', 'Buddy matches', adminBuddyCount()], ['reports', 'Reports', openReports().length]];
  const body = { places: managePlaces, upload: manageUpload, buddies: manageBuddies, reports: manageReports }[tab] || managePlaces;
  return `<div class="crumb">Faculty Hub › Manage</div><div class="page-h"><h2>Manage</h2></div>
  <div class="atabs">${tabs.map(([k, l, c]) => `<a class="${tab === k ? 'on' : ''}" href="#/manage/${k}">${l}${c ? `<span class="cnt">${c}</span>` : ''}</a>`).join('')}</div>${body()}`;
}
function managePlaces() {
  const f = S.mcat || '';
  const list = allPlaces().filter(p => !f || p.cat === f).sort((a, b) => (a.hidden === b.hidden ? 0 : a.hidden ? -1 : 1) || a.name.localeCompare(b.name));
  return `<section class="card"><div class="card-h"><div class="chips"><button class="chip ${!f ? 'on' : ''}" data-act="mcat" data-c="">All (${allPlaces().length})</button>${CATS.map(c => `<button class="chip ${f === c.id ? 'on' : ''}" data-act="mcat" data-c="${c.id}"><span class="d" style="background:${c.color}"></span>${esc(catShort(c.id))}</button>`).join('')}</div><span class="sp"></span><button class="btn p sm" data-act="padd">${ic('plus', 'sm')}Add place</button></div>
  <div class="tbl-wrap"><table class="t"><thead><tr><th>Name</th><th>Category</th><th>Area</th><th>Recommended</th><th>Last checked</th><th>Status</th><th></th></tr></thead><tbody>
  ${list.map(p => { const s = statusOf(p); return `<tr><td><b>${esc(p.name)}</b><br><span class="small muted">${esc(p.type)}${p.note ? ' · ' + esc(p.note) : ''}</span></td><td>${esc(catShort(p.cat))}</td><td>${esc(p.area)}</td><td>${p.recs}</td><td>${fmt(p.checked)}</td><td><span class="st ${s}">${STATUS_L[s]}</span></td>
    <td style="white-space:nowrap"><button class="btn sm" data-act="pedit" data-id="${p.id}">Edit</button> ${s === 'due' ? `<button class="btn sm" data-act="precheck" data-id="${p.id}">Mark checked</button> ` : ''}<button class="btn sm ${p.hidden ? 'p' : ''}" data-act="phide" data-id="${p.id}">${p.hidden ? 'Publish' : 'Hide'}</button></td></tr>`; }).join('')}
  </tbody></table></div></section>
  <p class="small muted">Places not checked for six months show “Re-check due”; after twelve months they are hidden until checked.</p>`;
}
const SAMPLE_ROWS = [
  ['Harbour Physio Centre', 'health', 'Physiotherapy', 'Ocean Park', 'ok'], ['Sunny Steps Daycare', 'schools', 'Daycare', 'Ocean Park', 'ok'], ['Bánh Mì Corner', 'food', 'Bánh mì', 'Gia Lâm (other)', 'ok'],
  ['City Climb Wall', 'sports', 'Climbing gym', 'Long Biên', 'ok'], ['Key & Lock Repair', 'shops', 'Key cutting', 'Ocean Park', 'ok'], ['Duống River Walk', 'trips', 'Walk', 'Gia Lâm (other)', 'ok'],
  ['Aeon Style Mall', 'Shopping', 'Mall', 'Long Biên', 'err', 'Category “Shopping” is not allowed', 'Use one of the 8 categories, e.g. “Groceries, shops and services”'],
  ['Lotus Yoga', 'sports', 'Yoga', 'Ocean Park', 'err', 'Google Maps link missing', 'Paste the place’s share link from Google Maps'],
  ['Smile Dental Clinic', 'health', 'Dentist', 'Ocean Park', 'dup', 'Same Google Maps link as an existing place', 'Import adds the new tip and updates the count'],
];
function manageUpload() {
  const u = S.upload;
  const ok = SAMPLE_ROWS.filter(r => r[4] === 'ok'), bad = SAMPLE_ROWS.filter(r => r[4] === 'err'), dup = SAMPLE_ROWS.filter(r => r[4] === 'dup');
  if (!u) return `<section class="card"><div class="card-h"><h3>Bulk upload places</h3></div><div class="card-b">
    <label class="drop" style="display:block;cursor:pointer">${ic('upload', 'lg')}<br><b>Drop the filled-in template here</b> or click to choose a file (.xlsx or .csv)<input type="file" accept=".xlsx,.csv" data-act="ufile" hidden></label>
    <div class="row mt"><button class="btn" data-act="usample">Try with the sample file</button><span class="sp"></span><span class="small muted">One row per place, the same columns as the template. Rows are checked first and imported as hidden, so you can review them before publishing.</span></div></div></section>`;
  if (u.done) return `<section class="card"><div class="card-b"><div class="note-box">${ic('check', 'sm')} ${esc(u.file)}: ${ok.length} places imported as hidden and ${dup.length} existing place updated. <a href="#/manage/places">Review them in Places</a>.</div><button class="btn mt" data-act="ureset">Upload another file</button></div></section>`;
  return `<section class="card"><div class="card-h"><h3>Bulk upload places</h3></div><div class="card-b">
    <div class="drop"><b>${esc(u.file)}</b> uploaded${u.real ? ' · the demo checks its built-in sample rows instead of your file' : ''}</div>
    <div class="res3"><div class="ok"><b>${ok.length}</b>rows ready to import</div><div class="bad"><b>${bad.length}</b>rows with errors (not imported)</div><div class="dup"><b>${dup.length}</b>possible duplicate of an existing place</div></div>
    <div class="tbl-wrap"><table class="t"><thead><tr><th>Row</th><th>Name</th><th>Problem</th><th>How to fix</th></tr></thead><tbody>
      ${[...bad, ...dup].map(r => `<tr><td>${SAMPLE_ROWS.indexOf(r) + 4}</td><td>${esc(r[0])}</td><td>${esc(r[5])}</td><td>${esc(r[6])}</td></tr>`).join('')}</tbody></table></div>
    <div class="row mt"><span class="sp"></span><button class="btn" data-act="ureset">Cancel</button><button class="btn p" data-act="uimport">Import ${ok.length} places as hidden</button></div></div></section>`;
}
function manageBuddies() {
  const pend = S.req.filter(r => r.status === 'accepted'), conf = S.req.filter(r => r.status === 'confirmed');
  const without = PEOPLE.filter(p => p.isNew && !activeReq(p.id));
  return `<div class="grid g-2"><section class="card"><div class="card-h"><h3>Waiting for you to confirm</h3></div><div class="card-b tight">
    ${pend.map(r => `<div class="queue"><span class="faces">${av(r.seeker, 'sm')}${av(r.buddy, 'sm')}</span><div class="bd"><b>${esc(nm(r.seeker))} ↔ ${esc(nm(r.buddy))}</b><span>${esc(person(r.buddy).first)} accepted · ${matchTags(r.seeker, person(r.buddy)).filter(t => t[1]).map(t => t[0]).join(', ') || 'no tags in common'}</span></div><button class="btn p sm" data-act="bconfirm" data-id="${r.id}">Confirm</button></div>`).join('') || '<div class="empty">Nothing to confirm.</div>'}</div></section>
  <section class="card"><div class="card-h"><h3>Newcomers without a buddy</h3></div><div class="card-b tight">
    ${without.map(p => { const d = -p.joined; return `<div class="queue">${avb(p.id, 'sm')}<div class="bd"><b>${whoName(p.id)}</b><span>${esc(p.college)} · day ${d}${d > 7 ? ' · <b style="display:inline;color:var(--red)">over 7 days: match by hand</b>' : ''}</span></div><button class="btn sm" data-act="bmanual" data-id="${p.id}">Match</button></div>`; }).join('') || '<div class="empty">Every newcomer has a buddy.</div>'}</div></section></div>
  <section class="card mt"><div class="card-h"><h3>Confirmed matches</h3></div><div class="card-b tight">${conf.map(r => `<div class="queue"><span class="faces">${av(r.seeker, 'sm')}${av(r.buddy, 'sm')}</span><div class="bd"><b>${esc(nm(r.seeker))} ↔ ${esc(nm(r.buddy))}</b><span>Check-in due in three weeks · ends at day 90</span></div></div>`).join('') || '<div class="empty">None yet.</div>'}</div></section>`;
}
function manageReports() {
  const reps = S.reports.filter(r => !r.done), sugg = S.suggestions.filter(s => !s.done);
  return `<section class="card"><div class="card-h"><h3>Reports and suggestions</h3></div><div class="card-b tight">
    ${reps.map(r => { const t = r.kind === 'place' ? placeById(r.ref)?.name : (S.posts.find(p => p.id === r.ref)?.text || '').slice(0, 70) + '…'; return `<div class="queue"><span class="pill ${r.kind === 'place' ? 'gold' : 'red'}">${r.kind === 'place' ? 'Outdated info' : 'Post reported'}</span><div class="bd"><b>${esc(t)}</b><span>${esc(r.text)} · from ${esc(nmShort(r.by))}</span></div>
      <div class="row">${r.kind === 'place' ? `<button class="btn sm" data-act="pedit" data-id="${r.ref}">Edit place</button><button class="btn p sm" data-act="rdone" data-id="${r.id}">Mark fixed</button>` : `<button class="btn sm danger" data-act="rhide" data-id="${r.id}">Hide post</button><button class="btn sm" data-act="rdone" data-id="${r.id}">Keep post</button>`}</div></div>`; }).join('')}
    ${sugg.map(s => `<div class="queue"><span class="pill blue">New place</span><div class="bd"><b>${esc(s.name)}</b><span>${esc(catShort(s.cat))} · suggested by ${esc(nmShort(s.by))}${s.tip ? ' · “' + esc(s.tip) + '”' : ''}</span></div><div class="row"><button class="btn p sm" data-act="sreview" data-id="${s.id}">Review and publish</button><button class="btn sm" data-act="sdismiss" data-id="${s.id}">Dismiss</button></div></div>`).join('')}
    ${reps.length + sugg.length ? '' : '<div class="empty">All clear.</div>'}</div></section>`;
}

/* ---------- modals and popovers ---------- */
function applyTheme() { document.documentElement.dataset.mode = S.theme === 'dark' ? 'dark' : 'light'; }
function openModal(html) { $('#modal').innerHTML = fixLinks(html); $('#modal').classList.add('open'); $('#scrim').classList.add('open'); const f = $('#modal input:not([type=hidden]), #modal textarea'); if (f) setTimeout(() => f.focus(), 50); }
function closeModal() { $('#modal').classList.remove('open'); $('#scrim').classList.remove('open'); closePop(); closeSide(); }
const mshell = (t, body, foot, form) => `<form data-form="${form || ''}"><div class="mh"><h3>${esc(t)}</h3><button type="button" class="x-btn" data-act="close" aria-label="Close">${ic('x', 'sm')}</button></div><div class="mb">${body}</div><div class="mf">${foot}</div></form>`;
function pop(anchor, html) {
  const el = $('#pop'); el.innerHTML = fixLinks(html); el.classList.add('open');
  const r = anchor.getBoundingClientRect();
  const left = Math.min(r.right + 10, innerWidth - 350), top = r.top + 340 > innerHeight ? Math.max(10, innerHeight - el.offsetHeight - 16) : r.top;
  el.style.left = Math.max(10, left) + 'px'; el.style.top = top + 'px';
  $('#scrim').classList.add('open'); $('#scrim').style.background = 'transparent';
}
function closePop() { $('#pop').classList.remove('open'); $('#scrim').style.background = ''; }
function closeSide() { const s = $('#side'); if (s) s.classList.remove('open'); }
const PERSONAS = [['sofia', 'New faculty member: choose a buddy, use the checklist and the map'], ['james', 'Established faculty and volunteer buddy: accept requests, post plans'], ['admin', 'Hub admin: add and upload places, confirm matches, handle reports']];
function personaPop(a) {
  pop(a, `<h4>View the demo as<span class="sp"></span></h4>${PERSONAS.map(([id, d]) => `<div class="persona ${S.role === id ? 'on' : ''}" data-act="as" data-id="${id}">${av(id)}<div><b>${esc(nm(id))}</b><span>${esc(d)}</span></div></div>`).join('')}<div class="it" data-act="reset"><span>${ic('refresh', 'sm')}</span><span>Reset the demo<small>Clears everything you did in this browser</small></span></div>`);
}

/* ---------- render ---------- */
function render() {
  if (!gateOpen()) { $('#app').innerHTML = gateScreen(); return; }
  const [p0, p1, p2] = route(), fresh = location.hash !== lastHash; lastHash = location.hash;
  const pages = { home: pageHome, guides: () => pageGuides(p1), living: () => pageLiving(p1), checklist: pageChecklist, ask: pageAsk, contacts: pageContacts, places: () => pagePlaces(p1, p2, fresh), buddy: pageBuddy, social: pageSocial, profile: pageProfile, manage: () => pageManage(p1) };
  $('#app').innerHTML = fixLinks(shell((pages[p0] || pageHome)()));
  applyTheme();
  if (S.focus) setTimeout(focusPost, 30);
  document.title = 'Faculty Hub · ' + ({ home: 'Home', guides: 'Official guides', living: 'Living in Hanoi', checklist: 'First 90 days', ask: 'Ask a question', contacts: 'Who to contact', places: 'Places', buddy: 'Buddy programme', social: 'Social hub', profile: 'My profile', manage: 'Manage' }[p0] || 'Home');
  save();
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const a = e.target.closest('[data-act]'); if (!a) { if (e.target.id === 'scrim') closeModal(); return; }
  const act = a.dataset.act, id = a.dataset.id;
  if (a.tagName === 'SELECT' || a.tagName === 'INPUT' && a.type !== 'button') return; // handled on change
  const H = {
    noop() { toast('In the portal this collapses the menu.'); },
    close: closeModal,
    menu() { $('#side').classList.add('open'); $('#scrim').classList.add('open'); },
    grp() { S.nav[a.dataset.g] = !S.nav[a.dataset.g]; render(); },
    persona() { personaPop(a); },
    as() { S.role = id; S.sel = null; closeModal(); toast('Now viewing as ' + nm(id)); if (id !== 'admin' && route()[0] === 'manage') go('#/home'); else render(); },
    reset() { S = fresh(); closeModal(); toast('Demo reset.'); go('#/home'); },
    bell() {
      const ns = myNotifs();
      pop(a, `<h4>Notifications<span class="sp"></span></h4>${ns.map(n => `<div class="it ${n.read ? '' : 'unread'}" data-act="nopen" data-id="${n.id}"><span>${ic('bell', 'sm')}</span><span>${esc(n.text)}</span></div>`).join('') || '<div class="it">Nothing new.</div>'}`);
      ns.forEach(n => n.read = true); save();
      const d = document.querySelectorAll('.rail-btn .dot, .topbar .dot'); d.forEach(x => x.remove());
    },
    nopen() { const n = S.notifs.find(x => x.id === id); closeModal(); if (n && n.go) go(n.go); },
    apps() { pop(a, `<h4>Channels<span class="sp"></span></h4>${['Student Portal', 'Faculty Hub', 'HR self-service', 'Learning'].map(c => `<div class="it" data-act="${c === 'Faculty Hub' ? 'close' : 'chan'}"><span>${ic(c === 'Faculty Hub' ? 'check' : 'grid', 'sm')}</span><span><b>${c}</b><small>${c === 'Faculty Hub' ? 'You are here' : 'Another channel of the portal'}</small></span></div>`).join('')}`); },
    chan() { closeModal(); toast('Other channels are not part of this demo.'); },
    helpful() { toast('Thanks. HR sees this feedback.'); },
    ck() { },
    // places
    pcat() { S.pf.cat = a.dataset.c; S.sel = null; go(S.pf.cat ? '#/places/' + S.pf.cat : '#/places'); },
    prec3() { S.pf.rec3 = !S.pf.rec3; render(); },
    psel() { S.sel = id; render(); const el = document.querySelector(`.pl[data-id="${id}"]`); if (el) el.scrollIntoView({ block: 'nearest' }); },
    pclose() { S.sel = null; render(); },
    mapbg() { if (S.sel) { S.sel = null; render(); } },
    keep() { },
    goplace() { const p = placeById(id); S.pf = { cat: '', q: '', max: '', price: '', rec3: false }; go('#/places/' + p.cat + '/' + id); },
    collapse() { S.collapsed = !S.collapsed; render(); },
    theme() { S.theme = a.dataset.v; applyTheme(); render(); },
    lang() { S.lang = a.dataset.v; render(); toast(S.lang === 'vi' ? 'Menu shown in Vietnamese. In the portal, the whole channel switches language.' : 'Back to English.'); },
    call() { const n = a.dataset.n, t = a.dataset.t, digits = n.replace(/[^\d+]/g, '');
      openModal(mshell(t, `<div class="callno">${esc(n)}</div><p class="small muted">${/^\d{3}$/.test(n) ? 'Free from any phone in Vietnam, 24 hours. Operators may speak Vietnamese only: say your address slowly, or ask a colleague to call.' : 'Save this number in your phone.'}</p>`,
        `<button type="button" class="btn" data-act="copy" data-v="${esc(n)}">${ic('file', 'sm')}Copy number</button><a class="btn p" href="tel:${digits}">${ic('phone', 'sm')}Call</a>`)); },
    copy() { const v = a.dataset.v; try { navigator.clipboard.writeText(v).then(() => toast('Copied ' + v), () => toast(v)); } catch (e) { toast(v); } },
    plan() { if (id === 'hr1') { hrModal(); return; } S.focus = id; if (route()[0] === 'social') focusPost(); else go('#/social'); },
    hrgo() { S.hrGoing = !S.hrGoing; closeModal(); toast(S.hrGoing ? 'You’re on the list. HR sends a reminder the day before.' : 'Removed from the list.'); render(); },
    who() { whoModal(id); },
    going() { const po = S.posts.find(x => x.id === id); openModal(mshell('Who’s going', `<p class="small muted" style="margin-top:0">${esc(planTitle(po))}</p>${[po.by, ...po.going].map(g => `<div class="queue">${avb(g, 'sm')}<div class="bd"><b>${whoName(g)}</b><span>${g === po.by ? 'Organiser' : esc(person(g).college)}</span></div></div>`).join('')}`, `<button type="button" class="btn p" data-act="close">Close</button>`)); },
    tagf() { S.bf[a.dataset.k] = a.dataset.v; toast('Filtered by ' + a.dataset.v); render(); },
    bclear() { S.bf = { nat: '', lang: '', college: '', interest: '', avail: true }; render(); },
    pedit2() { profileForm(); },
    prec() { S.rec[id] = !S.rec[id]; toast(S.rec[id] ? 'Thanks! Your recommendation counts straight away.' : 'Recommendation removed.'); render(); },
    preport() {
      const p = placeById(id);
      openModal(mshell('Report outdated information', `<p class="small muted" style="margin-top:0">${esc(p.name)}</p><div class="fld"><label>What has changed?</label><textarea class="input" name="t" required placeholder="e.g. They moved to S2.05; now closed on Sundays"></textarea></div><input type="hidden" name="id" value="${id}">`, `<button type="button" class="btn" data-act="close">Cancel</button><button class="btn p">Send to the hub team</button>`, 'preport'));
    },
    suggest() {
      openModal(mshell('Suggest a place', `<div class="fld"><label>Category</label><select class="input" name="cat">${CATS.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
        <div class="fld"><label>Name of the place</label><input class="input" name="name" required></div>
        <div class="fld"><label>Google Maps link</label><input class="input" name="link" type="url" placeholder="https://maps.app.goo.gl/…"><div class="hint">In Google Maps: Share → Copy link. We look up the rest.</div></div>
        <div class="fld"><label>Your tip (optional)</label><input class="input" name="tip" maxlength="200" placeholder="Why you recommend it"></div>`, `<button type="button" class="btn" data-act="close">Cancel</button><button class="btn p">Send</button>`, 'suggest'));
    },
    // buddy
    bavail() { S.bf.avail = !S.bf.avail; render(); },
    bask() {
      const b = person(id);
      openModal(mshell(`Ask ${b.first} to be your buddy`, `<div class="row">${av(id)}<span><b>${esc(nm(id))}</b><br><span class="small muted">${esc(b.college)} · ${esc(b.title)}</span></span></div>
        <div class="fld mt"><label>A short hello</label><textarea class="input" name="msg" required>Hi ${esc(b.first)}, I’ve just arrived and would love some help settling in, especially with ${esc(b.interests[0] ? b.interests[0].toLowerCase() : 'getting around')}.</textarea></div>
        <p class="small muted">${esc(b.first)} has three days to accept. Then the buddy coordinator confirms and introduces you.</p><input type="hidden" name="id" value="${id}">`, `<button type="button" class="btn" data-act="close">Cancel</button><button class="btn p">Send request</button>`, 'bask'));
    },
    bcancel() { const q = S.req.find(x => x.id === id); q.status = 'cancelled'; notify(q.buddy, `${nm(q.seeker)} cancelled their buddy request.`, '#/buddy'); toast('Request cancelled.'); render(); },
    baccept() { const q = S.req.find(x => x.id === id); q.status = 'accepted'; notify(q.seeker, `${nm(q.buddy)} accepted. The coordinator will confirm shortly.`, '#/buddy'); notify('admin', `${nm(q.buddy)} accepted ${nm(q.seeker)}: please confirm the match.`, '#/manage/buddies'); toast(`Accepted. The coordinator will confirm and introduce you to ${person(q.seeker).first}.`); render(); },
    bdecline() { const q = S.req.find(x => x.id === id); q.status = 'declined'; notify(q.seeker, `${nm(q.buddy)} can’t be a buddy right now. Choose someone else from the list.`, '#/buddy'); toast('Declined. Sofia can choose someone else.'); render(); },
    bconfirm() { const q = S.req.find(x => x.id === id); q.status = 'confirmed'; notify(q.seeker, `Your buddy match with ${nm(q.buddy)} is confirmed. Say hello!`, '#/buddy'); notify(q.buddy, `Your match with ${nm(q.seeker)} is confirmed.`, '#/buddy'); toast('Match confirmed. Both have been introduced.'); render(); },
    bmanual() {
      const s = person(id), opts = volunteers().filter(b => freeOf(b.id) > 0).sort((x, y) => matchScore(id, y) - matchScore(id, x));
      openModal(mshell(`Match ${s.first} by hand`, `<p class="small muted" style="margin-top:0">${esc(s.college)} · ${esc(s.langs.join(', '))} · ${esc(s.interests.join(', '))}</p><div class="fld"><label>Buddy</label><select class="input" name="buddy">${opts.map(b => `<option value="${b.id}">${esc(nm(b.id))} · ${esc(b.college)} · ${matchScore(id, b)} in common · ${freeOf(b.id)} free</option>`).join('')}</select></div><input type="hidden" name="id" value="${id}">`, `<button type="button" class="btn" data-act="close">Cancel</button><button class="btn p">Confirm match</button>`, 'bmanual'));
    },
    // social
    kind() { S.kind = a.dataset.k; render(); },
    join() { const po = S.posts.find(x => x.id === id); const i = po.going.indexOf(S.role); if (i >= 0) { po.going.splice(i, 1); toast('You left the plan.'); } else { po.going.push(S.role); notify(po.by, `${nm(S.role)} joined “${planTitle(po)}”.`, '#/social'); toast(`You’re in. ${person(po.by).first} has been told.`); } render(); },
    cmts() { S.open[id] = !S.open[id]; render(); },
    report() { openModal(mshell('Report this post', `<div class="fld"><label>Why?</label><select class="input" name="t"><option>Selling or advertising</option><option>Unkind or offensive</option><option>Wrong or misleading</option><option>Something else</option></select></div><input type="hidden" name="id" value="${id}"><p class="small muted">The post is hidden for you now. The hub team reviews it within one working day.</p>`, `<button type="button" class="btn" data-act="close">Cancel</button><button class="btn p">Report</button>`, 'report')); },
    // manage
    mcat() { S.mcat = a.dataset.c; render(); },
    padd() { placeForm(); },
    pedit() { placeForm(placeById(id)); },
    phide() { const p = placeById(id); S.hidden[id] = !p.hidden; toast(p.hidden ? 'Published: faculty can see it now.' : 'Hidden from faculty.'); render(); },
    precheck() { S.edits[id] = { ...(S.edits[id] || {}), checked: 0 }; toast('Marked as checked today.'); render(); },
    usample() { S.upload = { file: 'places-ocean-park-dec.xlsx' }; render(); },
    ureset() { S.upload = null; render(); },
    uimport() {
      SAMPLE_ROWS.filter(r => r[4] === 'ok').forEach((r, i) => S.extra.push({ id: uid('u'), cat: r[1], name: r[0], type: r[2], area: r[3], addr: r[3], price: 2, min: 10 + i * 3, recs: 1, hours: '', x: 40 + i * 7, y: 50 + (i % 3) * 9, checked: 0, tips: [], hidden: true, note: 'From bulk upload' }));
      S.recBy.p1 = (S.recBy.p1 || 0) + 1; S.upload.done = true; toast('Imported as hidden. Review and publish them in Places.'); render();
    },
    rdone() { const r = S.reports.find(x => x.id === id); r.done = true; if (r.kind === 'place') S.edits[r.ref] = { ...(S.edits[r.ref] || {}), checked: 0 }; else S.hiddenPosts[r.ref] = false; toast(r.kind === 'place' ? 'Marked as fixed and checked today.' : 'Post kept and shown again.'); render(); },
    rhide() { const r = S.reports.find(x => x.id === id); r.done = true; S.hiddenPosts[r.ref] = true; toast('Post hidden for everyone.'); render(); },
    sreview() { const s = S.suggestions.find(x => x.id === id); s.done = true; const p = { id: uid('s'), cat: s.cat, name: s.name, type: catShort(s.cat), area: 'Ocean Park', addr: 'To be checked', price: 2, min: 10, recs: 1, hours: '', x: 70, y: 66, checked: 0, tips: s.tip ? [[s.tip, person(s.by).college + ' faculty member']] : [], hidden: true }; S.extra.push(p); placeForm(placeById(p.id)); },
    sdismiss() { S.suggestions.find(x => x.id === id).done = true; render(); },
  };
  if (H[act]) { e.preventDefault(); H[act](); }
});
document.addEventListener('change', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (act === 'ck') { S.ck[a.dataset.k] = a.checked; render(); }
  if (act === 'pmax') { S.pf.max = a.value; render(); }
  if (act === 'pprice') { S.pf.price = a.value; render(); }
  if (act === 'bf') { S.bf[a.dataset.k] = a.value; render(); }
  if (act === 'bon') { S.cfg[S.role].on = a.checked; toast(a.checked ? 'You’re on the volunteer list.' : 'You’re off the list. Current newcomers keep you as their buddy.'); render(); }
  if (act === 'ufile' && a.files[0]) { S.upload = { file: a.files[0].name, real: true }; render(); }
});
let qTimer;
document.addEventListener('input', e => {
  if (e.target.id === 'homeq') { S.homeQ = e.target.value; $('#homeres').innerHTML = fixLinks(searchResults(S.homeQ)); }
  if (e.target.id === 'pq') { clearTimeout(qTimer); const v = e.target.value; qTimer = setTimeout(() => { S.pf.q = v; render(); const el = $('#pq'); el.focus(); el.setSelectionRange(v.length, v.length); }, 250); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  const d = Object.fromEntries(new FormData(f)), k = f.dataset.form;
  if (k === 'gate') return gateSubmit(d.pw);
  if (k === 'ask') {
    if (d.topic === 'community') { S.posts.unshift({ id: uid('po'), kind: 'question', by: S.role, ago: 0, text: d.text, comments: [] }); toast('Posted to the social hub.'); go('#/social'); return; }
    S.questions.unshift({ id: uid('q'), by: S.role, topic: d.topic === 'HR' ? 'HR question' : 'IT question', to: d.topic === 'HR' ? 'HR' : 'IT support', text: d.text, day: 0 }); toast(`Sent to ${d.topic === 'HR' ? 'HR' : 'IT support'}. You’ll get a reply here and by email.`); render(); return;
  }
  if (k === 'post') {
    const days = d.date ? Math.round((new Date(d.date + 'T00:00:00') - TODAY) / 864e5) : 0;
    S.posts.unshift({ id: uid('po'), kind: S.kind, by: S.role, ago: 0, text: d.text, comments: [], ...(S.kind === 'plan' ? { at: [days, d.time || ''], place: d.place, spots: Math.max(2, +d.spots || 6), going: [] } : {}) });
    toast('Posted.'); render(); return;
  }
  if (k === 'cmt') { const po = S.posts.find(x => x.id === f.dataset.id); po.comments.push([S.role, d.t]); if (po.by !== S.role) notify(po.by, `${nm(S.role)} replied to your post.`, '#/social'); render(); return; }
  if (k === 'prof') {
    const list = v => (v || '').split(',').map(x => x.trim()).filter(Boolean);
    S.prof[S.role] = { langs: list(d.langs), interests: list(d.interests), area: d.area, showNat: !!d.showNat };
    if (S.cfg[S.role]) S.cfg[S.role].showNat = !!d.showNat;
    closeModal(); toast('Saved. Colleagues see the update straight away.'); render(); return;
  }
  if (k === 'bcfg') { Object.assign(S.cfg[S.role], { cap: +d.cap, note: d.note, showNat: !!d.showNat }); toast('Saved. Newcomers see your updated card.'); render(); return; }
  if (k === 'bask') { S.req.push({ id: uid('rq'), seeker: 'sofia', buddy: d.id, msg: d.msg, status: 'asked', day: 0 }); notify(d.id, `${nm('sofia')} asked you to be their buddy.`, '#/buddy'); closeModal(); toast(`Request sent. ${person(d.id).first} has three days to accept.`); render(); return; }
  if (k === 'bmanual') { S.req.push({ id: uid('rq'), seeker: d.id, buddy: d.buddy, msg: 'Matched by the coordinator', status: 'confirmed', day: 0 }); notify(d.buddy, `The coordinator matched you with ${nm(d.id)}.`, '#/buddy'); closeModal(); toast('Matched and introduced.'); render(); return; }
  if (k === 'report') { S.hiddenPosts[d.id] = true; S.reports.push({ id: uid('r'), kind: 'post', ref: d.id, by: S.role, text: d.t, ago: 0 }); notify('admin', 'A post was reported.', '#/manage/reports'); closeModal(); toast('Reported. It’s hidden until the hub team reviews it.'); render(); return; }
  if (k === 'preport') { S.reports.push({ id: uid('r'), kind: 'place', ref: d.id, by: S.role, text: d.t, ago: 0 }); notify('admin', `Report: “${d.t.slice(0, 40)}” on ${placeById(d.id).name}.`, '#/manage/reports'); closeModal(); toast('Thanks. The hub team will check it.'); render(); return; }
  if (k === 'suggest') { S.suggestions.push({ id: uid('sg'), cat: d.cat, name: d.name, link: d.link, tip: d.tip, by: S.role }); notify('admin', `New place suggested: ${d.name}.`, '#/manage/reports'); closeModal(); toast('Thanks! The hub team checks new places before they appear.'); render(); return; }
  if (k === 'place') {
    const fields = { name: d.name, cat: d.cat, type: d.type, area: d.area, addr: d.addr, price: +d.price || 2, min: +d.min || 0, hours: d.hours, checked: 0 };
    if (d.id) S.edits[d.id] = { ...(S.edits[d.id] || {}), ...fields };
    else S.extra.push({ id: uid('a'), ...fields, recs: +d.recs || 1, x: 60 + Math.random() * 25, y: 50 + Math.random() * 30, tips: d.tip ? [[d.tip, d.tipfrom || 'Faculty member']] : [], hidden: d.status !== 'Publish' });
    if (d.id && d.status) S.hidden[d.id] = d.status !== 'Publish';
    closeModal(); toast(d.id ? 'Place updated.' : d.status === 'Publish' ? 'Place published.' : 'Place saved as hidden.'); render();
  }
});
function placeForm(p) {
  const v = p || { cat: S.mcat || 'health', area: 'Ocean Park', price: 2 };
  openModal(mshell(p ? 'Edit place' : 'Add a place', `
    <div class="two"><div class="fld"><label>Category *</label><select class="input" name="cat">${CATS.map(c => `<option value="${c.id}" ${v.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div><div class="fld"><label>Type</label><input class="input" name="type" value="${esc(v.type || '')}" placeholder="e.g. Dentist"></div></div>
    <div class="fld"><label>Name *</label><input class="input" name="name" required value="${esc(v.name || '')}"></div>
    <div class="fld"><label>Address *</label><input class="input" name="addr" required value="${esc(v.addr || '')}"></div>
    <div class="two"><div class="fld"><label>Area *</label><select class="input" name="area">${['Ocean Park', 'Gia Lâm (other)', 'Long Biên', 'Further away'].map(x => `<option ${v.area === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div class="fld"><label>Google Maps link *</label><input class="input" name="link" placeholder="https://maps.app.goo.gl/…" value="${p ? 'https://maps.app.goo.gl/sample' : ''}"></div></div>
    <div class="two"><div class="fld"><label>Price level</label><select class="input" name="price">${[1, 2, 3, 4].map(n => `<option value="${n}" ${+v.price === n ? 'selected' : ''}>${PRICE[n]} · ${PRICE_L[n]}</option>`).join('')}</select></div><div class="fld"><label>Minutes from campus by car</label><input class="input" type="number" name="min" min="0" max="180" value="${v.min ?? ''}"></div></div>
    <div class="fld"><label>Opening hours</label><input class="input" name="hours" value="${esc(v.hours || '')}" placeholder="Mon–Sat 08:00–20:00"></div>
    ${p ? '' : `<div class="two"><div class="fld"><label>Faculty tip</label><input class="input" name="tip" maxlength="200"></div><div class="fld"><label>Credit the tip as</label><input class="input" name="tipfrom" placeholder="CBM faculty member"></div></div><div class="fld"><label>Recommended by (number of faculty)</label><input class="input" type="number" name="recs" min="1" value="1"></div>`}
    <div class="fld"><label>Status</label><select class="input" name="status"><option ${p && !p.hidden ? 'selected' : ''}>Publish</option><option ${!p || p.hidden ? 'selected' : ''}>Hidden</option></select></div>
    <p class="small muted">Same fields as the bulk-upload template. Ratings, reviews and photos stay on Google Maps.</p>
    ${p ? `<input type="hidden" name="id" value="${p.id}">` : ''}`, `<button type="button" class="btn" data-act="close">Cancel</button><button class="btn p">${p ? 'Save' : 'Add place'}</button>`, 'place'));
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
});

/* ---------- password gate (hosted copy only) ---------- */
const GATE = typeof GATE_HASH === 'string' && GATE_HASH ? { hash: GATE_HASH, salt: GATE_SALT } : null;
const GATE_KEY = GATE ? 'fh-gate-' + GATE.hash.slice(0, 12) : '';
let gateOk = false;
function gateOpen() { if (!GATE || gateOk) return true; try { return localStorage.getItem(GATE_KEY) === '1'; } catch (e) { return false; } }
function gateScreen() {
  return `<div class="gate"><form class="gate-card" data-form="gate"><div>${ic('lock', 'lg')}</div><h1>Faculty Hub</h1><p>A clickable concept demo shared for review. Enter the password you were given.</p>
    <input class="input" name="pw" type="password" autocomplete="off" required autofocus aria-label="Password"><div class="err" id="gerr" hidden>That password doesn’t match. Try again.</div>
    <button class="btn p">Open demo</button><p class="small muted">Fictional people and places. Not an official university system.</p></form></div>`;
}
function gateSubmit(pw) {
  if (sha256hex(GATE.salt + pw) === GATE.hash) { gateOk = true; try { localStorage.setItem(GATE_KEY, '1'); } catch (e) { /* ignore */ } render(); }
  else $('#gerr').hidden = false;
}

render();

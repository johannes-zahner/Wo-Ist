/* Wo ist …? – Oberfläche: allein oder Pass-and-Play auf iPad und Handy, mit Computer-Gegnern. */
{
  'use strict';
  const L = window.WoIstLogic;
  const LM = window.WOIST_LANDMARKS;
  const MAP = window.GLOBALMAXIMO_MAP;
  const I = window.WoIstI18n;
  const t = I.t;
  const STORE = 'woist.v1';
  const TAP_LOCK_MS = 400;
  const CPU_MS = 900;
  // Farbe + Symbol, damit Spieler auch ohne Farbsehen unterscheidbar sind
  const COLORS = [
    { hex: '#d7263d', text: '#fff', sym: '●' },
    { hex: '#1f63c6', text: '#fff', sym: '▲' },
    { hex: '#16884a', text: '#fff', sym: '■' },
    { hex: '#f2b300', text: '#10213f', sym: '◆' },
    { hex: '#7d3fb8', text: '#fff', sym: '★' }
  ];
  const colorName = (i) => t('color.' + i);
  const ROBOT = '<svg class="ic robot" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="3" fill="currentColor"/><circle cx="9" cy="13" r="1.8" fill="#fff"/><circle cx="15" cy="13" r="1.8" fill="#fff"/><path d="M12 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="3" r="1.6" fill="currentColor"/><path d="M2 12v3M22 12v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const PIN_D = 'M0 0C-3-9-13-14-13-24a13 13 0 1 1 26 0c0 10-10 15-13 24z';
  const STAR_D = 'M0-15 4.4-6.1 14.3-4.6 7.1 2.3 8.8 12.1 0 7.5-8.8 12.1-7.1 2.3-14.3-4.6-4.4-6.1z';
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = I.num;
  const kmText = (km) => (km === 0 ? t('km.in') : km < 1 ? t('km.lt1') : `${num(km)}\u00a0km`);
  const pal = (i) => COLORS[i] || COLORS[0];
  const pvars = (i) => `--pc:${pal(i).hex};--pt:${pal(i).text}`;
  const defaultName = (i) => colorName(i); // Computer erkennt man am Roboter
  // Vorgegebene Namen (Farbnamen) erscheinen in der gewählten Sprache; selbst getippte bleiben, wie sie sind
  const pn = (p) => (I.isDefaultName(p.color, p.name) ? colorName(p.color) : p.name);
  const flagHtml = (iso, cls = '') => (/^[A-Z]{2}$/.test(iso) ? `<img class="flag ${cls}" src="flags/${iso.toLowerCase()}.svg" alt="" draggable="false" decoding="async">` : '');
  const CATS = window.WOIST_CATEGORIES;
  const ALL_CATS = CATS.map((c) => c.id);
  const regName = (r) => t('reg.' + r);
  const catName = (c) => t('cat.' + c.id, null, c.name);
  const REG = LM.map((l) => L.regionOf(l));
  const MACHU = Math.max(0, LM.findIndex((l) => l.name === 'Machu Picchu')); // vor dem Einsetzen der Übersetzungen suchen
  const inRegions = (i, regs) => regs.length === L.REGIONS.length || regs.includes(REG[i]);
  const catCount = (id) => LM.filter((l, i) => l.cats.includes(id) && inRegions(i, S.draft.regions)).length;
  const where = (l) => [l.place, l.country].filter(Boolean).join(', ');

  const freshDraft = () => ({ count: 2, names: ['', '', '', '', ''], cpu: ['', '', '', '', ''], mode: 'points', goal: { points: 30, km: 5000 }, categories: ['wunder_neu', 'naturwunder', 'gebaeude', 'historisch'].filter((id) => ALL_CATS.includes(id)), catsV: 2, regions: L.REGIONS.slice(), time: 0 });
  const S = { screen: 'setup', draft: freshDraft(), game: null, pin: null, view: null, lockUntil: 0, gen: 0, cpuT: 0, endShown: false, online: null, rejoin: null };

  /* ---------- Speichern ---------- */
  // Online liegt der Spielstand im Raum; gespeichert wird nur der Code (zum Wiederbetreten nach dem Neuladen)
  function save() {
    const snap = S.online ? { draft: S.draft, game: null, screen: 'setup', online: { code: S.online.code } } : { draft: S.draft, game: S.game, screen: S.screen, online: S.rejoin ? { code: S.rejoin } : undefined };
    try { localStorage.setItem(STORE, JSON.stringify(snap)); } catch (e) { /* privat / voll */ }
  }
  function load() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } }
  function cleanDraft(d) {
    const out = freshDraft();
    if (!d || typeof d !== 'object') return out;
    const n = Number(d.count);
    if (n >= L.MIN_PLAYERS && n <= L.MAX_PLAYERS) out.count = n;
    if (Array.isArray(d.names)) out.names = out.names.map((_, i) => (typeof d.names[i] === 'string' ? d.names[i].slice(0, 14) : ''));
    if (Array.isArray(d.cpu)) out.cpu = out.cpu.map((_, i) => (L.CPU_LEVELS.includes(d.cpu[i]) ? d.cpu[i] : ''));
    if (!out.cpu.slice(0, out.count).some((c) => !c)) out.cpu[0] = '';
    if (d.mode === 'km') out.mode = 'km';
    if (d.goal && L.GOALS.points.includes(d.goal.points)) out.goal.points = d.goal.points;
    if (d.goal && L.GOALS.km.includes(d.goal.km)) out.goal.km = d.goal.km;
    if (d.catsV === 2 && Array.isArray(d.categories)) { const c = ALL_CATS.filter((id) => d.categories.includes(id)); if (c.length) out.categories = c; }
    if (L.TIMES.includes(d.time)) out.time = d.time;
    if (Array.isArray(d.regions)) { const r = L.REGIONS.filter((id) => d.regions.includes(id)); if (r.length) out.regions = r; }
    return out;
  }

  const player = (id) => S.game.players[id];
  const lm = () => LM[S.game.round.landmark];
  const isCpu = (id) => id != null && !!player(id).cpu;
  const locked = () => performance.now() < S.lockUntil;
  const lock = () => { S.lockUntil = performance.now() + TAP_LOCK_MS; };
  function say(text) { const el = $('say'); el.textContent = ''; setTimeout(() => { el.textContent = text; }, 30); }
  const names = (ids) => I.list(ids.map((id) => pn(player(id))));

  const TAKEOVER_MS = 45000;
  /* Online: Jedes Gerät tippt für die Farben, die es belegt hat. Freie Farben (noch kein Gerät)
     und die Computer übernimmt der Gastgeber (ist er weg: das Gerät mit der kleinsten Kennung). */
  const seatOf = (id) => (S.online && S.online.doc ? S.online.doc.seats[id] : null);
  function leaderId() {
    const o = S.online, here = o.present || {};
    if (here[o.doc.host]) return o.doc.host;
    return Object.keys(here).sort()[0] || o.doc.host;
  }
  const amLeader = () => !!(S.online && S.online.doc) && leaderId() === S.online.me;
  const seatAway = (id) => { const s = seatOf(id); return s != null && s !== S.online.me && !(S.online.present || {})[s]; };
  // erst nach TAKEOVER_MS ohne Verbindung tippt jemand anderes mit (ein Funkloch soll den eigenen Tipp nicht kosten)
  const seatGone = (id) => { if (!seatAway(id)) return false; const t = (S.online.goneAt || {})[seatOf(id)]; return t != null && performance.now() - t >= TAKEOVER_MS; };
  const orphan = (id) => seatOf(id) == null || seatGone(id); // kein Gerät (mehr) für diese Farbe
  const mineIds = () => S.game.players.filter((p) => !p.cpu && (seatOf(p.id) === S.online.me || (orphan(p.id) && amLeader()))).map((p) => p.id);
  /* Wer auf diesem Gerät gerade tippt (offline: wer am Zug ist, auch ein Computer) */
  function localCur() {
    const g = S.game;
    if (!g || g.round.phase !== 'guessing' || g.winners) return null;
    if (!S.online) return L.currentPlayerId(g);
    if (!S.online.doc) return null;
    const mine = mineIds(), left = L.pending(g);
    // erst die eigenen Farben, dann die, für die dieses Gerät nur einspringt
    return left.find((id) => seatOf(id) === S.online.me) ?? left.find((id) => mine.includes(id)) ?? null;
  }

  /* ---------- Karte: Natural-Earth-Projektion (wie tools/build_map.py) und zurück ---------- */
  function project(lat, lon) {
    const l = lon * Math.PI / 180, p = lat * Math.PI / 180, p2 = p * p, p4 = p2 * p2;
    const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [(x + MAP.xmax) * MAP.k, (MAP.ytop - y) * MAP.k];
  }
  function unproject(X, Y) {
    const x = X / MAP.k - MAP.xmax, y = MAP.ytop - Y / MAP.k;
    let p = y;
    for (let i = 0; i < 30; i++) {
      const p2 = p * p, p4 = p2 * p2;
      const f = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))) - y;
      const df = 1.007226 + p2 * (3 * 0.015085 + p4 * (7 * -0.044475 + 9 * 0.028874 * p2 - 11 * 0.005916 * p4));
      const d = f / df;
      p -= d;
      if (Math.abs(d) < 1e-10) break;
    }
    p = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, p));
    const p2 = p * p, p4 = p2 * p2;
    const l = x / (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    return { lat: p * 180 / Math.PI, lon: Math.max(-180, Math.min(180, l * 180 / Math.PI)) };
  }
  const LAND = MAP.countries.map((c) => `<path fill="${c.c}" d="${c.d}"/>`).join('');

  /* ---------- Ausschnitt (viewBox), Zoomen und Schieben ---------- */
  const svgEl = () => $('msvg');
  const rect = () => svgEl().getBoundingClientRect();
  const aspect = () => { const R = rect(); return R.width ? R.height / R.width : MAP.h / MAP.w; };
  function fitWorld() {
    const ar = aspect();
    let w = MAP.w, h = w * ar;
    if (h < MAP.h) { h = MAP.h; w = h / ar; }
    return { x: (MAP.w - w) / 2, y: (MAP.h - h) / 2, w, h };
  }
  /* Ausgangsansicht: die ganze Welt oder, bei gewählten Kontinenten, deren Ausschnitt */
  function fitHome() {
    const o = S.game && S.game.options;
    if (!o || !o.regions || o.regions.length === L.REGIONS.length) return fitWorld();
    // Hawaii & Co. liegen jenseits der Datumsgrenze: sind solche Orte im Spiel, die ganze Welt zeigen
    if (o.regions.includes('oz') && LM.some((l, i) => REG[i] === 'oz' && l.lon < -100 && l.cats.some((c) => o.categories.includes(c)))) return fitWorld();
    // die Bouvetinsel (bei „Afrika“) weit im Süden nur, wenn sie mitspielt – sonst wäre die Karte unnötig weit
    const south = o.categories.includes('extremorte');
    const key = o.regions.join(',') + south;
    if (S.homeKey !== key) {
      S.homeKey = key;
      // alle Orte der Kontinente (nicht nur der gewählten Kategorien: verrät nichts); Hawaii/Samoa nicht (liegen jenseits der Datumsgrenze)
      S.homePts = LM.filter((l, i) => o.regions.includes(REG[i]) && !(REG[i] === 'oz' && l.lon < -100) && (south || !(REG[i] === 'af' && l.lat < -40))).map((l) => project(l.lat, l.lon));
    }
    if (!S.homePts.length) return fitWorld();
    const v = viewFor(S.homePts);
    return { ...v, y: v.y + v.h * 0.04 };
  }
  function clampView(v) {
    const full = fitWorld();
    const w = Math.min(full.w, Math.max(6, v.w));
    if (w >= full.w) return full;
    const h = w * aspect();
    const cx = Math.min(MAP.w, Math.max(0, v.x + v.w / 2));
    const cy = Math.min(MAP.h, Math.max(0, v.y + v.h / 2));
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }
  function applyView() {
    const svg = svgEl();
    if (!S.view || !svg.isConnected) return;
    const v = S.view;
    svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
    const u = v.w / (rect().width || MAP.w); // Karteneinheiten pro Bildpunkt: Nadeln bleiben gleich groß
    svg.querySelectorAll('.pinm').forEach((m) => m.setAttribute('transform', `translate(${m.dataset.x} ${m.dataset.y}) scale(${u.toFixed(5)})`));
    $('zoom').classList.toggle('zoomed', v.w < fitWorld().w - 0.5);
  }
  function setView(v) { S.view = clampView(v); applyView(); }
  let anim = null;
  function animateView(to, ms = 700) {
    const from = S.view || fitWorld();
    to = clampView(to);
    if (!motion()) { setView(to); return; }
    const t0 = performance.now();
    const id = {};
    anim = id;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (now) => {
      if (anim !== id) return;
      const t = Math.min(1, (now - t0) / ms), e = ease(t);
      S.view = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e };
      applyView();
      if (t < 1) requestAnimationFrame(step); else { anim = null; setView(to); }
    };
    requestAnimationFrame(step);
  }
  /* Ausschnitt, der alle Punkte (Karteneinheiten) zeigt, mit Rand für die Nadeln */
  function viewFor(pts) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const ar = aspect();
    let w = Math.max((x1 - x0) * 1.35, ((y1 - y0) * 1.5) / ar, 110);
    const R = rect();
    w += (90 / (R.width || 1000)) * w; // Platz für Nadelköpfe und Beschriftung
    const h = w * ar;
    return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2 - h * 0.04, w, h };
  }
  const toUnits = (cx, cy) => { const R = rect(), v = S.view; return [v.x + ((cx - R.left) / R.width) * v.w, v.y + ((cy - R.top) / R.height) * v.h]; };
  function zoomAt(f, ux, uy) {
    const v = S.view;
    const nw = v.w * f, nh = v.h * f;
    setView({ x: ux - (ux - v.x) * (nw / v.w), y: uy - (uy - v.y) * (nh / v.h), w: nw, h: nh });
  }

  function initMap() {
    const svg = svgEl();
    $('land').innerHTML = LAND;
    const pts = new Map();
    let g = null;
    const begin = () => {
      const now = [...pts.values()].map((p) => ({ ...p }));
      g = { view: { ...S.view }, start: now, moved: g ? g.moved || now.length > 1 : now.length > 1 };
    };
    svg.addEventListener('pointerdown', (e) => {
      anim = null;
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
      if (!pts.size) g = null;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      begin();
    });
    svg.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || !g) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const R = rect();
      const now = [...pts.values()];
      if (now.length === 1 && g.start.length === 1) {
        const dx = now[0].x - g.start[0].x, dy = now[0].y - g.start[0].y;
        if (!g.moved && Math.hypot(dx, dy) < 10) return;
        g.moved = true;
        setView({ ...g.view, x: g.view.x - (dx / R.width) * g.view.w, y: g.view.y - (dy / R.height) * g.view.h });
      } else if (now.length >= 2 && g.start.length >= 2) {
        const d0 = Math.hypot(g.start[0].x - g.start[1].x, g.start[0].y - g.start[1].y) || 1;
        const d1 = Math.hypot(now[0].x - now[1].x, now[0].y - now[1].y) || 1;
        const m0 = { x: (g.start[0].x + g.start[1].x) / 2, y: (g.start[0].y + g.start[1].y) / 2 };
        const m1 = { x: (now[0].x + now[1].x) / 2, y: (now[0].y + now[1].y) / 2 };
        const v = g.view;
        const nw = v.w * (d0 / d1), nh = v.h * (d0 / d1);
        const ux = v.x + ((m0.x - R.left) / R.width) * v.w, uy = v.y + ((m0.y - R.top) / R.height) * v.h;
        setView({ x: ux - ((m1.x - R.left) / R.width) * nw, y: uy - ((m1.y - R.top) / R.height) * nh, w: nw, h: nh });
      }
    });
    const end = (e) => {
      if (!pts.has(e.pointerId)) return;
      const tap = g && !g.moved && pts.size === 1 && e.type === 'pointerup';
      pts.delete(e.pointerId);
      if (tap) onMapTap(e.clientX, e.clientY);
      if (pts.size) begin(); // ein Finger bleibt: von hier aus weiterschieben
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      anim = null;
      const [ux, uy] = toUnits(e.clientX, e.clientY);
      zoomAt(Math.exp(e.deltaY * 0.0022), ux, uy);
    }, { passive: false });
    // Safari: Seite selbst nicht zoomen
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    $('zoom').addEventListener('click', (e) => {
      const b = e.target.closest('[data-z]');
      if (!b) return;
      const v = S.view;
      if (b.dataset.z === 'all') animateView(fitHome(), 450);
      else animateView({ x: v.x + v.w / 2 - (v.w * (b.dataset.z === 'in' ? 0.5 : 2)) / 2, y: v.y + v.h / 2 - (v.h * (b.dataset.z === 'in' ? 0.5 : 2)) / 2, w: v.w * (b.dataset.z === 'in' ? 0.5 : 2), h: v.h * (b.dataset.z === 'in' ? 0.5 : 2) }, 300);
    });
    new ResizeObserver(() => { if (S.view) setView(S.view); else if (rect().width) setView(fitWorld()); }).observe($('map'));
  }

  function onMapTap(cx, cy) {
    if (S.review) {
      const R = rect(), v = S.view;
      let best = -1, bd = 36; // Bildpunkte
      S.game.history.forEach((h, i) => {
        const l = LM[h.landmark], [x, y] = project(l.lat, l.lon);
        const d = Math.hypot(R.left + ((x - v.x) / v.w) * R.width - cx, R.top + ((y - v.y) / v.h) * R.height - cy);
        if (d < bd) { bd = d; best = i; }
      });
      if (best >= 0) openReview(best);
      return;
    }
    if (S.intro) { hideIntro(); return; }
    if (S.handover) return;
    if (!S.game || S.game.winners || S.game.round.phase !== 'guessing') return;
    const id = localCur();
    if (id === null || isCpu(id)) return;
    const [ux, uy] = toUnits(cx, cy);
    const p = unproject(ux, uy);
    if (p.lat < -60 || p.lat > 85) return; // außerhalb der Karte
    const first = !S.pin;
    S.pin = p;
    S.pinFor = id;
    renderMarks();
    renderTray();
    if (first) $('btnGuess') && $('btnGuess').classList.add('ready');
  }

  /* ---------- Nadeln und Linien ---------- */
  function pinSvg(colorIdx, lat, lon, cls = '', label = '') {
    const [x, y] = project(lat, lon);
    return `<g class="pinm pin ${cls}" style="${pvars(colorIdx)}" data-x="${x.toFixed(2)}" data-y="${y.toFixed(2)}"><g class="pin-in"><path class="pin-b" d="${PIN_D}"/><text class="pin-s" y="-24" dy=".36em">${pal(colorIdx).sym}</text></g>${label ? `<text class="pin-l" y="17">${esc(label)}</text>` : ''}</g>`;
  }
  function targetSvg(l, label = '') {
    const [x, y] = project(l.lat, l.lon);
    return `<g class="pinm target${label ? ' numbered' : ''}" data-x="${x.toFixed(2)}" data-y="${y.toFixed(2)}"><circle class="halo" r="22"/><circle class="halo2" r="22"/><path class="star" d="${STAR_D}"/>${label ? `<text class="tnum" y="-21">${esc(label)}</text>` : ''}</g>`;
  }
  /* Große Gebiete (Kreis mit Radius r) und Linien (z. B. Chinesische Mauer) blass einzeichnen */
  function areaSvg(l) {
    if (l.line) return `<polyline class="area-line" points="${l.line.map(([la, lo]) => project(la, lo).map((v) => v.toFixed(2)).join(',')).join(' ')}"/>`;
    if (l.poly) return `<polygon class="area" points="${l.poly.map(([la, lo]) => project(la, lo).map((v) => v.toFixed(2)).join(',')).join(' ')}"/>`;
    if (!l.r) return '';
    const pts = [];
    for (let b = 0; b < 360; b += 8) pts.push(project(...Object.values(L.destination(l, l.r, b))).map((v) => v.toFixed(2)).join(','));
    return `<polygon class="area" points="${pts.join(' ')}"/>`;
  }
  /* Linie vom Tipp zum Ziel auf dem kürzesten Weg über die Erdkugel (Großkreis). Auf der flachen Karte ist er
     gebogen; geht er über den Kartenrand, läuft die Linie links hinaus und rechts weiter (oder umgekehrt). */
  function arcD(a, b) {
    const r = Math.PI / 180;
    const v = (p) => [Math.cos(p.lat * r) * Math.cos(p.lon * r), Math.cos(p.lat * r) * Math.sin(p.lon * r), Math.sin(p.lat * r)];
    const A = v(a), B = v(b);
    const d = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), sd = Math.sin(d);
    const n = Math.max(1, Math.ceil(d / r / 2)); // etwa alle 2 Grad ein Punkt
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const P = sd < 1e-9 ? (t < 1 ? A : B) : A.map((c, k) => (Math.sin((1 - t) * d) * c + Math.sin(t * d) * B[k]) / sd);
      pts.push({ lat: Math.atan2(P[2], Math.hypot(P[0], P[1])) / r, lon: Math.atan2(P[1], P[0]) / r });
    }
    const segs = [[pts[0]]];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i];
      if (Math.abs(q.lon - p.lon) > 180) { // Datumsgrenze: am Rand abschneiden und auf der anderen Seite weiter
        const edge = p.lon > 0 ? 180 : -180, qlon = q.lon + (p.lon > 0 ? 360 : -360);
        const lat = p.lat + ((q.lat - p.lat) * (edge - p.lon)) / (qlon - p.lon);
        segs[segs.length - 1].push({ lat, lon: edge });
        segs.push([{ lat, lon: -edge }]);
      }
      segs[segs.length - 1].push(q);
    }
    return segs.map((sg) => 'M' + sg.map((p) => project(p.lat, p.lon).map((x) => x.toFixed(2)).join(' ')).join('L')).join('');
  }
  const raySvg = (c, g, l) => (g.km === 0 && (l.poly || l.r || l.line) ? '' : `<path class="ray" style="${pvars(c)}" d="${arcD(g, l)}"/>`);
  function renderMarks() {
    const g = S.game;
    let html = '';
    if (g && S.review) {
      // Rückschau: alle Runden; eine gewählte Runde hervorgehoben (mit Entfernungen), die anderen blass
      const sel = S.review.sel;
      const order = g.history.map((h, i) => i).filter((i) => i !== sel).concat(sel == null ? [] : [sel]);
      html = order.map((i) => {
        const h = g.history[i], l = LM[h.landmark], on = sel === i;
        const res = h.results.filter((r) => !r.none).reverse();
        return `<g class="rv${sel != null && !on ? ' dim' : ''}">${areaSvg(l)}${res.map((r) => {
          return raySvg(player(r.player).color, r, l);
        }).join('')}${res.map((r) => pinSvg(player(r.player).color, r.lat, r.lon, 'small', on ? kmText(r.km) : '')).join('')}${targetSvg(l, String(h.number))}</g>`;
      }).join('');
    } else if (g && g.round.phase === 'revealed') {
      const l = lm();
      const res = g.round.results.filter((r) => !r.none).reverse(); // der Beste liegt oben
      html += areaSvg(l);
      html += res.map((r) => {
        return raySvg(player(r.player).color, r, l);
      }).join('');
      html += targetSvg(l);
      html += res.map((r) => pinSvg(player(r.player).color, r.lat, r.lon, r.place === 1 ? 'best' : '', kmText(r.km))).join('');
    } else if (g && S.pin) {
      const id = localCur();
      if (id !== null) html = pinSvg(player(id).color, S.pin.lat, S.pin.lon, 'drop');
    }
    $('marks').innerHTML = html;
    applyView();
  }

  /* ---------- Render ---------- */
  function render() {
    const inGame = S.screen === 'game' && !!S.game;
    $('setup').hidden = inGame;
    $('game').hidden = !inGame;
    $('topActions').hidden = !inGame;
    $('app').classList.toggle('in-game', inGame);
    if (inGame) renderGame(); else { $('goalLabel').innerHTML = ''; renderSetup(); }
  }

  function renderSetup() {
    const d = S.draft;
    const sig = d.cpu.slice(0, d.count).map((c) => c || 'h').join(',');
    if ($('names').dataset.sig !== sig) {
      $('names').dataset.sig = sig;
      const humans = d.cpu.slice(0, d.count).filter((c) => !c).length;
      $('names').innerHTML = COLORS.slice(0, d.count).map((c, i) => {
        const cpu = d.cpu[i];
        const canDel = d.count > L.MIN_PLAYERS && (cpu || humans > 1);
        return `<div class="name${cpu ? ' is-cpu' : ''}"><span class="tok" style="${pvars(i)}" aria-hidden="true">${cpu ? ROBOT : c.sym}</span><input id="name-${i}" data-i="${i}" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="${i < d.count - 1 ? 'next' : 'done'}" placeholder="${esc(defaultName(i))}" value="${esc(d.names[i] || '')}" aria-label="${esc(t(cpu ? 'setup.nameCpu' : 'setup.nameHuman', { n: i + 1, color: colorName(i) }))}">${cpu
          ? `<select data-cpu="${i}" aria-label="${esc(t('setup.cpuLevel', { color: colorName(i) }))}">${L.CPU_LEVELS.map((lv) => `<option value="${lv}"${cpu === lv ? ' selected' : ''}>${t('cpu.' + lv)}</option>`).join('')}</select>`
          : `<span class="who">${t('setup.human')}</span>`}<button type="button" class="del" data-del="${i}" ${canDel ? '' : 'disabled'} aria-label="${esc(t('setup.remove', { name: d.names[i] || defaultName(i) }))}">×</button></div>`;
      }).join('');
    }
    const full = d.count >= L.MAX_PLAYERS;
    $('addHuman').disabled = full;
    $('addCpu').disabled = full;
    const nCpu = d.cpu.slice(0, d.count).filter(Boolean).length;
    $('countNote').textContent = t('setup.count', { n: d.count, c: nCpu, full });
    const solo = d.count === 1;
    const MODES = [
      { id: 'points', title: t('mode.points'), icon: '🏆', text: t(solo ? 'mode.points.solo' : 'mode.points.text') },
      { id: 'km', title: t('mode.km'), icon: '📏', text: t(solo ? 'mode.km.solo' : 'mode.km.text') }
    ];
    // Umschalter Punkte | Kilometer; darunter nur die Ziele der gewählten Wertung
    const m = MODES.find((x) => x.id === d.mode);
    $('modePick').innerHTML = `<div class="seg wide mode-seg" role="radiogroup" aria-label="${esc(t('setup.scoring', null, 'Wertung'))}">${MODES.map((x) =>
      `<button type="button" role="radio" aria-checked="${x.id === d.mode}" class="${x.id === d.mode ? 'on' : ''}" data-mode="${x.id}"><span aria-hidden="true">${x.icon}</span> ${x.title}</button>`).join('')}</div>
      <div class="seg wide goal-seg" role="radiogroup" aria-label="${t(m.id === 'points' ? 'goal.aria' : 'limit.aria')}">${L.GOALS[m.id].map((v) => {
        const sel = d.goal[m.id] === v;
        return `<button type="button" role="radio" class="${sel ? 'on' : ''}" aria-checked="${sel}" data-mode="${m.id}" data-goal="${v}">${v ? num(v) + (m.id === 'km' ? '<small> km</small>' : '') : t('unlimited')}</button>`;
      }).join('')}</div>
      <p class="muted mode-t">${solo && !d.goal[m.id] ? m.text.replace(/\s[^.]*\?$/, '') : m.text}</p>`;
    // Kategorie-Kacheln zum An- und Abwählen (mindestens eine bleibt an)
    $('catPick').innerHTML = CATS.map((c) => {
      const on = d.categories.includes(c.id);
      return `<button type="button" class="catchip${on ? ' on' : ''}" data-cat="${c.id}" aria-pressed="${on}"><span class="cicon" aria-hidden="true">${c.icon}</span><span class="cname2">${esc(catName(c))}<small>${catCount(c.id)}</small></span></button>`;
    }).join('');
    const nPool = LM.filter((l, i) => l.cats.some((c) => d.categories.includes(c)) && inRegions(i, d.regions)).length;
    const short = d.mode === 'points' && d.goal.points && nPool * 3 < d.goal.points;
    $('catCount').textContent = !nPool ? t('cats.none') : short ? t('cats.short', { n: nPool, max: nPool * 3, goal: d.goal.points }) : nPool < 20 ? t('cats.few', { n: nPool }) : t('cats.n', { n: nPool });
    $('btnStart').disabled = !nPool;
    $('btnOnline').disabled = !nPool || solo;
    $('onlineNote').hidden = !solo;
    schedulePhotos();
    const allR = d.regions.length === L.REGIONS.length;
    $('regionSeg').innerHTML = `<button type="button" class="${allR ? 'on' : ''}" aria-pressed="${allR}" data-reg="all">${t('reg.all')}</button>` +
      L.REGIONS.map((r) => { const on = !allR && d.regions.includes(r); return `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" data-reg="${r}">${regName(r)}</button>`; }).join('');
    $('catAll').textContent = t(d.categories.length === ALL_CATS.length ? 'cats.one' : 'cats.all');
    $('timeSeg').innerHTML = L.TIMES.map((v) =>
      `<button type="button" role="radio" aria-checked="${v === d.time}" class="${v === d.time ? 'on' : ''}" data-time="${v}">${v ? t('secs', { n: v }) : t('unlimited')}</button>`).join('');
    $('timeNote').textContent = t(d.time ? (solo ? 'time.note.solo' : 'time.note.on') : solo ? 'time.note.offSolo' : 'time.note.off');
    if (!$('postcard').childElementCount) renderPostcard();
  }

  /* Deko rechts auf dem Startbildschirm: eine Postkarte mit Karte, Nadeln und Stern */
  function renderPostcard() {
    const tg = LM[MACHU];
    const [tx, ty] = project(tg.lat, tg.lon);
    const guesses = [[0, -8, -66], [1, -16.5, -70], [2, -4, -79]];
    const pins = guesses.map(([c, la, lo]) => pinSvg(c, la, lo)).join('');
    const rays = guesses.map(([c, la, lo]) => { const [x, y] = project(la, lo); return `<line class="ray" style="${pvars(c)}" x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"/>`; }).join('');
    $('postcard').innerHTML = `<div class="pc"><div class="pc-map"><svg viewBox="${tx - 45} ${ty - 40} 90 80"><rect class="sea" x="-5000" y="-5000" width="11000" height="11000"/><g class="land">${LAND}</g>${rays}${targetSvg(tg)}${pins}</svg></div><div class="pc-t"><span>${t('q.where')}</span><b>${esc(tg.name)}?</b></div></div>`;
    const s = $('postcard').querySelector('svg');
    s.querySelectorAll('.pinm').forEach((m) => m.setAttribute('transform', `translate(${m.dataset.x} ${m.dataset.y}) scale(0.16)`));
  }

  function goalText(o) {
    if (!o.goal) return t(o.mode === 'points' ? 'goal.pointsU' : 'goal.kmU');
    return o.mode === 'points' ? t('goal.points', { n: o.goal }) : t('goal.km', { n: num(o.goal) });
  }

  function renderGame() {
    const g = S.game;
    $('goalLabel').innerHTML = `<span class="gr">${t('top.round', { n: g.round.number })} · </span>` + goalText(g.options) + (g.options.time ? t('goal.time', { n: g.options.time }) : '');
    $('roundLabel').textContent = t('top.round', { n: g.round.number });
    const regs = g.options.regions || L.REGIONS;
    $('zoom').querySelector('[data-z="all"]').textContent = regs.length === L.REGIONS.length ? t('zoom.world') : regs.length === 1 ? regName(regs[0]) : t('zoom.overview');
    renderPlayers();
    renderTray();
    renderMarks();
    const c = localCur();
    $('map').classList.toggle('can-tap', c !== null && !isCpu(c));
    renderRoomBtn();
  }

  function renderPlayers() {
    const g = S.game, r = g.round;
    const cur = localCur();
    const km = g.options.mode === 'km';
    $('players').classList.toggle('many', g.players.length > 3);
    $('players').innerHTML = g.players.map((p) => {
      const done = r.phase === 'guessing' && r.guesses.some((x) => x.player === p.id);
      const res = r.phase === 'revealed' && !S.review ? r.results.find((x) => x.player === p.id) : null;
      const win = g.winners && g.winners.includes(p.id) && !soloLost(g);
      let tag = '';
      if (p.out && !(res && res.out)) tag = `<span class="tag out">${t('tag.out')}</span>`;
      else if (res && res.out) tag = `<span class="tag out">${t('tag.dropsOut')}</span>`;
      else if (res && !km) tag = `<span class="gain">${res.points ? '+' + res.points : '±0'}</span>`;
      else if (p.id === cur) tag = `<span class="now">${t(S.online ? 'tag.turnYou' : 'tag.turn')}</span>`;
      else if (done) tag = r.guesses.find((x) => x.player === p.id).none ? `<span class="tag out">${t('tag.timeUp')}</span>` : `<span class="tag done">${t('tag.done')}</span>`;
      else if (S.online && r.phase === 'guessing' && r.order.includes(p.id)) tag = seatAway(p.id) ? `<span class="tag out">${t('tag.away')}</span>` : `<span class="tag">${t('tag.guessing')}</span>`;
      // Balken: Anteil am Ziel/Limit; unbegrenzt: im Vergleich zum Spitzenreiter
      const val = km ? p.km : p.score;
      const full = g.options.goal || Math.max(1, ...g.players.map((x) => (km ? x.km : x.score)));
      const score = `<span class="ps">${km ? `${num(p.km)}<small> km</small>` : `${p.score}<small>${g.options.goal ? ' / ' + g.options.goal : ' ' + t('pts')}</small>`}</span><span class="meter${km ? '' : ' pts'}"><i style="width:${Math.min(100, (val / full) * 100).toFixed(1)}%"></i></span>`;
      const over = km && g.options.goal && p.km > g.options.goal;
      return `<li class="pl${p.id === cur ? ' cur' : ''}${p.out ? ' is-out' : ''}${win ? ' win' : ''}${over ? ' over' : ''}" style="${pvars(p.color)}"><span class="tok" aria-hidden="true">${p.cpu ? ROBOT : pal(p.color).sym}</span><span class="pnt"><span class="pn">${esc(pn(p))}</span>${tag}</span><span class="pscore">${score}</span></li>`;
    }).join('');
    // passt die Leiste nicht auf den Bildschirm (Handy): den Spieler am Zug ins Bild rücken
    const box = $('players'), now = box.querySelector('.pl.cur');
    if (now && box.scrollWidth > box.clientWidth) box.scrollLeft = now.offsetLeft - box.offsetLeft - (box.clientWidth - now.offsetWidth) / 2;
  }

  /* Extremorte werden als Rätsel gefragt („Wo ist … der höchste Berg der Erde?“), der Name kommt erst beim Auflösen.
     Nur wenn eine Rätsel-Kategorie (Extremorte, Schauplätze der Geschichte, Superlativ-Städte, Tiere und Pflanzen, Wo Tiere das Sagen haben, Ursprung, Ureinwohner, Filmschauplätze, Erfindungen) mitspielt, zu der der Ort gehört;
     sonst heißt Mount Everest einfach Mount Everest. */
  const RIDDLE = new Set(CATS.filter((c) => c.riddle).map((c) => c.id));
  const qOf = (l) => (l.q && S.game && l.cats.some((c) => RIDDLE.has(c) && S.game.options.categories.includes(c)) ? l.q : null);
  /* „ask“: So wird nach dem Ort gefragt, wenn sein Name Stadt oder Land verraten würde (voller Name erst beim Auflösen).
     Beschreibungen („das Opernhaus mit …“) beginnen klein, Namen („Imam-Moschee“) groß. */
  const descOf = (l) => qOf(l) || (l.ask && /^\p{Ll}/u.test(l.ask) ? l.ask : null);
  const askOf = (l) => qOf(l) || l.ask || l.name;
  const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function questionHtml(revealed) {
    const l = lm(), q = descOf(l), ask = askOf(l);
    return revealed
      ? `<button type="button" class="q revealed" data-learn="${l.id}" aria-label="${esc(t('q.learnAria', { name: l.name }))}">${photoHtml(l, 'qimg')}<span class="qtx"><span class="qk">${q ? esc(cap1(q)) : t('q.solved', { n: S.game.round.number })}</span><span class="qn${l.name.split(/[\s-]+/).some((w) => w.length > 13) ? ' ln' : ''}${l.name.length > 32 ? ' xn' : ''}">${flagHtml(l.iso, 'qf')}<span>${esc(l.name)}</span></span><span class="qp">${esc(where(l))}</span><span class="qlearn">${t('q.learn')}</span></span></button>`
      : `<button type="button" class="q" id="btnIntro" aria-label="${esc(t('q.showAria', { name: ask }))}">${photoHtml(l, 'qimg')}<span class="qtx"><span class="qk">${t('q.where')}</span><span class="qn${q ? ' long' : ''}"><span>${esc(ask)}<span class="qm">?</span></span></span></span></button>`;
  }

  function renderTray() {
    const g = S.game, r = g.round;
    let html = '';
    if (S.review) {
      const sel = S.review.sel;
      html = `<div class="q rq"><span class="qtx"><span class="qk">${t('rv.title', { n: g.history.length })}</span><span class="qn">${sel == null ? t('rv.all') : esc(LM[g.history[sel].landmark].name)}</span>${sel == null ? `<span class="qp">${t('rv.hint')}</span>` : `<span class="qp">${esc(where(LM[g.history[sel].landmark]))}</span><button type="button" class="qlearn" data-learn="${g.history[sel].landmark}">${t('q.learn')}</button>`}</span></div>
        <ol class="rounds">${g.history.map((h, i) => {
          const best = h.results.filter((x) => x.place === 1 && !x.none);
          const who = best.length ? (L.isSolo(g) ? '' : `${best.map((x) => esc(pn(player(x.player)))).join(', ')} · `) + kmText(best[0].km) : t('noguess');
          return `<li><button type="button" class="rv-b${sel === i ? ' on' : ''}" data-rv="${i}"><span class="rv-n">${h.number}</span><span class="rv-t"><b>${esc(LM[h.landmark].name)}</b><small>${who}</small></span></button></li>`;
        }).join('')}</ol>
        <div class="acts">${sel == null ? '' : `<button type="button" class="btn" id="btnRvAll">${t('rv.allRounds')}</button>`}<button type="button" class="btn primary big" id="btnRvDone">${t('rv.done')}</button></div>`;
      $('tray').innerHTML = html;
      const on = $('tray').querySelector('.rv-b.on');
      if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      return;
    }
    if (r.phase === 'guessing' && localCur() === null) {
      // online: dieses Gerät hat getippt, die anderen noch nicht
      const wait = L.pending(g);
      const seated = S.online && S.online.doc && S.online.doc.seats.includes(S.online.me);
      const gone = S.online ? wait.filter((id) => seatAway(id)) : [];
      html = seated || !S.online
        ? `${questionHtml(false)}
        <div class="turn wait"><span class="tok" aria-hidden="true">⏳</span><div><div class="who-t">${t('wait.title')}</div><div class="hint">${wait.length ? esc(t('wait.missing', { names: names(wait) })) : t('wait.moment')}${gone.length ? ' ' + esc(t('wait.away', { names: names(gone), n: gone.length })) : ''}</div></div></div>
        <div class="acts"><span class="muted left">${wait.length ? t('wait.left', { n: wait.length }) : ''}</span></div>`
        : `${questionHtml(false)}
        <div class="turn wait"><span class="tok" aria-hidden="true">👀</span><div><div class="who-t">${t('watch.title')}</div><div class="hint">${t('watch.hint')}</div></div></div>
        <div class="acts"><button type="button" class="btn primary big" id="btnPickSeat">${t('watch.pick')}</button></div>`;
    } else if (r.phase === 'guessing') {
      const id = localCur();
      const p = player(id);
      const cpu = !!p.cpu;
      const left = L.pending(g).length;
      html = `${questionHtml(false)}
        <div class="turn" style="${pvars(p.color)}" id="turn"><span class="tok" aria-hidden="true">${cpu ? ROBOT : pal(p.color).sym}</span><div><div class="who-t">${esc(pn(p))}${S.online && seatOf(id) !== S.online.me ? `<small class="for"> – ${t(seatGone(id) ? 'turn.away' : 'turn.noSeat')}</small>` : ''}</div>${!cpu && g.options.time ? '<div class="timer" id="timer"><i></i><b></b></div>' : ''}<div class="hint">${t(cpu ? 'turn.cpu' : S.pin ? 'turn.move' : 'turn.tap')}</div></div></div>
        <div class="acts">${cpu ? '' : `<button type="button" class="btn primary big${S.pin ? ' ready' : ''}" id="btnGuess" style="${pvars(p.color)}" ${S.pin ? '' : 'disabled'}>${t('turn.submit')}</button>`}<span class="muted left">${left > 1 ? t('wait.left', { n: left }) : L.isSolo(g) ? '' : t('turn.last')}</span></div>`;
    } else {
      const km = g.options.mode === 'km';
      const rows = r.results.map((x) => {
        const p = player(x.player);
        const gain = km
          ? `${Math.round(x.km) > L.KM_CAP ? `<span class="tag cap" title="${esc(t('maxTitle', { n: num(L.KM_CAP) }))}">${t('max')}</span>` : ''}${x.out ? `<span class="tag out">${t('tag.out')}</span>` : ''}`
          : `<span class="gain">${x.points ? '+' + x.points : '±0'}</span>`;
        return `<li class="rc${x.place === 1 ? ' first' : ''}" style="${pvars(p.color)}">${L.isSolo(g) ? '' : `<span class="place">${x.place}.</span>`}<span class="tok" aria-hidden="true">${p.cpu ? ROBOT : pal(p.color).sym}</span><span class="rn">${esc(pn(p))}</span><span class="rkm">${x.none ? t('noguess') : kmText(x.km)}</span>${gain}</li>`;
      }).join('');
      html = `${questionHtml(true)}<ol class="res">${rows}</ol>
        <div class="acts">${g.winners ? `<button type="button" class="btn primary big" id="btnResult">${t('res.result')}</button>` : `<button type="button" class="btn primary big" id="btnNext">${t('res.next')}</button>${g.options.goal ? '' : `<button type="button" class="btn" id="btnFinish">${t('res.finish')}</button>`}`}</div>`;
    }
    $('tray').innerHTML = html;
  }

  /* ---------- Spielablauf ---------- */
  function startGame() {
    const d = S.draft;
    const players = COLORS.slice(0, d.count).map((c, i) => {
      const p = { name: (d.names[i] || '').trim() || defaultName(i, d.cpu[i]), color: i };
      if (d.cpu[i]) p.cpu = d.cpu[i];
      return p;
    });
    newGameFrom(players, { mode: d.mode, goal: d.goal[d.mode], categories: d.categories, regions: d.regions, time: d.time });
  }
  function newGameFrom(players, options) {
    S.rejoin = null;
    forgetTimer();
    S.review = null;
    S.gen++;
    stopTimer();
    S.timerFor = null;
    S.handover = false;
    $('handover').hidden = true; $('game').classList.remove('ho');
    S.game = L.newGame(LM, { players, options });
    S.screen = 'game';
    S.pin = null;
    S.endShown = false;
    save();
    render();
    requestAnimationFrame(() => { setView(fitHome()); showIntro(); });
  }

  /* ---------- Zeit pro Tipp ----------
     Bei Zeitlimit kommt vor jedem menschlichen Zug ein „Los!“-Schirm (das iPad weitergeben,
     die Karte ist solange verdeckt). Die Uhr läuft ab „Los!“. Abgelaufen: Nadel gesetzt = Tipp abgeben,
     sonst „kein Tipp“. */
  function stopTimer() { clearInterval(S.timerT); S.timerEnd = 0; S.timerLeft = 0; }
  const TIMER_STORE = 'woist.timer';
  const turnKey = () => (S.online && S.online.doc ? `${S.online.doc.gid}:${S.game.round.number}:${localCur()}` : `${S.game.round.number}:${S.game.round.guesses.length}:${S.game.round.landmark}`);
  function forgetTimer() { try { localStorage.removeItem(TIMER_STORE); } catch (e) { /* privat */ } }
  function keepTimer(key, left) { try { localStorage.setItem(TIMER_STORE, JSON.stringify({ key, left: Math.round(left) })); } catch (e) { /* privat / voll */ } }
  /* Restzeit dieses Zugs (nach dem Neuladen nicht wieder die volle Zeit) */
  function timeLeftFor(key) {
    const full = S.game.options.time * 1000;
    try { const t = JSON.parse(localStorage.getItem(TIMER_STORE) || 'null'); if (t && t.key === key && t.left >= 0 && t.left < full) return Math.max(1000, t.left); } catch (e) { /* egal */ }
    return full;
  }
  /* Regeln, „Neues Spiel?“ oder „Mehr erfahren“ offen: Uhr steht (nur auf einem Gerät; online warten die anderen) */
  function pauseTimer() { if (!S.online && S.timerEnd) { const left = Math.max(1, S.timerEnd - performance.now()); clearInterval(S.timerT); S.timerEnd = 0; S.timerLeft = left; } }
  function resumeTimer() { if (!S.online && !S.intro && S.timerLeft && ![...document.querySelectorAll('.overlay')].some((x) => !x.hidden)) { const left = S.timerLeft; S.timerLeft = 0; runTimer(left); } }
  function showHandover() {
    const id = L.currentPlayerId(S.game);
    const p = player(id);
    $('handover').innerHTML = `<div class="ho-card" style="${pvars(p.color)}"><span class="tok" aria-hidden="true">${pal(p.color).sym}</span><b>${esc(t('ho.turn', { name: pn(p) }))}</b><span>${t('ho.secs', { n: Math.ceil(timeLeftFor(turnKey()) / 1000) })}</span><button type="button" class="btn primary big" id="btnGo">${t('ho.go')}</button></div>`;
    $('handover').hidden = false;
    $('game').classList.add('ho');
    S.handover = true;
  }
  function startTurn() {
    if (!S.handover) return;
    S.handover = false;
    $('handover').hidden = true;
    $('game').classList.remove('ho');
    lock();
    stopTimer();
    S.timerFor = S.game.round.number + ':' + S.game.round.guesses.length;
    runTimer(timeLeftFor(turnKey()));
  }
  function runTimer(ms) {
    clearInterval(S.timerT);
    S.timerEnd = performance.now() + ms;
    const key = turnKey();
    let saved = 0;
    const tick = () => {
      const left = Math.max(0, S.timerEnd - performance.now());
      if (performance.now() - saved > 500) { saved = performance.now(); keepTimer(key, left); }
      const tm = $('timer');
      if (tm) {
        tm.querySelector('b').textContent = `${Math.ceil(left / 1000)} s`;
        tm.querySelector('i').style.width = `${(left / (S.game.options.time * 1000)) * 100}%`;
        tm.classList.toggle('hurry', left < 5000);
      }
      if (left <= 0) timeUp();
    };
    tick();
    S.timerT = setInterval(tick, 100);
  }
  function timeUp() {
    stopTimer();
    if (!S.game || S.game.round.phase !== 'guessing') return;
    if (S.online) { const id = localCur(); if (id !== null) { const pin = S.pin; S.pin = null; onlineGuess(id, pin); } return; }
    if (S.pin) { S.lockUntil = 0; confirmGuess(); return; }
    const who = pn(player(L.currentPlayerId(S.game)));
    S.game = L.skipGuess(S.game);
    toast(t('toast.timeUp', { name: who }));
    advance();
  }

  function confirmGuess() {
    if (!S.pin || locked()) return;
    lock();
    stopTimer();
    if (S.online) { const id = localCur(), pin = S.pin; S.pin = null; if (id !== null) onlineGuess(id, pin); return; }
    S.game = L.placeGuess(S.game, S.pin.lat, S.pin.lon);
    S.pin = null;
    advance();
  }

  /* Nach jedem Tipp: nächster Spieler (Karte wieder auf Welt, damit niemand etwas abliest) oder auflösen */
  function advance() {
    if (L.allGuessed(S.game)) { revealRound(); return; }
    save();
    renderGame();
    animateView(fitHome(), 350);
    const id = L.currentPlayerId(S.game);
    say(t('say.turn', { name: pn(player(id)) }));
    const turn = $('turn');
    if (turn && motion()) { turn.classList.remove('pulse'); void turn.offsetWidth; turn.classList.add('pulse'); }
    afterChange();
  }

  /* Ausschnitt beim Auflösen: Ziel und Tipps; liegt jemand ganz weit daneben, während andere nah dran sind,
     bleibt der Ausschnitt bei den Nahen (die Linie zum fernen Tipp führt aus dem Bild) */
  const revealPts = () => {
    const l = lm(), res = S.game.round.results.filter((r) => !r.none);
    const near = res.some((r) => r.km < 800) ? res.filter((r) => r.km < 3000) : res;
    return [project(l.lat, l.lon)].concat(near.map((r) => project(r.lat, r.lon)));
  };
  function revealRound() {
    if (S.intro) { S.intro = false; $('intro').hidden = true; } // Zeit abgelaufen, während die Bildkarte noch einmal offen war
    S.game = L.reveal(S.game, LM);
    save();
    showReveal();
  }
  function showReveal() {
    renderGame();
    const l = lm();
    animateView(viewFor(revealPts()), 900);
    const best = S.game.round.results.filter((r) => r.place === 1).map((r) => r.player);
    const solo = L.isSolo(S.game) && S.game.round.results[0];
    say(solo ? t('say.revealSolo', { place: l.name, where: where(l), km: solo.none ? t('noguess') : kmText(solo.km) }).replace(/!\.$/, '!') : t('say.reveal', { place: l.name, where: where(l), names: names(best) }));
    if (S.game.winners) {
      const gen = S.gen;
      setTimeout(() => { if (gen === S.gen && S.game && S.game.winners) openEnd(); }, 2200);
    }
  }

  function nextRound() {
    if (locked()) return;
    lock();
    if (S.online) { onlineNextRound(); return; }
    S.game = L.startRound(S.game, LM);
    S.pin = null;
    save();
    renderGame();
    animateView(fitHome(), 450);
    showIntro();
  }

  /* ---------- Karte der Sehenswürdigkeit (zu Rundenbeginn; bleibt liegen, bis jemand tippt) ---------- */
  // Fotos kommen von Wikimedia; lädt eins nicht (offline), verschwindet der Rahmen
  const photoHtml = (l, cls = '') => (l.photo ? `<img class="${cls}" src="${esc(l.photo.src)}"${l.photo.pos ? ` style="object-position:${esc(l.photo.pos)}"` : ''} alt="" draggable="false" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('.ic-photo') ? this.closest('.ic-photo').remove() : this.remove()">` : '');
  function introHtml() {
    const l = lm();
    return `<div class="ic-card${l.photo ? '' : ' no-photo'}">${l.photo ? `<div class="ic-photo">${photoHtml(l)}</div>` : ''}<div class="ic-t"><span>${t('intro.round', { n: S.game.round.number })}</span><b${descOf(l) ? ' class="long"' : ''}>${esc(askOf(l))}?</b></div><span class="ic-go">${t('intro.go')}</span></div>`;
  }
  function showIntro() {
    const l = lm();
    const el = $('intro');
    el.innerHTML = introHtml();
    el.hidden = false;
    S.intro = true;
    // Foto der nächsten Runde schon mal laden
    const next = S.game.deck[0] != null && LM[S.game.deck[0]];
    if (next && next.photo) new Image().src = next.photo.src;
    // Die Uhr startet erst nach der Karte („Los!“); wer die Karte mitten im Zug noch mal öffnet, dem läuft sie weiter
    if (!S.timerEnd) clearTimeout(S.cpuT);
  }
  function hideIntro() {
    if (!S.intro) return;
    S.intro = false;
    $('intro').hidden = true;
    lock();
    if (S.timerLeft) { const left = S.timerLeft; S.timerLeft = 0; runTimer(left); return; }
    zoomTip();
    afterChange();
  }
  /* Auf dem Handy ist die Weltkarte klein: einmal sagen, dass man hineinzoomen kann */
  function zoomTip() {
    if (rect().width > 620) return;
    try { if (localStorage.getItem('woist.zoomtip')) return; localStorage.setItem('woist.zoomtip', '1'); } catch (e) { return; }
    toast(t('toast.zoom'));
  }

  /* Computer am Zug: kurz „überlegen“, dann tippen */
  function afterChange() {
    clearTimeout(S.cpuT);
    const g = S.game;
    if (S.online) { onlineAfterChange(); return; }
    if (!g || S.intro || S.screen !== 'game' || g.round.phase !== 'guessing') return;
    const id = L.currentPlayerId(g);
    if (!isCpu(id)) {
      const key = g.round.number + ':' + g.round.guesses.length;
      if (g.options.time && !S.timerEnd && S.timerFor !== key) {
        // allein gibt es niemanden, dem man das Gerät weitergibt: die Uhr läuft gleich los
        if (L.isSolo(g)) { S.handover = true; startTurn(); } else showHandover();
      }
      return;
    }
    const gen = S.gen;
    S.cpuT = setTimeout(() => {
      if (gen !== S.gen || S.game !== g) return;
      const p = L.cpuGuess(S.game, LM);
      S.game = L.placeGuess(S.game, p.lat, p.lon);
      advance();
    }, CPU_MS);
  }

  const outRound = (g, id) => (g.history.find((h) => h.results.some((r) => r.player === id && r.out)) || {}).number || '?';
  /* Allein mit Kilometer-Limit endet das Spiel, wenn das Limit überschritten ist */
  const soloLost = (g) => L.isSolo(g) && g.players[0].out;
  function soloEnd(g) {
    const p = g.players[0], km = g.options.mode === 'km', done = !km && g.options.goal && p.score >= g.options.goal;
    const hits = g.history.map((h) => h.results[0]).filter((r) => !r.none);
    const stat = [g.exhausted ? t('end.note', { n: g.history.length }) : '', p.out ? t('end.soloRounds', { n: g.history.length - 1 }) : '',
      hits.length ? t('end.soloAvg', { km: num(hits.reduce((a, r) => a + r.km, 0) / hits.length), best: kmText(Math.min(...hits.map((r) => r.km))) }) : ''];
    $('endTitle').textContent = t(p.out ? 'end.soloOver' : done ? 'end.soloGoal' : 'end.soloEnd');
    $('endNote').textContent = stat.filter(Boolean).join(' ').replace(/!\./g, '!');
    $('endNote').hidden = !$('endNote').textContent;
    $('final').innerHTML = `<li style="${pvars(p.color)}" class="${done ? 'win' : ''}"><span class="tok" aria-hidden="true">${pal(p.color).sym}</span><span class="rn">${esc(pn(p))}</span><span class="rkm">${km ? `${num(p.km)} km` : t('end.points', { n: p.score })} · ${t('end.rounds', { n: g.history.length })}</span></li>`;
  }
  function openEnd() {
    S.endShown = true;
    fillEnd();
    openDialog('end');
  }
  function fillEnd() {
    const g = S.game;
    const w = g.winners;
    $('btnEndSetup').textContent = t(S.online ? 'end.leave' : 'end.new');
    if (L.isSolo(g)) { soloEnd(g); return; }
    $('endTitle').textContent = t(w.length > 1 ? 'end.wins' : 'end.win', { names: names(w) });
    $('endNote').hidden = !g.exhausted;
    $('endNote').textContent = t('end.note', { n: g.history.length });
    const km = g.options.mode === 'km';
    const st = L.standings(g);
    const same = (a, b) => (km ? a.out === b.out && a.km === b.km && (!a.out || outRound(g, a.id) === outRound(g, b.id)) : a.score === b.score);
    const place = [];
    st.forEach((p, i) => { place[i] = i > 0 && same(st[i - 1], p) ? place[i - 1] : i + 1; });
    $('final').innerHTML = st.map((p, i) => `<li style="${pvars(p.color)}" class="${w.includes(p.id) ? 'win' : ''}"><span class="place">${place[i]}.</span><span class="tok" aria-hidden="true">${p.cpu ? ROBOT : pal(p.color).sym}</span><span class="rn">${esc(pn(p))}</span><span class="rkm">${km ? `${num(p.km)} km${p.out && !w.includes(p.id) ? ` · ${t('end.outIn', { n: outRound(g, p.id) })}` : ''}` : t('end.points', { n: p.score })}</span></li>`).join('');
  }

  /* ---------- Rückschau am Spielende: alle Tipps und Lösungen aller Runden ---------- */
  function reviewPoints(hs) {
    return hs.flatMap((h) => { const l = LM[h.landmark]; return [project(l.lat, l.lon)].concat(h.results.filter((r) => !r.none).map((r) => project(r.lat, r.lon))); });
  }
  function openReview(sel = null) {
    closeDialog($('end'));
    S.review = { sel };
    renderGame();
    const hs = sel == null ? S.game.history : [S.game.history[sel]];
    const v = viewFor(reviewPoints(hs)), home = fitHome();
    animateView(v.w >= home.w ? home : v, 700);
  }
  function closeReview() {
    S.review = null;
    renderGame();
    openEnd();
  }

  function backToSetup() {
    if (S.online) { leaveOnline(); return; }
    S.review = null;
    S.gen++;
    clearTimeout(S.cpuT);
    stopTimer();
    S.handover = false;
    $('handover').hidden = true; $('game').classList.remove('ho');
    S.game = null;
    S.pin = null;
    S.screen = 'setup';
    save();
    render();
  }

  /* ---------- Online-Spiel (Firebase, siehe online.js) ----------
     Im Raum liegt { v, gid, host, game, seats }: seats[i] = Kennung des Geräts, das für Spieler i tippt (oder null).
     Alle tippen gleichzeitig auf ihrem eigenen Gerät; wer den letzten Tipp abgibt, deckt im selben Schritt auf. */
  const OL = window.WoIstOnline;
  const ONLINE_V = 1; // bei inkompatiblen Änderungen hochzählen
  const CID = /^[a-z0-9]{12}$/;
  const rid = () => Math.random().toString(36).slice(2, 10);

  function toast(text, error) {
    const el = $('toast');
    el.setAttribute('role', error ? 'alert' : 'status');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(S.toastT);
    S.toastT = setTimeout(() => { el.hidden = true; }, 4200);
  }

  /* Was von anderen Geräten kommt, wird geprüft, bevor es angezeigt wird */
  function cleanDoc(d) {
    if (!d || d.v !== ONLINE_V || typeof d.gid !== 'string' || !CID.test(d.host || '') || !L.isValidState(d.game, LM)) return null;
    const g = d.game, n = g.players.length;
    if (!Array.isArray(d.seats) || d.seats.length !== n) return null;
    if (g.round.phase === 'revealed' && !g.round.results.every((x) => x && Number.isInteger(x.player) && x.player >= 0 && x.player < n && typeof x.km === 'number')) return null;
    if (!g.history.every((h) => LM[h.landmark] && Array.isArray(h.results) && h.results.every((x) => x && player0(g, x.player) && (x.none || (typeof x.lat === 'number' && typeof x.lon === 'number'))))) return null;
    g.players.forEach((p, i) => { p.name = String(p.name).trim().slice(0, 14) || defaultName(i, p.cpu); });
    const seats = d.seats.map((x, i) => (typeof x === 'string' && CID.test(x) && !g.players[i].cpu ? x : null));
    return { v: d.v, seq: d.seq, gid: d.gid.slice(0, 20), host: d.host, game: g, seats, by: typeof d.by === 'string' && CID.test(d.by) ? d.by : null };
  }
  const player0 = (g, id) => Number.isInteger(id) && id >= 0 && id < g.players.length;

  /* Änderung am Raum: fn bekommt den neuesten Stand und gibt den neuen zurück (oder null = nichts tun) */
  function act(fn) {
    const o = S.online;
    if (!o || !o.room) return Promise.resolve(null);
    return o.room.act(null, (raw) => { const d = cleanDoc(raw); if (!d) return null; const nd = fn(d); return nd ? { ...nd, v: ONLINE_V, by: o.me } : null; })
      .catch(() => { if (S.online === o) toast(t('online.failed'), true); return null; });
  }

  function onlineGuess(id, pin) {
    const num = S.game.round.number, gid = S.online.doc.gid;
    // sofort selbst anzeigen (nächste eigene Farbe oder „warten“), der Raum bestätigt gleich
    try { S.game = pin ? L.placeGuess(S.game, pin.lat, pin.lon, id) : L.skipGuess(S.game, id); } catch (e) { return; }
    if (!pin) toast(t('toast.timeUp', { name: pn(player(id)) }));
    S.timerFor = null;
    renderGame();
    animateView(fitHome(), 350);
    afterChange();
    let late = false;
    const who = pn(player(id));
    act((d) => {
      let g = d.game;
      late = d.gid === gid && (g.round.number !== num || !L.pending(g).includes(id));
      if (d.gid !== gid || g.round.number !== num || !L.pending(g).includes(id)) return null;
      g = pin ? L.placeGuess(g, pin.lat, pin.lon, id) : L.skipGuess(g, id);
      if (L.allGuessed(g)) g = L.reveal(g, LM);
      return { ...d, game: g };
    }).then((res) => { if (!res && late && pin) toast(t('online.late', { name: who }), true); });
  }
  function onlineCpu(num, gid) {
    act((d) => {
      let g = d.game;
      if (d.gid !== gid || g.round.number !== num || g.round.phase !== 'guessing') return null;
      const cpus = L.pending(g).filter((id) => g.players[id].cpu);
      if (!cpus.length) return null;
      cpus.forEach((id) => { const p = L.cpuGuess(g, LM, null, id); g = L.placeGuess(g, p.lat, p.lon, id); });
      if (L.allGuessed(g)) g = L.reveal(g, LM);
      return { ...d, game: g };
    });
  }
  function onlineAfterChange() {
    const g = S.game, o = S.online;
    if (!g || !o || !o.doc || S.screen !== 'game' || g.round.phase !== 'guessing' || g.winners) return;
    // Computer tippen über den Gastgeber (auch während dort noch die Bildkarte offen ist)
    if (amLeader() && L.pending(g).some(isCpu)) {
      const num = g.round.number, gid = o.doc.gid;
      S.cpuT = setTimeout(() => { if (S.online === o) onlineCpu(num, gid); }, CPU_MS * 1.5);
    }
    // Die Uhr startet, wenn die Bildkarte zu ist – spätestens aber nach ein paar Sekunden (sonst hält ein Gerät alle auf)
    if (S.intro && !S.introGrace) return;
    const id = localCur();
    if (id !== null && g.options.time && !S.timerEnd) {
      const key = `${o.doc.gid}:${g.round.number}:${id}`;
      if (S.timerFor !== key) { S.timerFor = key; runTimer(timeLeftFor(turnKey())); }
    }
  }
  function onlineNextRound() {
    const num = S.game.round.number, gid = S.online.doc.gid;
    act((d) => (d.gid !== gid || d.game.round.number !== num || d.game.round.phase !== 'revealed' || d.game.winners ? null : { ...d, game: L.startRound(d.game, LM) }));
  }
  function onlineFinish() {
    const gid = S.online.doc.gid;
    act((d) => (d.gid !== gid || d.game.winners ? null : { ...d, game: L.finish(d.game) }));
  }
  function onlineRematch() {
    const gid = S.online.doc.gid;
    act((d) => {
      if (d.gid !== gid) return null;
      const g = d.game;
      return { ...d, gid: rid(), game: L.newGame(LM, { players: g.players.map((p) => ({ name: p.name, color: p.color, cpu: p.cpu })), options: g.options }) };
    });
  }

  /* Neuer Stand aus dem Raum (auch der eigene) */
  function onDoc(raw) {
    const o = S.online;
    if (raw === null) { toast(t('online.gone'), true); leaveOnline(); return; }
    const d = cleanDoc(raw);
    if (!d) {
      if (!o.bad) { o.bad = true; toast(t('online.bad'), true); }
      return;
    }
    o.bad = false;
    const prevDoc = o.doc, prev = S.game;
    o.doc = d;
    watchSeats();
    const g = d.game;
    S.game = g;
    if (!$('room').hidden) renderSeats();
    const firstShow = S.screen !== 'game' || !prevDoc || !prev;
    if (firstShow || prevDoc.gid !== d.gid || prev.round.number !== g.round.number) {
      // neues Spiel oder neue Runde
      clearTimeout(S.cpuT);
      clearTimeout(S.graceT);
      S.introGrace = false;
      if (g.options.time) S.graceT = setTimeout(() => { if (S.online === o) { S.introGrace = true; afterChange(); } }, 6000);
      if (!firstShow && d.by && d.by !== o.me && !g.winners) toast(t(prevDoc.gid !== d.gid ? 'online.newGame' : 'online.nextRound', { name: byName(d) }));
      stopTimer();
      S.timerFor = null;
      S.pin = null;
      S.review = null;
      if (!firstShow && prevDoc.gid !== d.gid) { S.endShown = false; $('end').hidden = true; }
      S.screen = 'game';
      S.gen++;
      render();
      requestAnimationFrame(() => {
        if (S.online !== o) return;
        if (g.round.phase === 'revealed') {
          setView(viewFor(revealPts()));
          if (g.winners && !S.endShown) openEnd();
          return;
        }
        if (firstShow) setView(fitHome()); else animateView(fitHome(), 450);
        if (g.winners) { if (!S.endShown) openEnd(); return; }
        showIntro();
        afterChange();
      });
      return;
    }
    if (prev.round.phase === 'guessing' && g.round.phase === 'revealed') {
      // aufgedeckt (hat das letzte Gerät erledigt)
      clearTimeout(S.cpuT);
      stopTimer();
      S.pin = null;
      if (S.intro) { S.intro = false; $('intro').hidden = true; }
      showReveal();
      return;
    }
    if (!prev.winners && g.winners) { if (d.by && d.by !== o.me && g.ended && !g.exhausted) toast(t('online.ended', { name: byName(d) })); renderGame(); if (!S.endShown) openEnd(); return; }
    if (S.pin && S.pinFor !== localCur()) S.pin = null; // Farbe wurde abgegeben oder übernommen
    renderGame();
    afterChange();
  }

  /* Wer (welches Gerät) zuletzt etwas geändert hat, als Spielername(n) */
  function byName(d) {
    const ids = d.seats.map((x, i) => (x === d.by ? i : -1)).filter((i) => i >= 0);
    return ids.length ? names(ids) : t('online.someone');
  }

  async function createOnline() {
    const d = S.draft;
    if (d.count < 2) return; // online braucht mindestens zwei
    const players = COLORS.slice(0, d.count).map((c, i) => {
      const p = { name: (d.names[i] || '').trim() || defaultName(i, d.cpu[i]), color: i };
      if (d.cpu[i]) p.cpu = d.cpu[i];
      return p;
    });
    const me = OL.clientId();
    const game = L.newGame(LM, { players, options: { mode: d.mode, goal: d.goal[d.mode], categories: d.categories, regions: d.regions, time: d.time } });
    const seats = players.map(() => null);
    seats[players.findIndex((p) => !p.cpu)] = me; // der Gastgeber spielt die erste Farbe
    $('btnOnline').disabled = true;
    try {
      const res = await OL.create({ v: ONLINE_V, gid: rid(), host: me, game, seats });
      await enterOnline(res.code, true);
    } catch (e) {
      toast(t('online.createFail'), true);
    } finally { $('btnOnline').disabled = false; }
  }

  async function joinOnline(code, showRoom = true) {
    code = OL.normCode(code);
    if (!OL.validCode(code)) { toast(t('online.codeBad'), true); return; }
    await enterOnline(code, showRoom);
  }

  async function enterOnline(code, showRoom) {
    if (S.online) leaveOnline(true);
    const o = { code, me: OL.clientId(), doc: null, room: null, present: {}, conn: true };
    S.online = o;
    schedulePhotos(2500);
    try {
      const room = await OL.join(code, {
        onDoc: (raw) => { if (S.online === o) onDoc(raw); },
        onConn: (on) => { if (S.online === o) { o.conn = on; renderRoomBtn(); } },
        onPresence: (p) => {
          if (S.online !== o) return;
          o.present = p || {};
          watchSeats();
          renderRoomBtn();
          if (!$('room').hidden) renderSeats();
          if (o.doc && S.screen === 'game' && !S.review) { renderGame(); afterChange(); }
        },
        onError: () => { if (S.online === o) { toast(t('online.lost'), true); leaveOnline(); } }
      });
      if (S.online !== o) { room.leave(); return; }
      o.room = room;
      S.rejoin = null;
    } catch (e) {
      if (S.online === o) S.online = null;
      const missing = e && e.message === 'Raum nicht gefunden';
      // Code behalten: beim nächsten Netz oder Neuladen geht es zurück in den Raum
      // läuft hier ein eigenes Spiel, bleibt es das, was nach dem Neuladen wiederkommt
      S.rejoin = missing || S.game ? null : code;
      $('joinCode').value = missing ? '' : code;
      toast(missing ? t('online.noRoom', { code }) : t('online.noConn', { code }) + (S.rejoin ? t('online.willRejoin') : ''), true);
      save();
      render();
      if (S.game && S.screen === 'game') resumeLocal();
      return;
    }
    save();
    afterChange();
    if (showRoom) openRoom();
  }

  /* merkt sich, seit wann ein Gerät mit Platz fehlt, und zeichnet nach der Wartezeit neu */
  function watchSeats() {
    const o = S.online;
    if (!o || !o.doc) return;
    o.goneAt = o.goneAt || {};
    const here = o.present || {};
    o.doc.seats.forEach((s) => {
      if (!s || s === o.me) return;
      if (here[s]) { delete o.goneAt[s]; return; }
      if (o.goneAt[s] != null) return;
      o.goneAt[s] = performance.now();
      setTimeout(() => { if (S.online === o && o.doc && S.screen === 'game' && !S.review) { renderGame(); afterChange(); } }, TAKEOVER_MS + 200);
    });
  }

  function leaveOnline(silent) {
    const o = S.online;
    if (!o) return;
    if (o.room) {
      // eigene Farben freigeben, damit die anderen weiterspielen können (der Gastgeber tippt sie dann mit)
      const room = o.room, me = o.me;
      room.act(null, (raw) => { const d = cleanDoc(raw); if (!d || !d.seats.includes(me)) return null; return { ...d, v: ONLINE_V, seats: d.seats.map((x) => (x === me ? null : x)) }; })
        .catch(() => null).finally(() => room.leave());
    }
    S.online = null;
    if (silent) return;
    S.rejoin = null;
    $('joinCode').value = o.code; // „Mit dem Code kommst du wieder hinein“
    clearTimeout(S.cpuT);
    stopTimer();
    S.gen++;
    S.game = null;
    S.pin = null;
    S.review = null;
    S.intro = false;
    $('intro').hidden = true;
    ['room', 'end', 'confirmNew'].forEach((id) => { $(id).hidden = true; });
    S.screen = 'setup';
    if (location.search) history.replaceState(null, '', location.pathname);
    save();
    render();
  }

  function renderRoomBtn() {
    const o = S.online, b = $('btnRoom');
    b.hidden = !o;
    $('btnNew').textContent = $('menuNew').textContent = t(o ? 'top.leave' : 'top.new');
    if (o) b.innerHTML = `<span class="dot${o.conn ? '' : ' off'}" aria-hidden="true"></span>${esc(t('top.room', { code: o.code }))}`;
  }
  function openRoom() {
    if (!S.online) return;
    renderSeats();
    openDialog('room');
  }
  function renderSeats() {
    const o = S.online;
    if (!o || !o.doc) return;
    const here = o.present || {};
    $('roomCode').textContent = o.code;
    $('roomUrl').textContent = location.host + location.pathname;
    $('seats').innerHTML = o.doc.game.players.map((p) => {
      const s = o.doc.seats[p.id];
      let st, btn = '';
      if (p.cpu) st = t('seat.cpu');
      else if (s === o.me) { st = t('seat.you'); btn = `<button type="button" class="btn sm" data-free="${p.id}">${t('seat.release')}</button>`; }
      else if (s && here[s]) st = t('seat.other');
      else if (s) { st = t('seat.away'); btn = `<button type="button" class="btn sm" data-take="${p.id}">${t('seat.takeover')}</button>`; }
      else { st = t('seat.free'); btn = `<button type="button" class="btn sm primary" data-take="${p.id}">${t('seat.me')}</button>`; }
      return `<li class="seat${s === o.me ? ' mine' : ''}${p.cpu ? ' cpu' : ''}" style="${pvars(p.color)}"><span class="tok" aria-hidden="true">${p.cpu ? ROBOT : pal(p.color).sym}</span><span class="sn">${esc(pn(p))}</span><span class="ss">${st}</span>${btn}</li>`;
    }).join('');
  }
  function setSeat(id, mine) {
    const me = S.online.me, o = S.online;
    act((d) => {
      if (!player0(d.game, id) || d.game.players[id].cpu) return null;
      if (mine && d.seats[id] && d.seats[id] !== me && (o.present || {})[d.seats[id]]) { setTimeout(() => toast(t('seat.taken', { name: pn(d.game.players[id]) })), 0); return null; }
      const seats = d.seats.slice();
      seats[id] = mine ? me : null;
      return { ...d, seats };
    });
  }
  async function shareRoom() {
    const url = `${location.origin}${location.pathname}?raum=${S.online.code}`;
    const text = t('share.text', { code: S.online.code });
    try {
      if (navigator.share) { await navigator.share({ title: t('app.title'), text, url }); return; }
      await navigator.clipboard.writeText(`${text}: ${url}`);
      toast(t('share.copied'));
    } catch (e) { /* abgebrochen */ }
  }

  /* ---------- Mehr erfahren: nach dem Auflösen Foto, Rekord (Extremorte) und Einleitung aus Wikipedia ---------- */
  let learnLm = null;
  function openLearn(l) {
    if (!l) return;
    learnLm = l;
    fillLearn(l);
    openDialog('learn');
  }
  function fillLearn(l) {
    $('learnPhoto').innerHTML = l.photo ? `<div class="ic-photo">${photoHtml(l)}</div>` : '';
    $('learnTitle').textContent = l.name;
    $('learnWhere').innerHTML = `${flagHtml(l.iso)}<span>${esc(where(l))}</span>`;
    const f = $('learnFact');
    f.hidden = !(l.q || l.fact);
    f.innerHTML = `${l.q ? `<b>🏆 ${esc(cap1(l.q))}</b>` : ''}${l.fact ? `<span>${esc(l.fact)}</span>` : ''}`;
    $('learnText').textContent = l.info || '';
    const w = $('learnWiki');
    w.hidden = !l.wiki;
    if (l.wiki) w.href = `https://${l.wikiLang || 'de'}.wikipedia.org/wiki/` + encodeURIComponent(l.wiki.replace(/ /g, '_'));
  }

  /* ---------- Fotos offline: die Fotos der gewählten Kategorien im Hintergrund auf dem Gerät speichern ----------
     Der Service Worker (sw.js) liefert sie dann auch ohne Internet aus. */
  const PH = { run: false, again: false, have: 0, total: 0, timer: 0, persist: false };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function showPhotoStat() {
    const el = $('photoStat');
    if (!el) return;
    el.hidden = !PH.total;
    el.textContent = PH.have >= PH.total ? t('photo.done', { n: PH.total })
      : navigator.onLine ? t('photo.saving', { have: PH.have, n: PH.total })
        : t('photo.offline', { have: PH.have, n: PH.total });
  }
  function schedulePhotos(delay = 1500) {
    if (PH.timer) return;
    PH.timer = setTimeout(() => { PH.timer = 0; syncPhotos(); }, delay);
  }
  async function syncPhotos() {
    if (!('caches' in window)) return;
    if (PH.run) { PH.again = true; return; }
    PH.run = true;
    try {
      if (!PH.persist && navigator.storage && navigator.storage.persist) { PH.persist = true; navigator.storage.persist().catch(() => {}); }
      const cache = await caches.open('woist-photos');
      const o = S.game && S.screen === 'game' ? S.game.options : S.draft;
      const urls = [...new Set(LM.filter((l, i) => l.photo && l.cats.some((c) => o.categories.includes(c)) && inRegions(i, o.regions)).map((l) => l.photo.src))];
      const todo = [];
      PH.have = 0; PH.total = urls.length;
      for (const u of urls) { if (await cache.match(u, { ignoreVary: true })) PH.have++; else todo.push(u); }
      showPhotoStat();
      let fails = 0;
      const work = async () => {
        while (todo.length && fails < 10 && navigator.onLine && !PH.again) {
          const u = todo.shift();
          try {
            const res = await fetch(u, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' });
            if (!res.ok) throw new Error(res.status);
            await cache.put(u, res);
            PH.have++; fails = 0;
          } catch (e) { fails++; todo.push(u); await sleep(Math.min(fails, 5) * 2000); } // Wikimedia bremst bei vielen Anfragen: später noch mal
          showPhotoStat();
          await sleep(250);
        }
      };
      await Promise.all([work(), work()]);
      if (todo.length && navigator.onLine) setTimeout(() => schedulePhotos(0), 60000); // der Rest beim nächsten Versuch
    } catch (e) { /* ohne Cache-Speicher bleibt alles wie vorher */ }
    PH.run = false;
    showPhotoStat();
    if (PH.again) { PH.again = false; schedulePhotos(300); }
  }
  window.addEventListener('online', () => schedulePhotos(500));
  window.addEventListener('offline', showPhotoStat);

  /* ---------- Sprache ---------- */
  function fillConfirm() {
    const k = S.online ? 'leave' : 'new';
    $('confirmTitle').textContent = t(`confirm.${k}Title`);
    $('confirmText').textContent = t(`confirm.${k}Text`);
    $('btnConfirmNew').textContent = t(`confirm.${k}Btn`);
  }
  const creditsHtml = () => LM.filter((l) => l.photo).map((l) => `<li><a href="${esc(l.photo.page)}" target="_blank" rel="noopener">${esc(l.name)}</a>: ${esc(l.photo.artist)}, ${esc(l.photo.license)}</li>`).join('');
  /* Texte, Namen und Zahlen in der gewählten Sprache neu zeichnen (ohne das Spiel anzurühren) */
  function applyLang() {
    I.applyStatic();
    I.applyData(LM);
    $('credits').innerHTML = creditsHtml();
    $('names').dataset.sig = '';
    $('postcard').innerHTML = '';
    render();
    if (S.intro && S.game) $('intro').innerHTML = introHtml();
    if (S.handover && S.game) showHandover();
    showPhotoStat();
    // Dialoge, die gerade offen sind (die Sprachtasten sind per Tab erreichbar), mitziehen
    if (!$('learn').hidden && learnLm) fillLearn(learnLm);
    if (!$('end').hidden && S.game) fillEnd();
    if (!$('confirmNew').hidden) fillConfirm();
    if (!$('room').hidden) renderSeats();
  }
  async function setLang(l) {
    if (l === I.lang) return;
    const ok = await I.set(l);
    if (ok === null) return; // später noch eine andere Sprache angetippt
    if (!ok) { toast(t('lang.fail'), true); return; }
    applyLang();
  }

  /* ---------- Dialoge ---------- */
  let lastFocus = null;
  function openDialog(id) {
    pauseTimer();
    lastFocus = document.activeElement;
    $(id).hidden = false;
    const b = $(id).querySelector('.btn.primary') || $(id).querySelector('button');
    if (b) b.focus({ preventScroll: true }); // lange Dialoge sollen oben beginnen
    const box = $(id).querySelector('.dialog');
    if (box) box.scrollTop = 0;
  }
  function closeDialog(o) {
    o.hidden = true;
    resumeTimer();
    if (lastFocus && lastFocus.isConnected) lastFocus.focus();
  }

  /* ---------- Ereignisse ---------- */
  function bind() {
    const d = () => S.draft;
    $('addHuman').addEventListener('click', () => { if (d().count < L.MAX_PLAYERS) { d().cpu[d().count] = ''; d().names[d().count] = ''; d().count++; save(); renderSetup(); } });
    $('addCpu').addEventListener('click', () => { if (d().count < L.MAX_PLAYERS) { d().cpu[d().count] = 'medium'; d().names[d().count] = ''; d().count++; save(); renderSetup(); } });
    $('names').addEventListener('input', (e) => {
      const i = Number(e.target.dataset.i);
      if (Number.isInteger(i)) { d().names[i] = e.target.value.slice(0, 14); save(); }
    });
    $('names').addEventListener('change', (e) => {
      if (e.target.dataset.cpu != null) { d().cpu[Number(e.target.dataset.cpu)] = e.target.value; save(); }
    });
    $('names').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      const n = $(`name-${Number(e.target.dataset.i) + 1}`);
      if (n) n.focus(); else e.target.blur();
    });
    $('names').addEventListener('click', (e) => {
      const b = e.target.closest('[data-del]');
      if (!b || b.disabled) return;
      const i = Number(b.dataset.del);
      const D = d();
      D.names.splice(i, 1); D.names.push('');
      D.cpu.splice(i, 1); D.cpu.push('');
      D.count--;
      save();
      renderSetup();
    });
    $('modePick').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]');
      if (!b) return;
      d().mode = b.dataset.mode;
      if (b.dataset.goal) d().goal[b.dataset.mode] = Number(b.dataset.goal);
      save();
      renderSetup();
    });
    $('timeSeg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-time]');
      if (!b) return;
      d().time = Number(b.dataset.time);
      save();
      renderSetup();
    });
    $('handover').addEventListener('click', (e) => { if (e.target.closest('#btnGo')) startTurn(); });
    $('catPick').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      const c = d().categories, id = b.dataset.cat;
      if (c.includes(id)) { if (c.length > 1) c.splice(c.indexOf(id), 1); } else c.push(id);
      d().categories = ALL_CATS.filter((x) => c.includes(x));
      save();
      renderSetup();
    });
    $('regionSeg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-reg]');
      if (!b) return;
      const r = b.dataset.reg, cur = d().regions, all = cur.length === L.REGIONS.length;
      let next;
      if (r === 'all') next = L.REGIONS.slice();
      else if (all) next = [r]; // von „Ganze Welt“ aus: nur diesen Kontinent
      else next = cur.includes(r) ? cur.filter((x) => x !== r) : cur.concat(r);
      d().regions = next.length ? L.REGIONS.filter((x) => next.includes(x)) : L.REGIONS.slice();
      save();
      renderSetup();
    });
    $('catAll').addEventListener('click', () => {
      d().categories = d().categories.length === ALL_CATS.length ? [ALL_CATS[0]] : ALL_CATS.slice();
      save();
      renderSetup();
    });
    $('btnStart').addEventListener('click', startGame);
    $('btnOnline').addEventListener('click', createOnline);
    $('joinForm').addEventListener('submit', (e) => { e.preventDefault(); $('joinCode').blur(); joinOnline($('joinCode').value); });
    $('joinCode').addEventListener('input', (e) => { e.target.value = OL.normCode(e.target.value); });
    $('btnRoom').addEventListener('click', openRoom);
    $('btnShare').addEventListener('click', shareRoom);
    $('seats').addEventListener('click', (e) => {
      const b = e.target.closest('[data-take],[data-free]');
      if (b) setSeat(Number(b.dataset.take ?? b.dataset.free), b.dataset.take != null);
    });
    $('tray').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'btnGuess') confirmGuess();
      else if (b.id === 'btnIntro') showIntro();
      else if (b.id === 'btnPickSeat') openRoom();
      else if (b.id === 'btnNext') nextRound();
      else if (b.id === 'btnResult') openEnd();
      else if (b.dataset.rv != null) openReview(Number(b.dataset.rv));
      else if (b.id === 'btnRvAll') openReview(null);
      else if (b.id === 'btnRvDone') closeReview();
      else if (b.id === 'btnFinish') {
        if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = t('res.sure'); b.classList.add('sure'); setTimeout(() => { if (b.isConnected) { b.dataset.sure = ''; b.textContent = t('res.finish'); b.classList.remove('sure'); } }, 3000); return; }
        if (S.online) onlineFinish(); else { S.game = L.finish(S.game); save(); renderGame(); openEnd(); }
      }
    });
    $('btnRules').addEventListener('click', () => openDialog('rules'));
    const askNew = () => { fillConfirm(); openDialog('confirmNew'); };
    const pickLang = (e) => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); };
    $('langs').addEventListener('click', pickLang);
    $('btnNew').addEventListener('click', askNew);
    // Handy: Regeln, Neues Spiel und Sprache liegen im Menü (oben ist kein Platz)
    $('btnMenu').addEventListener('click', () => openDialog('menu'));
    $('menuRules').addEventListener('click', () => { closeDialog($('menu')); openDialog('rules'); });
    $('menuNew').addEventListener('click', () => { closeDialog($('menu')); askNew(); });
    $('menuLangs').addEventListener('click', pickLang);
    $('btnConfirmNew').addEventListener('click', () => { closeDialog($('confirmNew')); backToSetup(); });
    $('btnRematch').addEventListener('click', () => {
      const g = S.game;
      closeDialog($('end'));
      if (S.online) { onlineRematch(); return; }
      newGameFrom(g.players.map((p) => ({ name: p.name, color: p.color, cpu: p.cpu })), g.options);
    });
    $('btnEndSetup').addEventListener('click', () => { closeDialog($('end')); backToSetup(); });
    $('btnReview').addEventListener('click', () => openReview(null));
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-learn]');
      if (b) openLearn(LM[Number(b.dataset.learn)]);
    });
    document.querySelectorAll('.overlay').forEach((o) => {
      o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-close]')) closeDialog(o); });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { const o = [...document.querySelectorAll('.overlay')].find((x) => !x.hidden); if (o) closeDialog(o); return; }
      if (e.key === 'Enter' && S.screen === 'game' && document.activeElement === document.body) {
        if ($('btnGuess') && !$('btnGuess').disabled) confirmGuess();
        else if ($('btnNext')) nextRound();
      }
    });
  }

  function start() {
    const snap = load();
    const invite = new URLSearchParams(location.search).get('raum');
    if (invite) history.replaceState(null, '', location.pathname); // beim Neuladen nicht noch mal
    S.draft = cleanDraft(snap && snap.draft);
    if (snap && snap.game && L.isValidState(snap.game, LM)) {
      S.game = snap.game;
      S.screen = snap.screen === 'game' ? 'game' : 'setup';
      if (S.screen === 'setup') S.game = null;
    }
    initMap();
    bind();
    $('intro').addEventListener('click', hideIntro);
    I.applyStatic();
    I.applyData(LM);
    $('credits').innerHTML = creditsHtml();
    render();
    window.addEventListener('online', () => { if (S.rejoin && !S.online && S.screen === 'setup') joinOnline(S.rejoin, false); });
    // Einladungslink (?raum=K7MX) oder nach dem Neuladen zurück in den Raum
    const code = invite || (snap && snap.online && snap.online.code);
    if (code && OL) { joinOnline(code, !!invite); return; }
    if (S.screen === 'game') resumeLocal();
  }

  /* Lokales Spiel nach dem Neuladen (oder nach einem gescheiterten Beitritt) weiterführen */
  function resumeLocal() {
    requestAnimationFrame(() => {
      if (S.game.round.phase === 'revealed') {
        const l = lm();
        setView(viewFor([project(l.lat, l.lon)].concat(S.game.round.results.filter((r) => !r.none).map((r) => project(r.lat, r.lon)))));
      } else setView(fitHome());
      if (S.game.round.phase === 'guessing' && !S.game.round.guesses.length) showIntro(); else afterChange();
    });
  }

  start();
  schedulePhotos(3000);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* egal */ }); });
  }
}

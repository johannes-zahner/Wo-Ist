/* Wo ist …? – Spiellogik ohne Oberfläche.
   Jede Funktion gibt einen neuen Zustand zurück (der alte bleibt unverändert).

   Ablauf einer Runde: eine Sehenswürdigkeit wird gezogen, alle (noch aktiven) Spieler tippen
   der Reihe nach auf die Karte, dann wird aufgedeckt. Wer am nächsten dran ist, gewinnt die Runde.

   Zwei Wertungen:
   - points: Platz 1 bekommt 3 Punkte, Platz 2 bekommt 2, Platz 3 bekommt 1. Wer zuerst das Ziel
     (10, 30 oder 50 Punkte) erreicht, gewinnt.
   - km: Die Kilometer daneben werden addiert (höchstens 2000 km pro Runde). Wer über dem Limit
     (2000, 5000 oder 15000 km) liegt, scheidet aus. Der letzte Spieler im Spiel gewinnt.
   Ziel bzw. Limit 0 = unbegrenzt: Man spielt, bis jemand „Spiel beenden“ drückt (finish).

   Allein (ein Spieler): Punkte gibt es nach Entfernung (SOLO_BANDS) statt nach Platz; bei Kilometern
   spielt man, bis das Limit überschritten ist. Vorbei ist es in beiden Fällen mit winners = [0]. */
(function (root) {
  'use strict';

  var VERSION = 1;
  var MIN_PLAYERS = 1;
  var MAX_PLAYERS = 5;
  var POINTS = [3, 2, 1];
  var SOLO_BANDS = [[300, 3], [1000, 2], [2500, 1]]; // allein: bis so viele km gibt es so viele Punkte
  var KM_CAP = 2000;
  var GOALS = { points: [10, 30, 50, 0], km: [2000, 5000, 15000, 0] }; // 0 = unbegrenzt
  var CPU_LEVELS = ['easy', 'medium', 'hard'];
  var TIMES = [10, 30, 0]; // Sekunden pro Tipp, 0 = unbegrenzt
  var NO_GUESS_KM = 20038;  // kein Tipp (Zeit abgelaufen) zählt wie die weiteste Entfernung
  var EARTH_KM = 6371;

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function shuffle(list, rng) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var rad = function (d) { return d * Math.PI / 180; };
  var deg = function (r) { return r * 180 / Math.PI; };

  /* Luftlinie in km (Großkreis) */
  function distanceKm(a, b) {
    var dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  /* Punkt in Entfernung km und Richtung bearing (Grad) von p aus */
  function destination(p, km, bearing) {
    var d = km / EARTH_KM, b = rad(bearing), la = rad(p.lat), lo = rad(p.lon);
    var la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b));
    var lo2 = lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2));
    var lon = ((deg(lo2) + 540) % 360) - 180;
    return { lat: deg(la2), lon: lon };
  }

  /* Entfernung eines Tipps zur Sehenswürdigkeit. Große Gebiete (r = Radius in km): zum Rand, drinnen 0.
     Linien (z. B. Chinesische Mauer): zum nächsten Punkt der Linie. Umrisse (poly): innen 0 km, sonst zum Rand. */
  function targetKm(g, lm) {
    if (lm.line && lm.line.length > 1) {
      var best = Infinity;
      for (var i = 0; i < lm.line.length - 1; i++) {
        var a = lm.line[i], b = lm.line[i + 1];
        for (var t = 0; t <= 20; t++) {
          var f = t / 20;
          best = Math.min(best, distanceKm(g, { lat: a[0] + (b[0] - a[0]) * f, lon: a[1] + (b[1] - a[1]) * f }));
        }
      }
      return best;
    }
    if (lm.poly && lm.poly.length > 2) return polyKm(g, lm.poly);
    return Math.max(0, distanceKm(g, lm) - (lm.r || 0));
  }

  /* Umriss (Liste von [lat, lon]): innen 0 km, sonst Entfernung zum nächsten Randpunkt. */
  function polyKm(g, P) {
    var inside = false;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      var yi = P[i][0], xi = P[i][1], yj = P[j][0], xj = P[j][1];
      if ((yi > g.lat) !== (yj > g.lat) && g.lon < ((xj - xi) * (g.lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) return 0;
    var best = Infinity;
    for (var k = 0; k < P.length; k++) {
      var a = P[k], b = P[(k + 1) % P.length];
      var n = Math.max(1, Math.ceil(distanceKm({ lat: a[0], lon: a[1] }, { lat: b[0], lon: b[1] }) / 5)); // Stützpunkte etwa alle 5 km
      for (var t = 0; t <= n; t++) {
        var f = t / n;
        best = Math.min(best, distanceKm(g, { lat: a[0] + (b[0] - a[0]) * f, lon: a[1] + (b[1] - a[1]) * f }));
      }
    }
    return best;
  }

  /* ---------- Kontinente ----------
     Nach Land (ISO-Code); Russland und die Türkei nach Längengrad geteilt, Überseegebiete
     (Réunion, Martinique, Hawaii …) nach Lage. Antarktis gehört zu keinem Kontinent (nur bei „alle“). */
  var REGIONS = ['eu', 'as', 'af', 'na', 'sa', 'oz'];
  var ISO_REGION = {};
  [['eu', 'AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SK SM UA VA XK'],
    ['as', 'AE AF AM AZ BD BH BN BT CN GE ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TW UZ VN YE'],
    ['af', 'AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE LR LS LY MA MG ML MR MU MW MZ NA NE NG RW SC SD SL SN SO SS ST SZ TD TG TN TZ UG ZA ZM ZW'],
    ['na', 'AG BB BS BZ CA CR CU DM DO GD GL GT HN HT JM KN LC MX NI PA SV TT US VC'],
    ['sa', 'AR BO BR CL CO EC GY PE PY SR UY VE'],
    ['oz', 'AU FJ FM KI MH NR NZ PG PW SB TO TV VU WS']
  ].forEach(function (e) { e[1].split(' ').forEach(function (c) { ISO_REGION[c] = e[0]; }); });

  function regionByCoords(lat, lon) {
    if (lat < -60) return null;
    if (lon < -150 && lat < 30) return 'oz'; // Hawaii, Samoa
    if (lon < -25) return lat > 12 ? 'na' : 'sa';
    if (lon > 110 && lat < -10 || lon > 150) return 'oz';
    if ((lat < 37 && lon < 32.3) || (lat < 12 && lon < 60)) return 'af';
    if (lat >= 36 && lon < 40) return 'eu';
    return 'as';
  }
  function regionOf(l) {
    if (REGIONS.indexOf(l.reg) >= 0) return l.reg; // z. B. Punkte im Ozean
    var iso = l.iso || '';
    if (iso === 'AQ') return null;
    if (iso === 'RU') return l.lon > 60 ? 'as' : 'eu';
    if (iso === 'TR') return l.lat > 40.5 && l.lon < 29.05 ? 'eu' : 'as'; // nur Ostthrakien liegt in Europa
    var r = ISO_REGION[iso];
    if (!r) return regionByCoords(l.lat, l.lon);
    // Überseegebiete europäischer Länder und der USA nach Lage
    if ((r === 'eu' && (l.lat < 35 && iso !== 'CY' && iso !== 'MT' || l.lon < -30)) || (iso === 'US' && l.lon < -150 && l.lat < 30)) return regionByCoords(l.lat, l.lon);
    return r;
  }

  function allCategories(landmarks) {
    var out = [];
    landmarks.forEach(function (l) { (l.cats || []).forEach(function (c) { if (out.indexOf(c) < 0) out.push(c); }); });
    return out;
  }

  function pool(landmarks, options) {
    return landmarks.filter(function (l) {
      if (options.regions && options.regions.length < REGIONS.length && options.regions.indexOf(regionOf(l)) < 0) return false;
      return (l.cats || []).some(function (c) { return options.categories.indexOf(c) >= 0; });
    }).map(function (l) { return l.id; });
  }

  /* setup: { players:[{name, color, cpu?}], options:{ mode:'points'|'km', goal, categories:[id, …], time } } */
  function newGame(landmarks, setup, rng) {
    rng = rng || Math.random;
    var o = setup.options || {};
    var mode = o.mode === 'km' ? 'km' : 'points';
    var goal = GOALS[mode].indexOf(o.goal) >= 0 ? o.goal : GOALS[mode][1];
    var n = setup.players ? setup.players.length : 0;
    if (n < MIN_PLAYERS || n > MAX_PLAYERS) throw new Error('1 bis 5 Spieler');
    var all = allCategories(landmarks);
    var cats = (o.categories || []).filter(function (c, i, a) { return all.indexOf(c) >= 0 && a.indexOf(c) === i; });
    var regs = REGIONS.filter(function (r) { return (o.regions || REGIONS).indexOf(r) >= 0; });
    var options = { mode: mode, goal: goal, categories: cats.length ? cats : all, regions: regs.length ? regs : REGIONS.slice(), time: TIMES.indexOf(o.time) >= 0 ? o.time : 0 };
    var state = {
      version: VERSION,
      options: options,
      players: setup.players.map(function (p, i) {
        var pl = { id: i, name: String(p.name || '').trim() || ('Spieler ' + (i + 1)), color: p.color == null ? i : p.color, score: 0, km: 0, out: false };
        if (CPU_LEVELS.indexOf(p.cpu) >= 0) pl.cpu = p.cpu;
        return pl;
      }),
      deck: shuffle(pool(landmarks, options), rng),
      first: Math.floor(rng() * n), // wer in Runde 1 anfängt (dann reihum)
      round: null,
      winners: null,
      history: []
    };
    return startRound(state, landmarks, rng);
  }

  function activeIds(state) {
    return state.players.filter(function (p) { return !p.out; }).map(function (p) { return p.id; });
  }

  function startRound(prev, landmarks, rng) {
    rng = rng || Math.random;
    if (prev.winners) throw new Error('Spiel ist vorbei');
    if (prev.round && prev.round.phase !== 'revealed') throw new Error('Runde läuft noch');
    var state = clone(prev);
    var number = state.round ? state.round.number + 1 : 1;
    if (!state.deck.length) {
      // Stapel neu mischen; die letzte Sehenswürdigkeit nicht gleich wieder
      var fresh = shuffle(pool(landmarks, state.options), rng);
      if (state.round && fresh.length > 1 && fresh[0] === state.round.landmark) fresh.push(fresh.shift());
      state.deck = fresh;
    }
    // Reihenfolge: jede Runde fängt ein anderer an
    var ids = activeIds(state);
    var shift = (number - 1 + (state.first || 0)) % ids.length;
    state.round = {
      number: number,
      landmark: state.deck.shift(),
      order: ids.slice(shift).concat(ids.slice(0, shift)),
      guesses: [],
      phase: 'guessing',
      results: null
    };
    return state;
  }

  /* Wer als Nächstes tippt: der Erste in der Reihenfolge ohne Tipp (online tippen alle gleichzeitig) */
  function currentPlayerId(state) {
    var r = state.round;
    if (!r || r.phase !== 'guessing') return null;
    var left = pending(state);
    return left.length ? left[0] : null;
  }

  function pending(state) {
    var r = state.round;
    if (!r || r.phase !== 'guessing') return [];
    return r.order.filter(function (id) { return !r.guesses.some(function (g) { return g.player === id; }); });
  }

  function allGuessed(state) {
    return state.round.phase === 'guessing' && state.round.guesses.length === state.round.order.length;
  }

  function placeGuess(prev, lat, lon, id) {
    if (id == null) id = currentPlayerId(prev);
    if (id === null || pending(prev).indexOf(id) < 0) throw new Error('Niemand ist am Zug');
    if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180)) throw new Error('Ungültiger Tipp');
    var state = clone(prev);
    state.round.guesses.push({ player: id, lat: lat, lon: lon });
    return state;
  }

  /* Zeit abgelaufen, ohne Nadel: kein Tipp. Zählt als letzter Platz (0 Punkte) bzw. volle 2000 km. */
  function skipGuess(prev, id) {
    if (id == null) id = currentPlayerId(prev);
    if (id === null || pending(prev).indexOf(id) < 0) throw new Error('Niemand ist am Zug');
    var state = clone(prev);
    state.round.guesses.push({ player: id, lat: null, lon: null, none: true });
    return state;
  }

  /* Platzierung nach ganzen Kilometern; gleich weit daneben = gleicher Platz */
  function placings(results) {
    var sorted = results.slice().sort(function (a, b) { return a.km - b.km; });
    sorted.forEach(function (r, i) {
      r.place = i > 0 && Math.round(sorted[i - 1].km) === Math.round(r.km) ? sorted[i - 1].place : i + 1;
    });
    return sorted;
  }

  function soloPoints(km) {
    for (var i = 0; i < SOLO_BANDS.length; i++) if (Math.round(km) <= SOLO_BANDS[i][0]) return SOLO_BANDS[i][1];
    return 0;
  }
  var isSolo = function (state) { return state.players.length === 1; };

  function reveal(prev, landmarks) {
    if (!allGuessed(prev)) throw new Error('Noch nicht alle haben getippt');
    var state = clone(prev);
    var lm = landmarks[state.round.landmark];
    var km = state.options.mode === 'km';
    var results = placings(state.round.guesses.map(function (g) {
      return g.none ? { player: g.player, lat: null, lon: null, km: NO_GUESS_KM, none: true } : { player: g.player, lat: g.lat, lon: g.lon, km: targetKm(g, lm) };
    }));
    results.forEach(function (r) {
      var p = state.players[r.player];
      if (km) {
        r.counted = Math.min(Math.round(r.km), KM_CAP);
        p.km += r.counted;
        if (state.options.goal && p.km > state.options.goal) { p.out = true; r.out = true; }
      } else {
        r.points = r.none ? 0 : isSolo(state) ? soloPoints(r.km) : POINTS[r.place - 1] || 0;
        p.score += r.points;
      }
    });
    state.round.results = results;
    state.round.phase = 'revealed';
    state.history.push({ number: state.round.number, landmark: state.round.landmark, results: clone(results) });
    state.winners = winnersOf(state, results);
    // Kein Ziel erreicht, aber alle Sehenswürdigkeiten gespielt: Das Spiel endet (nichts wiederholt sich)
    if (!state.winners && !state.deck.length) { endNow(state); state.exhausted = true; }
    return state;
  }

  function winnersOf(state, results) {
    var players = state.players;
    if (!state.options.goal) return null;
    if (state.options.mode === 'points') {
      var reached = players.filter(function (p) { return p.score >= state.options.goal; });
      if (!reached.length) return null;
      var top = Math.max.apply(null, reached.map(function (p) { return p.score; }));
      return reached.filter(function (p) { return p.score === top; }).map(function (p) { return p.id; });
    }
    if (isSolo(state)) return players[0].out ? [0] : null; // allein: weiter, bis das Limit überschritten ist
    var alive = players.filter(function (p) { return !p.out; });
    if (alive.length > 1) return null;
    if (alive.length === 1) return [alive[0].id];
    // Alle Übrigen sind in derselben Runde ausgeschieden: wer insgesamt am wenigsten daneben lag
    var last = results.map(function (r) { return players[r.player]; });
    var best = Math.min.apply(null, last.map(function (p) { return p.km; }));
    return last.filter(function (p) { return p.km === best; }).map(function (p) { return p.id; });
  }

  /* Unbegrenztes Spiel beenden: Wer vorne liegt (meiste Punkte bzw. wenigste Kilometer), gewinnt. */
  function finish(prev) {
    if (prev.winners) return prev;
    var state = clone(prev);
    endNow(state);
    return state;
  }
  function endNow(state) {
    var best = standings(state)[0];
    var same = state.players.filter(function (p) {
      return state.options.mode === 'points' ? p.score === best.score : !p.out && p.km === best.km;
    });
    state.winners = same.map(function (p) { return p.id; });
    state.ended = true;
  }

  /* Tabelle: Punkte absteigend bzw. noch im Spiel und wenig Kilometer zuerst */
  function standings(state) {
    var ps = state.players.slice();
    if (state.options.mode === 'points') return ps.sort(function (a, b) { return b.score - a.score || a.id - b.id; });
    var outRound = {};
    state.history.forEach(function (h) { h.results.forEach(function (r) { if (r.out) outRound[r.player] = h.number; }); });
    return ps.sort(function (a, b) {
      if (a.out !== b.out) return a.out ? 1 : -1;
      if (a.out && outRound[a.id] !== outRound[b.id]) return outRound[b.id] - outRound[a.id];
      return a.km - b.km || a.id - b.id;
    });
  }

  /* ---------- Computer ----------
     Der Computer kennt den echten Ort und tippt mit Abweichung in zufälliger Richtung
     (Rayleigh-verteilt). Leicht = wie ein Kind, schwer = Geografie-Fan. */
  var CPU_KM = { easy: 900, medium: 450, hard: 180 };

  function cpuGuess(state, landmarks, rng, id) {
    rng = rng || Math.random;
    if (id == null) id = currentPlayerId(state);
    if (id === null) throw new Error('Niemand ist am Zug');
    var level = state.players[id].cpu || 'medium';
    var lm = landmarks[state.round.landmark];
    // weniger bekannte Orte (wenige Wikipedia-Sprachversionen) kennt auch der Computer schlechter
    var sigma = CPU_KM[level] * (lm.fame >= 100 ? 1 : lm.fame >= 50 ? 1.6 : 2.4);
    if (rng() < (level === 'easy' ? 0.15 : 0.05)) sigma *= 3; // ab und zu ein grober Fehler
    var km = sigma * Math.sqrt(-2 * Math.log(Math.max(1e-9, rng())));
    var p = destination(lm, Math.min(km, 15000), rng() * 360);
    p.lat = Math.max(-56, Math.min(84, p.lat)); // auf der sichtbaren Karte bleiben
    return p;
  }

  /* ---------- Spielstand prüfen (beim Laden) ---------- */
  function isValidState(s, landmarks) {
    try {
      if (!s || s.version !== VERSION) return false;
      var o = s.options;
      if (!o || !GOALS[o.mode] || GOALS[o.mode].indexOf(o.goal) < 0) return false;
      if (!Array.isArray(o.categories) || !o.categories.length) return false;
      if (o.regions != null && (!Array.isArray(o.regions) || !o.regions.length || !o.regions.every(function (r) { return REGIONS.indexOf(r) >= 0; }))) return false;
      var n = s.players && s.players.length;
      if (!(n >= MIN_PLAYERS && n <= MAX_PLAYERS)) return false;
      if (!s.players.every(function (p, i) { return p.id === i && typeof p.name === 'string' && p.score >= 0 && p.km >= 0 && typeof p.out === 'boolean'; })) return false;
      var okId = function (id) { return landmarks[id] != null; };
      if (!Array.isArray(s.deck) || !s.deck.every(okId)) return false;
      var r = s.round;
      if (!r || !okId(r.landmark) || !Array.isArray(r.order) || !Array.isArray(r.guesses)) return false;
      if (r.guesses.length > r.order.length) return false;
      if (!r.guesses.every(function (g, i) {
        return r.order.indexOf(g.player) >= 0 && !r.guesses.slice(0, i).some(function (x) { return x.player === g.player; }) &&
          (g.none === true || (typeof g.lat === 'number' && typeof g.lon === 'number' && Math.abs(g.lat) <= 90 && Math.abs(g.lon) <= 180));
      })) return false;
      if (s.winners != null && (!Array.isArray(s.winners) || !s.winners.length)) return false;
      if (r.phase === 'revealed') return Array.isArray(r.results);
      return r.phase === 'guessing' && (!s.winners || s.ended === true);
    } catch (e) { return false; }
  }

  root.WoIstLogic = {
    VERSION: VERSION, MIN_PLAYERS: MIN_PLAYERS, MAX_PLAYERS: MAX_PLAYERS, POINTS: POINTS, SOLO_BANDS: SOLO_BANDS, KM_CAP: KM_CAP, isSolo: isSolo,
    GOALS: GOALS, CPU_LEVELS: CPU_LEVELS, TIMES: TIMES, REGIONS: REGIONS, regionOf: regionOf,
    shuffle: shuffle, distanceKm: distanceKm, targetKm: targetKm, destination: destination, pool: pool, allCategories: allCategories,
    newGame: newGame, startRound: startRound, currentPlayerId: currentPlayerId, pending: pending, allGuessed: allGuessed,
    placeGuess: placeGuess, skipGuess: skipGuess, reveal: reveal, finish: finish, standings: standings, activeIds: activeIds,
    cpuGuess: cpuGuess, isValidState: isValidState
  };
})(typeof window !== 'undefined' ? window : globalThis);

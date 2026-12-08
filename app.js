(() => {
  'use strict';

  const COLORS = ['#e94f58', '#2678d5', '#f0a629', '#21a778', '#965bc7'];
  const SYMBOLS = ['●', '▲', '■', '◆', '✦'];
  const TOPICS = [
    { id: 'new-wonders', name: 'Neue Weltwunder', icon: '🏛️', color: '#f2c230', places: [
      ['Chinesische Mauer','Ein gewaltiges Verteidigungsbauwerk zieht sich über Bergrücken.',40.4319,116.5704,'Great Wall of China at Jinshanling.jpg','China'],
      ['Petra','Eine in rosafarbenen Fels gehauene Stadt in der Wüste.',30.3285,35.4444,'Al-Khazneh Petra Jordan.jpg','Jordanien'],
      ['Christusstatue von Rio','Eine monumentale Christusstatue blickt über eine Küstenmetropole.',-22.9519,-43.2105,'Cristo Redentor - Rio de Janeiro, Brasil.jpg','Rio de Janeiro, Brasilien'],
      ['Machu Picchu','Eine Inka-Stadt liegt hoch oben in den Anden.',-13.1631,-72.5450,'Machu Picchu, Peru.jpg','Peru'],
      ['Chichén Itzá','Eine Stufenpyramide steht im Zentrum einer Maya-Stadt.',20.6843,-88.5678,'Chichen Itza 3.jpg','Mexiko'],
      ['Kolosseum','Ein steinernes Amphitheater mitten in Rom.',41.8902,12.4922,'Colosseum in Rome, Italy - April 2007.jpg','Rom, Italien'],
      ['Taj Mahal','Ein weißes Marmormausoleum am Ufer des Yamuna.',27.1751,78.0421,'Taj Mahal, Agra, India edit2.jpg','Agra, Indien']
    ]},
    { id: 'old-wonders', name: 'Alte Weltwunder', icon: '🏺', color: '#e8a24a', places: [
      ['Cheops-Pyramide','Das einzige der antiken Weltwunder, das noch weitgehend erhalten ist.',29.9792,31.1342,'Pyramid of Khufu.jpg','Gizeh, Ägypten'],
      ['Hängende Gärten von Babylon','Ein sagenumwobener Garten, dessen genauer Standort ungeklärt ist.',32.5364,44.4200,'Hanging Gardens of Babylon.jpg','Babylon, Irak (traditionelle Zuordnung)'],
      ['Zeusstatue von Olympia','Eine riesige Kultstatue stand einst im Heiligtum von Olympia.',37.6379,21.6300,'Statue of Zeus at Olympia.jpg','Olympia, Griechenland'],
      ['Tempel der Artemis','Von diesem berühmten Heiligtum sind heute nur Reste zu sehen.',37.9497,27.3639,'Temple of Artemis.jpg','Selçuk, Türkei'],
      ['Mausoleum von Halikarnassos','Ein prachtvolles Grabmal gab einer ganzen Bauform ihren Namen.',37.0383,27.4241,'Mausoleum at Halicarnassus.jpg','Bodrum, Türkei'],
      ['Koloss von Rhodos','Eine gewaltige Bronzestatue soll einst am Hafen gestanden haben.',36.4510,28.2270,'Colossus of Rhodes.jpg','Rhodos, Griechenland (traditionelle Zuordnung)'],
      ['Leuchtturm von Alexandria','Ein Leuchtturm führte Schiffe in den antiken Hafen.',31.2139,29.8856,'Lighthouse of Alexandria.jpg','Alexandria, Ägypten']
    ]},
    { id: 'parks', name: 'Nationalparks', icon: '🌲', color: '#3dbb7a', places: [
      ['Yellowstone-Nationalpark','Geysire und heiße Quellen prägen diesen berühmten Park.',44.4280,-110.5885,'Grand Prismatic Spring Yellowstone National Park.jpg','Wyoming, USA'],
      ['Yosemite-Nationalpark','Granithänge und Wasserfälle formen das Yosemite Valley.',37.7459,-119.5936,'Yosemite Valley from Tunnel View.jpg','Kalifornien, USA'],
      ['Banff-Nationalpark','Türkisfarbene Seen liegen zwischen den kanadischen Rocky Mountains.',51.4968,-115.9281,'Moraine Lake 17092005.jpg','Alberta, Kanada'],
      ['Serengeti-Nationalpark','Weite Savannen sind Schauplatz einer großen Tierwanderung.',-2.3333,34.8333,'Serengeti savana.jpg','Tansania'],
      ['Kruger-Nationalpark','In diesem südafrikanischen Schutzgebiet leben die Big Five.',-23.9884,31.5547,'Kruger National Park South Africa.jpg','Südafrika']
    ]},
    { id: 'buildings', name: 'Bedeutende Gebäude', icon: '🏙️', color: '#2678d5', places: [
      ['Eiffelturm','Ein Wahrzeichen aus Eisen ragt hoch über die Dächer.',48.8584,2.2945,'Eiffel Tower from the Trocadero, Paris, France.jpg','Paris, Frankreich'],
      ['Sydney Opera House','Segelartige Dächer prägen dieses Opernhaus am Hafen.',-33.8568,151.2153,'Sydney Opera House and Sydney Harbour Bridge.jpg','Sydney, Australien'],
      ['Burj Khalifa','Derzeit eines der höchsten Gebäude der Welt.',25.1972,55.2744,'Burj Khalifa.jpg','Dubai, Vereinigte Arabische Emirate'],
      ['Sagrada Família','Eine bis heute im Bau befindliche Basilika mit Türmen und Fassaden.',41.4036,2.1744,'Sagrada Familia 8-12-09.jpg','Barcelona, Spanien'],
      ['Empire State Building','Ein Wolkenkratzer im Art-déco-Stil prägt die Skyline Manhattans.',40.7484,-73.9857,'Empire State Building from the Top of the Rock.jpg','New York, USA']
    ]},
    { id: 'rivers', name: 'Große Flüsse', icon: '🌊', color: '#3bb7c9', places: [
      ['Amazonas','Einer der wasserreichsten Flüsse der Erde mündet in den Atlantik.',-0.1500,-49.0000,'Amazon river.jpg','Amazonasmündung, Brasilien'],
      ['Nil','Der lange Strom fließt durch Nordostafrika ins Mittelmeer.',30.1500,31.2000,'Nile River in Egypt.jpg','Nildelta, Ägypten'],
      ['Mississippi','Dieser nordamerikanische Strom erreicht den Golf von Mexiko.',29.1500,-89.2500,'Mississippi River delta from space.jpg','Mississippidelta, USA'],
      ['Ganges','Ein für viele Menschen heiliger Fluss fließt durch Indien und Bangladesch.',22.0500,90.0000,'Ganges River Delta.jpg','Gangesdelta, Bangladesch'],
      ['Donau','Europas zweitlängster Fluss mündet ins Schwarze Meer.',45.2000,29.7500,'Danube Delta satellite image.jpg','Donaudelta, Rumänien']
    ]},
    { id: 'monuments', name: 'Historische Monumente', icon: '🗿', color: '#8d8f99', places: [
      ['Stonehenge','Ein prähistorischer Steinkreis steht auf einer englischen Ebene.',51.1789,-1.8262,'Stonehenge2007 07 30.jpg','Wiltshire, England'],
      ['Akropolis von Athen','Ein antikes Tempelensemble überragt das Zentrum von Athen.',37.9715,23.7257,'The Acropolis of Athens.jpg','Athen, Griechenland'],
      ['Angkor Wat','Ein weitläufiger Tempelkomplex liegt im kambodschanischen Dschungel.',13.4125,103.8670,'Angkor Wat temple.jpg','Siem Reap, Kambodscha'],
      ['Moai von Rapa Nui','Monumentale Steinfiguren stehen auf einer abgelegenen Pazifikinsel.',-27.1258,-109.2767,'Moai Rano Raraku.jpg','Osterinsel, Chile'],
      ['Megalithen von Ħaġar Qim','Prähistorische Tempel aus großen Steinblöcken blicken aufs Mittelmeer.',35.8278,14.4408,'Hagar Qim temple Malta.jpg','Malta']
    ]},
    { id: 'nature', name: 'Naturwunder', icon: '⛰️', color: '#6e9a52', places: [
      ['Grand Canyon','Ein gewaltiger Canyon schneidet sich durch das Colorado-Plateau.',36.1069,-112.1129,'Grand Canyon view from South Rim.jpg','Arizona, USA'],
      ['Victoriafälle','Der Sambesi stürzt hier in eine tiefe, schmale Schlucht.',-17.9243,25.8572,'Victoria Falls aerial.jpg','Sambia/Simbabwe'],
      ['Mount Everest','Der höchste Gipfel der Erde liegt im Himalaya.',27.9881,86.9250,'Mount Everest as seen from Drukair2.jpg','Nepal/China'],
      ['Great Barrier Reef','Das größte Korallenriffsystem der Erde erstreckt sich vor Australiens Küste.',-18.2871,147.6992,'Great Barrier Reef.jpg','Queensland, Australien'],
      ['Iguazú-Wasserfälle','Hunderte Kaskaden liegen mitten im Regenwald.',-25.6953,-54.4367,'Iguazu Falls aerial view.jpg','Argentinien/Brasilien']
    ]},
    { id: 'unesco', name: 'UNESCO-Welterbestätten', icon: '⭐', color: '#965bc7', places: [
      ['Altstadt von Dubrovnik','Eine ummauerte Hafenstadt liegt an der Adriaküste.',42.6413,18.1098,'Dubrovnik Old Town.jpg','Kroatien'],
      ['Historisches Zentrum von Cusco','Die frühere Inka-Hauptstadt liegt hoch in den peruanischen Anden.',-13.5170,-71.9785,'Cusco Peru Plaza de Armas.jpg','Peru'],
      ['Felsenkirchen von Lalibela','Mittelalterliche Kirchen wurden direkt aus dem Fels gehauen.',12.0318,39.0473,'Lalibela Bete Giyorgis.jpg','Äthiopien'],
      ['Mont-Saint-Michel','Eine Abtei erhebt sich auf einer Gezeiteninsel vor der Normandie.',48.6361,-1.5115,'Mont Saint Michel 201.jpg','Frankreich'],
      ['Ha Long Bay','Tausende Kalksteininseln ragen aus dem Meer.',20.9101,107.1839,'Halong Bay in Vietnam.jpg','Vietnam']
    ]}
  ].map((topic) => ({...topic, places: topic.places.map(([name, hint, lat, lon, imageFile, location]) => ({
    name, hint, lat, lon, location, imageFile,
    image: `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(imageFile)}?width=900`
  }))}));
  let roundPlaces = [];
  const MAP = window.WOIST_MAP;
  const $ = (selector) => document.querySelector(selector);
  const fields = $('#playerFields');
  const map = $('#worldMap');
  const pinLayer = $('#pins');
  const correctLayer = $('#correctPin');
  const NS = 'http://www.w3.org/2000/svg';
  let players = [];
  let round = 0;
  let current = 0;
  let guesses = [];
  let chosen = null;
  let revealed = false;
  let targetPoints = 15;
  let gameMode = 'points';
  let targetKm = 5000;
  let roundHistory = [];
  let revealView = null;
  let revealPointer = null;
  let timerLimit = 0;
  let mapStyle = 'pastel';
  let secondsLeft = 0;
  let turnTimer = null;
  let autoAdvanceTimer = null;
  let autoAdvanceTick = null;
  let gameEnded = false;
  let view = { x: 0, y: 0, w: MAP.w, h: MAP.h };
  let pointer = null;

  function addPlayer(name = '') {
    if (fields.children.length >= 5) return;
    const number = fields.children.length;
    const row = document.createElement('div');
    row.className = 'player-row';
    row.style.setProperty('--player', COLORS[number]);
    row.innerHTML = `<span class="player-number">${SYMBOLS[number]}</span><input aria-label="Name von Spieler ${number + 1}" maxlength="24" placeholder="Spieler ${number + 1}"><button class="remove-player" type="button" aria-label="Spieler entfernen">×</button>`;
    row.querySelector('input').value = name;
    row.querySelector('.remove-player').addEventListener('click', () => {
      if (fields.children.length <= 2) return;
      row.remove();
      renumberPlayers();
    });
    fields.append(row);
    renumberPlayers();
  }

  function renumberPlayers() {
    [...fields.children].forEach((row, i) => {
      row.style.setProperty('--player', COLORS[i]);
      row.querySelector('.player-number').textContent = SYMBOLS[i];
      row.querySelector('input').setAttribute('aria-label', `Name von Spieler ${i + 1}`);
      row.querySelector('input').placeholder = `Spieler ${i + 1}`;
      row.querySelector('.remove-player').disabled = fields.children.length <= 2;
    });
    $('#playerCount').textContent = `${fields.children.length} von 5`;
    $('#addPlayer').hidden = fields.children.length >= 5;
  }

  function startGame() {
    const selectedTopics = [...document.querySelectorAll('#topicChoices input:checked')].map((input) => TOPICS.find((topic) => topic.id === input.value)).filter(Boolean);
    if (!selectedTopics.length) { $('#topicChoices').focus(); return; }
    roundPlaces = shuffle(selectedTopics.flatMap((topic) => topic.places));
    players = [...fields.querySelectorAll('input')].map((input, i) => ({
      index: i, name: input.value.trim() || `Spieler ${i + 1}`,
      color: COLORS[i], symbol: SYMBOLS[i], points: 0, totalKm: 0
    }));
    gameMode = Number($('#gameMode').value) === 1 ? 'distance' : 'points';
    targetPoints = Math.max(6, Math.min(60, Math.round(Number($('#targetPoints').value) || 15)));
    $('#targetPoints').value = targetPoints;
    targetKm = Math.max(500, Math.min(100000, Math.round(Number($('#targetKm').value) || 5000)));
    $('#targetKm').value = targetKm;
    roundHistory = [];
    timerLimit = [0, 30, 45, 60, 90][Number($('#timerSlider').value)] || 0;
    gameEnded = false;
    round = 1;
    current = 0;
    guesses = [];
    chosen = null;
    revealed = false;
    $('#setupScreen').hidden = true;
    $('#gameScreen').hidden = false;
    $('#topMeta').hidden = false;
    $('#newGameButton').hidden = false;
    beginRound();
  }

  function beginRound() {
    clearTurnTimer();
    clearAutoAdvance();
    current = 0;
    guesses = Array(players.length).fill(null);
    chosen = null;
    revealed = false;
    gameEnded = false;
    view = { x: 0, y: 0, w: MAP.w, h: MAP.h };
    const place = activePlace();
    $('#roundLabel').textContent = `RUNDE ${round}`;
    $('#topMeta').textContent = `Runde ${round}`;
    $('#gameScreen').classList.remove('active-round');
    $('#gameTitle').textContent = `Gesucht: ${place.name}`;
    $('#briefing').innerHTML = `<div class="briefing-head"><div class="eyebrow">Runde ${round} · Gesucht wird</div></div><article class="landmark-hero"><div class="landmark-photo-wrap"><img class="landmark-photo" src="${place.image}" data-image-query="${escapeHtml(place.imageFile)}" alt="${escapeHtml(place.name)}" loading="eager"><div class="landmark-placeholder" hidden>Bild wird geladen …</div></div><div class="landmark-hero-info"><h2>${escapeHtml(place.name)}</h2><p>${escapeHtml(place.hint)}</p></div></article><div class="ready-grid"><button class="ready-button primary" id="briefingOK" type="button">OK <span aria-hidden="true">→</span></button></div>`;
    installLandmarkFallback($('#briefing .landmark-photo'));
    $('#briefing').hidden = false;
    $('#briefingOK').addEventListener('click', startGuessing);
    $('#briefingOK').focus();
    $('#roundContent').hidden = true;
    $('#handoff').hidden = true;
    $('#results').hidden = true;
    $('#mapLegend').innerHTML = '<span class="legend-dot"></span>Dein Tipp';
    $('#mapLegend').style.setProperty('--player', players[0].color);
    $('#guessStatus').textContent = 'Tippe auf die Karte, um deinen Tipp zu setzen.';
    $('#submitGuess').disabled = true;
    $('#clearGuess').disabled = true;
    $('#goalLabel').textContent = gameMode === 'points' ? `Ziel ${targetPoints} P.` : `${targetKm.toLocaleString('de-DE')} km`;
    correctLayer.replaceChildren();
    correctLayer.setAttribute('hidden', '');
    renderMapShapes();
    renderPins();
    drawCamera();
    renderScoreboard();
    renderScoreTrack();
  }

  function activePlace() { return roundPlaces[(round - 1) % roundPlaces.length]; }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
    return copy;
  }

  function renderTopics() {
    $('#topicChoices').innerHTML = TOPICS.map((topic, index) => `<label class="topic-choice" style="--topic-color:${topic.color}"><input type="checkbox" value="${topic.id}" ${index === 0 ? 'checked' : ''}><span class="topic-icon" aria-hidden="true">${topic.icon}</span><span class="topic-text"><b>${topic.name}</b><small>${topic.places.length} Orte</small></span><span class="topic-check" aria-hidden="true">✓</span></label>`).join('');
    const update = () => {
      const selected = [...document.querySelectorAll('#topicChoices input:checked')];
      $('#topicCount').textContent = selected.length ? `${selected.length} Themen · ${selected.reduce((sum, input) => sum + TOPICS.find((topic) => topic.id === input.value).places.length, 0)} Orte` : 'Bitte Thema wählen';
      $('#startGame').disabled = !selected.length;
    };
    $('#topicChoices').addEventListener('change', update);
    update();
  }

  function updateModeSettings() {
    const pointsMode = Number($('#gameMode').value) === 0;
    $('#pointsSetting').hidden = !pointsMode;
    $('#distanceSetting').hidden = pointsMode;
    $('#pointsModeLabel').classList.toggle('selected', pointsMode);
    $('#distanceModeLabel').classList.toggle('selected', !pointsMode);
    syncSetupSliders();
  }

  function syncSetupSliders() {
    const values = [
      ['#gameMode', (Number($('#gameMode').value) * 100), null],
      ['#targetPoints', (Number($('#targetPoints').value) - 6) / 54 * 100, $('#pointsValue')],
      ['#targetKm', (Number($('#targetKm').value) - 500) / 19500 * 100, $('#distanceValue')],
      ['#timerSlider', Number($('#timerSlider').value) / 4 * 100, $('#timerValue')]
    ];
    values.forEach(([selector, progress, output]) => {
      const input = $(selector);
      input.style.setProperty('--range-progress', `${progress}%`);
      if (!output) return;
      if (selector === '#targetPoints') output.value = `${input.value} Punkte`;
      if (selector === '#targetKm') output.value = `${Number(input.value).toLocaleString('de-DE')} km`;
      if (selector === '#timerSlider') output.value = ['Kein Zeitlimit', '30 Sekunden', '45 Sekunden', '60 Sekunden', '90 Sekunden'][Number(input.value)];
    });
  }

  function installLandmarkFallback(img) {
    if (!img) return;
    const wrap = img.closest('.landmark-photo-wrap');
    let retried = false;
    img.addEventListener('error', async () => {
      if (retried) {
        img.hidden = true;
        const placeholder = wrap.querySelector('.landmark-placeholder');
        placeholder.hidden = false;
        placeholder.textContent = img.alt;
        return;
      }
      retried = true;
      try {
        const query = img.dataset.imageQuery.replace(/\.[^.]+$/, '');
        const response = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=1&srsearch=${encodeURIComponent(query)}&format=json&origin=*`);
        const data = await response.json();
        const title = data.query?.search?.[0]?.title;
        if (!title) throw new Error('No matching Commons image');
        img.src = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(title.replace(/^File:/, ''))}?width=1400`;
      } catch {
        img.hidden = true;
        const placeholder = wrap.querySelector('.landmark-placeholder');
        placeholder.hidden = false;
        placeholder.textContent = img.alt;
      }
    });
  }

  function setMapStyle(style) {
    mapStyle = ['pastel', 'landscape', 'shaded'].includes(style) ? style : 'pastel';
    $('#mapStyle').value = mapStyle;
    const frame = $('.map-frame');
    frame.classList.remove('map-pastel', 'map-landscape', 'map-shaded');
    frame.classList.add(`map-${mapStyle}`);
    const reveal = $('#revealMap svg');
    if (reveal) {
      reveal.classList.remove('map-pastel', 'map-landscape', 'map-shaded');
      reveal.classList.add(`map-${mapStyle}`);
    }
  }

  function startGuessing() {
    $('#gameScreen').classList.add('active-round');
    $('#briefing').hidden = true;
    $('#roundContent').hidden = false;
    current = 0;
    $('#turnBanner').innerHTML = turnMarkup();
    $('#guessStatus').textContent = 'Tippe auf die Karte, um deinen Tipp zu setzen.';
    startTurnTimer();
    renderScoreboard();
    map.focus();
  }

  function clearTurnTimer() {
    if (turnTimer) clearInterval(turnTimer);
    turnTimer = null;
  }

  function startTurnTimer() {
    clearTurnTimer();
    const display = $('#turnTimer');
    display.classList.toggle('urgent', false);
    if (!timerLimit) { display.textContent = 'Ohne Zeitlimit'; return; }
    secondsLeft = timerLimit;
    renderTimer();
    turnTimer = setInterval(() => {
      secondsLeft -= 1;
      renderTimer();
      if (secondsLeft <= 0) {
        clearTurnTimer();
        if (chosen) submitGuess();
        else skipTimedTurn();
      }
    }, 1000);
  }

  function renderTimer() {
    const display = $('#turnTimer');
    display.textContent = `${secondsLeft} Sek.`;
    display.classList.toggle('urgent', secondsLeft <= 10);
    if ([10, 5, 1].includes(secondsLeft)) $('#timerAnnouncement').textContent = `Noch ${secondsLeft} Sekunden.`;
    if (secondsLeft <= 0) $('#timerAnnouncement').textContent = 'Zeit abgelaufen.';
  }

  function clearAutoAdvance() {
    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    if (autoAdvanceTick) clearInterval(autoAdvanceTick);
    autoAdvanceTimer = null;
    autoAdvanceTick = null;
  }

  function nextRound() {
    clearAutoAdvance();
    round += 1;
    beginRound();
  }

  function turnMarkup() {
    const p = players[current];
    return `<span class="turn-dot" style="--player:${p.color}">${p.symbol}</span><span>${escapeHtml(p.name)} ist dran. Setze den Tipp auf der Weltkarte.</span>`;
  }

  function renderScoreboard() {
    $('#scoreboard').innerHTML = players.map((p, i) => `<div class="score-chip ${!revealed && i === current ? 'current' : ''}" style="--player:${p.color}"><span class="score-dot">${p.symbol}</span><span>${escapeHtml(p.name)}</span><strong>${gameMode === 'points' ? p.points : `${Math.round(p.totalKm).toLocaleString('de-DE')} km`}</strong></div>`).join('');
  }

  function renderScoreTrack() {
    const isPoints = gameMode === 'points';
    const target = isPoints ? targetPoints : targetKm;
    const valueFor = (player) => isPoints ? player.points : player.totalKm;
    const ticks = [];
    const step = isPoints ? 3 : Math.ceil(targetKm / 5 / 500) * 500;
    for (let value = 0; value <= target; value += step) {
      const bottom = value / target * 100;
      ticks.push(`<span class="track-tick" style="bottom:${bottom}%"><i></i><small>${isPoints ? value : value.toLocaleString('de-DE')}</small></span>`);
    }
    if (target % step !== 0) ticks.push(`<span class="track-tick target-tick" style="bottom:100%"><i></i><small>${target.toLocaleString('de-DE')}</small></span>`);
    const marks = players.map((p, i) => {
      const bottom = Math.min(100, valueFor(p) / target * 100);
      const offset = (i - (players.length - 1) / 2) * 8;
      const valueText = isPoints ? `${p.points} Punkte` : `${Math.round(p.totalKm).toLocaleString('de-DE')} km daneben`;
      return `<span class="track-marker" style="--player:${p.color};--bottom:${bottom}%;--offset:${offset}px" title="${escapeHtml(p.name)}: ${valueText}" aria-label="${escapeHtml(p.name)}, ${valueText}"><span>${p.symbol}</span></span>`;
    }).join('');
    $('#scoreTrack').innerHTML = `<div class="track-rail"></div>${ticks.join('')}${marks}`;
    $('#trackLegend').innerHTML = players.map((p) => `<div class="track-player" style="--player:${p.color}"><b>${p.symbol}</b><span>${escapeHtml(p.name)}</span><strong>${isPoints ? p.points : `${Math.round(p.totalKm).toLocaleString('de-DE')} km`}</strong></div>`).join('');
    $('.track-heading h2').textContent = isPoints ? 'Punkte' : 'km daneben';
  }

  function landmarkArt(type) {
    const art = type === 'tower'
      ? `<svg viewBox="0 0 160 100" aria-hidden="true"><path d="M0 74h160v26H0z" fill="#79b56a"/><path d="M0 69q18-17 36 0t36 0 36 0 36 0 36 0v9H0z" fill="#679c5e"/><path d="M58 79 74 34h12l16 45h-9L80 50 67 79zM67 58h26M72 42h17M64 78h32v5H64zM74 34 80 13l7 21z" fill="#354d70" stroke="#243d60" stroke-width="2" stroke-linejoin="round"/><circle cx="128" cy="22" r="11" fill="#ffe493"/><path d="M23 81V59h15v22M42 81V50h12v31M112 81V58h16v23M131 81V43h13v38" fill="#9cc8ce" stroke="#fff" stroke-width="2"/></svg>`
      : `<svg viewBox="0 0 160 100" aria-hidden="true"><path d="M0 74h160v26H0z" fill="#79b56a"/><path d="m0 72 22-24 16 8 19-28 18 21 21-16 20 25 14-13 30 29H0z" fill="#6e9a6a"/><path d="m5 65 21-7 11 4 17-28 18 23 19-10 14 15 23-5 18 9-9 10H8z" fill="#e6d09c" stroke="#bd9b61" stroke-width="2" stroke-linejoin="round"/><path d="M34 61v-9l7-6 7 6v10M82 61v-9l7-6 7 6v12M126 64v-9l7-6 7 6v12" fill="#b88349" stroke="#86623d" stroke-width="2"/><circle cx="131" cy="20" r="11" fill="#ffe493"/></svg>`;
    return `<div class="landmark-art">${art}</div>`;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function drawCamera() { map.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`); }

  function project(lat, lon) {
    const l = lon * Math.PI / 180;
    const p = lat * Math.PI / 180;
    const p2 = p * p;
    const p4 = p2 * p2;
    const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [(x + MAP.xmax) * MAP.k, (MAP.ytop - y) * MAP.k];
  }

  function unproject(x, y) {
    let low = -89.9;
    let high = 89.9;
    for (let i = 0; i < 32; i++) {
      const mid = (low + high) / 2;
      if (project(mid, 0)[1] > y) low = mid;
      else high = mid;
    }
    const lat = (low + high) / 2;
    const p = lat * Math.PI / 180;
    const p2 = p * p;
    const p4 = p2 * p2;
    const scale = 0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4));
    const lon = ((x / MAP.k - MAP.xmax) / scale) * 180 / Math.PI;
    return { lat, lon: Math.max(-180, Math.min(180, lon)) };
  }

  function renderMapShapes() {
    $('#continentLayer').innerHTML = MAP.countries.map((country) => `<path fill="${country.c}" d="${country.d}"/>`).join('');
  }

  function zoom(factor, cx = view.x + view.w / 2, cy = view.y + view.h / 2) {
    const nextW = Math.max(140, Math.min(1000, view.w * factor));
    const nextH = nextW * MAP.h / MAP.w;
    const rx = (cx - view.x) / view.w;
    const ry = (cy - view.y) / view.h;
    view = { x: cx - rx * nextW, y: cy - ry * nextH, w: nextW, h: nextH };
    view.x = Math.max(0, Math.min(MAP.w - view.w, view.x));
    view.y = Math.max(0, Math.min(MAP.h - view.h, view.y));
    drawCamera();
    renderPins();
  }

  function mapViewport() {
    const rect = map.getBoundingClientRect();
    const aspect = view.w / view.h;
    const rectAspect = rect.width / rect.height;
    if (rectAspect > aspect) {
      const width = rect.height * aspect;
      return { left: rect.left + (rect.width - width) / 2, top: rect.top, width, height: rect.height };
    }
    const height = rect.width / aspect;
    return { left: rect.left, top: rect.top + (rect.height - height) / 2, width: rect.width, height };
  }

  function eventPoint(event) {
    const box = mapViewport();
    const px = event.clientX - box.left, py = event.clientY - box.top;
    if (px < 0 || py < 0 || px > box.width || py > box.height) return null;
    return { x: view.x + (px / box.width) * view.w, y: view.y + (py / box.height) * view.h };
  }

  function renderPins() {
    pinLayer.replaceChildren();
    const markerScale = Math.pow(view.w / MAP.w, 1.5);
    (revealed ? guesses : []).forEach((g, i) => {
      if (!g) return;
      const p = players[i];
      const [x, y] = project(g.lat, g.lon);
      const pin = svg('g', { transform: `translate(${x} ${y}) scale(${revealed ? 1 : markerScale})`, filter: 'url(#pinShadow)' });
      pin.append(svg('circle', { r: 12, fill: p.color, stroke: '#fff', 'stroke-width': 3 }));
      pin.append(svg('text', { x: 0, y: 0, fill: '#fff', 'font-size': 12, 'font-weight': 900, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, p.symbol));
      pinLayer.append(pin);
    });
    if (chosen) {
      const [x, y] = project(chosen.lat, chosen.lon);
      const pin = svg('g', { transform: `translate(${x} ${y}) scale(${markerScale})`, filter: 'url(#pinShadow)' });
      pin.append(svg('circle', { r: 12, fill: players[current].color, stroke: '#fff', 'stroke-width': 4 }));
      pin.append(svg('text', { x: 0, y: 0, fill: '#fff', 'font-size': 12, 'font-weight': 900, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, players[current].symbol));
      pinLayer.append(pin);
    }
  }

  function svg(tag, attrs, content) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
    if (content != null) el.textContent = content;
    return el;
  }

  function setGuess(point) {
    if (revealed) return;
    chosen = unproject(point.x, point.y);
    const { lat, lon } = chosen;
    renderPins();
    $('#mapLegend').style.setProperty('--player', players[current].color);
    $('#guessStatus').textContent = `Tipp gesetzt: ${lat.toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'O' : 'W'}`;
    $('#submitGuess').disabled = false;
    $('#clearGuess').disabled = false;
  }

  map.addEventListener('keydown', (event) => {
    if (revealed || $('#roundContent').hidden) return;
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Enter' || event.key === ' ') {
      if (chosen) submitGuess();
      else $('#guessStatus').textContent = 'Nutze zuerst eine Pfeiltaste, um deinen Tipp zu positionieren.';
      return;
    }
    const projected = chosen ? project(chosen.lat, chosen.lon) : [view.x + view.w / 2, view.y + view.h / 2];
    let point = { x: projected[0], y: projected[1] };
    const step = Math.max(2, view.w * 0.025);
    if (event.key === 'ArrowUp') point.y -= step;
    if (event.key === 'ArrowDown') point.y += step;
    if (event.key === 'ArrowLeft') point.x -= step;
    if (event.key === 'ArrowRight') point.x += step;
    setGuess(point);
  });

  function submitGuess() {
    if (!chosen || revealed) return;
    clearTurnTimer();
    guesses[current] = chosen;
    chosen = null;
    $('#submitGuess').disabled = true;
    $('#clearGuess').disabled = true;
    if (current < players.length - 1) {
      current += 1;
      $('#roundContent').hidden = true;
      $('#handoff').hidden = false;
      $('#handoff').innerHTML = `<h2>Weitergeben an ${escapeHtml(players[current].name)}</h2><p>Die bisherigen Tipps bleiben geheim. Gib das Gerät weiter, wenn alle bereit sind.</p><button class="primary" id="readyForGuess" type="button">Ich bin bereit <span aria-hidden="true">→</span></button>`;
      $('#readyForGuess').addEventListener('click', showNextGuesser);
      $('#readyForGuess').focus();
    } else {
      revealRound();
    }
    renderScoreboard();
  }

  function skipTimedTurn() {
    guesses[current] = null;
    chosen = null;
    $('#submitGuess').disabled = true;
    $('#clearGuess').disabled = true;
    if (current < players.length - 1) {
      current += 1;
      $('#roundContent').hidden = true;
      $('#handoff').hidden = false;
      $('#handoff').innerHTML = `<h2>Zeit abgelaufen</h2><p>${escapeHtml(players[current - 1].name)} hat keinen Tipp abgegeben. Jetzt ist ${escapeHtml(players[current].name)} dran.</p><button class="primary" id="readyForGuess" type="button">Weiter <span aria-hidden="true">→</span></button>`;
      $('#readyForGuess').addEventListener('click', showNextGuesser);
      $('#readyForGuess').focus();
    } else {
      revealRound();
    }
    renderScoreboard();
  }

  function showNextGuesser() {
    $('#handoff').hidden = true;
    $('#roundContent').hidden = false;
    $('#turnBanner').innerHTML = turnMarkup();
    $('#guessStatus').textContent = 'Tippe auf die Karte, um deinen Tipp zu setzen.';
    $('#mapLegend').style.setProperty('--player', players[current].color);
    chosen = null;
    view = { x: 0, y: 0, w: MAP.w, h: MAP.h };
    drawCamera();
    renderPins();
    $('#submitGuess').disabled = true;
    $('#clearGuess').disabled = true;
    startTurnTimer();
    renderScoreboard();
    map.focus();
  }

  function distanceKm(a, b) {
    const rad = (deg) => deg * Math.PI / 180;
    const dLat = rad(b.lat - a.lat);
    const dLon = rad(b.lon - a.lon);
    const q = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 6371.0088 * 2 * Math.atan2(Math.sqrt(q), Math.sqrt(1 - q));
  }

  function greatCirclePoints(a, b, steps = 80) {
    const vector = ({ lat, lon }) => {
      const latRad = lat * Math.PI / 180;
      const lonRad = lon * Math.PI / 180;
      return [Math.cos(latRad) * Math.cos(lonRad), Math.cos(latRad) * Math.sin(lonRad), Math.sin(latRad)];
    };
    const va = vector(a), vb = vector(b);
    const dot = Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
    const angle = Math.acos(dot);
    const sinAngle = Math.sin(angle);
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      let v;
      if (angle < 1e-8) {
        v = va.map((n, k) => n * (1 - t) + vb[k] * t);
      } else if (Math.abs(sinAngle) < 1e-8) {
        const basis = Math.abs(va[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
        const orthogonal = [va[1] * basis[2] - va[2] * basis[1], va[2] * basis[0] - va[0] * basis[2], va[0] * basis[1] - va[1] * basis[0]];
        const orthLength = Math.hypot(...orthogonal);
        v = va.map((n, k) => n * Math.cos(Math.PI * t) + orthogonal[k] / orthLength * Math.sin(Math.PI * t));
      } else {
        const wa = Math.sin((1 - t) * angle) / sinAngle;
        const wb = Math.sin(t * angle) / sinAngle;
        v = va.map((n, k) => n * wa + vb[k] * wb);
      }
      const length = Math.hypot(...v);
      const lat = Math.atan2(v[2] / length, Math.hypot(v[0], v[1]) / length) * 180 / Math.PI;
      const lon = Math.atan2(v[1], v[0]) * 180 / Math.PI;
      const [x, y] = project(lat, lon);
      points.push({ x, y });
    }
    return points;
  }

  function routePath(points) {
    const chunks = [];
    let active = [];
    points.forEach((point) => {
      if (active.length && Math.abs(point.x - active[active.length - 1].x) > MAP.w / 2) {
        if (active.length > 1) chunks.push(active);
        active = [];
      }
      active.push(point);
    });
    if (active.length > 1) chunks.push(active);
    return chunks.map((chunk) => chunk.map((point, i) => `${i ? 'L' : 'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(''));
  }

  function revealRound() {
    clearTurnTimer();
    revealed = true;
    $('#roundContent').hidden = true;
    $('#handoff').hidden = true;
    $('#briefing').hidden = true;
    const place = activePlace();
    const ordered = guesses.map((guess, index) => guess ? ({ player: players[index], index, guess, distance: distanceKm(guess, place) }) : ({ player: players[index], index, guess: null, distance: Infinity, skipped: true })).sort((a, b) => a.distance - b.distance || a.index - b.index);
    const roundStartingKm = players.map((player) => player.totalKm);
    let validRank = 0;
    ordered.forEach((result, index) => {
      if (result.skipped) { result.rank = null; result.points = 0; return; }
      result.rank = validRank > 0 && Math.abs(result.distance - ordered[index - 1].distance) < 0.001 ? ordered[index - 1].rank : validRank;
      result.points = gameMode === 'points' ? ([3, 2, 1][result.rank] || 0) : 0;
      result.player.points += result.points;
      result.player.totalKm += result.distance;
      validRank += 1;
    });
    roundHistory.push({ round, place: { name: place.name, location: place.location }, players: guesses.map((guess, index) => ({ index, guess: guess ? { ...guess } : null, distance: guess ? distanceKm(guess, place) : null })) });
    renderPins();
    renderScoreboard();
    renderScoreTrack();
    const roundLeaders = ordered.filter((result) => !result.skipped && result.rank === 0);
    const winner = roundLeaders[0];
    const topScore = Math.max(...players.map((player) => player.points));
    const reachedKmLimit = players.some((player) => player.totalKm >= targetKm);
    gameEnded = gameMode === 'points' ? topScore >= targetPoints : reachedKmLimit;
    const firstKmLoserIndex = gameMode === 'distance' ? guesses.findIndex((guess, index) => guess && roundStartingKm[index] < targetKm && roundStartingKm[index] + distanceKm(guess, place) >= targetKm) : -1;
    const winners = gameMode === 'points'
      ? (gameEnded ? players.filter((player) => player.points === topScore) : [])
      : (gameEnded ? (() => { const pool = players.filter((player) => player.index !== firstKmLoserIndex); const best = Math.min(...pool.map((player) => player.totalKm)); return pool.filter((player) => Math.abs(player.totalKm - best) < 0.001); })() : []);
    const losers = gameMode === 'distance' && gameEnded && firstKmLoserIndex >= 0 ? [players[firstKmLoserIndex]] : [];
    const rows = ordered.map((r) => `<div class="result-row" style="--player:${r.player.color}"><span class="rank-badge">${r.skipped ? '–' : r.rank + 1}</span><span class="result-symbol">${r.player.symbol}</span><span class="result-name">${escapeHtml(r.player.name)}</span><span class="result-distance">${r.skipped ? 'Kein Tipp' : formatDistance(r.distance)}</span><strong class="result-points ${gameMode === 'distance' ? 'km-total' : ''}">${gameMode === 'points' ? (r.points ? `+${r.points}` : '±0') : `Gesamt ${Math.round(r.player.totalKm).toLocaleString('de-DE')} km`}</strong></div>`).join('');
    const gameMessage = gameEnded
      ? gameMode === 'points' ? (winners.length > 1 ? `Gemeinsamer Sieg: ${winners.map((p) => escapeHtml(p.name)).join(' & ')}` : `${escapeHtml(winners[0].name)} gewinnt das Spiel!`)
        : `${losers.map((p) => escapeHtml(p.name)).join(' & ')} hat zuerst die Verlustgrenze erreicht. ${winners.map((p) => escapeHtml(p.name)).join(' & ')} ${winners.length > 1 ? 'gewinnen' : 'gewinnt'} mit der kleinsten Gesamtdistanz!`
      : roundLeaders.length > 1 ? `Geteilte Führung: ${roundLeaders.map((result) => escapeHtml(result.player.name)).join(' & ')} waren gleich nah!` : winner ? `${escapeHtml(winner.player.name)} war am nächsten dran!` : 'Diese Runde hat niemand getippt.';
    const winnerSummary = gameEnded ? winnerHistoryMarkup(winners) : '';
    $('#results').innerHTML = `<h2>${gameMessage} <span aria-hidden="true">✦</span></h2><p class="muted">${escapeHtml(place.name)} liegt bei ${escapeHtml(place.location)}. Die Linien zeigen die Großkreis-Entfernung.</p><div class="reveal-map" id="revealMap"><div class="reveal-controls" aria-label="Kartensteuerung"><select id="revealMapStyle" aria-label="Kartenstil"><option value="pastel">Pastell</option><option value="landscape">Landschaft</option><option value="shaded">Schattierung</option></select><button type="button" id="revealZoomIn" aria-label="Vergrößern">＋</button><button type="button" id="revealZoomOut" aria-label="Verkleinern">−</button><button type="button" id="revealZoomReset" aria-label="Karte zurücksetzen">Welt</button></div></div><div class="result-list">${rows}</div>${winnerSummary}${gameEnded ? '<p class="auto-countdown">Spiel beendet.</p>' : '<p class="auto-countdown" id="nextCountdown">Die nächste Runde startet automatisch in 12 Sek.</p>'}<div class="result-actions">${gameEnded ? '<button class="primary" id="newGameFromResult" type="button">Neues Spiel</button>' : '<button class="primary" id="nextRound" type="button">Jetzt weiter <span aria-hidden="true">→</span></button>'}</div>`;
    $('#results').hidden = false;
    drawRevealMap(place);
    bindRevealMap();
    if (gameEnded) $('#newGameFromResult').addEventListener('click', resetGame);
    else {
      let seconds = 12;
      $('#nextRound').addEventListener('click', nextRound);
      autoAdvanceTick = setInterval(() => {
        seconds -= 1;
        const countdown = $('#nextCountdown');
        if (countdown) countdown.textContent = `Die nächste Runde startet automatisch in ${seconds} Sek.`;
      }, 1000);
      autoAdvanceTimer = setTimeout(nextRound, 12000);
    }
    $('#results').focus();
  }

  function formatDistance(km) { return `${km.toLocaleString('de-DE', { maximumFractionDigits: 1 })} km`; }

  function formatCoordinates(point) {
    if (!point) return 'Kein Tipp';
    const lat = `${Math.abs(point.lat).toFixed(1)}° ${point.lat >= 0 ? 'N' : 'S'}`;
    const lon = `${Math.abs(point.lon).toFixed(1)}° ${point.lon >= 0 ? 'O' : 'W'}`;
    return `${lat}, ${lon}`;
  }

  function winnerHistoryMarkup(winners) {
    return `<section class="winner-summary"><h3>Tipps der Gewinner</h3>${winners.map((player) => {
      const entries = roundHistory.map((entry) => {
        const result = entry.players[player.index];
        return `<article class="winner-round"><span class="winner-round-number">Runde ${entry.round}</span><strong>${escapeHtml(entry.place.name)}</strong><span>Dein Tipp: ${formatCoordinates(result.guess)}</span><span>Lösung: ${escapeHtml(entry.place.location)}</span><b>${result.distance == null ? 'Kein Tipp' : formatDistance(result.distance)}</b></article>`;
      }).join('');
      return `<div class="winner-player"><h4 style="--player:${player.color}"><span>${player.symbol}</span> ${escapeHtml(player.name)}</h4><div class="winner-rounds">${entries}</div></div>`;
    }).join('')}</section>`;
  }

  function drawRevealMap(place) {
    const correct = { lat: place.lat, lon: place.lon };
    const [x, y] = project(correct.lat, correct.lon);
    const svgMap = document.createElementNS(NS, 'svg');
    const routeData = guesses.map((guess, i) => guess ? { player: players[i], guess, points: greatCirclePoints(guess, correct) } : null).filter(Boolean);
    const allPoints = [[x, y], ...routeData.flatMap((route) => route.points.map((point) => [point.x, point.y]))];
    const xs = allPoints.map((point) => point[0]), ys = allPoints.map((point) => point[1]);
    const aspect = MAP.w / MAP.h;
    const rangeW = Math.max(...xs) - Math.min(...xs) + 60;
    const rangeH = Math.max(...ys) - Math.min(...ys) + 60;
    const width = Math.min(MAP.w, Math.max(220, rangeW, rangeH * aspect));
    const height = width / aspect;
    const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
    const vx = Math.max(0, Math.min(MAP.w - width, centerX - width / 2));
    const vy = Math.max(0, Math.min(MAP.h - height, centerY - height / 2));
    revealView = { x: vx, y: vy, w: width, h: height };
    svgMap.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const lines = routeData.map((route) => routePath(route.points).map((d) => `<path d="${d}" fill="none" stroke="${route.player.color}" opacity=".9"/>`).join('')).join('');
    const guessesMarkup = routeData.map((route) => { const [gx, gy] = project(route.guess.lat, route.guess.lon); return `<g transform="translate(${gx} ${gy})" class="reveal-marker guess-marker"><circle fill="${route.player.color}" stroke="white"/><text fill="white" font-weight="900" text-anchor="middle" dominant-baseline="central">${route.player.symbol}</text></g>`; }).join('');
    svgMap.innerHTML = `<rect class="reveal-ocean" x="0" y="0" width="${MAP.w}" height="${MAP.h}" fill="#8fd1ec"/><image class="terrain-layer" x="0" y="0" width="${MAP.w}" height="${MAP.h}" href="https://commons.wikimedia.org/wiki/Special:FilePath/Equal%20Earth%20projection%20SW.jpg?width=2400" preserveAspectRatio="none"/><g class="reveal-countries">${mapShapes()}</g><g class="distance-lines">${lines}</g>${guessesMarkup}<g transform="translate(${x} ${y})" class="reveal-marker solution-marker"><circle fill="#0f2c63" stroke="white"/><text fill="white" font-weight="900" text-anchor="middle" dominant-baseline="central">★</text></g>`;
    $('#revealMap').prepend(svgMap);
    svgMap.classList.add(`map-${mapStyle}`);
    $('#revealMapStyle').value = mapStyle;
    $('#revealMapStyle').addEventListener('change', (event) => setMapStyle(event.target.value));
    setMapStyle(mapStyle);
    updateRevealCamera();
  }

  function updateRevealCamera() {
    const svgMap = $('#revealMap svg');
    if (!svgMap || !revealView) return;
    svgMap.setAttribute('viewBox', `${revealView.x} ${revealView.y} ${revealView.w} ${revealView.h}`);
    const viewport = revealViewport();
    const pixelsPerUnit = viewport.width / revealView.w;
    svgMap.querySelectorAll('.guess-marker circle').forEach((circle) => { circle.setAttribute('r', 4.5 / pixelsPerUnit); circle.setAttribute('stroke-width', 1 / pixelsPerUnit); });
    svgMap.querySelectorAll('.solution-marker circle').forEach((circle) => { circle.setAttribute('r', 5.5 / pixelsPerUnit); circle.setAttribute('stroke-width', 1 / pixelsPerUnit); });
    svgMap.querySelectorAll('.reveal-marker text').forEach((label) => label.setAttribute('font-size', 6 / pixelsPerUnit));
    svgMap.querySelectorAll('.distance-lines path').forEach((path) => { path.setAttribute('stroke-width', 1 / pixelsPerUnit); path.setAttribute('stroke-dasharray', `${3 / pixelsPerUnit} ${2 / pixelsPerUnit}`); });
  }

  function revealViewport() {
    const rect = $('#revealMap svg').getBoundingClientRect();
    const aspect = revealView.w / revealView.h;
    const rectAspect = rect.width / rect.height;
    if (rectAspect > aspect) {
      const width = rect.height * aspect;
      return { left: rect.left + (rect.width - width) / 2, top: rect.top, width, height: rect.height };
    }
    const height = rect.width / aspect;
    return { left: rect.left, top: rect.top + (rect.height - height) / 2, width: rect.width, height };
  }

  function revealPoint(event) {
    const rect = revealViewport();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    if (!rect.width || !rect.height || x < 0 || y < 0 || x > rect.width || y > rect.height) return null;
    return { x: revealView.x + x / rect.width * revealView.w, y: revealView.y + y / rect.height * revealView.h };
  }

  function revealZoom(factor, point = { x: revealView.x + revealView.w / 2, y: revealView.y + revealView.h / 2 }) {
    const nextW = Math.max(50, Math.min(MAP.w, revealView.w * factor));
    const nextH = nextW * MAP.h / MAP.w;
    const rx = (point.x - revealView.x) / revealView.w;
    const ry = (point.y - revealView.y) / revealView.h;
    revealView = { x: point.x - rx * nextW, y: point.y - ry * nextH, w: nextW, h: nextH };
    revealView.x = Math.max(0, Math.min(MAP.w - nextW, revealView.x));
    revealView.y = Math.max(0, Math.min(MAP.h - nextH, revealView.y));
    updateRevealCamera();
  }

  function bindRevealMap() {
    const frame = $('#revealMap');
    $('#revealZoomIn').addEventListener('click', () => revealZoom(0.7));
    $('#revealZoomOut').addEventListener('click', () => revealZoom(1.42));
    $('#revealZoomReset').addEventListener('click', () => { revealView = { x: 0, y: 0, w: MAP.w, h: MAP.h }; updateRevealCamera(); });
    frame.addEventListener('wheel', (event) => { event.preventDefault(); const point = revealPoint(event); if (point) revealZoom(event.deltaY < 0 ? 0.82 : 1.22, point); }, { passive: false });
    frame.addEventListener('pointerdown', (event) => {
      if (event.target.closest('.reveal-controls')) return;
      revealPointer = { x: event.clientX, y: event.clientY, viewX: revealView.x, viewY: revealView.y };
      frame.setPointerCapture(event.pointerId);
    });
    frame.addEventListener('pointermove', (event) => {
      if (!revealPointer) return;
      const rect = revealViewport();
      const dx = (event.clientX - revealPointer.x) / rect.width * revealView.w;
      const dy = (event.clientY - revealPointer.y) / rect.height * revealView.h;
      revealView.x = Math.max(0, Math.min(MAP.w - revealView.w, revealPointer.viewX - dx));
      revealView.y = Math.max(0, Math.min(MAP.h - revealView.h, revealPointer.viewY - dy));
      updateRevealCamera();
    });
    frame.addEventListener('pointerup', () => { revealPointer = null; });
    frame.addEventListener('pointercancel', () => { revealPointer = null; });
  }

  function mapShapes() {
    return MAP.countries.map((country) => `<path fill="${country.c}" d="${country.d}"/>`).join('');
  }

  function resetGame() {
    clearTurnTimer();
    clearAutoAdvance();
    $('#setupScreen').hidden = false;
    $('#gameScreen').hidden = true;
    $('#topMeta').hidden = true;
    $('#newGameButton').hidden = true;
    players = [];
    round = 0;
    fields.replaceChildren();
    addPlayer(); addPlayer();
    $('#startGame').focus();
  }

  function renderIntroFan() {
    const fan = $('#introFan');
    if (!fan) return;
    const samples = [
      TOPICS.find((t) => t.id === 'buildings').places[0],
      TOPICS.find((t) => t.id === 'nature').places[0],
      TOPICS.find((t) => t.id === 'new-wonders').places[0],
      TOPICS.find((t) => t.id === 'monuments').places[0]
    ];
    const angles = [-11, -4, 5, 13];
    fan.innerHTML = samples.map((place, i) => `<div class="postcard" style="--r:${angles[i]}deg;--i:${i}"><img src="${place.image}" alt="" loading="lazy" onerror="this.style.display='none'"></div>`).join('');
  }

  $('#addPlayer').addEventListener('click', () => addPlayer());
  renderTopics();
  renderIntroFan();
  $('#gameMode').addEventListener('input', updateModeSettings);
  ['#targetPoints', '#targetKm', '#timerSlider'].forEach((selector) => $(selector).addEventListener('input', syncSetupSliders));
  $('#mapStyle').addEventListener('change', (event) => setMapStyle(event.target.value));
  updateModeSettings();
  setMapStyle('pastel');
  $('#startGame').addEventListener('click', startGame);
  $('#newGameButton').addEventListener('click', resetGame);
  $('#submitGuess').addEventListener('click', submitGuess);
  $('#clearGuess').addEventListener('click', () => {
    chosen = null;
    renderPins();
    $('#guessStatus').textContent = 'Tipp gelöscht. Tippe auf die Karte, um neu zu raten.';
    $('#submitGuess').disabled = true;
    $('#clearGuess').disabled = true;
  });
  $('#zoomIn').addEventListener('click', () => zoom(0.7));
  $('#zoomOut').addEventListener('click', () => zoom(1.42));
  $('#zoomReset').addEventListener('click', () => { view = { x: 0, y: 0, w: MAP.w, h: MAP.h }; drawCamera(); renderPins(); });
  map.addEventListener('wheel', (event) => { event.preventDefault(); const point = eventPoint(event); if (point) zoom(event.deltaY < 0 ? 0.82 : 1.22, point.x, point.y); }, { passive: false });
  map.addEventListener('pointerdown', (event) => { if (revealed || $('#roundContent').hidden || !eventPoint(event)) return; pointer = { x: event.clientX, y: event.clientY, viewX: view.x, viewY: view.y, moved: false }; map.setPointerCapture(event.pointerId); });
  map.addEventListener('pointermove', (event) => {
    if (!pointer) return;
    const box = mapViewport();
    const dx = (event.clientX - pointer.x) / box.width * view.w;
    const dy = (event.clientY - pointer.y) / box.height * view.h;
    if (Math.abs(dx) + Math.abs(dy) > 4) pointer.moved = true;
    if (pointer.moved && view.w < 999) {
      view.x = Math.max(0, Math.min(MAP.w - view.w, pointer.viewX - dx));
      view.y = Math.max(0, Math.min(MAP.h - view.h, pointer.viewY - dy));
      drawCamera();
      renderPins();
    }
  });
  map.addEventListener('pointerup', (event) => {
    if (!pointer) return;
    const point = eventPoint(event);
    if (!pointer.moved && point && !revealed && !$('#roundContent').hidden) setGuess(point);
    pointer = null;
  });

  addPlayer(); addPlayer();
})();

/* Wo ist …? – Sprachen: Deutsch (de), Portugiesisch/Brasilien (pt), Englisch (en).
   Die festen Texte in index.html sind deutsch und tragen data-i18n-Marken; für pt/en werden sie hier ersetzt.
   Texte, die app.js zusammensetzt, kommen über t('schlüssel', {…}). Orte (Namen, Länder, Rätsel, Fakten, Einleitungen)
   liegen in js/lang-en.js und js/lang-pt.js (erzeugt von tools/build_i18n.py). */
(function (root) {
  'use strict';
  var LANGS = ['de', 'pt', 'en'];
  var LOCALE = { de: 'de-DE', pt: 'pt-BR', en: 'en-GB' };
  var KEY = 'woist.lang';
  var plural = function (n, one, many) { return n === 1 ? one : many; };

  var D = {};

  /* ---------- Deutsch (nur, was app.js zusammensetzt; das Feste steht in index.html) ---------- */
  D.de = {
    'app.title': 'Wo ist …?', 'app.short': 'Wo ist?', 'q.where': 'Wo ist …',
    'top.new': 'Neues Spiel', 'top.leave': 'Verlassen', 'top.room': 'Raum {code}', 'top.round': 'Runde {n}',
    'color.0': 'Rot', 'color.1': 'Blau', 'color.2': 'Grün', 'color.3': 'Gelb', 'color.4': 'Lila',
    'cpu.easy': 'leicht', 'cpu.medium': 'mittel', 'cpu.hard': 'schwer',
    'cat.wunder_neu': 'Neue Weltwunder', 'cat.wunder_alt': 'Antike Weltwunder', 'cat.nationalparks': 'Nationalparks', 'cat.naturwunder': 'Naturwunder',
    'cat.gebaeude': 'Bedeutende Gebäude', 'cat.historisch': 'Historische Orte', 'cat.extremorte': 'Extremorte', 'cat.geschichte': 'Schauplätze der Geschichte',
    'cat.superstaedte': 'Superlativ-Städte', 'cat.lebewesen': 'Tiere und Pflanzen', 'cat.tiere': 'Wo Tiere das Sagen haben', 'cat.ursprung': 'Ursprung', 'cat.ureinwohner': 'Ureinwohner', 'cat.filmorte': 'Filmschauplätze', 'cat.erfindungen': 'Erfindungen',
    'reg.eu': 'Europa', 'reg.as': 'Asien', 'reg.af': 'Afrika', 'reg.na': 'Nordamerika', 'reg.sa': 'Südamerika', 'reg.oz': 'Ozeanien',
    'zoom.world': 'Welt', 'zoom.overview': 'Übersicht',
    'km.in': 'drin!', 'km.lt1': '< 1 km', 'and': 'und',
    'unlimited': 'unbegrenzt', 'secs': '{n} Sek.',
    'setup.human': 'Mensch', 'setup.nameHuman': 'Name Spieler {n} ({color})', 'setup.nameCpu': 'Name Computer {n} ({color})',
    'setup.cpuLevel': 'Stärke Computer {color}', 'setup.remove': '{name} entfernen',
    'setup.count': function (p) { return p.n === 1 ? 'du spielst allein' : p.n + ' Spieler' + (p.c ? ', davon ' + p.c + ' Computer' : '') + (p.full ? ' · voll' : ''); },
    'toast.zoom': 'Tipp: Mit zwei Fingern in die Karte zoomen, dann triffst du genauer.',
    'mode.points.solo': 'Allein zählt die Entfernung: bis 300 km gibt es 3 Punkte, bis 1000 km 2, bis 2500 km 1. Wie viele Runden brauchst du bis zum Ziel?',
    'mode.km.solo': 'Allein: Die Kilometer daneben werden addiert (höchstens 2000 pro Runde). Wie viele Runden schaffst du, bis das Limit überschritten ist?',
    'time.note.solo': 'Ohne Nadel gibt es 0 Punkte bzw. 2000 km.', 'time.note.offSolo': 'Lass dir Zeit.',
    'end.soloGoal': '🏆 Ziel erreicht!', 'end.soloOver': 'Limit überschritten', 'end.soloEnd': 'Dein Ergebnis',
    'end.soloRounds': function (p) { return 'Du hast ' + p.n + ' ' + plural(p.n, 'Runde', 'Runden') + ' unter dem Limit geschafft.'; }, 'end.soloAvg': 'Deine Tipps lagen im Schnitt {km} km daneben, der beste: {best}.',
    'end.rounds': function (p) { return p.n + ' ' + plural(p.n, 'Runde', 'Runden'); }, 'say.revealSolo': '{place} liegt in {where}. Dein Tipp: {km}.',
    'mode.points': 'Punkte', 'mode.km': 'Kilometer',
    'mode.points.text': 'Der Nächste bekommt 3 Punkte, der Zweite 2, der Dritte 1. Wer zuerst das Ziel erreicht, gewinnt – oder ihr spielt unbegrenzt.',
    'mode.km.text': 'Die Kilometer daneben werden addiert (höchstens 2000 pro Runde). Wer über dem Limit liegt, ist raus. Der Letzte gewinnt – oder ihr spielt unbegrenzt.',
    'goal.aria': 'Ziel', 'limit.aria': 'Limit',
    'cats.none': 'keine – andere Kategorie oder Kontinente wählen',
    'cats.short': 'nur {n} – höchstens {max} Punkte, das Ziel {goal} ist nicht erreichbar',
    'cats.few': function (p) { return 'nur ' + p.n + ' – das Spiel endet spätestens nach ' + p.n + ' ' + plural(p.n, 'Runde', 'Runden'); },
    'cats.n': '{n} Sehenswürdigkeiten',
    'cats.all': 'Alle wählen', 'cats.one': 'Nur eine',
    'reg.all': 'Ganze Welt',
    'time.note.on': 'Wer bis dahin nicht tippt, landet ganz hinten.', 'time.note.off': 'Jeder lässt sich Zeit.',
    'goal.pointsU': '<b>Punkte</b> · unbegrenzt', 'goal.kmU': '<b>Kilometer</b> · unbegrenzt',
    'goal.points': 'Ziel: <b>{n} Punkte</b>', 'goal.km': 'Limit: <b>{n} km</b>', 'goal.time': ' · <b>{n} Sek.</b> pro Tipp',
    'tag.out': 'raus', 'tag.dropsOut': 'scheidet aus', 'tag.turnYou': 'du bist dran', 'tag.turn': 'ist dran', 'tag.timeUp': 'Zeit um',
    'tag.done': '✓ getippt', 'tag.away': 'nicht verbunden', 'tag.guessing': 'tippt …', 'pts': 'Pkt.',
    'q.learnAria': 'Mehr über {name} erfahren', 'q.solved': 'Runde {n} · aufgelöst', 'q.showAria': 'Karte {name} zeigen', 'q.learn': 'ⓘ Mehr erfahren',
    'rv.title': function (p) { return 'Rückschau · ' + p.n + ' ' + plural(p.n, 'Runde', 'Runden'); }, 'rv.all': 'Alle Tipps', 'rv.hint': 'Runde antippen für Details', 'rv.allRounds': 'Alle Runden', 'rv.done': 'Fertig',
    'noguess': 'kein Tipp',
    'wait.title': 'Gleich wird aufgelöst', 'wait.missing': 'Es fehlt noch {names}.', 'wait.moment': 'Einen Moment …',
    'wait.away': function (p) { return p.names + ' ' + (p.n > 1 ? 'sind' : 'ist') + ' gerade nicht verbunden – nach 45 Sekunden tippt der Gastgeber mit.'; },
    'wait.left': 'noch {n} tippen',
    'watch.title': 'Du schaust zu', 'watch.hint': 'Wähle eine Farbe, um mitzutippen.', 'watch.pick': 'Farbe wählen',
    'turn.away': 'nicht verbunden, du tippst mit', 'turn.noSeat': 'noch kein Gerät, du tippst mit',
    'turn.cpu': 'tippt gerade …', 'turn.move': 'Nadel verschieben: noch mal tippen.', 'turn.tap': 'Tippe auf die Karte, wo es liegt.',
    'turn.submit': 'Tipp abgeben', 'turn.last': 'als Letzte(r)',
    'max': 'max.', 'maxTitle': 'zählt höchstens {n} km',
    'res.result': 'Ergebnis', 'res.next': 'Nächste Runde', 'res.finish': 'Spiel beenden', 'res.sure': 'Wirklich beenden?',
    'ho.turn': '{name} ist dran', 'ho.secs': '{n} Sekunden für den Tipp', 'ho.go': 'Los!',
    'say.turn': '{name} ist dran.', 'say.reveal': '{place} liegt in {where}. Am nächsten: {names}.',
    'toast.timeUp': 'Zeit um – {name} hat keinen Tipp.',
    'intro.round': 'Runde {n} · Wo ist …', 'intro.go': 'Antippen zum Weiterspielen',
    'end.win': '🏆 {names} gewinnt!', 'end.wins': '🏆 {names} gewinnen!',
    'end.note': 'Alle {n} Sehenswürdigkeiten sind gespielt – das Spiel ist zu Ende.',
    'end.leave': 'Raum verlassen', 'end.new': 'Neues Spiel',
    'end.outIn': 'raus in Runde {n}', 'end.points': function (p) { return p.n + ' ' + plural(p.n, 'Punkt', 'Punkte'); },
    'online.late': 'Zu spät: Für {name} wurde in der Zwischenzeit schon getippt.',
    'online.gone': 'Den Raum gibt es nicht mehr.', 'online.bad': 'Dieses Gerät versteht den Spielstand nicht. Bitte die Seite neu laden.',
    'online.newGame': '{name} hat ein neues Spiel gestartet.', 'online.nextRound': '{name} hat die nächste Runde gestartet.', 'online.ended': '{name} hat das Spiel beendet.',
    'online.someone': 'Ein Mitspieler', 'online.failed': 'Das hat nicht geklappt – keine Verbindung?',
    'online.createFail': 'Online-Spiel ließ sich nicht starten. Ist das Gerät mit dem Internet verbunden?',
    'online.codeBad': 'Der Raum-Code hat 4 Zeichen, z. B. K7MX.',
    'online.noRoom': 'Den Raum {code} gibt es nicht.', 'online.noConn': 'Keine Verbindung zum Raum {code}.', 'online.willRejoin': ' Sobald das Netz da ist, geht es zurück.',
    'online.lost': 'Verbindung zum Raum verloren.', 'lang.fail': 'Die Sprache konnte nicht geladen werden.',
    'seat.cpu': 'Computer', 'seat.you': 'du', 'seat.other': 'anderes Gerät', 'seat.away': 'nicht verbunden', 'seat.free': 'frei',
    'seat.release': 'Freigeben', 'seat.takeover': 'Übernehmen', 'seat.me': 'Das bin ich',
    'seat.taken': '{name} spielt schon auf einem anderen Gerät.',
    'share.text': 'Spiel mit bei „Wo ist …?“ – Raum {code}', 'share.copied': 'Einladung kopiert.',
    'confirm.newTitle': 'Neues Spiel beginnen?', 'confirm.newText': 'Das laufende Spiel wird beendet, der Spielstand geht verloren.', 'confirm.newBtn': 'Neues Spiel',
    'confirm.leaveTitle': 'Raum verlassen?', 'confirm.leaveText': 'Die anderen können ohne dich weiterspielen. Mit dem Code kommst du wieder hinein.', 'confirm.leaveBtn': 'Verlassen',
    'photo.done': '📷 Alle {n} Fotos sind offline gespeichert.', 'photo.saving': '📷 Fotos für offline werden gespeichert … {have} / {n}',
    'photo.offline': '📷 Ohne Internet: {have} von {n} Fotos gespeichert – die übrigen fehlen.'
  };

  /* ---------- Englisch ---------- */
  D.en = {
    'app.title': 'Where is …?', 'app.short': 'Where is?', 'q.where': 'Where is …',
    'top.menu': 'Menu', 'online.two': 'Playing online takes at least two players.', 'menu.lang': 'Language',
    'top.rules': 'Rules', 'top.new': 'New game', 'top.leave': 'Leave', 'top.room': 'Room {code}', 'top.round': 'Round {n}',
    'color.0': 'Red', 'color.1': 'Blue', 'color.2': 'Green', 'color.3': 'Yellow', 'color.4': 'Purple',
    'cpu.easy': 'easy', 'cpu.medium': 'medium', 'cpu.hard': 'hard',
    'cat.wunder_neu': 'New Wonders of the World', 'cat.wunder_alt': 'Ancient Wonders', 'cat.nationalparks': 'National Parks', 'cat.naturwunder': 'Natural Wonders',
    'cat.gebaeude': 'Notable Buildings', 'cat.historisch': 'Historic Sites', 'cat.extremorte': 'Extreme Places', 'cat.geschichte': 'Scenes of History',
    'cat.superstaedte': 'Superlative Cities', 'cat.lebewesen': 'Animals and Plants', 'cat.tiere': 'Where Animals Rule', 'cat.ursprung': 'Origins', 'cat.ureinwohner': 'Native and Ancient Peoples', 'cat.filmorte': 'Film Locations', 'cat.erfindungen': 'Inventions',
    'reg.eu': 'Europe', 'reg.as': 'Asia', 'reg.af': 'Africa', 'reg.na': 'North America', 'reg.sa': 'South America', 'reg.oz': 'Oceania',
    'zoom.world': 'World', 'zoom.overview': 'Overview',
    'km.in': 'inside!', 'km.lt1': '< 1 km', 'and': 'and',
    'unlimited': 'unlimited', 'secs': '{n} sec.',
    'setup.human': 'Human', 'setup.nameHuman': 'Name of player {n} ({color})', 'setup.nameCpu': 'Name of computer {n} ({color})',
    'setup.cpuLevel': 'Difficulty of the {color} computer', 'setup.remove': 'Remove {name}',
    'setup.count': function (p) { return p.n === 1 ? 'you are playing solo' : p.n + ' ' + plural(p.n, 'player', 'players') + (p.c ? ', ' + 'incl. ' + p.c + ' ' + plural(p.c, 'computer', 'computers') : '') + (p.full ? ' · full' : ''); },
    'toast.zoom': 'Tip: zoom into the map with two fingers to place your pin more precisely.',
    'mode.points.solo': 'Solo, distance counts: up to 300 km gives 3 points, up to 1000 km 2, up to 2500 km 1. How many rounds do you need to reach the goal?',
    'mode.km.solo': 'Solo: the kilometres you are off are added up (at most 2000 per round). How many rounds can you last before you go over the limit?',
    'time.note.solo': 'Without a pin you get 0 points or 2000 km.', 'time.note.offSolo': 'Take all the time you like.',
    'end.soloGoal': '🏆 Goal reached!', 'end.soloOver': 'Over the limit', 'end.soloEnd': 'Your result',
    'end.soloRounds': function (p) { return 'You stayed under the limit for ' + p.n + ' ' + plural(p.n, 'round', 'rounds') + '.'; }, 'end.soloAvg': 'Your guesses were {km} km off on average, the best: {best}.',
    'end.rounds': function (p) { return p.n + ' ' + plural(p.n, 'round', 'rounds'); }, 'say.revealSolo': '{place} – {where}. Your guess: {km}.',
    'mode.points': 'Points', 'mode.km': 'Kilometres',
    'mode.points.text': 'The closest gets 3 points, second place 2, third place 1. The first to reach the goal wins – or play unlimited.',
    'mode.km.text': 'The kilometres you are off are added up (at most 2000 per round). Anyone over the limit is out. The last one left wins – or play unlimited.',
    'goal.aria': 'Goal', 'limit.aria': 'Limit',
    'cats.none': 'none – choose another category or continents',
    'cats.short': 'only {n} – {max} points at most, the goal of {goal} cannot be reached',
    'cats.few': function (p) { return 'only ' + p.n + ' – the game ends after ' + p.n + ' ' + plural(p.n, 'round', 'rounds') + ' at the latest'; },
    'cats.n': '{n} places',
    'cats.all': 'Select all', 'cats.one': 'Just one',
    'reg.all': 'Whole world',
    'time.note.on': 'Anyone who has not guessed by then finishes last.', 'time.note.off': 'Take all the time you like.',
    'goal.pointsU': '<b>Points</b> · unlimited', 'goal.kmU': '<b>Kilometres</b> · unlimited',
    'goal.points': 'Goal: <b>{n} points</b>', 'goal.km': 'Limit: <b>{n} km</b>', 'goal.time': ' · <b>{n} sec.</b> per guess',
    'tag.out': 'out', 'tag.dropsOut': 'drops out', 'tag.turnYou': 'your turn', 'tag.turn': 'is up', 'tag.timeUp': 'Time up',
    'tag.done': '✓ guessed', 'tag.away': 'disconnected', 'tag.guessing': 'guessing …', 'pts': 'pts',
    'q.learnAria': 'Learn more about {name}', 'q.solved': 'Round {n} · revealed', 'q.showAria': 'Show the map for {name}', 'q.learn': 'ⓘ Learn more',
    'rv.title': function (p) { return 'Review · ' + p.n + ' ' + plural(p.n, 'round', 'rounds'); }, 'rv.all': 'All guesses', 'rv.hint': 'Tap a round for details', 'rv.allRounds': 'All rounds', 'rv.done': 'Done',
    'noguess': 'no guess',
    'wait.title': 'The answer is coming up', 'wait.missing': 'Still waiting for {names}.', 'wait.moment': 'One moment …',
    'wait.away': function (p) { return p.names + ' ' + (p.n > 1 ? 'are' : 'is') + ' not connected right now – after 45 seconds the host guesses for them.'; },
    'wait.left': '{n} still to guess',
    'watch.title': 'You are watching', 'watch.hint': 'Choose a colour to join in.', 'watch.pick': 'Choose colour',
    'turn.away': 'not connected, you are guessing for them', 'turn.noSeat': 'no device yet, you are guessing for them',
    'turn.cpu': 'is guessing …', 'turn.move': 'To move the pin, tap again.', 'turn.tap': 'Tap the map where it is.',
    'turn.submit': 'Submit guess', 'turn.last': 'last to guess',
    'max': 'max.', 'maxTitle': 'counts for {n} km at most',
    'res.result': 'Result', 'res.next': 'Next round', 'res.finish': 'End game', 'res.sure': 'Really end?',
    'ho.turn': '{name}, your turn', 'ho.secs': '{n} seconds for your guess', 'ho.go': 'Go!',
    'say.turn': '{name}, your turn.', 'say.reveal': '{place} – {where}. Closest: {names}.',
    'toast.timeUp': 'Time is up – {name} has no guess.',
    'intro.round': 'Round {n} · Where is …', 'intro.go': 'Tap to continue',
    'end.win': '🏆 {names} wins!', 'end.wins': '🏆 {names} win!',
    'end.note': 'All {n} places have been played – the game is over.',
    'end.leave': 'Leave room', 'end.new': 'New game',
    'end.outIn': 'out in round {n}', 'end.points': function (p) { return p.n + ' ' + plural(p.n, 'point', 'points'); },
    'online.late': 'Too late: a guess for {name} has already been made in the meantime.',
    'online.gone': 'The room no longer exists.', 'online.bad': 'This device does not understand the game state. Please reload the page.',
    'online.newGame': '{name} started a new game.', 'online.nextRound': '{name} started the next round.', 'online.ended': '{name} ended the game.',
    'online.someone': 'A player', 'online.failed': 'That did not work – no connection?',
    'online.createFail': 'The online game could not be started. Is the device connected to the internet?',
    'online.codeBad': 'The room code has 4 characters, e.g. K7MX.',
    'online.noRoom': 'Room {code} does not exist.', 'online.noConn': 'No connection to room {code}.', 'online.willRejoin': ' As soon as the network is back, you will rejoin.',
    'online.lost': 'Connection to the room lost.', 'lang.fail': 'The language could not be loaded.',
    'seat.cpu': 'Computer', 'seat.you': 'you', 'seat.other': 'another device', 'seat.away': 'disconnected', 'seat.free': 'free',
    'seat.release': 'Release', 'seat.takeover': 'Take over', 'seat.me': 'That is me',
    'seat.taken': '{name} is already playing on another device.',
    'share.text': 'Join me in “Where is …?” – room {code}', 'share.copied': 'Invitation copied.',
    'confirm.newTitle': 'Start a new game?', 'confirm.newText': 'The current game will end and the score will be lost.', 'confirm.newBtn': 'New game',
    'confirm.leaveTitle': 'Leave the room?', 'confirm.leaveText': 'The others can carry on without you. With the code you can come back in.', 'confirm.leaveBtn': 'Leave',
    'photo.done': '📷 All {n} photos are saved for offline use.', 'photo.saving': '📷 Saving photos for offline use … {have} / {n}',
    'photo.offline': '📷 No internet: {have} of {n} photos saved – the rest are missing.',
    /* feste Texte aus index.html */
    'setup.lead': 'A place is drawn and everyone taps on the world map to show where it is. Whoever is closest wins the round. You can also play on your own.',
    'setup.who': 'Who is playing?', 'setup.addHuman': 'Player', 'setup.addCpu': 'Computer',
    'setup.scoring': 'Scoring', 'setup.time': 'Time per guess', 'setup.regions': 'Continents', 'setup.places': 'Places',
    'online.title': '<b>Play online</b> – everyone guesses on their own device.', 'online.start': 'Start online game', 'online.join': 'Join',
    'online.code': 'Room code', 'online.codePh': 'Code', 'setup.start': 'Start game',
    'aria.players': 'Scoreboard', 'aria.map': 'World map for tapping', 'aria.zoomIn': 'Zoom in', 'aria.zoomOut': 'Zoom out', 'aria.actions': 'Actions',
    'aria.regions': 'Choose continents', 'aria.cats': 'Choose categories', 'aria.lang': 'Language',
    'rules.title': 'How to play',
    'rules.1': 'Each round, one <b>place</b> is drawn.',
    'rules.2': 'Players tap <b>in turn</b> on the world map to show where it is. Zoom with two fingers, drag with one. You can move your pin until you press <b>Submit guess</b>. After that it is hidden from the others.',
    'rules.3': 'Once everyone has guessed, the answer is <b>revealed</b>: whoever is closest wins the round.',
    'rules.15': '<b>Playing solo:</b> One player is enough. For points, distance counts (up to 300 km: 3, up to 1000 km: 2, up to 2500 km: 1); for kilometres you play until you go over the limit. With a time limit, the clock starts right after the picture card.',
    'rules.4': '<b>Scoring – points:</b> 1st place gets 3 points, 2nd place gets 2, 3rd place gets 1. The first to reach the goal (10, 30 or 50 points) wins. If several reach it in the same round, the one with more points wins.',
    'rules.5': '<b>End of the game:</b> The game ends as soon as the goal is reached – or when every place in the chosen categories has been played. No place comes up twice. Then whoever is ahead wins.',
    'rules.6': '<b>Unlimited:</b> There is no goal and no limit. You play as long as you like; when you press <b>End game</b>, whoever is ahead wins (most points or fewest kilometres).',
    'rules.7': '<b>Scoring – kilometres:</b> The kilometres you are off are added up, at most 2000 km per round. Anyone over the limit (2000, 5000 or 15000 km) is out. The last one left wins.',
    'rules.8': '<b>Online:</b> Everyone guesses at the same time on their own device. The answer is revealed as soon as everyone has guessed.',
    'rules.9': '<b>Time per guess</b> (10 or 30 seconds): Before each turn you hand over the device and press <b>Go!</b>. When time is up, the pin you have placed counts. If you have not placed one, you finish last in the round (0 points or 2000 km).',
    'rules.10': '<b>Riddle categories</b> (Extreme Places, Scenes of History, Superlative Cities, Animals and Plants, Where Animals Rule, Origins, Native and Ancient Peoples, Film Locations, Inventions) are asked as a question, e.g. “Where is … the coldest inhabited place on Earth?” or “… the site where the oldest Homo sapiens was found?”. The name is only revealed with the answer.',
    'rules.11': '<b>Continents:</b> If you choose only one or a few continents, you only get places from there; the map then shows that area.',
    'rules.12': 'After the reveal, <b>ⓘ Learn more</b> shows the photo, interesting facts and, for extreme places, the record.',
    'rules.13': 'Distances are measured along the shortest path over the globe – on the flat map it is curved and runs across the edge of the map when that is closer.',
    'rules.14': '<b>Offline:</b> The device saves the photos of the chosen categories as long as there is an internet connection (shown during setup).',
    'rules.credits': 'Photo credits', 'rules.creditsText': 'Photos from Wikimedia Commons under free licences. Tapping opens the picture page with all details.', 'rules.ok': 'Got it',
    'confirm.cancel': 'Cancel',
    'end.review': 'See all guesses', 'end.again': 'Play again',
    'room.title': 'Online game', 'room.code': 'Room code', 'room.help1': 'Other players open', 'room.help2': 'and enter the code – or you share the invitation.',
    'room.who': 'Who guesses on which device?', 'room.fine': 'The host guesses for free colours and for the computers.', 'room.share': 'Share invitation', 'room.done': 'Done',
    'learn.wiki': 'Read more on Wikipedia ↗', 'learn.close': 'Close'
  };

  /* ---------- Portugiesisch (Brasilien) ---------- */
  D.pt = {
    'app.title': 'Onde fica …?', 'app.short': 'Onde fica?', 'q.where': 'Onde fica …',
    'top.menu': 'Menu', 'online.two': 'Para jogar online são necessários pelo menos dois jogadores.', 'menu.lang': 'Idioma',
    'top.rules': 'Regras', 'top.new': 'Novo jogo', 'top.leave': 'Sair', 'top.room': 'Sala {code}', 'top.round': 'Rodada {n}',
    'color.0': 'Vermelho', 'color.1': 'Azul', 'color.2': 'Verde', 'color.3': 'Amarelo', 'color.4': 'Roxo',
    'cpu.easy': 'fácil', 'cpu.medium': 'médio', 'cpu.hard': 'difícil',
    'cat.wunder_neu': 'Novas Maravilhas do Mundo', 'cat.wunder_alt': 'Maravilhas do Mundo Antigo', 'cat.nationalparks': 'Parques Nacionais', 'cat.naturwunder': 'Maravilhas Naturais',
    'cat.gebaeude': 'Edifícios Notáveis', 'cat.historisch': 'Lugares Históricos', 'cat.extremorte': 'Lugares Extremos', 'cat.geschichte': 'Cenários da História',
    'cat.superstaedte': 'Cidades Superlativas', 'cat.lebewesen': 'Animais e Plantas', 'cat.tiere': 'Onde os Animais Mandam', 'cat.ursprung': 'Origens', 'cat.ureinwohner': 'Povos Originários e Antigos', 'cat.filmorte': 'Locações de Filmes', 'cat.erfindungen': 'Invenções',
    'reg.eu': 'Europa', 'reg.as': 'Ásia', 'reg.af': 'África', 'reg.na': 'América do Norte', 'reg.sa': 'América do Sul', 'reg.oz': 'Oceania',
    'zoom.world': 'Mundo', 'zoom.overview': 'Visão geral',
    'km.in': 'dentro!', 'km.lt1': '< 1 km', 'and': 'e',
    'unlimited': 'ilimitado', 'secs': '{n} s',
    'setup.human': 'Humano', 'setup.nameHuman': 'Nome do jogador {n} ({color})', 'setup.nameCpu': 'Nome do computador {n} ({color})',
    'setup.cpuLevel': 'Nível do computador {color}', 'setup.remove': 'Remover {name}',
    'setup.count': function (p) { return p.n === 1 ? 'você joga sozinho' : p.n + ' ' + plural(p.n, 'jogador', 'jogadores') + (p.c ? ', ' + p.c + ' ' + plural(p.c, 'deles é computador', 'deles são computadores') : '') + (p.full ? ' · lotado' : ''); },
    'toast.zoom': 'Dica: aproxime o mapa com dois dedos para acertar melhor.',
    'mode.points.solo': 'Sozinho, o que conta é a distância: até 300 km valem 3 pontos, até 1000 km 2, até 2500 km 1. De quantas rodadas você precisa para chegar à meta?',
    'mode.km.solo': 'Sozinho: os quilômetros de erro são somados (no máximo 2000 por rodada). Quantas rodadas você aguenta até passar do limite?',
    'time.note.solo': 'Sem pino, você fica com 0 pontos ou 2000 km.', 'time.note.offSolo': 'Jogue no seu tempo.',
    'end.soloGoal': '🏆 Meta alcançada!', 'end.soloOver': 'Limite ultrapassado', 'end.soloEnd': 'Seu resultado',
    'end.soloRounds': function (p) { return 'Você ficou abaixo do limite por ' + p.n + ' ' + plural(p.n, 'rodada', 'rodadas') + '.'; }, 'end.soloAvg': 'Em média, seus palpites ficaram a {km} km do alvo; o melhor: {best}.',
    'end.rounds': function (p) { return p.n + ' ' + plural(p.n, 'rodada', 'rodadas'); }, 'say.revealSolo': '{place} – {where}. Seu palpite: {km}.',
    'mode.points': 'Pontos', 'mode.km': 'Quilômetros',
    'mode.points.text': 'O mais próximo ganha 3 pontos, o segundo 2, o terceiro 1. Quem chegar primeiro à meta vence – ou joguem sem limite.',
    'mode.km.text': 'Os quilômetros de erro são somados (no máximo 2000 por rodada). Quem passar do limite está fora. O último que restar vence – ou joguem sem limite.',
    'goal.aria': 'Meta', 'limit.aria': 'Limite',
    'cats.none': 'nenhum – escolha outra categoria ou outros continentes',
    'cats.short': 'só {n} – no máximo {max} pontos, a meta de {goal} não pode ser alcançada',
    'cats.few': function (p) { return 'só ' + p.n + ' – o jogo dura no máximo ' + p.n + ' ' + plural(p.n, 'rodada', 'rodadas'); },
    'cats.n': '{n} lugares',
    'cats.all': 'Selecionar todas', 'cats.one': 'Só uma',
    'reg.all': 'Mundo todo',
    'time.note.on': 'Quem não palpitar até lá fica em último.', 'time.note.off': 'Cada um joga no seu tempo.',
    'goal.pointsU': '<b>Pontos</b> · ilimitado', 'goal.kmU': '<b>Quilômetros</b> · ilimitado',
    'goal.points': 'Meta: <b>{n} pontos</b>', 'goal.km': 'Limite: <b>{n} km</b>', 'goal.time': ' · <b>{n} s</b> por palpite',
    'tag.out': 'fora', 'tag.dropsOut': 'sai do jogo', 'tag.turnYou': 'sua vez', 'tag.turn': 'na vez', 'tag.timeUp': 'Tempo esgotado',
    'tag.done': '✓ palpitou', 'tag.away': 'desconectado', 'tag.guessing': 'palpitando …', 'pts': 'pts',
    'q.learnAria': 'Saiba mais sobre {name}', 'q.solved': 'Rodada {n} · revelado', 'q.showAria': 'Mostrar o mapa de {name}', 'q.learn': 'ⓘ Saiba mais',
    'rv.title': function (p) { return 'Revisão · ' + p.n + ' ' + plural(p.n, 'rodada', 'rodadas'); }, 'rv.all': 'Todos os palpites', 'rv.hint': 'Toque numa rodada: detalhes', 'rv.allRounds': 'Todas as rodadas', 'rv.done': 'Pronto',
    'noguess': 'sem palpite',
    'wait.title': 'Já já vem a resposta', 'wait.missing': 'Aguardando {names}.', 'wait.moment': 'Só um momento …',
    'wait.away': function (p) { return p.names + ' ' + (p.n > 1 ? 'estão desconectados' : 'está desconectado') + ' agora – depois de 45 segundos o anfitrião assume o palpite.'; },
    'wait.left': function (p) { return p.n === 1 ? 'falta 1 palpite' : 'faltam ' + p.n + ' palpites'; },
    'watch.title': 'Você está assistindo', 'watch.hint': 'Escolha uma cor para participar.', 'watch.pick': 'Escolher cor',
    'turn.away': 'desconectado, você palpita por essa cor', 'turn.noSeat': 'ainda sem aparelho, você palpita por essa cor',
    'turn.cpu': 'está palpitando …', 'turn.move': 'Para mover o pino, toque de novo.', 'turn.tap': 'Toque no mapa onde fica.',
    'turn.submit': 'Confirmar palpite', 'turn.last': 'último a palpitar',
    'max': 'máx.', 'maxTitle': 'conta no máximo {n} km',
    'res.result': 'Resultado', 'res.next': 'Próxima rodada', 'res.finish': 'Encerrar jogo', 'res.sure': 'Encerrar mesmo?',
    'ho.turn': 'Vez de {name}', 'ho.secs': '{n} segundos para o palpite', 'ho.go': 'Começar!',
    'say.turn': 'Vez de {name}.', 'say.reveal': '{place} – {where}. Mais perto: {names}.',
    'toast.timeUp': 'Tempo esgotado – {name} ficou sem palpite.',
    'intro.round': 'Rodada {n} · Onde fica …', 'intro.go': 'Toque para continuar',
    'end.win': '🏆 {names} vence!', 'end.wins': '🏆 {names} vencem!',
    'end.note': 'Todos os {n} lugares foram jogados – o jogo acabou.',
    'end.leave': 'Sair da sala', 'end.new': 'Novo jogo',
    'end.outIn': 'fora na rodada {n}', 'end.points': function (p) { return p.n + ' ' + plural(p.n, 'ponto', 'pontos'); },
    'online.late': 'Tarde demais: já foi dado um palpite para {name} nesse meio-tempo.',
    'online.gone': 'A sala não existe mais.', 'online.bad': 'Este aparelho não entende o estado do jogo. Recarregue a página.',
    'online.newGame': '{name} começou um novo jogo.', 'online.nextRound': '{name} começou a próxima rodada.', 'online.ended': '{name} encerrou o jogo.',
    'online.someone': 'Um jogador', 'online.failed': 'Não deu certo – sem conexão?',
    'online.createFail': 'Não foi possível iniciar o jogo online. O aparelho está conectado à internet?',
    'online.codeBad': 'O código da sala tem 4 caracteres, por exemplo K7MX.',
    'online.noRoom': 'A sala {code} não existe.', 'online.noConn': 'Sem conexão com a sala {code}.', 'online.willRejoin': ' Assim que a rede voltar, você entra de novo.',
    'online.lost': 'Conexão com a sala perdida.', 'lang.fail': 'Não foi possível carregar o idioma.',
    'seat.cpu': 'Computador', 'seat.you': 'você', 'seat.other': 'outro aparelho', 'seat.away': 'desconectado', 'seat.free': 'livre',
    'seat.release': 'Liberar', 'seat.takeover': 'Assumir', 'seat.me': 'Sou eu',
    'seat.taken': '{name} já está jogando em outro aparelho.',
    'share.text': 'Jogue comigo em “Onde fica …?” – sala {code}', 'share.copied': 'Convite copiado.',
    'confirm.newTitle': 'Começar um novo jogo?', 'confirm.newText': 'O jogo em andamento será encerrado e a pontuação será perdida.', 'confirm.newBtn': 'Novo jogo',
    'confirm.leaveTitle': 'Sair da sala?', 'confirm.leaveText': 'Os outros podem continuar sem você. Com o código você volta para a sala.', 'confirm.leaveBtn': 'Sair',
    'photo.done': '📷 Todas as {n} fotos estão salvas para uso offline.', 'photo.saving': '📷 Salvando fotos para uso offline … {have} / {n}',
    'photo.offline': '📷 Sem internet: {have} de {n} fotos salvas – as outras estão faltando.',
    'setup.lead': 'Um lugar é sorteado e todos tocam no mapa-múndi para mostrar onde ele fica. Quem chegar mais perto vence a rodada. Também dá para jogar sozinho.',
    'setup.who': 'Quem vai jogar?', 'setup.addHuman': 'Jogador', 'setup.addCpu': 'Computador',
    'setup.scoring': 'Pontuação', 'setup.time': 'Tempo por palpite', 'setup.regions': 'Continentes', 'setup.places': 'Lugares',
    'online.title': '<b>Jogar online</b> – cada um palpita no seu próprio aparelho.', 'online.start': 'Iniciar jogo online', 'online.join': 'Entrar',
    'online.code': 'Código da sala', 'online.codePh': 'Código', 'setup.start': 'Iniciar jogo',
    'aria.players': 'Placar', 'aria.map': 'Mapa-múndi para tocar', 'aria.zoomIn': 'Ampliar', 'aria.zoomOut': 'Reduzir', 'aria.actions': 'Ações',
    'aria.regions': 'Escolher continentes', 'aria.cats': 'Escolher categorias', 'aria.lang': 'Idioma',
    'rules.title': 'Como jogar',
    'rules.1': 'A cada rodada, um <b>lugar</b> é sorteado.',
    'rules.2': 'Cada um toca <b>na sua vez</b> no mapa-múndi para mostrar onde ele fica. Dê zoom com dois dedos e arraste com um. Dá para mover o pino até apertar <b>Confirmar palpite</b>. Depois disso, ele fica invisível para os outros.',
    'rules.3': 'Quando todos tiverem palpitado, a resposta é <b>revelada</b>: quem estiver mais perto vence a rodada.',
    'rules.15': '<b>Jogar sozinho:</b> basta um jogador. Nos pontos, conta a distância (até 300 km: 3, até 1000 km: 2, até 2500 km: 1); nos quilômetros, você joga até passar do limite. Com limite de tempo, o relógio começa logo depois do cartão com a foto.',
    'rules.4': '<b>Pontuação por pontos:</b> o 1º lugar ganha 3 pontos, o 2º ganha 2 e o 3º ganha 1. Quem primeiro alcançar a meta (10, 30 ou 50 pontos) vence. Se vários a alcançarem na mesma rodada, vence quem tiver mais pontos.',
    'rules.5': '<b>Fim do jogo:</b> o jogo termina assim que a meta é alcançada – ou quando todos os lugares das categorias escolhidas foram jogados. Nenhum lugar aparece duas vezes. Aí vence quem estiver na frente.',
    'rules.6': '<b>Ilimitado:</b> não há meta nem limite. Vocês jogam o tempo que quiserem; ao apertar <b>Encerrar jogo</b>, vence quem estiver na frente (mais pontos ou menos quilômetros).',
    'rules.7': '<b>Pontuação por quilômetros:</b> os quilômetros de erro são somados, no máximo 2000 km por rodada. Quem passar do limite (2000, 5000 ou 15000 km) está fora. Vence o último que restar.',
    'rules.8': '<b>Online:</b> todos palpitam ao mesmo tempo, cada um no seu aparelho. A resposta é revelada assim que todos tiverem palpitado.',
    'rules.9': '<b>Tempo por palpite</b> (10 ou 30 segundos): antes de cada vez, passe o aparelho adiante e aperte <b>Começar!</b>. Quando o tempo acaba, vale o pino que foi colocado. Quem não colocou nenhum fica em último na rodada (0 pontos ou 2000 km).',
    'rules.10': '<b>Categorias de adivinhação</b> (Lugares Extremos, Cenários da História, Cidades Superlativas, Animais e Plantas, Onde os Animais Mandam, Origens, Povos Originários e Antigos, Locações de Filmes, Invenções) são apresentadas como pergunta, por exemplo “Onde fica … o lugar habitado mais frio da Terra?” ou “… o local onde foi achado o Homo sapiens mais antigo?”. O nome só aparece na resposta.',
    'rules.11': '<b>Continentes:</b> quem escolher só um ou alguns continentes recebe apenas lugares de lá; o mapa então mostra essa região.',
    'rules.12': 'Depois da revelação, em <b>ⓘ Saiba mais</b> há a foto, curiosidades e, nos lugares extremos, o recorde.',
    'rules.13': 'A distância é medida pelo caminho mais curto sobre o globo – no mapa plano ele fica curvo e passa pela borda do mapa quando for mais perto.',
    'rules.14': '<b>Offline:</b> o aparelho guarda as fotos das categorias escolhidas enquanto houver internet (aparece ao configurar o jogo).',
    'rules.credits': 'Créditos das fotos', 'rules.creditsText': 'Fotos do Wikimedia Commons com licenças livres. Ao tocar, abre-se a página da imagem com todas as informações.', 'rules.ok': 'Entendi',
    'confirm.cancel': 'Cancelar',
    'end.review': 'Ver todos os palpites', 'end.again': 'Jogar de novo',
    'room.title': 'Jogo online', 'room.code': 'Código da sala', 'room.help1': 'Os outros jogadores abrem', 'room.help2': 'e digitam o código – ou você compartilha o convite.',
    'room.who': 'Quem palpita em qual aparelho?', 'room.fine': 'O anfitrião palpita pelas cores livres e pelos computadores.', 'room.share': 'Compartilhar convite', 'room.done': 'Pronto',
    'learn.wiki': 'Ler mais na Wikipédia ↗', 'learn.close': 'Fechar'
  };

  /* ---------- Technik ---------- */
  var DATA = root.WOIST_LANG = root.WOIST_LANG || {}; // Ortsdaten (lang-en.js, lang-pt.js)
  var lang = 'de';
  try { lang = localStorage.getItem(KEY) || ''; } catch (e) { lang = ''; }
  if (LANGS.indexOf(lang) < 0) {
    lang = 'de';
    var nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'de']);
    for (var i = 0; i < nav.length; i++) {
      var p = String(nav[i]).slice(0, 2).toLowerCase();
      if (LANGS.indexOf(p) >= 0) { lang = p; break; }
    }
  }
  var loaded = function (l) { return l === 'de' || !!DATA[l]; };
  // Deutsch ist eingebaut; die Ortsdaten der anderen Sprachen kommen vor app.js dazu
  if (!loaded(lang)) document.write('<script src="js/lang-' + lang + '.js"><\/script>');

  function fmt(s, params) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return params && params[k] != null ? params[k] : m; });
  }
  /* t('schlüssel', {param}, ersatz): aktuelle Sprache, sonst Deutsch, sonst der Ersatz oder der Schlüssel */
  function t(key, params, fallback) {
    var v = (D[lang] && D[lang][key]);
    if (v == null) v = D.de[key];
    if (v == null) return fallback != null ? fallback : key;
    return typeof v === 'function' ? v(params || {}) : fmt(v, params);
  }
  function has(key) { return !!(D[lang] && D[lang][key] != null) || D.de[key] != null; }
  var nf = null;
  function num(n) {
    if (!nf || nf.l !== lang) nf = { l: lang, f: new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: 0 }) };
    return nf.f.format(Math.round(n));
  }
  function list(items) {
    if (items.length < 2) return items[0] || '';
    try { return new Intl.ListFormat(LOCALE[lang], { style: 'long', type: 'conjunction' }).format(items); } catch (e) { return items.slice(0, -1).join(', ') + ' ' + t('and') + ' ' + items[items.length - 1]; }
  }
  /* Ist das ein vorgegebener Farbname (in irgendeiner Sprache)? Dann wird er in der gewählten Sprache angezeigt. */
  function isDefaultName(i, name) { return LANGS.some(function (l) { return D[l]['color.' + i] === name; }); }

  /* Feste Texte der Seite: Original (deutsch) merken, für pt/en ersetzen */
  function applyStatic() {
    if (lang !== 'de' && !DATA[lang]) lang = 'de'; // Ortsdaten nicht geladen: lieber ganz deutsch als halb übersetzt
    document.documentElement.lang = lang;
    document.title = t('app.title');
    var m = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (m) m.setAttribute('content', t('app.short'));
    document.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-attr]').forEach(function (el) {
      var o = el.__de || (el.__de = { attrs: {} });
      var k = el.getAttribute('data-i18n'), h = el.getAttribute('data-i18n-html'), a = el.getAttribute('data-i18n-attr');
      if (k) { if (o.text == null) o.text = el.textContent; el.textContent = lang === 'de' || !has2(k) ? o.text : D[lang][k]; }
      if (h) { if (o.html == null) o.html = el.innerHTML; el.innerHTML = lang === 'de' || !has2(h) ? o.html : D[lang][h]; }
      if (a) a.split(';').forEach(function (pair) {
        var ix = pair.indexOf(':'), name = pair.slice(0, ix), key = pair.slice(ix + 1);
        if (!(name in o.attrs)) o.attrs[name] = el.getAttribute(name);
        el.setAttribute(name, lang === 'de' || !has2(key) ? o.attrs[name] : D[lang][key]);
      });
    });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
  }
  function has2(key) { return !!(D[lang] && D[lang][key] != null); }

  /* Ortsdaten (Namen, Länder, Rätsel, Fakten, Einleitungen) in die Sehenswürdigkeiten einsetzen */
  function applyData(LM) {
    var d = lang === 'de' ? null : DATA[lang];
    LM.forEach(function (l) {
      var src = l.src || (l.src = { name: l.name, country: l.country, q: l.q, fact: l.fact, info: l.info, wiki: l.wiki, wikiLang: l.wikiLang || 'de', ask: l.ask });
      var o = d && d[src.name];
      l.name = (o && o.n) || src.name;
      l.country = (o && o.c) || src.country;
      l.q = (o && o.q) || src.q; // fehlt eine Übersetzung, bleibt das Rätsel deutsch (sonst verriete der Name die Lösung)
      l.ask = o ? o.a : src.ask;
      l.fact = (o && o.f) || src.fact;
      l.info = o ? o.i : src.info;
      l.wiki = o && o.w ? o.w : o ? '' : src.wiki;
      l.wikiLang = o && o.w ? o.wl || lang : o ? '' : src.wikiLang; // wl: Artikel gibt es nur in einer anderen Sprache
    });
  }

  function load(l) {
    return new Promise(function (resolve, reject) {
      if (loaded(l)) { resolve(); return; }
      var s = document.createElement('script');
      s.src = 'js/lang-' + l + '.js';
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('Sprachdaten fehlen')); };
      document.head.appendChild(s);
    });
  }
  /* Sprache wechseln: erst die Daten laden (offline aus dem Gerätespeicher), dann umschalten */
  var req = 0;
  function set(l) {
    if (LANGS.indexOf(l) < 0) return Promise.resolve(false);
    var my = ++req;
    return load(l).then(function () {
      if (my !== req) return null; // inzwischen wurde eine andere Sprache gewählt
      lang = l;
      try { localStorage.setItem(KEY, l); } catch (e) { /* privat */ }
      return true;
    }, function () { return false; });
  }

  root.WoIstI18n = {
    LANGS: LANGS, t: t, has: has, num: num, list: list, fmt: fmt, applyStatic: applyStatic, applyData: applyData, set: set, isDefaultName: isDefaultName,
    get lang() { return lang; }, get locale() { return LOCALE[lang]; }
  };
})(window);

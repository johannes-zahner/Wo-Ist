"""Wo ist …? – Spielliste der Sehenswürdigkeiten bauen.

Liest tools/candidates.json (von fetch_candidates.py) und tools/manual.json, wählt je Kategorie die
bekanntesten Einträge mit Foto aus, holt Urheber und Lizenz der Fotos von Wikimedia Commons und schreibt js/landmarks.js.
Die Fotos selbst lädt das Spiel beim Anzeigen direkt von Wikimedia (und speichert sie dann für offline).

Aufruf: python3 tools/build_landmarks.py
"""
import html, json, math, os, re, time, urllib.parse, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
UA = {'User-Agent': 'WoIstGame/1.0 (educational family game)'}
PHOTO_WIDTH = 1280

CATEGORIES = [
    {'id': 'wunder_neu', 'name': 'Neue Weltwunder', 'icon': '🌟'},
    {'id': 'wunder_alt', 'name': 'Antike Weltwunder', 'icon': '🏛️'},
    {'id': 'nationalparks', 'name': 'Nationalparks', 'icon': '🌲'},
    {'id': 'naturwunder', 'name': 'Naturwunder', 'icon': '🏔️'},
    {'id': 'gebaeude', 'name': 'Bedeutende Gebäude', 'icon': '🏰'},
    {'id': 'historisch', 'name': 'Historische Orte', 'icon': '🏺'},
    {'id': 'extremorte', 'name': 'Extremorte', 'icon': '🌡️', 'riddle': True},
    {'id': 'geschichte', 'name': 'Schauplätze der Geschichte', 'icon': '📜', 'riddle': True},
    {'id': 'superstaedte', 'name': 'Superlativ-Städte', 'icon': '🏙️', 'riddle': True},
    {'id': 'lebewesen', 'name': 'Tiere und Pflanzen', 'icon': '🐧', 'riddle': True},
    {'id': 'tiere', 'name': 'Wo Tiere das Sagen haben', 'icon': '🐾', 'riddle': True},
    {'id': 'ursprung', 'name': 'Ursprung', 'icon': '🐣', 'riddle': True},
    {'id': 'ureinwohner', 'name': 'Ureinwohner', 'icon': '🗿', 'riddle': True},
    {'id': 'filmorte', 'name': 'Filmschauplätze', 'icon': '🎬', 'riddle': True},
    {'id': 'erfindungen', 'name': 'Erfindungen', 'icon': '💡', 'riddle': True},
]
COUNT = {'nationalparks': 150, 'gebaeude': 200, 'historisch': 130}
# Höchstzahl je Wikidata-Klasse bei den Gebäuden, damit nicht WM-Stadien und Museen die Liste füllen
CLS_CAP = {'gebaeude': {'Q483110': 12, 'Q33506': 8, 'Q207694': 8}, 'historisch': {'Q5003624': 14}}
# Naturwunder: so viele je Art (Summe ~150)
# (Inseln lassen wir weg: das sind meist Länder und Gebiete, keine Naturwunder; dazu kommen Einträge aus manual.json)
NATURE_QUOTA = {'Berg': 30, 'Vulkan': 18, 'Wasserfall': 22, 'See': 18, 'Schlucht': 8, 'Höhle': 8, 'Gletscher': 10,
                'Wüste': 14, 'Riff': 2, 'Fjord': 6, 'Felsen': 2}
# Bei diesen Arten zählt der nächste Rand (Fläche als Kreis angenähert)
AREA_KINDS = {'See', 'Wüste', 'Insel', 'Gletscher', 'Riff', 'Fjord'}
# Höchstens so viele Gebäude bzw. historische Orte im Umkreis (sonst stehen 12 Einträge in New York)
CITY_KM, CITY_MAX = 15, 4
# Diese Wörter machen zwei Namen noch nicht zum selben Ort
STOP = {'nationalpark', 'national', 'mount', 'monte', 'kathedrale', 'cathedral', 'basilika', 'kirche', 'moschee', 'tempel',
        'palast', 'schloss', 'museum', 'stadion', 'tower', 'brücke', 'bridge', 'insel', 'island', 'große', 'großer', 'großes',
        'grand', 'sankt', 'saint', 'notre', 'heilige', 'heiliger', 'gedenkstätte', 'memorial', 'ruinen', 'pyramide', 'festung',
        'platz', 'garten', 'gärten', 'state', 'statue', 'world', 'trade', 'center', 'westlicher', 'östlicher', 'kanada'}


def km(a, b, c, d):
    p1, p2, dl = math.radians(a), math.radians(c), math.radians(d - b)
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 12742 * math.asin(min(1, math.sqrt(h)))


def words(name):
    return {w for w in re.findall(r'[^\W\d_]+', name.lower()) if len(w) >= 5 and w not in STOP}


def dedup(picked):
    """Dasselbe Ziel unter zwei Namen (Gizeh/Cheops-Pyramide/Sphinx, Teide/Nationalpark Teide) zusammenlegen."""
    order = sorted(picked, key=lambda k: (bool(picked[k].get('q')), k.startswith('de:'), picked[k]['fame']), reverse=True)
    kept = []
    for k in order:
        e = picked[k]
        if e.get('q') or e.get('line'):
            continue
        for f in kept:
            d = km(e['lat'], e['lon'], f['lat'], f['lon'])
            if d < 0.8 or (words(e['name']) & words(f['name']) and (d < 5 or d < max(e['r'], f['r']))):
                f['cats'] += [c for c in e['cats'] if c not in f['cats']]
                f['r'], f['fame'] = max(f['r'], e['r']), max(f['fame'], e['fame'])
                print('  zusammengelegt:', e['name'], '→', f['name'], '(%.1f km)' % d)
                del picked[k]
                break
        else:
            kept.append(e)


def fetch(url):
    for i in range(6):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError) as e:
            print('  ', e, '- neuer Versuch', flush=True)
            time.sleep(8 * (i + 1))
    raise SystemExit('Wikimedia antwortet nicht')


def clean_name(r, names):
    if r.get('qid') in names:
        return names[r['qid']]
    lab = r.get('label') or ''
    if lab and not re.fullmatch(r'Q\d+', lab):
        return lab
    return re.sub(r'\s*\(.*\)$', '', r.get('dewiki') or lab)


def radius(r, kind, cat):
    a = r.get('area_km2')
    if not a or a <= 0:
        return 0
    if cat == 'nationalparks' or kind in AREA_KINDS:
        return min(1800, round(math.sqrt(a / math.pi)))
    return 0


def page_images(titles):
    """Titelbild der deutschen Wikipedia-Artikel (für die Weltwunder)."""
    out = {}
    for k in range(0, len(titles), 40):
        d = fetch('https://de.wikipedia.org/w/api.php?format=json&action=query&prop=pageimages&piprop=name&redirects=1&titles='
                  + urllib.parse.quote('|'.join(titles[k:k + 40])))
        q = d['query']
        norm = {x['from']: x['to'] for x in q.get('normalized', [])}
        red = {x['from']: x['to'] for x in q.get('redirects', [])}
        pages = {p['title']: p for p in q['pages'].values()}
        for t in titles[k:k + 40]:
            t2 = red.get(norm.get(t, t), norm.get(t, t))
            if pages.get(t2, {}).get('pageimage'):
                out[t] = pages[t2]['pageimage']
    return out


def photo_info(files):
    """Vorschau-Adresse, Urheber, Lizenz je Commons-Datei."""
    out = {}
    files = sorted(set(files))
    for k in range(0, len(files), 40):
        chunk = files[k:k + 40]
        d = fetch('https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=imageinfo&iiprop=url|extmetadata'
                  '&iiextmetadatafilter=Artist|LicenseShortName&iiurlwidth=%d&titles=' % PHOTO_WIDTH
                  + urllib.parse.quote('|'.join('File:' + f for f in chunk)))
        q = d['query']
        back = {x['to']: x['from'] for x in q.get('normalized', [])}
        for p in q['pages'].values():
            if 'imageinfo' not in p:
                continue
            ii = p['imageinfo'][0]
            em = ii.get('extmetadata', {})
            artist = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', html.unescape(em.get('Artist', {}).get('value', '')))).strip()
            name = back.get(p['title'], p['title'])[5:]
            out[name] = {
                'src': ii.get('thumburl') or ii['url'],
                'artist': (artist[:57] + '…') if len(artist) > 60 else (artist or 'unbekannt'),
                'license': em.get('LicenseShortName', {}).get('value', 'frei'),
                'page': ii.get('descriptionurl'),
            }
        print('  Fotos', min(k + 40, len(files)), '/', len(files), flush=True)
        time.sleep(1)
    return out


LANG = re.compile(r'isch\b|isch:|\[|Aussprache|auch |eigentlich|deutsch|lat\.|griech\.|lateinisch|arabisch|IPA|offiziell|[^\u0000-\u024F\u1E00-\u1EFF–—’„“‚‘°±²·×…€\s]')


def clean_extract(t):
    # Klammern mit Aussprache und fremdsprachigen Namen weglassen („Der Eiffelturm (französisch Tour Eiffel [tuʁ ɛfɛl]) ist …“)
    out_t, depth, start = '', 0, 0
    for i, ch in enumerate(t):  # nur äußerste Klammern prüfen, auch wenn innen weitere stehen
        if ch == '(':
            if depth == 0:
                start = i
            depth += 1
        elif ch == ')' and depth:
            depth -= 1
            if depth == 0:
                grp = t[start:i + 1]
                out_t += '' if LANG.search(grp) else grp
        elif depth == 0:
            out_t += ch
    t = out_t
    t = re.sub(r'\s*\[[^\]]*\]', '', t)  # Aussprache in eckigen Klammern
    t = re.sub(r'\s*\(\s*\)', '', t)  # leere Klammern nach entfernter Aussprache
    t = re.sub(r'[\u200b\u200e\u200f\ufeff]', '', t)
    t = re.sub(r'\s+', ' ', t).replace(' ,', ',').strip()
    t = re.sub(r'^(?:i\d)+i?\d*\s+|^f\s+', '', t)  # Reste von Wikipedia-Vorlagen („i3i6 Der …“)
    t = re.sub(r'^Vorlage:[^/]{1,60}(?:/[^\s/]+)+\s+', '', t)  # Wartungs-Vorlagen („Vorlage:Infobox Ort in der Türkei/Wartung/EinwohnerOrtFehlt …“)
    t = re.sub(r'^Vorlage:\S+\s+', '', t)  # Wartungs-Vorlagen („Vorlage:Infobox …“)
    if re.search(r'steht für|Begriffsklärung|folgende|enthält\.?$', t[:200]):  # Seite ist nur eine Auswahl, kein Artikel
        return ''
    # Abkürzungen und Initialen („St. Lawrence“, „z. B.“) enden keinen Satz
    t = re.sub(r'(?<![A-Za-zÄÖÜäöüß])([A-Za-zÄÖÜäöü]|St|Dr|Nr|Mt|Hl|Prof|ca|bzw|usw|etc|vgl|Jh|Mio|Mrd|ggf|inkl|Str|Kap)\.(?=\s)', lambda mm: mm.group(1) + '\u2024', t)
    out = ''
    for snt in re.split(r'(?<=[a-zäöüß)][.!?])\s+(?=[A-ZÄÖÜ„])', t):
        if out and len(out) + len(snt) > 420:
            break
        out = (out + ' ' + snt).strip()
    return out.replace('\u2024', '.')


def extracts(titles):
    """Einleitung der deutschen Wikipedia-Artikel (für „Mehr erfahren“); zwischengespeichert in tools/extracts.json."""
    path = os.path.join(HERE, 'extracts.json')
    cache = json.load(open(path)) if os.path.exists(path) else {}
    todo = sorted({t for t in titles if t and t not in cache})
    for k in range(0, len(todo), 20):
        chunk = todo[k:k + 20]
        d = fetch('https://de.wikipedia.org/w/api.php?format=json&action=query&prop=extracts&exintro=1&explaintext=1&exlimit=20&redirects=1&titles='
                  + urllib.parse.quote('|'.join(chunk)))
        q = d['query']
        norm = {x['from']: x['to'] for x in q.get('normalized', [])}
        red = {x['from']: x['to'] for x in q.get('redirects', [])}
        pages = {p['title']: p for p in q['pages'].values()}
        for t in chunk:
            t2 = red.get(norm.get(t, t), norm.get(t, t))
            cache[t] = {'title': t2, 'text': pages.get(t2, {}).get('extract', '')}
        print('  Texte', min(k + 20, len(todo)), '/', len(todo), flush=True)
        json.dump(cache, open(path, 'w'), ensure_ascii=False, indent=0)
        time.sleep(1)
    return cache


def main():
    cand = json.load(open(os.path.join(HERE, 'candidates.json')))
    man = json.load(open(os.path.join(HERE, 'manual.json')))
    exclude, names = set(man.get('exclude', [])), man.get('names', {})
    exclude_names = set(man.get('exclude_names', []))
    picked = {}  # Schlüssel: Wikidata-ID oder deutscher Artikel
    manual_wiki = {m['dewiki'] for m in man['items']}
    seeds = [m for m in man['items'] if not m.get('r')]

    def crowded(r, cat):
        if cat not in ('gebaeude', 'historisch'):
            return False
        n = sum(1 for m in seeds if cat in m['cats'] and m['dewiki'] != r.get('dewiki') and km(r['lat'], r['lon'], m['lat'], m['lon']) < CITY_KM)
        n += sum(1 for e in picked.values() if cat in e['cats'] and not e['r'] and e.get('dewiki') not in manual_wiki
                 and km(r['lat'], r['lon'], e['lat'], e['lon']) < CITY_KM)
        return n >= CITY_MAX

    def add(r, cat, kind=None):
        names_ = {r.get('label'), r.get('dewiki')}
        if r['qid'] in exclude or not r.get('image') or re.fullmatch(r'Q\d+', r.get('label') or ''):
            return False
        if names_ & set(man.get('exclude_in', {}).get(cat, [])):
            return False
        if names_ & exclude_names and not names_ & set(man.get('allow_in', {}).get(cat, [])):
            return False
        e = picked.get(r['qid'])
        if e:
            if cat not in e['cats']:
                e['cats'].append(cat)
            return False
        picked[r['qid']] = {
            'name': clean_name(r, names), 'dewiki': r.get('dewiki'), 'iso': r.get('iso'), 'country': r.get('country'),
            'lat': round(r['lat'], 4), 'lon': round(r['lon'], 4), 'cats': [cat], 'fame': r['links'],
            'r': radius(r, kind, cat), 'kind': kind, 'file': r['image'], 'qid': r['qid'],
        }
        return True

    for cat in ('nationalparks', 'gebaeude', 'historisch'):
        n, per = 0, {}
        for r in cand[cat]:
            if n >= COUNT[cat]:
                break
            c = r.get('cls')
            cap = CLS_CAP.get(cat, {})
            if c in cap and per.get(c, 0) >= cap[c]:
                continue
            if crowded(r, cat):
                continue
            if add(r, cat):
                n += 1
                per[c] = per.get(c, 0) + 1
    have = {}
    for r in cand['naturwunder']:
        k = r['kind']
        if have.get(k, 0) < NATURE_QUOTA.get(k, 0) and add(r, 'naturwunder', k):
            have[k] = have.get(k, 0) + 1

    # Weltwunder von Hand; gibt es denselben Artikel schon, bekommt er die Kategorie dazu
    by_dewiki = {e['dewiki']: e for e in picked.values() if e.get('dewiki')}
    imgs = page_images([m['dewiki'] for m in man['items']])
    for m in man['items']:
        e = by_dewiki.get(m['dewiki'])
        if e:
            e['cats'] = m['cats'] + [c for c in e['cats'] if c not in m['cats']]
            e['name'], e['lat'], e['lon'] = m['name'], m['lat'], m['lon']
            if m.get('line'):
                e['line'] = m['line']
            e['fame'] = max(e['fame'], m['fame'] if 'fame' in m else 300 if {'wunder_neu', 'wunder_alt'} & set(m['cats']) else 0)
            for key in ('q', 'reg'):
                if m.get(key):
                    e[key] = m[key]
            continue
        picked['de:' + m['name']] = dict(m, fame=m.get('fame', 300 if 'wunder_neu' in m['cats'] or 'wunder_alt' in m['cats'] else 120), r=m.get('r', 0), file=m.get('file') or imgs.get(m['dewiki']))
    # Extremorte: bekannte Orte bekommen die Kategorie und die Rätselfrage („der höchste Berg der Erde“)
    ext = man.get('extreme', {})
    for e in picked.values():
        if e['name'] in ext:
            e['cats'] = e['cats'] + ['extremorte']
            e['q'] = ext[e['name']]
    also = man.get('also', {})  # Extremorte, die auch in einer anderen Rätsel-Kategorie mitspielen
    for e in picked.values():
        if e['name'] in also and also[e['name']] not in e['cats']:
            e['cats'] = e['cats'] + [also[e['name']]]
    missing = set(ext) - {e['name'] for e in picked.values()}
    if missing:
        print('Extremorte nicht gefunden:', missing)
    inv = man.get('inventions', {})  # bekannte Orte, die auch als Erfindungs-Rätsel mitspielen (Rätselfrage je Name)
    for e in picked.values():
        if e['name'] in inv:
            e['cats'] = e['cats'] + ['erfindungen']
            e.setdefault('q', inv[e['name']])
    missing = set(inv) - {e['name'] for e in picked.values()}
    if missing:
        print('Erfindungsorte nicht gefunden:', missing)
    ani = man.get('animals', {})  # bekannte Orte, die auch bei „Wo Tiere das Sagen haben“ mitspielen (leer: Rätselfrage gibt es schon)
    for e in picked.values():
        if e['name'] in ani:
            e['cats'] = e['cats'] + ['tiere']
            if ani[e['name']]:
                e.setdefault('q', ani[e['name']])
    missing = set(ani) - {e['name'] for e in picked.values()}
    if missing:
        print('Tierorte nicht gefunden:', missing)
    for cat, places in man.get('riddles', {}).items():  # bekannte Orte, die auch in dieser Rätsel-Kategorie mitspielen
        for e in picked.values():
            if e['name'] in places:
                e['cats'] = e['cats'] + [cat]
                if places[e['name']]:
                    e.setdefault('q', places[e['name']])
        missing = set(places) - {e['name'] for e in picked.values()}
        if missing:
            print(cat, 'nicht gefunden:', missing)
    for e in picked.values():
        e.update(man.get('patch', {}).get(e['name'], {}))
        if e['name'] in man.get('photos', {}):  # Titelbild war eine Landkarte o. Ä.
            e['file'] = man['photos'][e['name']]
        if e['name'] in man.get('lines', {}):
            e['line'], e['r'] = man['lines'][e['name']], 0
        if e['name'] in man.get('polys', {}):  # lange oder schmale Gebiete: Umriss statt Kreis (innen 0 km)
            e['poly'] = man['polys'][e['name']]

    cn = man.get('country_names', {})
    for e in picked.values():
        e['country'] = cn.get(e.get('country'), e.get('country'))
    dedup(picked)

    texts = extracts([e.get('dewiki') for e in picked.values()])
    info = photo_info([e['file'] for e in picked.values() if e.get('file')])
    out = []
    for e in sorted(picked.values(), key=lambda x: -x['fame']):
        item = {'name': e['name'], 'iso': e.get('iso') or '', 'country': e.get('country') or '', 'lat': e['lat'], 'lon': e['lon'],
                'cats': e['cats'], 'fame': e['fame']}
        if e.get('r'):
            item['r'] = e['r']
        if e.get('line'):
            item['line'] = e['line']
        if e.get('kind'):
            item['kind'] = e['kind']
        if e.get('q'):
            item['q'] = e['q']
        if e['name'] in man.get('ask', {}):  # Name verrät Stadt oder Land: so wird vor der Auflösung gefragt
            item['ask'] = man['ask'][e['name']]
        item['cats'] = list(dict.fromkeys(item['cats']))
        if e.get('reg'):
            item['reg'] = e['reg']
        if e.get('poly'):
            item['poly'] = e['poly']
        tx = texts.get(e.get('dewiki') or '')
        if tx and tx['text']:
            item['wiki'] = tx['title']
            item['info'] = clean_extract(tx['text'])
            for a, b in man.get('info_fix', {}).get(e['name'], []):
                item['info'] = item['info'].replace(a, b)
        if e['name'] in man.get('info_text', {}):  # eigener Text, wenn es keinen passenden Artikel gibt
            item['info'] = man['info_text'][e['name']]
            item.pop('wiki', None)
        if e['name'] in man.get('wiki_other', {}):  # Artikel gibt es nur in einer anderen Sprache
            item['wikiLang'], item['wiki'] = man['wiki_other'][e['name']]
        if e['name'] in man.get('facts', {}):
            item['fact'] = man['facts'][e['name']]
        p = info.get(e.get('file') or '') or info.get((e.get('file') or '').replace('_', ' '))
        if p:
            p = dict(p)
            if e['name'] in man.get('photo_artist', {}):  # Commons liefert keinen oder einen unbrauchbaren Urheber
                p['artist'] = man['photo_artist'][e['name']]
            if e['name'] in man.get('photo_pos', {}):  # Bildausschnitt bei Hochformat-Fotos (CSS object-position)
                p['pos'] = man['photo_pos'][e['name']]
            item['photo'] = p
        out.append(item)
    js = ('/* Generiert von tools/build_landmarks.py (Daten: Wikidata, Fotos: Wikimedia Commons) – nicht von Hand bearbeiten.\n'
          '   Je Eintrag: Name, Land, Koordinaten, Kategorien, Bekanntheit (Anzahl Wikipedia-Sprachversionen),\n'
          '   r = Radius in km (große Gebiete: gemessen wird zum Rand), line = Punkte einer Linie, photo = Foto mit Nachweis. */\n'
          '(function (root) {\n  root.WOIST_CATEGORIES = ' + json.dumps(CATEGORIES, ensure_ascii=False) + ';\n'
          '  root.WOIST_LANDMARKS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('},{', '},\n{') + '.map(function (l, i) { l.id = i; return l; });\n'
          '})(typeof window !== \'undefined\' ? window : globalThis);\n')
    open(os.path.join(ROOT, 'js', 'landmarks.js'), 'w').write(js)
    count = {c['id']: sum(1 for x in out if c['id'] in x['cats']) for c in CATEGORIES}
    print(len(out), 'Einträge', count, 'ohne Foto:', [x['name'] for x in out if 'photo' not in x])


if __name__ == '__main__':
    main()

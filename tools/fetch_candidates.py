"""Wo ist …? – Kandidaten für Sehenswürdigkeiten aus Wikidata holen.

Schreibt tools/candidates.json: je Kategorie die bekanntesten Einträge (nach Anzahl Wikipedia-Sprachversionen),
mit deutschem Namen, Koordinaten, Fläche, Land (ISO + deutscher Name) und Commons-Bild.
Die Auswahl fürs Spiel trifft danach tools/build_landmarks.py.

Aufruf: python3 tools/fetch_candidates.py
"""
import json, os, re, sys, time, urllib.parse, urllib.request, urllib.error

UA = {'User-Agent': 'WoIstGame/1.0 (educational family game)', 'Accept': 'application/sparql-results+json'}
HERE = os.path.dirname(os.path.abspath(__file__))

# Kategorie -> Liste von (Wikidata-Klassen, Anzahl, Mindest-Sprachversionen, Bezeichnung)
NATURE = [
    (['Q8502'], 30, 'Berg'), (['Q8072', 'Q169358', 'Q190869', 'Q1197120'], 18, 'Vulkan'), (['Q34038'], 20, 'Wasserfall'),
    (['Q23397'], 18, 'See'), (['Q150784'], 10, 'Schlucht'), (['Q35509'], 10, 'Höhle'), (['Q35666'], 10, 'Gletscher'),
    (['Q8514'], 10, 'Wüste'), (['Q23442'], 12, 'Insel'), (['Q184358'], 5, 'Riff'), (['Q45776'], 5, 'Fjord'),
    (['Q1404150', 'Q14524493'], 8, 'Felsen'),
]
BUILDINGS = [
    # Turm, Wolkenkratzer, Kathedrale, Kirche, Palast, Burg, Moschee, Tempel (allg./Hindu/buddhistisch), Brücke,
    # Stadion, Opernhaus, Denkmal, Festung, Pyramide, Statue, Museum, Kunstmuseum, Stadttor, Triumphbogen,
    # Leuchtturm, Staudamm, Gedenkstätte, Gebäudekomplex, Schloss, Riesenrad, Basilika, Mausoleum, Pagode
    'Q12518', 'Q11303', 'Q2977', 'Q16970', 'Q16560', 'Q23413', 'Q32815', 'Q44539', 'Q842402', 'Q5393308', 'Q12280',
    'Q483110', 'Q153562', 'Q4989906', 'Q57821', 'Q12516', 'Q179700', 'Q33506', 'Q207694', 'Q82117', 'Q641226',
    'Q39715', 'Q12323', 'Q5003624', 'Q1497364', 'Q751876', 'Q202570', 'Q163687', 'Q162875', 'Q15102440',
]
# Historische Orte: Ausgrabungsstätte, antike Stadt, Ruine, römische Stadt, Megalith, Felsenarchitektur,
# Gedenkstätte, Konzentrationslager, Vernichtungslager, Völkermord-Gedenkstätte (keine Schlachtfelder)
HISTORIC = ['Q839954', 'Q15661340', 'Q109607', 'Q2202509', 'Q193475', 'Q2737134', 'Q5003624', 'Q152081', 'Q153813', 'Q1885014']

# Schritt 1: nur Kandidaten + Bekanntheit (schnell); Schritt 2: Details für genau diese Einträge
TOP = """
SELECT ?item ?links WHERE {
  VALUES ?cls { %s }
  ?item wdt:P31 ?cls; wikibase:sitelinks ?links.
  FILTER(?links >= %d)
  FILTER EXISTS { ?item wdt:P625 ?coord }
} ORDER BY DESC(?links) LIMIT %d
"""
DETAILS = """
SELECT ?item ?label ?enlabel ?coord ?area ?img ?iso ?countryLabel ?dewiki WHERE {
  VALUES ?item { %s }
  ?item wdt:P625 ?coord.
  OPTIONAL { ?item rdfs:label ?label FILTER(lang(?label) = 'de') }
  OPTIONAL { ?item rdfs:label ?enlabel FILTER(lang(?enlabel) = 'en') }
  OPTIONAL { ?item wdt:P18 ?img }
  OPTIONAL { ?item p:P2046/psn:P2046/wikibase:quantityAmount ?area }
  OPTIONAL { ?item wdt:P17 ?c. ?c wdt:P297 ?iso. ?c rdfs:label ?countryLabel FILTER(lang(?countryLabel) = 'de') }
  OPTIONAL { ?dewiki schema:about ?item; schema:isPartOf <https://de.wikipedia.org/> }
}
"""


def sparql(q):
    url = 'https://query.wikidata.org/sparql'
    data = urllib.parse.urlencode({'query': q}).encode()
    for i in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, data=data, headers=UA), timeout=120))['results']['bindings']
        except (urllib.error.HTTPError, TimeoutError, urllib.error.URLError) as e:
            print('  Wikidata:', e, '- neuer Versuch', flush=True)
            time.sleep(10 * (i + 1))
    raise SystemExit('Wikidata antwortet nicht')


qid_of = lambda b: b['item']['value'].rsplit('/', 1)[1]


def rows(classes, min_links, limit):
    top = sparql(TOP % (' '.join('wd:' + c for c in classes), min_links, limit))
    links = {}
    for b in top:
        links.setdefault(qid_of(b), int(b['links']['value']))
    qids = list(links)
    out = {}
    for k in range(0, len(qids), 80):
        for b in sparql(DETAILS % ' '.join('wd:' + q for q in qids[k:k + 80])):
            qid = qid_of(b)
            if qid in out:
                continue
            m = re.match(r'Point\(([-\d.eE]+) ([-\d.eE]+)\)', b['coord']['value'])
            if not m:
                continue
            de = urllib.parse.unquote(b['dewiki']['value'].rsplit('/', 1)[1]).replace('_', ' ') if 'dewiki' in b else None
            out[qid] = {
                'qid': qid, 'label': b.get('label', b.get('enlabel', {'value': qid}))['value'], 'dewiki': de, 'links': links[qid],
                'lon': float(m.group(1)), 'lat': float(m.group(2)),
                'area_km2': float(b['area']['value']) / 1e6 if 'area' in b else None,
                'image': urllib.parse.unquote(b['img']['value'].rsplit('/', 1)[1]) if 'img' in b else None,
                'iso': b.get('iso', {}).get('value'), 'country': b.get('countryLabel', {}).get('value'),
            }
        time.sleep(1)
    return sorted(out.values(), key=lambda r: -r['links'])


def main():
    path = os.path.join(HERE, 'candidates.json')
    res = json.load(open(path)) if os.path.exists(path) else {}  # schon geholte Teile bleiben (Wikidata ist manchmal zäh)
    save = lambda: json.dump(res, open(path, 'w'), ensure_ascii=False, indent=1)
    if 'nationalparks' not in res:
        print('Nationalparks …', flush=True)
        res['nationalparks'] = rows(['Q46169'], 15, 220)
        save()
    if 'naturwunder' not in res:
        res['naturwunder'] = []
        for classes, n, name in NATURE:
            print(name, '…', flush=True)
            for r in rows(classes, 25, n * 3):
                r['kind'] = name
                res['naturwunder'].append(r)
            time.sleep(2)
        save()
    if 'gebaeude' not in res:
        # Klasse für Klasse (alle auf einmal ist Wikidata zu viel)
        seen = {}
        for c in BUILDINGS:
            print('Gebäude', c, '…', flush=True)
            for r in rows([c], 40, 120):
                r['cls'] = c
                seen.setdefault(r['qid'], r)
            time.sleep(2)
        res['gebaeude'] = sorted(seen.values(), key=lambda r: -r['links'])[:450]
        save()
    if 'historisch' not in res:
        seen = {}
        for c in HISTORIC:
            print('Historisch', c, '…', flush=True)
            for r in rows([c], 30, 150):
                r['cls'] = c
                seen.setdefault(r['qid'], r)
            time.sleep(2)
        res['historisch'] = sorted(seen.values(), key=lambda r: -r['links'])[:450]
        save()
    print({k: len(v) for k, v in res.items()})


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Übersetzungsdaten für „Wo ist …?“ (Englisch, Portugiesisch).

Liest js/landmarks.js (deutsche Daten), holt über die Wikipedia-Sprachlinks die Titel und Einleitungen der
englischen bzw. portugiesischen Artikel und mischt tools/i18n_manual.json (von Hand übersetzte Namen, Rätsel, Fakten,
Länder) dazu. Ergebnis: js/lang-en.js und js/lang-pt.js, je Eintrag unter dem deutschen Namen:
  n = Name, c = Land, q = Rätsel, a = Frage statt des Namens (wenn der Stadt oder Land verrät), f = Fakt, i = Einleitung, w = Wikipedia-Titel (in dieser Sprache)
Zwischenstände liegen in tools/i18n_cache.json (Netz nur für neue Titel)."""
import json, os, re, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
UA = {'User-Agent': 'WoIstGame/1.0 (educational family game)'}
LANGS = ['en', 'pt']


def fetch(url, tries=6):
    for k in range(tries):
        try:
            time.sleep(0.6)
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))
        except Exception as e:  # 429 u. Ä.: warten und wieder versuchen
            print('  ', e, '- neuer Versuch', flush=True)
            time.sleep(4 * (k + 1))
    raise SystemExit('Wikipedia nicht erreichbar')


def load_landmarks():
    s = open(os.path.join(ROOT, 'js', 'landmarks.js'), encoding='utf-8').read()
    a = s.index('root.WOIST_LANDMARKS = ') + len('root.WOIST_LANDMARKS = ')
    b = s.index('].map(function', a)
    return json.loads(s[a:b + 1])


def resolve(q, title):
    """Titel nach Normalisierung und Weiterleitung."""
    for k in ('normalized', 'redirects'):
        for x in q.get(k, []):
            if x['from'] == title:
                title = x['to']
    return title


def langlinks(titles, lang, cache, site='de'):
    """Titel in der Sprache lang zu den Artikeln titles der Wikipedia site (de oder en)"""
    todo = sorted({t for t in titles if t and t not in cache})
    for i in range(0, len(todo), 40):
        chunk = todo[i:i + 40]
        d = fetch('https://%s.wikipedia.org/w/api.php?format=json&action=query&prop=langlinks&lllang=%s&lllimit=max&redirects=1&titles=%s'
                  % (site, lang, urllib.parse.quote('|'.join(chunk))))
        q = d['query']
        pages = {p['title']: p for p in q['pages'].values()}
        for t in chunk:
            p = pages.get(resolve(q, t))
            ll = (p or {}).get('langlinks') or []
            cache[t] = ll[0].get('*') or ll[0].get('title') if ll else ''
        print('Sprachlinks', lang, min(i + 40, len(todo)), '/', len(todo), flush=True)


FOREIGN = re.compile(r'[^\u0000-\u024F\u1E00-\u1EFF–—’“”‘°±²·×…€\s]|:|;|pronounced|IPA|listen|Listen|ouça|ouvir|pronúncia|AFI|/[^/ ]{1,40}/')
# Reste entfernter Aussprache-Vorlagen: „( AIRS)“, „(, )“, „( or )“, „(locally )“, „( PRONÚNCIA)“; Sprachhinweise („em inglês …“)
DROP = re.compile(r'^\(\s|\s\)$|^\(\s*[,;]|PRONÚNCIA|^\((em|do|no|na|in) (inglês|alemão|francês|árabe|latim|português|italiano|espanhol|tonga|grego|chinês|japonês|russo|hebraico|persa|turco|English|German|Latin|Arabic)\b|\b(em|in) (inglês|alemão|francês|English|German|Latin|Arabic)\)$')
NONLATIN = re.compile(r'[^\u0000-\u024F\u1E00-\u1EFF\u2000-\u206F\u20A0-\u20CF\u2190-\u22FF]+')
ABBR = r'St|Mt|Dr|Mr|Mrs|No|Jr|Sr|Prof|ca|c|vs|approx|Ft|Lt|Gen|Col|Sta|Sto|Av|Ltd|Inc|etc|Dra|Sra|Exmo|Pe|Ed|a\.C|d\.C'


def clean_extract(t, lang=''):
    t = t.replace('\u2011', '-')  # geschützter Bindestrich (z. B. „north\u2011west“) wird in manchen Schriften zum Kästchen
    if lang == 'pt':  # „X (português brasileiro) ou Y (português europeu)“ -> die brasilianische Form
        t = re.sub(r'(?:[^,.()]*? ou )?([^,.()]+?) \(português brasileiro\) ou [^()]*?\(português europeu\)', r'\1', t)
        t = re.sub(r'(?:[^,.()]*? ou )?[^()]*? \(português europeu\) ou ([^,.()]+?) \(português brasileiro\)', r'\1', t)
    out, depth, start = '', 0, 0
    for i, ch in enumerate(t):  # nur äußerste Klammern prüfen
        if ch == '(':
            if depth == 0:
                start = i
            depth += 1
        elif ch == ')' and depth:
            depth -= 1
            if depth == 0:
                grp = t[start:i + 1]
                out += '' if FOREIGN.search(grp) or DROP.search(grp) else grp
        elif depth == 0:
            out += ch
    t = out
    t = NONLATIN.sub('', t)
    t = re.sub(r'\s*\[[^\]]*\]', '', t)
    t = re.sub(r'\s*\(\s*\)', '', t)
    t = re.sub(r'[\u200b\u200e\u200f\ufeff]', '', t)
    t = re.sub(r',(\s*,)+', ',', t)
    t = re.sub(r'\s+', ' ', t).replace(' ,', ',').replace(' .', '.').replace('( ', '(').replace(' )', ')').strip()
    # übrig gebliebene einzelne Klammern entfernen
    bal, keep = 0, []
    for ch in t:
        if ch == '(':
            bal += 1
        elif ch == ')':
            if bal == 0:
                continue
            bal -= 1
        keep.append(ch)
    t = ''.join(keep)
    if bal:
        t = t.replace('(', '', bal)
    if re.search(r'may refer to|can refer to|refers to|disambiguation|pode referir|pode designar|desambiguação', t[:200]):
        return ''
    t = re.sub(r'(?<![A-Za-zÀ-ÿ])([A-Za-zÀ-ÿ]|%s)\.(?=\s)' % ABBR, lambda m: m.group(1) + '\u2024', t)
    t = re.sub(r'(?<=\d)\.(?=\d)', '\u2024', t)
    out, parts = '', re.split(r'(?<=[a-zà-ÿ0-9)"”][.!?])\s+(?=[A-ZÀ-Ý"“])', t)
    for snt in parts:
        if out and len(out) + len(snt) > 420:
            break
        out = (out + ' ' + snt).strip()
    out = out.replace('\u2024', '.')
    if out and out[-1] not in '.!?':
        out += '.'
    return out if len(out) >= 40 else ''


# Die portugiesische Wikipedia mischt europäisches und brasilianisches Portugiesisch: häufige Formen ins Brasilianische
PT_BR = [
    (r'\b([Uu])m glaciar', r'\1ma geleira'), (r'\b([Ee])ste glaciar', r'\1sta geleira'), (r'\bO Glaciar\b', 'A Geleira'), (r'\bo Glaciar\b', 'a Geleira'),
    (r'\bO glaciar\b', 'A geleira'), (r'\bo glaciar\b', 'a geleira'), (r'\bdo glaciar\b', 'da geleira'), (r'\bno glaciar\b', 'na geleira'), (r'\bao glaciar\b', 'à geleira'),
    (r'\bos glaciares\b', 'as geleiras'), (r'\bdos glaciares\b', 'das geleiras'), (r'\bGlaciar\b', 'Geleira'), (r'\bglaciar\b', 'geleira'), (r'\bglaciares\b', 'geleiras'),
    (r'Moscovo', 'Moscou'), (r'Babilónia', 'Babilônia'), (r'Amesterdão', 'Amsterdã'), (r'Egipto', 'Egito'), (r'egípci', 'egípci'),
    (r'\bfactos?\b', lambda m: m.group(0).replace('fact', 'fat')), (r'\bactua(l|is)\b', r'atua\1'), (r'\bactividades?\b', lambda m: m.group(0).replace('act', 'at')),
    (r'cç', 'ç'), (r'\b([Pp])rojecto', r'\1rojeto'), (r'([Aa])rquitect', r'\1rquitet'), (r'\b([Dd])irect', r'\1iret'), (r'\b([Oo])bjecto', r'\1bjeto'),
    (r'\b([Ee])xcepto\b', r'\1xceto'), (r'\b([Cc])ontacto', r'\1ontato'), (r'([Ee])l[ée]ctr', lambda m: m.group(1) + ('létr' if 'é' in m.group(0) else 'letr')),
    (r'\b([Ss])ector', r'\1etor'), (r'\b([Cc])olectiv', r'\1oletiv'), (r'\b([Aa])ctor', r'\1tor'), (r'\b([Aa])ctriz', r'\1triz'),
    (r'\bequipa', 'equipe'), (r'\b([Dd])esporto(s?)\b', lambda m: ('E' if m.group(1) == 'D' else 'e') + 'sporte' + m.group(2)), (r'\b([Dd])esportiv', lambda m: ('E' if m.group(1) == 'D' else 'e') + 'sportiv'), (r'\becrã\b', 'tela'),
    (r'Quénia', 'Quênia'), (r'Maláui', 'Malaui'), (r'Gronelândia', 'Groenlândia'), (r'Helsínquia', 'Helsinque'), (r'Pequim', 'Pequim'),
    (r'\b([Aa])ctualmente', r'\1tualmente'), (r'\b([Aa])fectad', r'\1fetad'), (r'\b([Ee])xactamente', r'\1xatamente'), (r'\b([Oo])bjectiv', r'\1bjetiv'),
    (r'\bprojectad', 'projetad'), (r'\bindirectamente', 'indiretamente'), (r'(?<![-\w])([Bb])aptist', r'\1atist'), (r'\bcomboios?\b', lambda m: 'trem' if m.group(0) == 'comboio' else 'trens'),
    (r'\bcomummente', 'comumente'), (r'\bregistad', 'registrad'), (r'\bestatuto\b', 'status'),
    (r'Vietname', 'Vietnã'), (r'\bIrão\b', 'Irã'), (r'Turquemenistão', 'Turcomenistão'), (r'\bBarém\b', 'Barein'), (r'Usbequistão', 'Uzbequistão'),
    (r'Tajiquistão', 'Tadjiquistão'), (r'Sri Lanca', 'Sri Lanka'), (r'Nova Iorque', 'Nova York'), (r'\bHavai\b', 'Havaí'), (r'\bBilbau\b', 'Bilbao'),
    (r'\bTeerão\b', 'Teerã'), (r'\bEstugarda\b', 'Stuttgart'),
    (r'(?<=[\wà-ÿ] )(?<!Rio de )(Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro)\b', lambda m: m.group(1).lower()),
    (r'\s*\([\d.,× ]+\s?(?:ft|pés|mi|milhas)\)', ''),  # eingeklammerte Umrechnungen in angloamerikanische Einheiten
    (r'(?<![\d.,])([1-9]\d{0,2}),(\d{3})(?![\d,])', r'\1.\2'),  # englische Tausender „44,236“ -> „44.236“
    (r'^Parque nacional\b', 'Parque Nacional'),
    (r'Abul-Simbel', 'Abu Simbel'), (r'\ba\.C\.\.', 'a.C.'), (r'\b([ad])\.[Cc]\.\.', r'\1.C.'), (r'\bD\.C\.\.', 'D.C.'), (r'\b(\d+) ?mts?\.', r'\1 m'),
    (r'\bquedas de água\b', 'cachoeiras'), (r'\bqueda de água\b', 'cachoeira'), (r'\bQueda de água\b', 'Cachoeira'),
    (r'\baté à\b', 'até a'), (r'\baté ao\b', 'até o'), (r'\baté às\b', 'até as'), (r'\baté aos\b', 'até os'),
    (r'\b([Aa]) este(?= (?:de|do|da|dos|das)\b|-|,|\.)', r'\1 leste'), (r'\ba seguir ao\b', 'depois do'), (r'\ba seguir à\b', 'depois da'),
    (r'\bregistou\b', 'registrou'), (r'\bduma\b', 'de uma'), (r'\bdum\b', 'de um'), (r'\bVerão\b', 'verão'), (r'\bInverno\b', 'inverno'), (r'\bOutono\b', 'outono'),
    (r'\bcanadianas\b', 'canadenses'), (r'\bcanadianos\b', 'canadenses'), (r'\bpolaca\b', 'polonesa'),
    (r'(?<=\d)(km|m)\b', r' \1'),  # „30m“ -> „30 m“
    (r'(?<![\d.,])(\d)(\d{3})(?![\d.,])(?= ?(?:m|km|metros|hectares|ha|anos|km²|m²|m³|quilômetros)\b)', r'\1.\2'),  # „2428 m“ -> „2.428 m“
    (r'\bkm3\b', 'km³'), (r'\bkm2\b', 'km²'), (r'\bm2\b', 'm²'), (r'\bm3\b', 'm³'),
    (r'(?<![\d.,])(\d{1,3})((?: \d{3})+)(?!\d)', lambda m: m.group(1) + m.group(2).replace(' ', '.')),  # „8 848“ -> „8.848“
    (r'(?<![\d.,])(\d+)\.(\d{1,2})(?!\d)(?= ?(?:km|m\b|metros|quilômetros|milhas|hectares|ha\b|%))', r'\1,\2'),  # „367.4 metros“ -> „367,4 metros“
]
KEEP_ACC = {'Djémila', 'Léman', 'Hómece', 'Académie', 'Béni'}  # Eigennamen: Akzent bleibt


def ptbr(t):
    for pat, rep in PT_BR:
        t = re.sub(pat, rep, t)
    # europäisch „ó/é“ vor m/n + Vokal -> brasilianisch „ô/ê“ (Património, económico, Arménia …), außer in Eigennamen
    return re.sub(r'\w*[óé][mn][aeiou]\w*', lambda m: m.group(0) if m.group(0) in KEEP_ACC else re.sub(r'([óé])(?=[mn][aeiou])', lambda k: 'ô' if k.group(1) == 'ó' else 'ê', m.group(0)), t)


def extracts(titles, lang, cache):
    todo = sorted({t for t in titles if t and t not in cache})
    for i in range(0, len(todo), 20):
        chunk = todo[i:i + 20]
        d = fetch('https://%s.wikipedia.org/w/api.php?format=json&action=query&prop=extracts&exintro=1&explaintext=1&exlimit=20&redirects=1&titles=%s'
                  % (lang, urllib.parse.quote('|'.join(chunk))))
        q = d['query']
        pages = {p['title']: p for p in q['pages'].values()}
        for t in chunk:
            p = pages.get(resolve(q, t))
            cache[t] = (p or {}).get('extract') or ''  # Rohtext; bereinigt wird erst beim Zusammenbau
        print('Texte', lang, min(i + 20, len(todo)), '/', len(todo), flush=True)


def main():
    lm = load_landmarks()
    names = [l['name'] for l in lm]
    assert len(set(names)) == len(names), 'Namen nicht eindeutig'
    man = json.load(open(os.path.join(HERE, 'i18n_manual.json'), encoding='utf-8'))
    cpath = os.path.join(HERE, 'i18n_cache.json')
    cache = json.load(open(cpath, encoding='utf-8')) if os.path.exists(cpath) else {}
    outs = {}
    for lang in LANGS:
        ll = cache.setdefault('ll_' + lang, {})
        ex = cache.setdefault('rx_' + lang, {})
        mm = man.get(lang, {})
        titles = {l['wiki'] for l in lm if l.get('wiki')}
        langlinks(titles, lang, ll)
        # fehlt der Link von der deutschen Seite: über den englischen Artikel versuchen
        if lang != 'en':
            en_ll = cache.setdefault('ll_en', {})
            viaen = {en_ll[t] for t in titles if not ll.get(t) and en_ll.get(t)}
            ll2 = cache.setdefault('ll_en_' + lang, {})
            langlinks(viaen, lang, ll2, site='en')
            for t in titles:
                if not ll.get(t) and en_ll.get(t) and ll2.get(en_ll[t]):
                    ll[t] = ll2[en_ll[t]]
        manual_titles = mm.get('titles', {})
        extracts({ll[t] for t in titles if ll.get(t)} | set(manual_titles.values()), lang, ex)
        json.dump(cache, open(cpath, 'w', encoding='utf-8'), ensure_ascii=False)
        out = {}
        for l in lm:
            nm = l['name']
            e = {}
            t = manual_titles.get(nm) or ll.get(l.get('wiki') or '', '')
            if t:
                e['w'] = t
                txt = clean_extract(ex.get(t) or '', lang)
                txt = re.sub(r'^([^,.()"“”]{3,70}),( (?:é|foi|são|era|is|was|are) )', r'\1\2', txt)  # Komma, das nach entfernter Aussprache übrig bleibt
                if txt:
                    e['i'] = txt
                e['n'] = re.sub(r'\s*\([^)]*\)$', '', t)
            if lang == 'pt':
                for k in ('n', 'i'):
                    if e.get(k):
                        e[k] = ptbr(e[k])
            if nm in mm.get('names', {}):
                e['n'] = mm['names'][nm]
            if nm in mm.get('info', {}):
                e['i'] = mm['info'][nm]
            elif nm in mm.get('no_info', []):
                e.pop('i', None)
            for o, n2 in mm.get('edits', {}).get(nm, []):  # kleine Korrekturen am Wikipedia-Text
                if not (e.get('i') and o in e['i']):
                    print('EDIT-MISS', lang, nm, '|', o, flush=True)
                    continue
                e['i'] = e['i'].replace(o, n2)
            if nm in mm.get('no_wiki', []):
                e.pop('w', None)
            c = mm.get('countries', {}).get(l['country'])
            if c:
                e['c'] = c
            if nm in mm.get('q', {}):
                e['q'] = mm['q'][nm]
            if nm in mm.get('ask', {}):
                e['a'] = mm['ask'][nm]
            if nm in mm.get('fact', {}):
                e['f'] = mm['fact'][nm]
            if not e.get('w') and outs.get('en', {}).get(nm, {}).get('w'):  # kein Artikel in dieser Sprache: Link zum englischen
                e['w'] = outs['en'][nm]['w']
                e['wl'] = outs['en'][nm].get('wl', 'en')
            if not e.get('w') and nm in mm.get('wiki_de', []) and l.get('wiki'):  # nur der deutsche Artikel existiert
                e['w'] = l['wiki']
                e['wl'] = 'de'
            out[nm] = e
        outs[lang] = out
        js = '/* Generiert von tools/build_i18n.py – nicht von Hand bearbeiten (Handarbeit: tools/i18n_manual.json). */\n' \
             'window.WOIST_LANG = window.WOIST_LANG || {};\nwindow.WOIST_LANG.%s = %s;\n' % (lang, json.dumps(out, ensure_ascii=False, separators=(',', ':')))
        open(os.path.join(ROOT, 'js', 'lang-%s.js' % lang), 'w', encoding='utf-8').write(js)
        miss = [l['name'] for l in lm if not out[l['name']].get('n')]
        print(lang, 'ohne Titel:', len(miss), '| ohne Text:', sum(1 for l in lm if not out[l['name']].get('i')), flush=True)


if __name__ == '__main__':
    main()

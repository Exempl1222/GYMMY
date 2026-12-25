"""Do the cited studies exist, say what we call them, and still stand? python3 tools/check_sources.py ["Exercise"...]
Looks up every PubMed and PMC link, compares titles and flags retractions. Then lists lifts that rest on search extracts, links that are not studies,
source ids that point nowhere, and lifts with no recorded check for women, men and height. It cannot tell whether a note says what its source says: open the page for that."""
import glob, json, re, sys, time, urllib.request
want = sys.argv[1:]; ex = [e for f in ['docs/research/pilot.json'] + sorted(glob.glob('docs/research/wave*.json')) for e in json.load(open(f, encoding='utf-8'))['exercises'] if not want or e['name'] in want]
if not ex: sys.exit('no such exercise')
bad = 0
def flag(s):
    global bad; bad += 1; print('FAIL ' + s)
src = {s['url']: s for e in ex for s in e['sources']}
words = lambda t: set(re.findall(r'[a-z]{4,}', t.lower()))
for db, pat in (('pubmed', r'pubmed\.ncbi\.nlm\.nih\.gov/(\d+)'), ('pmc', r'PMC(\d+)')):
    ids = {m.group(1): s for u, s in src.items() if (m := re.search(pat, u))}; k = list(ids); seen = 0
    for i in range(0, len(k), 100):
        d = json.load(urllib.request.urlopen(f'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db={db}&retmode=json&id=' + ','.join(k[i:i+100]), timeout=30))['result']; time.sleep(1)
        for n in k[i:i+100]:
            x = d.get(n, {}); t = x.get('title', ''); a, b = words(ids[n]['title']), words(t); seen += bool(t)
            if not t: flag(f'{db} {n}: not found ({ids[n]["title"][:70]})')
            elif 'Retracted Publication' in x.get('pubtype', []) or t.lower().startswith('retract'): flag(f'{db} {n}: RETRACTED, {t[:90]}')
            elif len(a & b) / max(1, min(len(a), len(b))) < .5: print(f'look {db} {n}: we call it "{ids[n]["title"][:70]}", it is "{t[:90]}"')
    print(f'{db}: {seen} of {len(k)} found')
n = lambda s: 'extract' if 'extract' in (s.get('read') or 'extract') else s['read']
for e in ex:
    r = [n(s) for s in e['sources']]; ids = {s['id'] for s in e['sources']}
    used = {i for p in ('phases', 'mistakes') for q in e[p] for i in q['sources']}; form = [n(s) for s in e['sources'] if s['id'] in used]
    if form and set(form) == {'extract'}: flag(f'{e["name"]}: every source behind its steps and mistakes is a search extract, nobody opened a page')
    elif r.count('extract') * 2 > len(r): print(f'weak {e["name"]}: {r.count("extract")} of {len(r)} sources are search extracts')
    for part in ('phases', 'mistakes', 'build', 'disagreements'):
        for q in e.get(part, []):
            for i in q.get('sources', []):
                if i not in ids: flag(f'{e["name"]}, {part}: source "{i}" is not in its list')
            if part in ('phases', 'mistakes') and not q.get('sources') and not q.get('basis'): flag(f'{e["name"]}, {part}: "{q.get("name") or q.get("wrong")}" has no source')
    if not e.get('checks'): print(f'note {e["name"]}: no women, men and height check in its record (the three pilot lifts are covered in docs/research/body-differences.md)')
print(f'{len(src)} sources: ' + ', '.join(f'{sum(n(s) == k for s in src.values())} {k}' for k in ('full', 'abstract', 'extract')))
print('no failures' if not bad else f'{bad} to fix'); sys.exit(bool(bad))

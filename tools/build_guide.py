"""docs/research/{pilot,wave*}.json -> guide/guide.js. Run from the repo root: python3 tools/build_guide.py"""
import glob, json
KEEP = ('id', 'title', 'author', 'year', 'url', 'read')
out = []
for f in ['docs/research/pilot.json'] + sorted(glob.glob('docs/research/wave*.json')):
    for e in json.load(open(f, encoding='utf-8'))['exercises']:
        if e.get('hold'): continue   # held back by the owner until its reason is dealt with
        used = {i for p in e['phases'] for i in p['sources']} | {i for m in e['mistakes'] for i in m['sources']} | {i for b in e['build'] for i in b.get('sources', [])}
        r = {k: e[k] for k in ('name', 'setup', 'safety', 'build')}
        r['phases'] = [{k: v for k, v in p.items() if k != 'evidence'} for p in e['phases']]
        r['mistakes'] = e['mistakes']
        r['sources'] = [{k: s[k] for k in KEEP if s.get(k) not in (None, '', 'n.d.')} for s in e['sources'] if s['id'] in used]
        out.append(r)
open('guide/guide.js', 'w', encoding='utf-8').write('/* built by tools/build_guide.py from docs/research */\nconst GUIDE=' + json.dumps(out, indent=1, ensure_ascii=False) + ';\n')
print(len(out), 'exercises')

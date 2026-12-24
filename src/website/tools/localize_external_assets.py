#!/usr/bin/env python3
"""Run ONCE on a machine with internet, from the site root:  python3 tools/localize_external_assets.py
Downloads model-viewer (unpkg) and the Wikimedia flag images into assets/, then rewrites index.html / heritage.html
to use the local copies and writes assets/CREDITS.md (Wikimedia Commons attribution). Use --dry-run to preview."""
import re, sys, os, urllib.request, urllib.parse
DRY = '--dry-run' in sys.argv
FILES = ['index.html', 'heritage.html']
PAT = re.compile(r'https://(?:unpkg\.com/@google/model-viewer@[^"\'\s)<>]+|upload\.wikimedia\.org/[^"\'\s)<>]+)')
def local_path(url):
    if 'unpkg.com' in url: return 'assets/vendor/model-viewer.min.js'
    name = urllib.parse.unquote(url.rstrip('/').split('/')[-1])
    if name.startswith(('1200px-', '800px-', '500px-')): name = name.split('-', 1)[1]
    return 'assets/flags/' + re.sub(r'[^A-Za-z0-9._-]', '_', name)
found = {}
for f in FILES:
    for u in PAT.findall(open(f, encoding='utf8').read()): found[u] = local_path(u)
for u, p in found.items(): print(('[dry] ' if DRY else '') + u + '  ->  ' + p)
if DRY: sys.exit(0)
for u, p in found.items():
    os.makedirs(os.path.dirname(p), exist_ok=True)
    req = urllib.request.Request(u, headers={'User-Agent': 'YAAZHAI-site-build/1.0 (yaazhai.in@gmail.com)'})
    open(p, 'wb').write(urllib.request.urlopen(req, timeout=60).read())
for f in FILES:
    s = open(f, encoding='utf8').read()
    for u, p in found.items(): s = s.replace(u, p)
    open(f, 'w', encoding='utf8').write(s)
with open('assets/CREDITS.md', 'w', encoding='utf8') as c:
    c.write('# Third-party assets\n\nFlag images are from Wikimedia Commons (see each file page for author and licence):\n\n')
    for u, p in found.items():
        if 'wikimedia' in u: c.write('- `%s` — %s\n' % (p, u))
    c.write('\nmodel-viewer © Google, Apache-2.0.\n')
print('Done. Check assets/CREDITS.md and confirm each licence on its Commons page.')

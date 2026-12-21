#!/usr/bin/env python3
"""Build index.html for Miv Games from the sources in this repo.

Usage:  python3 tools/build.py          (writes ./index.html)
        python3 tools/build.py --check  (also syntax-checks every game with node, if installed)

Inputs
  data/games.txt        one line per game: id|name|category|core loop|hook|controls (library order)
  data/shelves.json     featured / trending / popular / new / updated lists on the home page
  data/popularity.json  default popularity order
  src/games/<id>.js     each game's code (runs inside a sandboxed iframe with the engine)
  src/engine/kit.js     shared game engine (renderer, HUD, cards, particles, audio, animations)
  src/engine/cricket.js neon.js arcade.js   genre kits: cricket, night racing, characters/guns/world
  src/engine/kit.css    styles injected into every game frame
  src/portal/*          the website shell: head (styles), body (markup), portal.js (logic)
"""
import json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
read = lambda *a: open(P(*a), encoding='utf-8').read()
THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'

def main():
    lines = [l for l in read('data', 'games.txt').splitlines() if l.strip() and not l.startswith('#')]
    ids = [l.split('|')[0] for l in lines]
    bad = [l for l in lines if len(l.split('|')) != 6]
    if bad: sys.exit('data/games.txt: lines need 6 fields: %s' % bad[:3])
    if len(set(ids)) != len(ids): sys.exit('data/games.txt: duplicate ids')
    missing = [i for i in ids if not os.path.exists(P('src', 'games', i + '.js'))]
    if missing: sys.exit('missing game sources: %s' % missing)

    shelves = json.loads(read('data', 'shelves.json'))
    pop = [i for i in json.loads(read('data', 'popularity.json')) if i in ids]
    for k in shelves: shelves[k] = [i for i in shelves[k] if i in ids]

    srcs = ''
    for i in ids:
        s = read('src', 'games', i + '.js')
        if '</script' in s: sys.exit(i + ': game source must not contain </script')
        srcs += '<script type="text/plain" id="src-%s">\n%s\n</script>\n' % (i, s)

    code = read('src', 'portal', 'portal.js')
    for ph, val in [('PO_LIST', pop), ('FEATURED_LIST', shelves['featured']), ('TREND_LIST', shelves['trend']),
                    ('POPULAR_LIST', shelves['popular']), ('NEW_LIST', shelves['new']), ('UPD_LIST', shelves['upd'])]:
        code = code.replace(ph, json.dumps(val))

    out = read('src', 'portal', 'head.html') + read('src', 'portal', 'body.html').replace('__N__', str(len(ids))) + srcs
    out += '<script type="text/plain" id="kit">' + read('src', 'engine', 'kit.js') + '\n' + read('src', 'engine', 'cricket.js') + '\n' + read('src', 'engine', 'neon.js') + '\n' + read('src', 'engine', 'arcade.js') + '</script>\n'
    out += '<script type="text/plain" id="kitcss">' + read('src', 'engine', 'kit.css') + '</script>\n'
    out += "<script>\n{\nconst THREE_URL='%s';\nconst RAW=`%s`;\n%s\n}\n</script>\n</body>\n</html>\n" % (THREE_URL, '\n'.join(lines), code)
    open(P('index.html'), 'w', encoding='utf-8').write(out)
    print('built index.html: %d games, %d KB' % (len(ids), len(out) // 1024))

    if '--check' in sys.argv:
        kit = read('src', 'engine', 'kit.js') + '\n' + read('src', 'engine', 'cricket.js') + '\n' + read('src', 'engine', 'neon.js') + '\n' + read('src', 'engine', 'arcade.js'); fails = 0
        for i in ids:
            with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f:
                f.write('(function(){' + kit + '\n' + read('src', 'games', i + '.js') + '\n})'); name = f.name
            r = subprocess.run(['node', '--check', name], capture_output=True, text=True); os.unlink(name)
            if r.returncode: fails += 1; print('SYNTAX', i, r.stderr.strip().splitlines()[-1] if r.stderr else '')
        print('syntax check: %d failing' % fails); sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()

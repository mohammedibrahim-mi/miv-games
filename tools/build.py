#!/usr/bin/env python3
"""Build index.html for Miv Games from the sources in this repo.

Usage:  python3 tools/build.py          (writes ./index.html)
        python3 tools/build.py --check  (also syntax-checks every game with node, if installed)

Inputs
  data/games.txt        one line per game: id|name|category|core loop|hook|controls (library order)
  data/shelves.json     featured / trending / popular / new / updated lists on the home page
  data/popularity.json  default popularity order
  src/games/<id>.js     each game's code (runs inside a sandboxed iframe with the engine);
                        a big game can be a folder of numbered parts instead: src/games/<id>/*.js
  src/engine/kit.js     shared game engine (renderer, HUD, cards, particles, audio, animations)
  src/engine/cricket.js neon.js arcade.js   genre kits: cricket, night racing, characters/guns/world
  src/engine/kit.css    styles injected into every game frame
  src/portal/*          the website shell: head (styles), body (markup), portal.js (logic)
"""
import hashlib, json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
read = lambda *a: open(P(*a), encoding='utf-8').read()
THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'

KITS = ['kit', 'cricket', 'neon', 'arcade']

def game_src(i):
    """One file, or a folder of parts (src/games/<id>/1-*.js, 2-*.js ...) joined in name order."""
    d = P('src', 'games', i)
    if os.path.isdir(d): return '\n'.join(read('src', 'games', i, f) for f in sorted(os.listdir(d)) if f.endswith('.js'))
    return read('src', 'games', i + '.js')

def main():
    lines = [l for l in read('data', 'games.txt').splitlines() if l.strip() and not l.startswith('#')]
    ids = [l.split('|')[0] for l in lines]
    bad = [l for l in lines if len(l.split('|')) != 6]
    if bad: sys.exit('data/games.txt: lines need 6 fields: %s' % bad[:3])
    if len(set(ids)) != len(ids): sys.exit('data/games.txt: duplicate ids')
    missing = [i for i in ids if not os.path.exists(P('src', 'games', i + '.js')) and not os.path.isdir(P('src', 'games', i))]
    if missing: sys.exit('missing game sources: %s' % missing)

    shelves = json.loads(read('data', 'shelves.json'))
    pop = [i for i in json.loads(read('data', 'popularity.json')) if i in ids]
    for k in shelves: shelves[k] = [i for i in shelves[k] if i in ids]

    # code for the game frames goes to play/, fetched on demand; ?v= is a content hash so files can be cached for good
    os.makedirs(P('play'), exist_ok=True)
    for f in os.listdir(P('play')): os.unlink(P('play', f))
    vers = {}
    def emit(key, name, text):
        if re.search(r'</script', text, re.I): sys.exit(name + ': source must not contain </script')
        open(P('play', name), 'w', encoding='utf-8').write(text)
        vers[key] = hashlib.sha1(text.encode()).hexdigest()[:8]
    for i in ids:
        emit(i, i + '.js', game_src(i))
    emit('_kit', '_kit.js', '\n'.join(read('src', 'engine', k + '.js') for k in KITS))
    emit('_css', '_kit.css', read('src', 'engine', 'kit.css'))

    code = read('src', 'portal', 'portal.js')
    for ph, val in [('PO_LIST', pop), ('FEATURED_LIST', shelves['featured']), ('TREND_LIST', shelves['trend']),
                    ('POPULAR_LIST', shelves['popular']), ('NEW_LIST', shelves['new']), ('UPD_LIST', shelves['upd'])]:
        code = code.replace(ph, json.dumps(val))

    out = read('src', 'portal', 'head.html') + read('src', 'portal', 'body.html').replace('__N__', str(len(ids)))
    out += "<script>\n{\nconst THREE_URL='%s';\nconst VERS=%s;\nconst RAW=`%s`;\n%s\n}\n</script>\n</body>\n</html>\n" % (THREE_URL, json.dumps(vers, separators=(',', ':')), '\n'.join(lines), code)
    open(P('index.html'), 'w', encoding='utf-8').write(out)
    print('built index.html: %d games, %d KB' % (len(ids), len(out) // 1024))

    if '--check' in sys.argv:
        kit = '\n'.join(read('src', 'engine', k + '.js') for k in KITS); fails = 0
        for i in ids:
            with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f:
                f.write('(function(){' + kit + '\n' + game_src(i) + '\n})'); name = f.name
            r = subprocess.run(['node', '--check', name], capture_output=True, text=True); os.unlink(name)
            if r.returncode: fails += 1; print('SYNTAX', i, r.stderr.strip().splitlines()[-1] if r.stderr else '')
        print('syntax check: %d failing' % fails); sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()

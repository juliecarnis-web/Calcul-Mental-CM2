#!/usr/bin/env python3
"""Tests navigateur de l'espace enseignant (Playwright). Prérequis : `npm run apercu` (dist/apercu.html) et le mot de passe en variable MDP :
   MDP='votre mot de passe' python3 tests/e2e_prof.py
Contrôles : aucun défilement au TNI (correction comprise) sur chaque exercice, texte >= 16 px ; BEX paysage : pas de débordement, zoom entre x1 et x4,
titre rouge #c62828 souligné, lignes sur les grandes lignes du Seyès (0,3 mm) ; mobile sans débordement horizontal ; aucune erreur JavaScript."""
import os, sys, re, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
PW = os.environ.get('MDP')
if not PW: sys.exit('Donnez le mot de passe : MDP=... python3 tests/e2e_prof.py')
URL = (ROOT / 'dist/apercu.html').as_uri() + '#prof'
ok = ko = 0
def t(c, m):
    global ok, ko
    if c: ok += 1
    else: ko += 1; print('✗', m)
def login(p):
    p.goto(URL); p.fill('#pw', PW); p.keyboard.press('Enter'); p.wait_for_selector('#psel', timeout=20000)
def choose(p, sel):
    p.fill('#pnums', sel); p.click('#psel button[type=submit]'); p.wait_for_timeout(200)
with sync_playwright() as pw:
    br = pw.chromium.launch()
    errs = []
    for (W, H) in [(1280, 720), (1920, 1080), (1024, 768)]:
        pg = br.new_page(viewport={'width': W, 'height': H}); pg.on('pageerror', lambda e: errs.append(str(e)))
        login(pg); choose(pg, 'ch0, ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8'); pg.click('#pplay'); pg.wait_for_timeout(400)
        n = pg.evaluate("document.querySelector('.fcount').textContent").split('/')[1].strip()
        t(n == '90', f'TNI {W}x{H} : {n} exercices au lieu de 90')
        for i in range(int(n)):
            pg.keyboard.press('a'); pg.keyboard.press('c'); pg.wait_for_timeout(200)
            r = pg.evaluate("""() => { const q = document.querySelector('.pq'); const mins = [...document.querySelectorAll('.pqin *, .psup *')].filter(e => !e.children.length && e.textContent.trim()).map(e => parseFloat(getComputedStyle(e).fontSize));
              return { sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, qo: q.scrollHeight - q.clientHeight, min: Math.min(...mins) } }""")
            t(r['sh'] <= r['ch'] + 1 and r['sw'] <= r['cw'] + 1 and r['qo'] <= 1, f'TNI {W}x{H} exercice {i + 1} : défilement {r}')
            t(r['min'] >= 15.9, f'TNI {W}x{H} exercice {i + 1} : texte sous 16 px ({r["min"]})')
            pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100)
        pg.close()
    # BEX
    pg = br.new_page(viewport={'width': 1280, 'height': 900}); pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg); choose(pg, 'chA, chB')
    t(pg.evaluate("document.querySelector('#pplay').disabled"), 'TNI : la pratique délibérée (A, B) ne doit pas être projetable')
    t('PDF' in pg.evaluate("document.querySelector('#pbexnote').textContent"), 'TNI : message sur la pratique délibérée')
    pg.click('#pclear'); choose(pg, 'ch0, ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, chA, chB'); pg.click('#pprint'); pg.click('[data-v="bex"]'); pg.wait_for_timeout(9000)
    info = pg.evaluate("""() => ({ z: [...document.querySelectorAll('.bverso')].map(v => Number(v.dataset.z)), over: document.querySelector('#xover')?.textContent || '', hidden: document.querySelector('#xover')?.hidden,
      titres: [...document.querySelectorAll('.btitre')].map(e => { const s = getComputedStyle(e); return [s.color, s.textDecorationLine]; }),
      sc: [...document.querySelectorAll('.brecto .bbody')].map(b => Math.max(b.scrollHeight - b.clientHeight, b.scrollWidth - b.clientWidth)),
      scn: [...document.querySelectorAll('.brecto .bbody')].map((b, i) => [b.closest('.brecto').dataset.n, b.scrollHeight - b.clientHeight, b.scrollWidth - b.clientWidth]).filter(x => x[1] > 1 || x[2] > 1) })""")
    t(len(info['z']) == 138, f'BEX : {len(info["z"])} versos au lieu de 138')
    t(all(1 <= z <= 4 for z in info['z']), 'BEX : zoom hors de x1..x4')
    t(info['hidden'] in (True, None) or not info['over'], f'BEX : exercice trop long : {info["over"]}')
    t(all(c == 'rgb(198, 40, 40)' and 'underline' in u for c, u in info['titres']), 'BEX : titre rouge #c62828 souligné')
    t(all(s <= 1 for s in info['sc']), f'BEX : le recto déborde {info["scn"]}')
    from collections import Counter
    print('Zoom des versos :', dict(sorted(Counter(info['z']).items(), reverse=True)))
    # lignes d'écriture : chaque ligne occupe un nombre entier de grandes lignes, et toutes sont décalées de la même façon (écart <= 0,3 mm)
    d = pg.evaluate("""() => { const MM = 96 / 25.4; const out = []; for (const v of document.querySelectorAll('.bverso')) { const z = Number(v.dataset.z), big = 8 * z * MM; const top = v.querySelector('.bsvg').getBoundingClientRect().top;
      let ref = null; for (const l of v.querySelectorAll('.bline')) { const r = l.getBoundingClientRect(); const off = (r.top - top) / big, f = off - Math.floor(off); if (ref === null) ref = f;
        const h = r.height / big; out.push(Math.max(Math.abs(f - ref) * 8 * z, Math.abs(h - Math.round(h)) * 8 * z)); } } return out; }""")
    t(len(d) > 0, 'BEX : aucune ligne mesurée')
    t(max(d) <= 0.3, f'BEX : lignes décalées de {max(d):.2f} mm (> 0,3 mm)')
    print(f'BEX : écart maximal des lignes sur la grille : {max(d):.3f} mm')
    pg.close()
    # mobile
    pg = br.new_page(viewport={'width': 390, 'height': 800}); pg.on('pageerror', lambda e: errs.append(str(e)))
    login(pg); choose(pg, '00, 13'); 
    w = pg.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]"); t(w[0] <= w[1], f'mobile (accueil) : débordement horizontal {w}')
    pg.click('#pplay'); pg.wait_for_timeout(400); pg.keyboard.press('a'); pg.keyboard.press('c'); pg.wait_for_timeout(300)
    w = pg.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]"); t(w[0] <= w[1], f'mobile (TNI) : débordement horizontal {w}')
    pg.close(); br.close()
t(not errs, f'erreurs JavaScript : {errs}')
print(f"{'✗' if ko else '✓'} navigateur : {ok} contrôles réussis, {ko} erreur(s)")
sys.exit(1 if ko else 0)

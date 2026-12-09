#!/usr/bin/env python3
"""Tests navigateur du module Tables (Playwright) : table à trous (1 à 100 trous, juste/faux), leçon Bonus 1, séance, TNI sans défilement, mobile, aucune erreur JS."""
import threading, http.server, socketserver, functools, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent / 'public'
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k): pass
H = functools.partial(Q, directory=str(ROOT))
srv = socketserver.TCPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
ok = ko = 0
def t(c, m):
    global ok, ko
    if c: ok += 1
    else: ko += 1; print('✗', m)
def fill(p, correct=True):
    p.evaluate("""(c) => document.querySelectorAll('#holes input[data-r]').forEach(i => { const v = i.dataset.r * i.dataset.c; i.value = String(c ? v : v + 1); })""", correct)
with sync_playwright() as pw:
    br = pw.chromium.launch(); errs = []
    pg = br.new_page(viewport={'width': 1280, 'height': 800}); pg.on('pageerror', lambda e: errs.append(str(e)))
    # Table à trous (écran S'entraîner)
    pg.goto(BASE + '#tables'); pg.wait_for_selector('#holes input')
    for k in (1, 5, 20, 57, 100):
        pg.evaluate("(k) => { const r = document.querySelector('#kr'); r.value = k; r.dispatchEvent(new Event('input', {bubbles: true})); }", k)
        n = pg.locator('#holes input[data-r]').count(); t(n == k, f'{k} trous demandés, {n} affichés')
    pg.evaluate("(k) => { const r = document.querySelector('#kr'); r.value = k; r.dispatchEvent(new Event('input', {bubbles: true})); }", 20)
    a = pg.evaluate("[...document.querySelectorAll('#holes input[data-r]')].map(i => i.dataset.r + ',' + i.dataset.c).join(';')")
    pg.click('#knew'); b = pg.evaluate("[...document.querySelectorAll('#holes input[data-r]')].map(i => i.dataset.r + ',' + i.dataset.c).join(';')")
    t(a != b, 'Nouvelle table : mêmes trous')
    fill(pg, False); pg.click('#hcheck'); t(pg.locator('#holes input.ko').count() == 20, 'fausses réponses non signalées'); t('0 case' in pg.inner_text('#hscore'), 'score faux')
    fill(pg, True); pg.click('#hcheck'); t(pg.locator('#holes input.ok').count() == 20 and 'Bravo' in pg.inner_text('#hscore'), 'bonnes réponses non reconnues')
    pg.click('#hclear'); t(pg.evaluate("[...document.querySelectorAll('#holes input[data-r]')].every(i => i.value === '')"), 'effacer')
    pg.locator('#holes input[data-r]').first.focus(); pg.click('#hhelp'); t(pg.locator('#hhelpbox .tb-proc').count() >= 1, 'aide sans procédure')
    pg.click('#hsol'); t(pg.locator('#holes input.ok').count() == 20, 'corrigé')
    # Grille de progression → procédure
    pg.locator('.tb-heat .tb-cell[data-a="7"][data-b="8"]').click(); t('carré' in pg.inner_text('#hp').lower() or 'Carré' in pg.inner_text('#hp'), 'procédure 7×8')
    # Séance apprendre
    pg.click('#learn'); pg.wait_for_selector('#ans'); q = pg.inner_text('.tb-q')
    import re; m = re.match(r'(\d+)\s*×\s*(\d+)', q.replace(' ', ' ')); t(bool(m), f'question {q}')
    pg.fill('#ans', '999'); pg.keyboard.press('Enter'); pg.wait_for_selector('.fb.bad'); t(pg.locator('.tb-proc').count() >= 1, 'procédure après erreur')
    # Leçon Bonus 1
    pg.goto(BASE + '#bonus1'); t('Bonus 1' in pg.inner_text('h1'), 'titre leçon')
    pg.click('#next'); n = 0
    while pg.locator('#next').inner_text().startswith('Procédure'):
        t(pg.locator('.tb-proc').count() >= 1, 'procédure illustrée'); pg.click('#next'); n += 1
    t(n >= 8, f'{n} procédures vues'); pg.click('#next'); pg.click('#step'); pg.click('#step')
    while pg.locator('#next').count() == 0: pg.click('#step')
    pg.click('#next'); pg.wait_for_selector('#holes input'); t(pg.locator('#holes input[data-r]').count() == 20, 'table à trous finale')
    # Apprendre : lien bonus, accueil
    pg.goto(BASE + '#apprendre'); t(pg.locator('a[href="#bonus1"]').count() == 1, 'lien bonus dans Apprendre')
    # TNI
    for (W, Hh) in [(1024, 768), (1280, 720), (1366, 768)]:
        p2 = br.new_page(viewport={'width': W, 'height': Hh}); p2.on('pageerror', lambda e: errs.append(str(e)))
        for mode in ('eclair', 'procedure', 'mur'):
            p2.goto(BASE + '#classe-tables'); p2.evaluate("() => { try { localStorage.clear(); } catch (e) {} }"); p2.reload(); p2.wait_for_selector('#launch')
            p2.click(f'.chip[data-g="mode"][data-v="{mode}"]'); p2.click('#launch'); p2.wait_for_selector('.tb-flash')
            for step in range(14):
                r = p2.evaluate("""() => { const t = [...document.querySelectorAll('.tb-flash *')].filter(e => !e.children.length && e.textContent.trim() && getComputedStyle(e).display !== 'none').map(e => parseFloat(getComputedStyle(e).fontSize));
                  return { sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, min: Math.min(...t), fm: (() => { const m = document.querySelector('.fmain'); return m.scrollHeight - m.clientHeight; })() } }""")
                t(r['sh'] <= r['ch'] + 1 and r['sw'] <= r['cw'] + 1 and r['fm'] <= 1, f'TNI {mode} {W}x{Hh} étape {step} : défilement {r}')
                t(r['min'] >= 15.9, f'TNI {mode} {W}x{Hh} : texte {r["min"]} px')
                p2.keyboard.press('Space'); p2.wait_for_timeout(60)
        p2.close()
    # Mobile
    pm = br.new_page(viewport={'width': 390, 'height': 800}); pm.on('pageerror', lambda e: errs.append(str(e)))
    for h in ('#tables', '#bonus1', '#classe-tables'):
        pm.goto(BASE + h); pm.wait_for_timeout(300)
        t(pm.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), f'mobile {h} : débordement horizontal')
    t(not errs, f'erreurs JS : {errs[:3]}')
    br.close()
print(f'✓ Tables navigateur : {ok} contrôles réussis, {ko} erreur(s)' if not ko else f'✗ {ko} erreur(s), {ok} réussis')
raise SystemExit(1 if ko else 0)

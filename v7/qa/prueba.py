"""Prueba de regresión de la ruta. Ejecutar con Playwright y Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys, tempfile, csv
root=Path(__file__).resolve().parent.parent
uri=sys.argv[1] if len(sys.argv)>1 else (root/'index.html').as_uri()
shots=Path(tempfile.mkdtemp())
print('Capturas de prueba',shots,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--disable-gpu','--disable-webgl'] if not os.environ.get('GL') else ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 errors=[]
 for width,height,clase in [(390,844,True),(1366,768,False)]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion="reduce",has_touch=clase)
  p.set_default_timeout(13000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(uri)
  def snap(name):
   p.screenshot(path=str(shots/(str(width)+'-'+name+'.png')))
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth && (!pop.open || pop.scrollWidth<=pop.clientWidth+1)')
  def click(selector):
   p.locator(selector).first.click()
  def pick(i):click('[data-pick="%s"]'%i)
  def act(i=0):click('[data-action="%d"]'%i)
  def phase():return p.evaluate('s.phase')
  def repair(id,resumed=False):
   assert p.evaluate('s.repair.id')==id
   if not resumed:act()
   snap('reto'+str(id))
   if id==0:
    click('[data-flag="4"]')
    for j in range(3):click('[data-flag="%d"]'%j)
   if id==1:
    for _ in range(4):
     t=p.locator('.strip').inner_text()
     click('[data-seal="%d"]'%int('independiente' in t or 'soberano' in t))
   if id==2:
    for j in range(4):click('[data-board="%d"]'%j)
   if id==3:
    for _ in range(4):
     t=p.locator('.strip').inner_text()
     click('[data-bank="%d"]'%int('Prefiero' in t or 'Apoyo' in t))
   if id==4:
    for n in [-1,3,1]:
     for _ in range(abs(n)):click('[data-turn="%d"]'%(1 if n>0 else -1))
     click('#checkYear')
   click('#retry')
   assert p.evaluate('s.repair===null')
  try:
   snap('portada')
   click('#docBtn');snap('docente');click('#exit')
   click('[data-k="joven"]') if p.locator('[data-k="joven"]').count() else click('#pjNext')
   p.locator('#nick').fill('Brisa17')
   click('#play' if clase else '#free')
   if not clase:
    click('#more');click('#audio');click('#audio');click('#exit')
    click('#more');click('#choose');click('[data-hero="6"]');act()
    assert p.evaluate('s.hero===6')
    snap('ruta')
   if clase:
    for i in [0,0,1,1,2]:pick(i);act()
   for j,key in enumerate([0,2,1,0,2]):
    if j or not clase:click('#continue')
    snap('inicio'+str(j))
    act()
    assert phase()=='hunt'
    for n in [2,0,1]:
     click('[data-step="%d"]'%(j*5+n+1))
     if p.locator('[data-object]').count():
      snap('mesa'+str(j))
      target=[2,1,0,2,1][j]
      click('[data-object="%d"]'%((target+1)%3))
      assert p.locator('[data-action]').is_disabled()
      click('[data-object="%d"]'%target);act()
     if n==2:snap('pista'+str(j))
     act()
    assert phase()=='link'
    lk=[0,0,1,0,1][j]
    if clase:
     pick((lk+1)%3)
     if j==0:
      p.reload();click('#continue')
      assert p.locator('#game').count()==1
      click('#exit');click('#continue');click('#exit')
      click('#continue')
      assert p.evaluate('s.repair.id===0')
     repair(j,resumed=j==0)
    pick(lk);act()
    assert phase()=='question'
    if clase and j==2:pick(0);repair(2)
    pick(key);act()
    print('Caso',j+1,p.evaluate('s.proof.length'),flush=True)
   click('#continue');act()
   for i,ans in enumerate(['Santafé, 20','rebelión de 1823','Libertad de vientres']):
    if i==0:snap('cabildo')
    if clase:
     p.locator('.choice').filter(has_text=['Cartagena,','Ciénaga','Abolición,'][i]).first.click()
     repair([1,3,4][i])
    p.locator('.choice').filter(has_text=ans).first.click();act()
   assert phase()=='write'
   p.locator('#text').fill('Las tierras podían acercar a algunas comunidades al rey. En Cartagena se buscaba la soberanía provincial.')
   snap('alegato');act()
   if clase:
    for i in [2,0,0,2,1]:pick(i);act()
    assert p.evaluate('[score("pre"),score("post")]')==[2,4]
    act(1);p.locator('#op0').select_option('4');act()
   assert p.evaluate('s.m===6 && s.court===3 && s.proof.length===15')
   snap('fin')
   with p.expect_download() as save:click('.actions .primary')
   with open(save.value.path(),encoding='utf-8-sig') as f:rows=list(csv.DictReader(f,delimiter=';'))
   assert len([row for row in rows if row['fase']=='post'])==(5 if clase else 0)
   assert any(r['fase']=='alegato' and 'tierras' in r['alegato'] for r in rows)
   p.reload();click('#continue');assert p.evaluate('s.phase==="done"')
   click('#exit');click('#more');click('#new');act(2)
   assert p.evaluate('!s.alias && !s.proof.length')
   assert not errors,errors
   print('OK',width,height,len(rows),'filas',flush=True)
  except Exception:
   print('Fallo',errors,p.evaluate('[s.m,s.phase,s.repair]'),p.locator('dialog').inner_text()[:550],flush=True)
   p.screenshot(path=str(shots/'error.png'))
   raise
  finally:p.close()
 b.close()

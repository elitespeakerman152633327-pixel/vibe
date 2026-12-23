import glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
r=lambda f:open(f,encoding='utf-8').read()
js=''.join(r(f) for f in sorted(glob.glob('[0-9]*.js')))
open('vibe.html','w',encoding='utf-8').write(r('page.html').replace('/*CSS*/',r('styles.css'),1).replace('/*JS*/',js,1))

# Builds ../shared: run "node server.js" there
import os,shutil,subprocess,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
subprocess.check_call([sys.executable,'build_local.py'])
r=lambda f:open(f,encoding='utf-8').read()
s=r('vibe-local.html');os.remove('vibe-local.html')
a=r('local-shim.js');assert a in s
s=s.replace(a,r('shared-shim.js'))
g='if(!me.isOwner&&!(ageDoc&&ageDoc.ok===true))return 4;';assert g in s
s=s.replace(g,'')
os.makedirs('../shared',exist_ok=True)
open('../shared/vibe-shared.html','w',encoding='utf-8').write(s)
shutil.copy('server.js','../shared/')
open('../shared/start.bat','w').write('@echo off\r\ncd /d "%~dp0"\r\nstart http://localhost:3000\r\nnode server.js\r\npause\r\n')

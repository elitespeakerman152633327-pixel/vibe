# Builds vibe-local.html: runs in plain Chrome, data stays in that browser
import glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
r=lambda f:open(f,encoding='utf-8').read()
shim=r('local-shim.js')
js=''.join(r(f) for f in sorted(glob.glob('[0-9]*.js')))
def rep(a,b):
    global js
    assert js.count(a)==1,a; js=js.replace(a,b)
rep("u.indexOf('https://')===0)","u.indexOf('https://')===0||u.indexOf('data:')===0)")
rep("async function commentCheck(t,kind){","async function commentCheck(t,kind){return{ok:true};")
rep("var ai=await bounderName(v,scan);","var ai={ok:true};")
rep("var v=await bounder(txt,pending,ctype,scan);","var v={ok:true};")
js=js.replace("bounder:1,rating:","rating:")
page=r('page.html').replace('/*CSS*/',r('styles.css'),1).replace('/*JS*/',js,1).replace('<script>','<script>'+shim+'</script>\n<script>',1)
open('vibe-local.html','w',encoding='utf-8').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<div id="nojs" style="padding:20px;font:16px sans-serif">If this message stays, open this file in Google Chrome on a computer.</div><script>document.getElementById("nojs").remove()</script>\n'+page)

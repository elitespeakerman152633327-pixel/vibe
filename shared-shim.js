(function(){
var data={},subs=[],ver=0,uid;
try{uid=localStorage.getItem('vibe-uid')}catch(e){}
if(!uid){uid='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{localStorage.setItem('vibe-uid',uid)}catch(e){}}
function copy(o){return JSON.parse(JSON.stringify(o))}
function docSnap(p){var v=data[p];return{id:p.split('/').pop(),exists:!!v,data:function(){return v&&copy(v)},metadata:{fromCache:false}}}
function emit(s){s.cb(s.doc?docSnap(s.path):{docs:Object.keys(data).filter(function(p){return p.slice(0,p.lastIndexOf('/'))===s.path}).map(docSnap),metadata:{fromCache:false}})}
async function pull(){var j=await(await fetch('/data',{cache:'no-store'})).json();if(j.v!==ver){ver=j.v;data=j.data;subs.forEach(emit)}}
var ready=pull().catch(function(){});
setInterval(function(){pull().catch(function(){})},2000);
function watch(path,isDoc,cb){var s={path:path,doc:isDoc,cb:cb};subs.push(s);ready.then(function(){emit(s)});return function(){subs.splice(subs.indexOf(s),1)}}
async function op(o){var r=await fetch('/op',{method:'POST',body:JSON.stringify(o)});if(!r.ok)throw new Error('Couldn’t save');await pull()}
function doc(p){return{set:function(v){return op({op:'set',path:p,value:v})},update:function(v){return op({op:'update',path:p,value:v})},delete:function(){return op({op:'delete',path:p})},onSnapshot:function(cb){return watch(p,true,cb)}}}
var api={
 user:{me:async function(){return{id:uid,name:'Tester',isOwner:/^(localhost|127\.0\.0\.1)$/.test(location.hostname)}}},
 db:{collection:function(c){return{doc:function(id){return doc(c+'/'+id)},onSnapshot:function(cb){return watch(c,false,cb)}}}},
 assets:{upload:async function(b){var r=await fetch('/upload',{method:'POST',headers:{'Content-Type':b.type},body:b});if(!r.ok)throw new Error('Upload failed. Use an MP4, WebM or photo under 100 MB.');return r.json()}},
 sample:null};
window.claude={use:async function(n){return api[n]||null}};
})();

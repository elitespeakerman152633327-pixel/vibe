(function(){
var data={},subs=[],store;
var ready=new Promise(function(done){
 setTimeout(done,3000);
 function open(ver){try{
  var q=ver?indexedDB.open('vibe-local',ver):indexedDB.open('vibe-local');
  q.onupgradeneeded=function(){if(!q.result.objectStoreNames.contains('s'))q.result.createObjectStore('s')};
  q.onsuccess=function(){var d=q.result;
   if(!d.objectStoreNames.contains('s')){var next=d.version+1;d.close();open(next);return}
   d.onversionchange=function(){d.close()};
   try{var g=d.transaction('s').objectStore('s').get('db');g.onsuccess=function(){store=d;data=g.result||data;done()};g.onerror=function(){done()}}catch(e){done()}};
  q.onerror=function(){done()};
 }catch(e){done()}}
 open();
}).then(function(){if(!data['meta/seed'])return;var bad=/^[vp]?demo[0-2]$/;
 Object.keys(data).forEach(function(k){var x=data[k];if(/demo[0-2](_|$)/.test(k)||bad.test(x.item)||bad.test(x.t)||bad.test(x.f)||bad.test(x.author))delete data[k]});
 delete data['meta/seed'];save()});
function copy(o){return JSON.parse(JSON.stringify(o))}
function docSnap(p){var v=data[p];return{id:p.split('/').pop(),exists:!!v,data:function(){return v&&copy(v)},metadata:{fromCache:false}}}
function colSnap(c){return{docs:Object.keys(data).filter(function(p){return p.slice(0,p.lastIndexOf('/'))===c}).map(docSnap),metadata:{fromCache:false}}}
function emit(s){s.cb(s.doc?docSnap(s.path):colSnap(s.path))}
function save(){subs.forEach(function(s){setTimeout(function(){emit(s)})});try{if(store)store.transaction('s','readwrite').objectStore('s').put(data,'db')}catch(e){}}
function watch(path,isDoc,cb){var s={path:path,doc:isDoc,cb:cb};subs.push(s);ready.then(function(){emit(s)});return function(){subs.splice(subs.indexOf(s),1)}}
function doc(p){return{set:async function(v){await ready;data[p]=copy(v);save()},update:async function(v){await ready;if(!data[p])throw new Error('Missing');Object.assign(data[p],copy(v));save()},delete:async function(){await ready;delete data[p];save()},onSnapshot:function(cb){return watch(p,true,cb)}}}
var api={
 user:{me:async function(){return{id:'local',name:'Tester',isOwner:true}}},
 db:{collection:function(c){return{doc:function(id){return doc(c+'/'+id)},onSnapshot:function(cb){return watch(c,false,cb)}}}},
 assets:{upload:function(blob){return new Promise(function(ok,no){var f=new FileReader();f.onload=function(){ok({url:f.result})};f.onerror=no;f.readAsDataURL(blob)})}},
 sample:null};
window.claude={use:async function(n){return api[n]||null}};
})();

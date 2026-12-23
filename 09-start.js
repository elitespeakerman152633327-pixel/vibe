var unlocked=false,passBox=null;
function kept(){try{return localStorage.getItem('vibe-unlock')==='1'}catch(e){return false}}
function needsPass(id){return !unlocked&&!kept()&&!!acct[id]&&acct[id].key==='jhai'}
async function passOk(v){var d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));return Array.prototype.map.call(new Uint8Array(d),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')==='1fd356a921749d506d585666a19b81678bdc1bc18d98aeb0893931322a97f631'}
function askPass(ok,cancel){
 if(passBox)return;
 var inp=h('input',{type:'password',placeholder:'Password',autocomplete:'current-password'}),msg=h('div',{cls:'st bad',style:'min-height:20px'});
 function close(){passBox.remove();passBox=null}
 async function go2(){var good=false;try{good=await passOk(inp.value)}catch(e){}if(!passBox)return;if(!good){msg.textContent='Wrong password.';return}unlocked=true;try{localStorage.setItem('vibe-unlock','1')}catch(e){}close();ok()}
 inp.onkeydown=function(e){e.stopPropagation();if(e.key==='Enter')go2()};
 passBox=h('div',{style:'position:fixed;inset:0;z-index:99999;background:#07060f;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px'},[h('div',{style:'width:100%;max-width:320px;text-align:center'},[h('h2',{text:'Password required'}),h('div',{cls:'mute',text:'This name is protected.',style:'margin-bottom:12px'}),inp,msg,h('button',{cls:'pri',text:'Sign in',onclick:go2}),h('button',{text:'Cancel',style:'display:block;width:100%;margin-top:10px',onclick:function(){close();cancel&&cancel()}})])]);
 document.body.appendChild(passBox);inp.focus();
}
function guardPass(){if(me.id&&needsPass(me.id))out=true}
async function init(){
 drawNav();go('shorts');
 try{
  user=await claude.use('user');db=await claude.use('db');assets=await claude.use('assets');sampleNs=await claude.use('sample');
  if(!user||!db){ready=true;refresh(true);return}
  var m=await user.me();me={id:m.id,uid:m.id,name:m.name||'You',isOwner:m.isOwner};names[me.id]=me.name;out=lsGet();restricted=lsRM();
  db.collection('dm/'+me.uid+'/m').onSnapshot(function(q){dmSent=q.docs.map(function(d){var x=d.data();x.id=d.id;x.from=x.from||me.uid;return x});dmRaw[me.uid]=dmSent;updateDM()},function(){});
  var od=db.collection('meta').doc('owner');
  od.onSnapshot(function(s){if(s.exists){ownerId=s.data().id}else if(!s.metadata.fromCache&&me.isOwner&&me.id){od.set({id:me.uid}).catch(function(){})}refresh()},onErr);
  db.collection('items').onSnapshot(function(q){items=q.docs.map(function(d){var x=d.data();x.id=d.id;return x});ready=true;resolveNames();refresh()},onErr);
  db.collection('comments').onSnapshot(function(q){comments=q.docs.map(function(d){return d.data()});resolveNames();updateUI()},function(){});
  db.collection('react').onSnapshot(function(q){reactRaw=q.docs.map(function(d){return d.data()});recomputeReact()},function(){});
  db.collection('follows').onSnapshot(function(q){followRaw=q.docs.map(function(d){return d.data()});recomputeFollows()},function(){});
  db.collection('profiles').onSnapshot(function(q){acct={};bios={};rawProf={};
   function put(id,x,uid){if(x&&x.handle){acct[id]={handle:x.handle,key:x.key||String(x.handle).toLowerCase(),t:x.t||0,banner:x.banner||'',avatar:x.avatar||'',uid:uid};if(x.bio)bios[id]=x.bio}}
   q.docs.forEach(function(d){var x=d.data();rawProf[d.id]=x;put(d.id,x,d.id);var al=x.alts||{};Object.keys(al).forEach(function(k){put(d.id+'.'+k,al[k],d.id)})});
   var was=me.id,my=myAccts(),want=lsActGet();if(want&&acct[want]&&ownerUid(want)===me.uid)me.id=want;else if(!acct[me.id]&&my.length)me.id=my[0];
   profLoaded=true;
   if(me.id!==was){recomputeReact();recomputeFollows()}
   if(!me.isOwner)my.forEach(function(id){var a=acct[id];if(!a)return;var lost=Object.keys(acct).some(function(o){return ownerUid(o)!==me.uid&&acct[o].key===a.key&&(ownerUid(o)===ownerId||acct[o].t<a.t||(acct[o].t===a.t&&o<id))});if(lost)dropAcct(id)});
   Object.keys(acct).map(ownerUid).filter(function(u,i,a){return a.indexOf(u)===i}).slice(0,80).forEach(attachDM);recomputeReact();recomputeFollows();if(me.isOwner&&!scanTimer)scanTimer=setTimeout(function(){scanTimer=0;scanNames(false)},2500);refresh(true)},function(){profLoaded=true;refresh(true)});
  db.collection('age').doc(me.uid).onSnapshot(function(sn){ageDoc=sn.exists?sn.data():null;ageLoaded=true;refresh(true)},function(){ageLoaded=true;refresh(true)});
  db.collection('bans').onSnapshot(function(q){bans={};q.docs.forEach(function(d){bans[d.id]=d.data()});refresh(true);if(panel)panel.draw()},function(){});
  db.collection('claims').doc(me.uid).onSnapshot(function(sn){myClaims=sn.exists?(sn.data().list||[]):[]},function(){});
  if(me.isOwner){db.collection('claims').onSnapshot(function(q){claimsRaw=[];q.docs.forEach(function(d){(d.data().list||[]).forEach(function(c){claimsRaw.push(c)})});recomputeClaims()},function(){});db.collection('claimdone').onSnapshot(function(q){claimDone={};q.docs.forEach(function(d){claimDone[d.id]=1});recomputeClaims()},function(){})}
  if(me.isOwner)db.collection('reports').onSnapshot(function(q){reports={};q.docs.forEach(function(d){reports[d.id]=d.data()});if(panel)panel.draw();if(tab==='me')refresh(true)},function(){});
  db.collection('verified').onSnapshot(function(q){verif={};q.docs.forEach(function(d){verif[d.id]=1});refresh(true);if(panel)panel.draw()},function(){});
  setTimeout(function(){if(!ready){ready=true;refresh(true)}},10000);
 }catch(e){ready=true;refresh(true)}
}
init();
})();

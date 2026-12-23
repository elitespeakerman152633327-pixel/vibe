
(function(){
var main=document.getElementById('main'),nav=document.getElementById('nav');
var P={heart:'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
 msg:'M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z',
 mark:'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z',
 share:'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z',
 send:'M2.01 21L23 12 2.01 3 2 10l15 2-15 2z',search:'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',shield:'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z',home:'M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z',vid:'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z',chat:'M20 3H4a2 2 0 00-2 2v12a2 2 0 002 2h3v3l4-3h9a2 2 0 002-2V5a2 2 0 00-2-2z',user:'M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-5 0-9 2.5-9 6v2h18v-2c0-3.5-4-6-9-6z',grid:'M3 3h5v18H3zM9.5 3h5v18h-5zM16 3h5v18h-5z'};
function svg(d,cls){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');if(cls)s.setAttribute('class',cls);var p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);s.appendChild(p);return s}
var db=null,user=null,assets=null,sampleNs=null,me={id:null,uid:null,name:'',isOwner:false},ownerId=null,items=[],comments=[],names={},acct={},rawProf={},reactRaw=[],followRaw=[],bans={},verif={},profLoaded=false,out=false,panel=null,bios={},tab='shorts',ready=false,sig='',feed='fy',sheet=null,viewed={};
var cnt={like:{},save:{},view:{}},mine={like:{},save:{}},folTo={},folBy={},myFol={};
function h(tag,props,kids){var e=document.createElement(tag);for(var k in (props||{})){if(k==='text')e.textContent=props[k];else if(k==='cls')e.className=props[k];else if(k.indexOf('on')===0)e[k]=props[k];else e.setAttribute(k,props[k])}(kids||[]).forEach(function(c){if(c)e.appendChild(c)});return e}
function fmt(n){n=n||0;return n>=1e6?(n/1e6).toFixed(1)+'M':n>=1000?(n/1000).toFixed(1)+'K':n}
function ago(t){var m=Math.round((Date.now()-t)/6e4);if(m<1)return'just now';if(m<60)return m+'m ago';var x=Math.round(m/60);return x<24?x+'h ago':Math.round(x/24)+'d ago'}
function nameOf(id){var a=acct[id];return a&&a.handle||'Creator'}
function ownerUid(id){return String(id||'').split('.')[0]}
function myAccts(){return Object.keys(acct).filter(function(id){return ownerUid(id)===me.uid})}
function lsActGet(){try{return localStorage.getItem('vibe-act-'+me.uid)||''}catch(e){return ''}}
function lsAct(id){try{localStorage.setItem('vibe-act-'+me.uid,id)}catch(e){}}
function isOwnerAcct(id){var a=acct[id];return !!a&&a.key==='jhai'&&(ownerUid(id)===ownerId||(me.isOwner&&ownerUid(id)===me.uid))}
function recomputeReact(){cnt={like:{},save:{},view:{}};mine={like:{},save:{}};reactRaw.forEach(function(x){if(!cnt[x.k])return;cnt[x.k][x.item]=(cnt[x.k][x.item]||0)+1;if(x.u===me.id&&mine[x.k])mine[x.k][x.item]=true});updateUI()}
function recomputeFollows(){folTo={};folBy={};myFol={};followRaw.forEach(function(x){folTo[x.t]=(folTo[x.t]||0)+1;folBy[x.f]=(folBy[x.f]||0)+1;if(x.f===me.id)myFol[x.t]=true});updateUI();if(feed==='fo'&&tab==='shorts')refresh(true)}
function isBanned(id){if(!id||isOwnerAcct(id))return false;var u=ownerUid(id);return !!(bans[id]||(u!==ownerId&&bans[u]))}
function verified(id){return !!id&&(isOwnerAcct(id)||!!verif[id])}
var RES=['jhai','admin','owner','vibe','bounder','bounderai','support','staff','official','moderator','verified'];
function lsGet(){try{return localStorage.getItem('vibe-out-'+me.uid)==='1'}catch(e){return false}}
function lsSet(v){if(v){unlocked=false;try{localStorage.removeItem('vibe-unlock')}catch(e){}}try{localStorage.setItem('vibe-out-'+me.uid,v?'1':'0')}catch(e){}}
function gate(){if(!ready)return 0;if(!db||!me.id)return 1;if(!profLoaded||!ageLoaded)return 2;if(isBanned(me.id))return 3;if(!me.isOwner&&!(ageDoc&&ageDoc.ok===true))return 4;return(!acct[me.id]||out)?1:0}
function badge(){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','vb');s.setAttribute('aria-label','Verified');
 s.innerHTML='<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="#20a5f6"/><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="#20a5f6" transform="rotate(45 12 12)"/><path d="M8 12.3l2.7 2.7L16.3 9.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';return s}
function nameEl(id,tag){var e=h(tag||'b',{text:nameOf(id)});if(verified(id))e.appendChild(badge());return e}
function ofType(t){return items.filter(function(i){return (i.type===t||(t==='short'&&i.type==='video'))&&!isBanned(i.author)&&okRating(i)}).sort(function(a,b){return b.t-a.t})}
function avatar(id,big){var a=acct[id],d=h('div',{cls:'av'+(big?' big':''),text:nameOf(id)[0].toUpperCase()});if(a&&a.avatar&&safeUrl(a.avatar)){d.textContent='';d.style.background='url("'+a.avatar+'") center/cover'}return d}
function hue(id){var n=0;(id||'').split('').forEach(function(c){n=(n*31+c.charCodeAt(0))%360});return n}
function toast(t){var e=h('div',{cls:'toast',text:t});main.appendChild(e);setTimeout(function(){closeEl(e)},1800)}
function closeEl(e){e.classList.add('out');var pl=e.classList.contains('player');setTimeout(function(){e.remove();if(pl)refresh(true)},240)}
function cOf(i){return comments.filter(function(c){return c.item===i&&!isBanned(c.author)}).length}
function totalLikes(u){var n=0;items.forEach(function(i){if(i.author===u)n+=cnt.like[i.id]||0});return n}

var tabs=[['shorts','Home',P.home],['videos','Shorts',P.vid],['create'],['posts','Posts',P.chat],['me','Profile',P.user]];
var lens=null;
function placeLens(){var b=nav.querySelector('button.on');if(!lens)return;if(!b){lens.style.opacity=0;return}lens.style.opacity=1;var first=!lens.dataset.p;lens.dataset.p=1;if(first)lens.style.transition='none';lens.style.width=b.offsetWidth+'px';lens.style.height=b.offsetHeight+'px';lens.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)';if(first){void lens.offsetWidth;lens.style.transition=''}else{lens.classList.remove('move');void lens.offsetWidth;lens.classList.add('move')}}
function drawNav(){if(!lens){lens=h('div',{cls:'lens'});nav.appendChild(lens)}nav.querySelectorAll('button').forEach(function(x){x.remove()});tabs.forEach(function(t){nav.appendChild(t[0]==='create'?h('button',{onclick:function(){go('create')},style:'border:0;background:none'},[h('div',{cls:'plus',text:'+'})]):h('button',{cls:tab===t[0]?'on':'',onclick:function(){go(t[0])}},[svg(t[2]),h('div',{text:t[1]})]))});[['🔍','Search',openSearch],['✉️','Messages',function(){openMessenger()}],['✨','Founder AI',openFounder],['⚙️','Settings',openSettings]].forEach(function(d){nav.appendChild(h('button',{cls:'dk',onclick:d[2]},[h('span',{text:d[0],style:'font-size:20px;width:26px;text-align:center'}),h('div',{text:d[1]})]))});requestAnimationFrame(placeLens)}
function go(t,q){stopRec();sheet=null;tab=t;var g=gate();main.innerHTML='';if(g===1){authPage();return}if(g===3){bannedPage();return}if(g===4){agePage();return}nav.classList.remove('hide');drawNav();if(g===2){main.appendChild(h('div',{cls:'empty',text:'Loading…'}));return}({shorts:shorts,videos:videos,posts:posts,create:create,me:function(){main.appendChild(profileEl(me.id))}})[t]();if(db&&me.id)addFab();if(!q&&main.firstChild&&main.firstChild.classList)main.firstChild.classList.add('enter');drawSide()}
function renderSig(){return [ready?1:0,gate(),tab,feed,restricted?1:0,ownerId||'',Object.keys(bans).join(),Object.keys(verif).join(),items.map(function(i){return i.id}).join(),Object.keys(acct).map(function(k){var a=acct[k];return k+a.handle+a.avatar+a.banner}).join('|'),tab==='me'?Object.keys(bios).map(function(k){return k+bios[k]}).join('|'):'',flaggedIds().length,claims.length,feed==='fo'?Object.keys(myFol).filter(function(k){return myFol[k]}).join():'',me.id].join('~')}
function refresh(force){
 guardPass();
 if(main.querySelector('.agepage')&&gate()===4)return;
 if(main.querySelector('.auth')&&gate()===1){authTick();return}
 var s=renderSig();
 if(s===sig){updateUI();return}
 if(tab==='create'||main.querySelector('.player'))return;
 sig=s;
 var sn=main.querySelector('.snap'),cur=null;
 if(sn){var mid=sn.scrollTop+sn.clientHeight/2;[].forEach.call(sn.children,function(c){if(c.dataset&&c.dataset.id&&c.offsetTop<=mid&&c.offsetTop+c.offsetHeight>mid)cur=c.dataset.id})}
 var sc=main.firstChild?main.firstChild.scrollTop:0;
 go(tab,true);
 var sn2=main.querySelector('.snap');
 if(sn2&&cur){var el=sn2.querySelector('[data-id="'+cur+'"]');if(el){sn2.style.scrollSnapType='none';sn2.scrollTop=el.offsetTop;requestAnimationFrame(function(){sn2.style.scrollSnapType=''})}}
 else if(main.firstChild)main.firstChild.scrollTop=sc;
}
function stat(k,id){return k==='followers'?folTo[id]:k==='following'?folBy[id]:totalLikes(id)}
function drawSide(){var sd=document.getElementById('side');if(!sd||!window.matchMedia||!matchMedia('(min-width:900px)').matches)return;sd.innerHTML='';if(gate()!==0||!me.id)return;
 sd.appendChild(h('div',{style:'font-size:18px;font-weight:800;margin-bottom:12px'},[h('span',{cls:'gt',style:'font-size:18px',text:'Suggested accounts'})]));
 var ids=Object.keys(acct).filter(function(id){return ownerUid(id)!==me.uid&&!isBanned(id)}).sort(function(a,b){return (folTo[b]||0)-(folTo[a]||0)}).slice(0,6);
 if(!ids.length)sd.appendChild(h('div',{cls:'mute',text:'Invite your friends to join Vibe!'}));
 ids.forEach(function(id){sd.appendChild(h('div',{cls:'prow',style:'cursor:pointer;padding:9px 12px',onclick:function(){openProfile(id)}},[h('div',{style:'display:flex;gap:10px;align-items:center;min-width:0'},[avatar(id),h('div',{style:'min-width:0'},[nameEl(id),h('div',{cls:'mute',style:'font-size:12px',text:'@'+acct[id].key})])]),h('button',{cls:'fbtn','data-fol':id,text:'Follow',style:'padding:7px 14px;font-size:12px',onclick:function(e){e.stopPropagation();follow(id)}})]))});
 sd.appendChild(h('div',{cls:'mute',style:'margin:18px 2px 6px;font-size:12px;line-height:1.6',text:'Shortcuts: ↑ ↓ next or previous Short · Space play or pause · L like · M sound'}));
 sd.appendChild(foot());
}
function curShort(){var sn=main.querySelector('.snap');if(!sn||main.querySelector('.player'))return null;var mid=sn.scrollTop+sn.clientHeight/2,r=null;[].forEach.call(sn.children,function(c){if(c.dataset&&c.dataset.id&&c.offsetTop<=mid&&c.offsetTop+c.offsetHeight>mid)r=c});return r}
document.addEventListener('keydown',function(e){var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||e.ctrlKey||e.metaKey||e.altKey)return;var sn=main.querySelector('.snap');if(!sn||main.querySelector('.player'))return;
 if(e.key==='ArrowDown'||e.key==='PageDown'){sn.scrollBy({top:sn.clientHeight,behavior:'smooth'});e.preventDefault()}
 else if(e.key==='ArrowUp'||e.key==='PageUp'){sn.scrollBy({top:-sn.clientHeight,behavior:'smooth'});e.preventDefault()}
 else{var c=curShort();if(!c)return;var v=c.querySelector('video');
  if(e.key===' '){if(v)v.paused?v.play():v.pause();e.preventDefault()}
  else if(e.key==='l'||e.key==='L'){react('like',c.dataset.id)}
  else if(e.key==='m'||e.key==='M'){if(v)v.muted=!v.muted}}});
function updateUI(){drawSide();
 document.querySelectorAll('[data-cnt]').forEach(function(e){var a=e.dataset.cnt.split(':');e.textContent=fmt(a[0]==='comment'?cOf(a[1]):cnt[a[0]][a[1]])});
 document.querySelectorAll('[data-k]').forEach(function(e){var m=mine[e.dataset.k];e.classList.toggle('on',!!(m&&m[e.dataset.i]))});
 document.querySelectorAll('[data-stat]').forEach(function(e){var a=e.dataset.stat.split(':');e.textContent=fmt(stat(a[0],a[1]))});
 document.querySelectorAll('[data-fol]').forEach(function(e){var on=!!myFol[e.dataset.fol];if(e.classList.contains('plusb')){e.textContent=on?'✓':'+';e.classList.toggle('done',on)}else{e.textContent=on?'Following':'Follow';e.classList.toggle('done',on)}});
 if(sheet)sheet.draw();if(panel)panel.draw();
}

function openPanel(){
 var list=h('div'),q=h('input',{placeholder:'Search accounts…'});
 var draw=function(){list.innerHTML='';var t=q.value.trim().toLowerCase(),ids=Object.keys(acct).filter(function(id){return !t||acct[id].key.indexOf(t)>=0}).sort(function(a,b){return acct[a].key<acct[b].key?-1:1});
  ids.forEach(function(id){var isO=isOwnerAcct(id),selfP=ownerUid(id)===me.uid,u=ownerUid(id),bn=isBanned(id),parts=[];
   if(!isO)parts.push(h('button',{cls:verif[id]?'':'pri',style:'padding:7px 12px;font-size:12px',text:verif[id]?'Remove badge':'Give badge',onclick:function(){toggleVerify(id)}}));
   if(!isO)parts.push(h('button',{style:'padding:7px 12px;font-size:12px;'+(bn?'':'color:#fb7185'),text:bn?'Unban':'Ban',onclick:function(e){var b=e.currentTarget;if(bn){unbanAcct(id);return}if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Tap again to ban';return}banAcct(id)}}));
   var acts=parts.length?h('div',{style:'display:flex;flex-direction:column;gap:6px;align-items:stretch'},parts):h('span',{cls:'mute',text:'Owner'});
   list.appendChild(h('div',{cls:'prow'},[h('div',{style:'display:flex;gap:10px;align-items:center;min-width:0'},[avatar(id),h('div',{},[nameEl(id),h('div',{cls:'mute',text:'@'+acct[id].key}),bn?h('div',{cls:'chip',style:'color:#fb7185;border-color:#fb718555;background:#fb71851f;margin:4px 0 0',text:'Banned'}):null])]),acts]))});
  if(!ids.length)list.appendChild(h('div',{cls:'empty',text:'No accounts found.'}))};
 var info=h('div',{cls:'chip',style:'margin:0 0 12px'});var flagBox=h('div'),scanBtn=h('button',{text:'🔍 Scan names',style:'margin:0 0 12px 8px;white-space:nowrap',onclick:function(){scanNames(true)}});
 function drawFlags(){flagBox.innerHTML='';scanBtn.textContent=scanning?'Scanning…':'🔍 Scan names';var fl=flaggedIds();if(!fl.length)return;
  flagBox.appendChild(h('div',{style:'margin:0 2px 8px;font-weight:700;color:#fb7185',text:'⚠ Bounder AI flagged '+fl.length+' name'+(fl.length>1?'s':'')}));
  fl.forEach(function(id){var r=reports[id];flagBox.appendChild(h('div',{cls:'prow',style:'border-color:#fb718588;background:linear-gradient(160deg,#fb71852e,#fb71850a)'},[h('div',{style:'min-width:0'},[nameEl(id),h('div',{cls:'mute',text:'@'+acct[id].key}),h('div',{style:'font-size:12px;margin-top:3px;color:#fecdd3',text:r.reason||'This name might not be okay for everyone.'})]),h('div',{style:'display:flex;flex-direction:column;gap:6px'},[h('button',{style:'padding:7px 12px;font-size:12px;color:#fb7185',text:'Ban',onclick:function(e){var b=e.currentTarget;if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Tap again';return}banAcct(id)}}),h('button',{style:'padding:7px 12px;font-size:12px',text:'Dismiss',onclick:function(){dismissFlag(id)}})])]))})}
 var claimBox=h('div');
 function drawClaims(){claimBox.innerHTML='';if(!claims.length)return;
  claimBox.appendChild(h('div',{style:'margin:0 2px 8px;font-weight:700;color:#fbbf24',text:'⚑ '+claims.length+' report'+(claims.length>1?'s':'')+' from people'}));
  claims.slice().sort(function(a,b){return b.t-a.t}).forEach(function(c){var it=items.filter(function(x){return x.id===c.item})[0];
   claimBox.appendChild(h('div',{cls:'prow',style:'display:block;border-color:#fbbf2488;background:linear-gradient(160deg,#fbbf242e,#fbbf240a)'},[
    h('div',{style:'display:flex;justify-content:space-between;gap:8px;align-items:flex-start'},[h('div',{style:'min-width:0'},[h('b',{text:c.reason+' · @'+((acct[c.author]&&acct[c.author].key)||'creator')}),h('div',{cls:'mute',text:it?'“'+String(it.text).slice(0,70)+'”':'(already removed)',style:'margin-top:2px'}),c.text?h('div',{style:'font-size:12px;margin-top:3px;color:#fde68a',text:c.text}):null]),
     h('div',{style:'display:flex;flex-direction:column;gap:6px'},[it?h('button',{style:'padding:7px 12px;font-size:12px;color:#fb7185',text:'Remove post',onclick:function(e){var b=e.currentTarget;if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Tap again';return}db.collection('items').doc(c.item).delete().catch(function(){});doneClaim(c.id)}}):null,h('button',{style:'padding:7px 12px;font-size:12px',text:'Dismiss',onclick:function(){doneClaim(c.id)}})])])]))})}
 var od=draw;draw=function(){drawFlags();drawClaims();info.textContent=Object.keys(acct).length+' accounts · '+Object.keys(verif).length+' verified · '+Object.keys(bans).length+' banned';od()};
 q.oninput=draw;var cmd=h('input',{placeholder:'/ban @name reason  ·  /unban @name',autocapitalize:'off',autocomplete:'off',style:'margin-bottom:6px'}),cres=h('div',{cls:'st mute',text:'Type /help to see all commands'});
 var armed='';
 function runCmd(){var t=cmd.value.trim();if(!t)return;if(extra(t))return;var m=t.match(/^\/(ban|unban|verify|unverify)\s+@?([A-Za-z0-9_]+)\s*(.*)$/i);function say(x,bad){cres.textContent=x;cres.className='st '+(bad?'bad':'ok')}
  if(!m){say('Try: /ban @name reason, /unban @name, /verify @name, /unverify @name',1);return}
  var c=m[1].toLowerCase(),key=m[2].toLowerCase(),id=Object.keys(acct).filter(function(i){return acct[i].key===key})[0];
  if(!id){say('No account named @'+key,1);return}
  if(c==='ban'||c==='unban'){if(isOwnerAcct(id)){say('Jhai can’t be banned.',1);return}c==='ban'?banAcct(id,m[3]):unbanAcct(id);say((c==='ban'?'Banned @':'Unbanned @')+key+(c==='ban'?'. They can’t use Vibe now.':'. They’re back.'))}
  else{if(isOwnerAcct(id)){say('That’s the owner account.',1);return}if((c==='verify')!==!!verif[id])toggleVerify(id);say((c==='verify'?'Gave the badge to @':'Removed the badge from @')+key)}
  cmd.value='';draw()}
 function extra(t){var m=t.match(/^\/(help|stats|users|banned|verified|scan|whois|dismiss|purge)(?:\s+@?(\w+))?(\s+confirm)?$/i);if(!m)return false;
  var c=m[1].toLowerCase(),key=(m[2]||'').toLowerCase(),all=Object.keys(acct),id=all.filter(function(i){return acct[i].key===key})[0];
  function out(x,bad){cres.textContent=x;cres.className='st '+(bad?'bad':'ok')}
  function names(f){return all.filter(f).map(function(i){return '@'+acct[i].key}).join(', ')||'None'}
  if(c==='help')out('/ban @name reason, /unban, /verify, /unverify, /whois @name, /dismiss @name, /purge @name, /users, /banned, /verified, /stats, /scan');
  else if(c==='stats')out(all.length+' accounts, '+items.length+' posts and videos, '+comments.length+' comments, '+Object.keys(bans).length+' banned');
  else if(c==='users')out(names(function(){return true}));
  else if(c==='banned')out(names(isBanned));
  else if(c==='verified')out(names(verified));
  else if(c==='scan'){scanNames(true);out('Checking usernames…')}
  else if(!id)out(key?'No account named @'+key:'Add a name: /'+c+' @name',1);
  else if(c==='whois')out('@'+key+': '+items.filter(function(i){return i.author===id}).length+' posts, '+(folTo[id]||0)+' followers, '+totalLikes(id)+' likes'+(isBanned(id)?', banned':'')+(verified(id)?', verified':''));
  else if(c==='dismiss'){if(reports[id]){dismissFlag(id);out('Dismissed the flag on @'+key)}else out('@'+key+' has no flag',1)}
  else{var mine2=items.filter(function(i){return i.author===id});
   if(isOwnerAcct(id))out('That’s the owner account.',1);
   else if(!m[3]||armed!==key){armed=key;out('This deletes '+mine2.length+' posts by @'+key+'. Type /purge @'+key+' confirm',1);return true}
   else{armed='';mine2.forEach(removeItem);out('Deleting '+mine2.length+' posts by @'+key)}}
  cmd.value='';return true}
 cmd.onkeydown=function(e){if(e.key==='Enter')runCmd()};
 var op=overlay([h('h2',{text:'👑 Owner panel',cls:'gt'}),h('div',{cls:'mute',text:'Give badges, ban or unban people. Only you can do this.',style:'margin-bottom:10px'}),h('div',{style:'display:flex;align-items:center'},[info,scanBtn]),flagBox,claimBox,h('div',{style:'display:flex;gap:8px'},[cmd,h('button',{cls:'pri',text:'Run',style:'height:46px',onclick:runCmd})]),cres,q,list]);op.classList.add('opanel');panel={draw:draw};draw();
}

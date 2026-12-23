function profileEl(id,other){
 var box=h('div',{cls:other?'':'scroll'});
 if(!id){box.appendChild(h('div',{cls:'empty',text:ready?'Sign in to Claude to see your profile.':'Loading…'}));return box}
 var hu=hue(id),cover=h('div',{cls:'cover'});cover.style.background='radial-gradient(circle at 15% 0%,hsl('+hu+',85%,52%) 0,transparent 55%),radial-gradient(circle at 95% 25%,hsl('+((hu+70)%360)+',90%,58%) 0,transparent 50%),linear-gradient(180deg,#160c2e,#07060f)';
 var a0=acct[id];if(a0&&a0.banner&&safeUrl(a0.banner))cover.style.background='linear-gradient(180deg,rgba(7,6,15,.05),rgba(7,6,15,.88)),url("'+a0.banner+'") center/cover';
 cover.appendChild(h('div',{cls:'nm'},[nameEl(id,'span')]));
 cover.appendChild(h('div',{cls:'mute',text:'@'+((acct[id]&&acct[id].key)||'creator')}));
 if(verified(id))cover.appendChild(h('div',{cls:'mute',text:isOwnerAcct(id)?'Verified · App owner':'Verified'}));
 if(isBanned(id))cover.appendChild(h('div',{cls:'chip',style:'color:#fb7185;border-color:#fb718555;background:#fb71851f',text:'Banned'}));
 var pav=h('div',{cls:'pav'},[avatar(id,true),id===me.id?h('div',{cls:'plusb',text:'+',onclick:function(){go('create')}}):h('div',{cls:'plusb','data-fol':id,text:'+',onclick:function(){follow(id)}})]);cover.appendChild(pav);
 cover.appendChild(h('div',{cls:'stats'},[h('div',{},[h('b',{'data-stat':'following:'+id,text:fmt(folBy[id])}),h('span',{cls:'mute',text:'Following'})]),h('div',{},[h('b',{'data-stat':'followers:'+id,text:fmt(folTo[id])}),h('span',{cls:'mute',text:'Followers'})]),h('div',{},[h('b',{'data-stat':'likes:'+id,text:fmt(totalLikes(id))}),h('span',{cls:'mute',text:'Likes'})])]));
 cover.appendChild(h('div',{text:bios[id]||(id===me.id?'Add a bio':'No bio yet.'),cls:bios[id]?'':'mute'}));
 box.appendChild(cover);
 if(id!==me.id)box.appendChild(h('div',{cls:'row'},[h('button',{cls:'fbtn','data-fol':id,text:'Follow',onclick:function(){follow(id)}}),h('button',{text:'Message',onclick:function(){openMessenger(id)}})]));
 
 if(id===me.id){box.appendChild(h('div',{cls:'row'},[h('button',{cls:'pri',text:'Edit profile',onclick:editProfile}),h('button',{text:'💬 Messages',onclick:function(){openMessenger()}}),h('button',{text:'✨ Founder AI',onclick:openFounder})]))}
 var mineI=items.filter(function(i){return i.author===id&&!isBanned(id)&&okRating(i)}).sort(function(a,b){return b.t-a.t}),g=h('div',{cls:'grid'}),tb=h('div',{cls:'ptabs'});
 var pt='short';
 function draw(){g.innerHTML='';tb.innerHTML='';g.classList.toggle('tall',pt==='short');var list=pt==='liked'?items.filter(function(i){return mine.like[i.id]}):mineI.filter(function(i){return pt==='post'?(i.type==='post'||i.type==='photo'):(i.type==='short'||i.type==='video')});
  [['short','Shorts'],['post','Posts']].concat(id===me.id?[['liked','♥ Liked']]:[]).forEach(function(t){tb.appendChild(h('button',{cls:pt===t[0]?'on':'',text:t[1],onclick:function(){pt=t[0];draw()}}))});
  list.forEach(function(i){var c=h('div',{cls:'cell',onclick:function(){if(i.type==='short'||i.type==='video')watch(i)}});
   if(i.type==='photo'&&safeUrl(i.url)){c.appendChild(h('img',{src:i.url,alt:'',style:'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'}))}else if(i.url&&i.type!=='photo'){var v=h('video',{preload:'metadata',muted:''});v.src=i.url+'#t=0.5';c.appendChild(v);c.appendChild(h('div',{cls:'v','data-cnt':'view:'+i.id,text:'▷ '+fmt(cnt.view[i.id])}))}else c.appendChild(h('div',{text:i.text}));g.appendChild(c)});
  if(!list.length)g.appendChild(h('div',{cls:'empty',text:'Nothing here yet.',style:'grid-column:1/4'}))}
 box.appendChild(tb);box.appendChild(g);draw();if(id===me.id)box.appendChild(foot());
 return box;
}
var stream=null,rec=null,chunks=[],ctype='short';
function stopRec(){if(rec&&rec.state==='recording'){rec.onstop=null;rec.stop()}rec=null;if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}}
function create(){
 if(!me.id||!db){main.appendChild(empty(ready?'Sign in to Claude to make videos and post.':'Loading…'));return}
 var own=agreeRow('I own this, or I have permission to use it.'),pending=null,sc=h('div',{cls:'scroll'}),msg=h('div',{cls:'mute'}),scan=h('div',{cls:'bnd hide'}),box=h('div'),prev=h('video',{playsinline:'',muted:'',cls:'hide',style:'width:100%;border-radius:12px;max-height:40vh;background:#000'});
 var seg=h('div',{cls:'row'}),title=h('input',{placeholder:'Title or caption',maxlength:'100'}),body=h('textarea',{rows:'3',placeholder:'What’s on your mind?'});
 var tools=h('div',{cls:'row'}),recBtn=h('button',{text:'🎥 Record'}),file=h('input',{type:'file',accept:'video/*',cls:'hide'});
 function drawSeg(){seg.innerHTML='';[['short','Short'],['photo','Photo'],['post','Post']].forEach(function(t){seg.appendChild(h('button',{cls:ctype===t[0]?'on':'',text:t[1],onclick:function(){ctype=t[0];drawSeg();show()}}))})}
 function show(){var p=ctype==='post';title.classList.toggle('hide',p);body.classList.toggle('hide',!p);tools.classList.toggle('hide',p);box.innerHTML='';pending=null;scan.className='bnd hide';prev.classList.toggle('vert',ctype==='short');file.accept=ctype==='photo'?'image/*':'video/*';recBtn.classList.toggle('hide',ctype==='photo');msg.textContent=(ctype==='short'?'Shorts are vertical, short clips. ':ctype==='video'?'Videos can be any length. ':ctype==='photo'?'Share a photo with a caption. ':'')+'Bounder AI checks everything before it’s posted.'}
 function setPending(blob){pending=blob;box.innerHTML='';var u=URL.createObjectURL(blob);if(ctype==='photo')box.appendChild(h('img',{src:u,cls:'pimg',alt:''}));else{var v=h('video',{controls:'',playsinline:'',style:'width:100%;border-radius:12px;max-height:40vh;background:#000'});v.src=u;if(ctype==='short')v.className='vert';box.appendChild(v)}}
 recBtn.onclick=function(){
  if(rec&&rec.state==='recording'){rec.stop();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){msg.textContent='Recording isn’t supported here. Try uploading a video.';return}
  navigator.mediaDevices.getUserMedia(ctype==='short'?{video:{facingMode:'user',aspectRatio:{ideal:9/16},width:{ideal:720},height:{ideal:1280}},audio:true}:{video:true,audio:true}).then(function(s){
   stream=s;prev.srcObject=s;prev.classList.remove('hide');prev.play();chunks=[];rec=new MediaRecorder(s);
   rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};
   rec.onstop=function(){var b=new Blob(chunks,{type:rec.mimeType||'video/webm'});stopRec();prev.classList.add('hide');recBtn.textContent='🎥 Record';recBtn.classList.remove('rec');setPending(b)};
   rec.start();recBtn.textContent='⏹ Stop';recBtn.classList.add('rec');
  }).catch(function(){msg.textContent='Camera access was blocked. You can upload a video instead.'});
 };
 file.onchange=function(){var f=file.files[0];if(f){msg.textContent='';setPending(f)}};
 tools.appendChild(recBtn);tools.appendChild(h('button',{text:'📎 Upload',onclick:function(){file.click()}}));tools.appendChild(file);
 var post=h('button',{cls:'pri',text:'Post it'});
 post.onclick=async function(){
  var p=ctype==='post',txt=(p?body.value:title.value).trim();
  if(!txt){msg.textContent=p?'Write something first.':'Add a title or caption.';return}
  if(!p&&!pending){msg.textContent=ctype==='photo'?'Choose a photo first.':'Record or upload a video first.';return}
  if(!own.get()){msg.textContent='Please tick the box to confirm you own this or have permission to use it.';return}
  post.disabled=true;msg.textContent='';
  try{
   var v=await bounder(txt,pending,ctype,scan);
   if(!v.ok){post.disabled=false;return}
   var it={type:ctype,text:txt,author:me.id,t:Date.now(),bounder:1,rating:v.rating||'teen'};
   if(!p){if(!assets)throw new Error('Uploads aren’t available for your account here.');msg.textContent='Uploading…';var r=await assets.upload(pending);it.url=r.url}
   await db.collection('items').doc('i'+Date.now()+Math.random().toString(36).slice(2,6)).set(it);
   sig='';go(ctype==='short'?'shorts':ctype==='video'?'videos':'posts');
  }catch(e){post.disabled=false;msg.textContent=(e&&e.message)||'Couldn’t post. You may need contributor access.'}
 };
 sc.appendChild(h('h2',{text:'Create',style:'padding:0 56px'}));sc.appendChild(seg);sc.appendChild(title);sc.appendChild(body);sc.appendChild(prev);sc.appendChild(box);sc.appendChild(tools);sc.appendChild(own.el);sc.appendChild(h('div',{cls:'row'},[post]));sc.appendChild(scan);sc.appendChild(msg);sc.appendChild(h('div',{cls:'row'},[h('button',{text:'✨ Need ideas? Ask Founder AI',onclick:openFounder})]));
 main.appendChild(sc);drawSeg();show();
}
function onErr(){ready=true;refresh(true)}
function resolveNames(){}

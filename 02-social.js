function react(k,i){
 if(!me.id||!db)return;var d=db.collection('react').doc(k+'_'+i+'_'+me.id),on=!mine[k][i];mine[k][i]=on;cnt[k][i]=(cnt[k][i]||0)+(on?1:-1);updateUI();
 (on?d.set({k:k,item:i,u:me.id}):d.delete()).catch(function(){mine[k][i]=!on;cnt[k][i]-=on?1:-1;updateUI();toast('Couldn’t save that. Try again.')});
}
function seen(i){if(!me.id||!db||viewed[i])return;viewed[i]=1;db.collection('react').doc('view_'+i+'_'+me.id).set({k:'view',item:i,u:me.id}).catch(function(){})}
function follow(t){if(!me.id||!db||t===me.id)return;var d=db.collection('follows').doc(me.id+'_'+t),on=!myFol[t];myFol[t]=on;folTo[t]=(folTo[t]||0)+(on?1:-1);folBy[me.id]=(folBy[me.id]||0)+(on?1:-1);updateUI();
 (on?d.set({f:me.id,t:t}):d.delete()).catch(function(){var k=on?1:-1;myFol[t]=!on;folTo[t]-=k;folBy[me.id]-=k;updateUI();toast('Couldn’t update follow. Try again.')})}
function ib(k,i,path,label){var b=h('button',{cls:'ib','data-k':k,'data-i':i},[svg(path),h('span',{'data-cnt':k+':'+i,text:label!=null?label:fmt(cnt[k][i])})]);b.classList.toggle('on',!!(mine[k]&&mine[k][i]));b.onclick=function(e){e.stopPropagation();react(k,i);b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');if(mine[k]&&mine[k][i])burst(b,k)};return b}
function empty(msg){return h('div',{cls:'empty',text:ready?msg:'Loading…'})}

var io;

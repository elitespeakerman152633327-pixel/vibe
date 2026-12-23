const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const dir=__dirname,up=path.join(dir,'uploads'),dbf=path.join(dir,'data.json');
fs.mkdirSync(up,{recursive:true});
let data={},v=1;try{data=JSON.parse(fs.readFileSync(dbf))}catch(e){}
const send=(r,code,body,type)=>{r.writeHead(code,{'Content-Type':type||'application/json'});r.end(body)};
function body(q,max,done){let c=[],n=0;q.on('data',d=>{n+=d.length;if(n>max)q.destroy();else c.push(d)});q.on('end',()=>done(Buffer.concat(c)))}
http.createServer((q,r)=>{
 const u=q.url.split('?')[0],local=/127\.0\.0\.1|::1$/.test(q.socket.remoteAddress);
 if(u==='/')return send(r,200,fs.readFileSync(path.join(dir,'vibe-shared.html')),'text/html; charset=utf-8');
 if(u==='/data')return send(r,200,JSON.stringify({v,data}));
 if(u==='/op'&&q.method==='POST')return body(q,1e6,b=>{try{
  const o=JSON.parse(b),p=String(o.path);
  if(!local&&/^(bans|verified|meta)\//.test(p))return send(r,403,'{}');
  if(p.startsWith('profiles/')&&o.op!=='delete'){
   const names=d=>[d,...Object.values((d&&d.alts)||{})].filter(x=>x&&x.handle).map(x=>String(x.handle).toLowerCase());
   const before=names(data[p]),next=names(o.op==='set'?o.value:Object.assign({},data[p],o.value));
   const taken=Object.keys(data).filter(k=>k.startsWith('profiles/')&&k!==p).flatMap(k=>names(data[k]));
   const added=next.filter(n=>!before.includes(n));
   if(new Set(next).size!==next.length||added.some(n=>taken.includes(n)||(!local&&n==='jhai')))return send(r,409,'{}');
  }
  if(o.op==='delete')delete data[p];
  else if(o.op==='set')data[p]=o.value;
  else if(data[p])Object.assign(data[p],o.value);
  else return send(r,404,'{}');
  v++;fs.writeFileSync(dbf,JSON.stringify(data));send(r,200,'{}');
 }catch(e){send(r,400,'{}')}});
 if(u==='/upload'&&q.method==='POST')return body(q,1e8,b=>{
  const t=String(q.headers['content-type']||'').split(';')[0];
  if(!/^(video|image)\/(mp4|webm|quicktime|png|jpeg|gif|webp)$/.test(t))return send(r,415,'{}');
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.'+t.split('/')[1];
  fs.writeFileSync(path.join(up,id),b);send(r,200,JSON.stringify({url:'/_blob/'+id}));
 });
 if(u.startsWith('/_blob/')){
  const f=path.join(up,path.basename(u));if(!fs.existsSync(f))return send(r,404,'{}');
  const size=fs.statSync(f).size,x=path.extname(f).slice(1),type=(/png|jpeg|gif|webp/.test(x)?'image/':'video/')+x;
  const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||''),a=m?+m[1]:0,z=m&&m[2]?Math.min(+m[2],size-1):size-1;
  if(a>z)return send(r,416,'');
  const head={'Content-Type':type,'Content-Length':z-a+1,'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
  if(m)head['Content-Range']=`bytes ${a}-${z}/${size}`;
  r.writeHead(m?206:200,head);return fs.createReadStream(f,{start:a,end:z}).pipe(r);
 }
 send(r,404,'{}');
}).listen(3000,()=>{
 console.log('On this computer: http://localhost:3000');
 Object.values(os.networkInterfaces()).flat().filter(i=>i.family==='IPv4'&&!i.internal).forEach(i=>console.log('Others on your Wi-Fi: http://'+i.address+':3000'));
});

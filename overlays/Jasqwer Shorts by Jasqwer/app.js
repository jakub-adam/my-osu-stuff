/* Jasqwer overlay for tosu (v2 + precise sockets). Only reads data, never touches the game. */
const $=i=>document.getElementById(i),B=document.body,V=B.classList.contains('v');
const Q=new URLSearchParams(location.search),HOST=location.host||'127.0.0.1:24050';
const L=window.COUNTER_PATH||decodeURIComponent(location.pathname.split('/').filter(p=>p&&!p.endsWith('.html')).pop()||'');
const set=(id,t)=>{const e=$(id);if(e&&e.textContent!==t)e.textContent=t};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* ---------- settings ---------- */
const S={line1:'',line2:'',showCam:true,placeholder:false};
function fit(e,size,max,min){const c=document.createElement('canvas').getContext('2d');do{c.font=size+'px Var'}while(c.measureText(e.textContent).width>max&&--size>=min);e.style.fontSize=Math.max(size,min)+'px'}
function fitCap(e,size,max){const c=document.createElement('canvas').getContext('2d');do{c.font=size+'px Anton'}while(c.measureText(e.textContent).width>max&&(size-=2)>20);e.style.fontSize=size+'px'}
function applySettings(){
  const cam=Q.has('cam')?Q.get('cam')!=='0':S.showCam;
  B.classList.toggle('cam',cam);B.classList.toggle('nocam',!cam);
  if(V){
    const g=cam?[20,388,1040,736]:[20,512,1040,814],r=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h-${w}z`;
    $('bg').style.clipPath=`path(evenodd,"${r(0,0,1080,1920)}${r(...g)}${cam?r(20,1408,1040,488):''}")`;
    const a=String(S.line1||'').toUpperCase(),b=String(S.line2||'').toUpperCase();
    set('cap1',a);set('cap2',b);fitCap($('cap1'),cam?112:138,1000);fitCap($('cap2'),cam?94:118,1000);
    $('ph').classList.toggle('hide',!S.placeholder||!!(a||b));
  }
  if($('ur'))$('ur').width=cam?440:420;layoutKeys();lastSong='';if(M)map(M);
}

/* ---------- sockets ---------- */
function sock(path,cb,filters){
  let w;const go=()=>{
    w=new WebSocket(`ws://${HOST}${path}?l=${encodeURI(L)}`);
    w.onopen=()=>{if(filters)w.send('applyFilters:'+JSON.stringify(filters));if(path.endsWith('commands'))w.send('getSettings:'+encodeURI(L))};
    w.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}if(d&&d.error==null)cb(d)};
    w.onclose=()=>setTimeout(go,1000);w.onerror=()=>w.close();
  };go();
}

/* ---------- map, numbers ---------- */
let M=null,lastSong='',win={g:25,o:67,m:109},combo=0,shown=0,comboT=0,popT=-1e9,ppT=0,ppS=0,playing=false;
function map(b){
  const st=b.stats||{},mods=(b._mods||'').replace(/^NM$/,''),song=`${b.artist} - ${b.title}`,k=[song,b.version,st.stars&&st.stars.total,mods].join('|');
  if(k===lastSong)return;lastSong=k;
  set('song',V?song:b.title);set('artist',b.artist);set('diff',`[${b.version}]`);set('sr',(+((st.stars||{}).total||0)).toFixed(2));set('mods',mods?'+'+mods:'');
  fit($('song'),V?36:17,V?640:234,V?22:13);$('mods').classList.toggle('hide',!mods);
  const od=(st.od||{}).converted??(st.od||{}).original??9,h=st.hitWindow||{};
  win={g:h.great||79.5-6*od,o:h.ok||139.5-8*od,m:h.meh||199.5-10*od};
}
function onV2(d){
  if(d.play)d.beatmap&&(d.beatmap._mods=(d.play.mods||{}).name||'');
  if(d.beatmap){M=d.beatmap;map(M)}
  const st=(d.state||{}).name;playing=st==='play';
  B.classList.toggle('playing',playing);B.classList.toggle('idle',!(playing||st==='resultScreen'));
  if(!playing||!d.play)return;
  const p=d.play,c=p.combo.current;
  if(c!==combo){if(c<combo)shown=c;combo=c;comboT=performance.now()}
  ppT=p.pp.current||0;
  set('acc',(+p.accuracy).toFixed(2)+'%');set('fc',Math.round(p.pp.fc||0)+'pp if FC');set('urn',String(Math.round(p.unstableRate||0)));
}

/* ---------- keys ---------- */
const COL=['#00f0ff','#ff30d6'],K=[0,1].map(()=>({n:null,down:false,bars:[]})),taps=[];
let KG=null;
function layoutKeys(){
  const cam=B.classList.contains('cam');
  KG=V?{pad:cam?7:8,k:cam?46:50,w:334,h:cam?112:124,fs:cam?20:22,sp:250}:{pad:9,k:42,w:170,h:134-29,fs:17,sp:140};
  const gap=KG.h-2*KG.pad-2*KG.k;
  [1,2].forEach((i,j)=>{
    const y=KG.pad+j*(KG.k+gap),e=$('key'+i),c=$('lane'+i),w=KG.w-2*KG.pad-KG.k+6;
    Object.assign(e.style,{top:y+'px',right:KG.pad+'px',width:KG.k+'px',height:KG.k+'px',lineHeight:KG.k-6+'px',fontSize:KG.fs+'px'});
    Object.assign(c.style,{left:KG.pad+'px',top:y+'px'});c.width=w;c.height=KG.k;
  });
}
function onKeys(k,now){
  [[k.k1,k.m1],[k.k2,k.m2]].forEach((p,i)=>{
    const s=K[i],n=p[0].count+p[1].count,down=p[0].isPressed||p[1].isPressed,inc=s.n!=null&&n>s.n?n-s.n:0;
    if(s.n==null||n<s.n){s.bars=[];taps.length=0}
    const open=s.bars[s.bars.length-1],isOpen=open&&open.e==null;
    if(inc){for(let q=0;q<inc;q++)taps.push(now)}
    // press and count can arrive one update apart, so don't split one tap in two
    if(down&&isOpen&&(!inc||now-open.s<30)){}
    else if(down&&!isOpen&&!inc&&open&&open.syn&&now-open.s<30)open.e=null;
    else if(down){if(isOpen)open.e=now-8;s.bars.push({s:now,e:null})}
    else if(!down&&inc){if(isOpen)open.e=now-8;s.bars.push({s:now,e:now+25,syn:1})}
    else if(!down&&isOpen)open.e=now;
    if(down!==s.down||inc){$('key'+(i+1)).classList.toggle('on',down)}
    s.down=down;
    if(n!==s.n){const e=$('key'+(i+1)),t=String(n);e.textContent=t;e.style.fontSize=KG.fs*(t.length>3?.78:1)+'px'}
    s.n=n;
  });
}
function drawKeys(now){
  K.forEach((s,i)=>{
    const c=$('lane'+(i+1)),x=c.getContext('2d'),W=c.width,H=c.height,sp=KG.sp;x.clearRect(0,0,W,H);
    while(s.bars.length&&s.bars[0].e!=null&&(now-s.bars[0].e)*sp/1000>W)s.bars.shift();
    x.fillStyle=COL[i];x.shadowColor=COL[i];x.shadowBlur=H*.2;
    const bh=H*.58,y=(H-bh)/2;
    for(const b of s.bars){
      const r=W-(b.e==null?0:Math.max(0,(now-b.e)*sp/1000)),l=Math.max(-20,W-(now-b.s)*sp/1000),w=Math.max(5,r-l);
      x.globalAlpha=clamp(((l+r)/2)/W*1.15,.05,1);x.beginPath();x.roundRect(l,y,w,bh,Math.min(5,w/2));x.fill();
    }
    x.globalAlpha=1;
  });
  while(taps.length&&now-taps[0]>1000)taps.shift();
  set('kps',String(taps.length));
}

/* ---------- UR bar ---------- */
let errs=0,ticks=[],avg=0,avgS=0;
function onErr(a,now){
  if(!Array.isArray(a))return;
  if(a.length<errs){errs=0;ticks=[];avg=0}
  const from=Math.max(errs,a.length-25);
  for(let i=from;i<a.length;i++){ticks.push({v:a[i],t:errs===0&&a.length>5?now-3000:now});avg=avg*.88+a[i]*.12}
  errs=a.length;if(ticks.length>60)ticks=ticks.slice(-60);
}
function drawUR(now){
  const c=$('ur');if(!c)return;const x=c.getContext('2d'),W=c.width,H=84,m=H/2,h=W/2-6;x.clearRect(0,0,W,H);
  [['#dba63f',1],['#5be01c',win.o/win.m],['#25d8ff',win.g/win.m]].forEach(([col,f])=>{x.fillStyle=col;x.beginPath();x.roundRect(W/2-h*f,m-5,2*h*f,10,f===1?5:0);x.fill()});
  x.save();x.globalCompositeOperation='lighter';
  ticks=ticks.filter(t=>now-t.t<6000);
  for(const t of ticks){
    const a=Math.abs(t.v),col=a<=win.g?'#4fe6ff':a<=win.o?'#7dff3a':'#ffc24a',px=W/2+clamp(t.v/win.m,-1,1)*h,age=(now-t.t)/6000,k=Math.max(0,1-(now-t.t)/160);
    x.globalAlpha=(1-age)*.75+.05;x.fillStyle=col;x.shadowColor=col;x.shadowBlur=8;const th=38+k*10;x.fillRect(px-2,m-th/2,4,th);
  }
  x.restore();
  avgS+=(avg-avgS)*.12;const ax=W/2+clamp(avgS/win.m,-1,1)*h;x.fillStyle='#fff';x.beginPath();x.moveTo(ax-9,8);x.lineTo(ax+9,8);x.lineTo(ax,19);x.fill();
}

/* ---------- loop ---------- */
let prev=0;
function frame(now){
  const dt=Math.min(100,now-prev);prev=now;
  if(shown!==combo){ // count up smoothly between updates, like the real counter
    const step=Math.max(1,Math.ceil((combo-shown)*dt/110));shown=combo-shown>60?combo:Math.min(combo,shown+step);popT=now}
  ppS+=(ppT-ppS)*Math.min(1,dt/90);if(Math.abs(ppT-ppS)<.5)ppS=ppT;
  if($('combo')){set('combo',shown+'x');$('combo').style.transform=`scale(${(1+.1*Math.exp(-(now-popT)/50)).toFixed(3)})`}
  set('pp',Math.round(ppS)+'pp');
  drawKeys(now);drawUR(now);requestAnimationFrame(frame);
}

/* ---------- start ---------- */
applySettings();
document.fonts.ready.then(()=>Promise.all(['20px Anton','20px Var','20px Neon'].map(f=>document.fonts.load(f)))).then(applySettings);
requestAnimationFrame(frame);
if(Q.has('demo'))import('./demo.js').then(m=>m.default({onV2,onKeys,onErr,S,applySettings}));
else{
  sock('/websocket/v2',onV2,['state',{field:'beatmap',keys:['artist','title','version',{field:'stats',keys:['stars','od','hitWindow']}]},{field:'play',keys:['accuracy','combo','pp','mods','unstableRate']}]);
  sock('/websocket/v2/precise',d=>{const n=performance.now();if(d.keys)onKeys(d.keys,n);onErr(d.hitErrors,n)},['keys','hitErrors']);
  sock('/websocket/commands',d=>{if(d.command==='getSettings'&&d.message&&!d.message.error){Object.assign(S,d.message);applySettings()}});
}

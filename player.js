/* ---------- Transport. pos is eighths for band songs, seconds for loaded songs ---------- */
let vid=null,ytApi;
const loadYT=()=>ytApi??=new Promise((ok,no)=>{window.onYouTubeIframeAPIReady=ok;const x=document.createElement('script');x.src='https://www.youtube.com/iframe_api';x.onerror=()=>{ytApi=null;no()};document.head.append(x)});
async function openVid(s,me){
  await loadYT();if(me!==token)return null;$('yt').hidden=false;$('yt').innerHTML='<div></div>';const v={ended:false};
  return new Promise((ok,no)=>{const y=new YT.Player($('yt').firstChild,{width:'100%',height:'100%',videoId:s.yt,playerVars:{playsinline:1,rel:0},events:{
    onReady(){v.y=y;y.setVolume(opt.vm);ok(v)},onError(){no();if(vid===v){idle();say(`That video can’t be played outside YouTube. Use its YouTube button, or Edit to paste another link.`)}},
    onStateChange(e){if(vid!==v||!cur)return;if(e.data===0)v.ended=true;if(e.data===1){cur.k.len=y.getDuration()||1e9;if(state==='pause'){state='play';ui()}}if(e.data===2&&state==='play'){state='pause';ui()}}}});
    Object.defineProperties(v,{currentTime:{get:()=>y.getCurrentTime?.()||0,set:t=>y.seekTo(t,true)},playbackRate:{set:r=>y.setPlaybackRate(r)}});v.play=async()=>y.playVideo();v.pause=()=>y.pauseVideo();v.close=()=>y.destroy()})}
let at0=0,pos0=0,evI=0,noI=0,timer,url,titleUntil=0,syncing=null,clockT=0;
const rate=()=>cur.mine?tempo:cur.bpm/30*tempo, hasEl=()=>cur?.mine&&(cur.audio||vid),med=()=>vid||el;
const pos=()=>!cur?0:hasEl()?med().currentTime:state==='play'?Math.max(pos0,pos0+(ac.currentTime-at0)*rate()):pos0;
function setPos(p){p=Math.max(0,Math.min(p,cur.k.len-.05));hush();if(hasEl())med().currentTime=p;pos0=p;at0=ac.currentTime+.06;evI=Math.ceil(p);noI=cur.k.notes.findIndex(n=>n.t>=p-.01);if(noI<0)noI=cur.k.notes.length;shown='';}
function tick(){
  if(state!=='play'||!cur||cur.mine)return;const r=rate(),ahead=document.hidden?1.4:.16,lim=pos0+(ac.currentTime+ahead-at0)*r,T=x=>Math.max(ac.currentTime,at0+(x-pos0)/r),k=cur.k;
  while(evI<lim&&evI<k.len){const b=k.bars[Math.floor(evI/k.M)];band(cur,b,evI%k.M,T(evI),1/r);evI++}
  while(noI<k.notes.length&&k.notes[noI].t<lim){const n=k.notes[noI++];voice(cur.root+key+n.m,T(n.t),n.d/r*.96,n.v)}
}
async function start(s,sync){
  if(!s)return;if(!can(s)){say(`${label(s)} needs a track. Open its karaoke video or load your own file.`);return}
  audio();const me=++token;ac.resume();stopAll();cur=s;key=0;dials();hits=voiced=heard=0;
  if(s.mine){let d=0;if(s.audio){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(s.audio);el.src=url;
      try{await new Promise((ok,no)=>{el.onloadedmetadata=ok;el.onerror=no;setTimeout(no,8000)});d=isFinite(el.duration)?el.duration:0}catch{if(me===token){idle();say('That audio file could not be read. Try an MP3 or WAV.')}return}}
    if(!s.audio&&s.yt&&WEB&&!sync){try{const v=await openVid(s,me);if(me!==token||!v)return;vid=v}catch{if(me===token){idle();say(`${label(s)} could not be played here. Use its YouTube button, or Edit to paste another link.`)}return}}
    if(me!==token)return;s.k=vid?{lines:[],notes:[],bars:[],len:1e9}:compileMine(s,d)}else compile(s);
  syncing=sync?{i:0,t:[]}:null;$('tap').hidden=!sync;
  $('idle').hidden=$('score').hidden=true;$('title').hidden=false;$('tt').textContent=s.title;$('ta').textContent=[s.en||(/[가-힣]/.test(s.title)?romLine(s.title):''),s.artist].filter(Boolean).join(' · ');
  $('tc').textContent=sync?'Tap (or press T) as each line starts':s.mine?'':s.n===1007?'Traditional':'Words and music written for this machine';
  if(s.en&&/[가-힣]/.test(s.title))$('tt').textContent=s.title;
  setPos(0);state='pause';go();list();say(sync?'Timing mode: tap once at the start of every line, then save.':s.mine&&!s.audio&&!vid?'No audio loaded: start your backing track elsewhere at the same moment.':`Now singing ${label(s)}.`);
}
function go(){if(!cur)return;ac.resume();state='play';at0=ac.currentTime+.06;if(hasEl()){med().playbackRate=tempo;med().play().catch(()=>{state='pause';ui()})}clearInterval(timer);timer=setInterval(tick,35);tick();ui()}
function pause(){if(state!=='play')return;pos0=pos();state='pause';if(hasEl())med().pause();hush();if(!cur.mine){evI=Math.ceil(pos0);noI=cur.k.notes.findIndex(n=>n.t>=pos0-.01);if(noI<0)noI=cur.k.notes.length}ui()}
function stopAll(){clearInterval(timer);hush();if(el)el.pause();if(vid){try{vid.close()}catch{}vid=null}$('yt').hidden=true;$('yt').innerHTML='';state='idle'}
function idle(){stopAll();cur=null;$('idle').hidden=false;$('title').hidden=$('score').hidden=$('tap').hidden=true;$('lyr').innerHTML='';$('count').hidden=true;shown='';ui();list()}
function next(){const n=queue.shift();qs();clearTimeout(auto);const s=n&&find(n);s?start(s):idle()}
let auto;
function finish(){
  const s=cur;if(syncing){saveSync();return}
  stopAll();$('lyr').innerHTML='';$('title').hidden=true;$('count').hidden=true;shown='';
  let sc=null;if(mic&&heard>10){sc=s.mine?Math.round(100*Math.min(1,voiced/heard*1.15)):Math.round(100*Math.min(1,.3*Math.min(1,voiced/heard*1.2)+.7*Math.min(1,hits/heard*1.25)))}
  $('score').hidden=false;$('sh').textContent=label(s);$('sn').textContent=sc??'짝짝짝!';$('sn').style.fontSize=sc==null?'clamp(48px,14cqw,170px)':'';
  $('sm').textContent=sc==null?'Clap clap clap! Turn on mic scoring to get a number.':sc>=90?'가수네요! You sang that like a star.':sc>=70?'잘했어요! Nicely sung.':sc>=45?'Good try. The guide voice can help you find the tune.':'Warm-up round. Give it another go.';
  hist.unshift({t:label(s),n:s.n,s:sc});hist=hist.slice(0,12);store.set('nrb-hist',hist);hs();
  const R=60;[0,4,7,12,16].forEach((m,i)=>pluck('square',R+12+m,ac.currentTime+.1+i*.11,.6,.09,3500));
  cur=null;state='score';ui();list();auto=setTimeout(()=>{if(state==='score')next()},9000)}

/* ---------- Lyrics ---------- */
let shown='';
function lineHTML(l){
  const ko=l.syl.some(y=>isH(y.t[0])),H=opt.han||!opt.rom||!ko,R=opt.rom&&ko;
  let em=0;l.words.forEach(w=>{em+=.32;w.forEach(y=>em+=Math.max(H||!y.r?[...y.t].reduce((a,c)=>a+(isH(c)?.98:.56),0):y.r.length*.56,R&&H?y.r.length*.27:0))});
  const small=$('tv').clientWidth<520,max=small?9.4:7.2;
  const size=Math.max(small?4.6:3.4,Math.min(max,92/em));
  return`<div class="line" style="font-size:min(${size.toFixed(2)}cqw,15cqh)">`+l.words.map(w=>`<span class="w">${w.map(y=>{const main=H||!y.r?y.t:y.r;return`<span class="s"><span class="g" data-t="${esc(main)}">${esc(main)}</span>${R&&H?`<span class="r">${esc(y.r)||'&nbsp;'}</span>`:''}</span>`}).join('')}</span>`).join('')+(opt.mea&&l.mean?`<div class="mean">${esc(l.mean)}</div>`:'')+'</div>'}
function lyrics(p){
  const L=cur.k.lines,sec=1/rate();let i=L.findIndex(l=>p<l.b+.4/sec);if(i<0)i=L.length;
  if(syncing)i=syncing.i;
  const lead=L[i]?(L[i].a-p)*sec:0,wait=!syncing&&i>0&&lead>6,first=i===0&&lead>3.2&&!syncing;
  if(vid){$('title').hidden=true;return}
  $('title').hidden=!(first||(syncing&&i===0&&!syncing.t.length&&p*sec<2));
  const top=i%2?i+1:i,bot=i%2?i:i+1,id=first||wait||i>=L.length?'none':top+','+bot;
  if(id!==shown){shown=id;$('lyr').innerHTML=id==='none'?'':[top,bot].map(n=>L[n]?lineHTML(L[n]):'<div class="line"></div>').join('');cells=id==='none'?[]:[top,bot].flatMap((n,z)=>L[n]?L[n].syl.map((y,j)=>({y,g:$('lyr').children[z].querySelectorAll('.g')[j],r:$('lyr').children[z].querySelectorAll('.r')[j],p:-1})):[])}
  for(const c of cells){const q=syncing?0:Math.max(0,Math.min(1,(p-c.y.a)/(c.y.b-c.y.a)));if(q!==c.p){c.p=q;c.g.style.setProperty('--p',q*141+'%');c.r?.classList.toggle('on',q>0)}}
  const beat=cur.mine?.7:2,cnt=!syncing&&L[i]&&(i===0||L[i].a-L[i-1].b>(cur.mine?4:9))&&p<L[i].a?Math.ceil((L[i].a-p)/beat):0;
  const show=cnt>0&&cnt<=4&&state!=='idle';$('count').hidden=!show;if(show&&$('count').children.length!==cnt)$('count').innerHTML='<i></i>'.repeat(cnt);
}
let cells=[];
/* ---------- Pitch roll and mic ---------- */
let hits=0,voiced=0,heard=0,sung=null,trail=[],lastMic=0;const buf=new Float32Array(2048);
function pitch(){anMic.getFloatTimeDomainData(buf);let e=0;for(const v of buf)e+=v*v;if(Math.sqrt(e/buf.length)<.012)return null;
  const sr=ac.sampleRate,lo=Math.floor(sr/900),hi=Math.min(1000,Math.floor(sr/75)),N=1024,r=[];let best=0;
  for(let l=lo;l<=hi;l++){let a=0,b=0,c=0;for(let i=0;i<N;i+=2){const x=buf[i],y=buf[i+l];a+=x*y;b+=x*x;c+=y*y}r[l]=a/Math.sqrt(b*c+1e-9);if(r[l]>best)best=r[l]}
  if(best<.75)return-1;for(let l=lo+1;l<hi;l++)if(r[l]>best*.92&&r[l]>=r[l-1]&&r[l]>=r[l+1])return 69+12*Math.log2(sr/l/440);return-1}
const cR=$('roll'),xR=cR.getContext('2d');
function size(c,max=1.5){const d=Math.min(devicePixelRatio||1,max),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}return[w,h]}
function roll(p,now){
  const[w,h]=size(cR,2);xR.clearRect(0,0,w,h);if(!cur||!cur.k.notes.length||syncing||!$('title').hidden)return;
  const ns=cur.k.notes,lo=cur.lo??=Math.min(...ns.map(n=>n.m))-1,hi=cur.hi??=Math.max(...ns.map(n=>n.m))+1,X=t=>w*.25+(t-p)*w/26,Y=m=>h-(m-lo)/(hi-lo)*h*.9-h*.05,th=h/(hi-lo)*1.3;
  xR.fillStyle='#0008';xR.fillRect(0,0,w,h);xR.lineCap='round';
  let on=null;for(const n of ns){if(n.t+n.d<p-7||n.t>p+20)continue;const act=p>=n.t&&p<n.t+n.d;if(act)on=n;xR.strokeStyle=act?'#ff3f8e':n.t+n.d<p?'#4fc3ff':'#fff';xR.lineWidth=th;xR.beginPath();xR.moveTo(X(n.t)+th/2,Y(n.m));xR.lineTo(Math.max(X(n.t)+th/2+.1,X(n.t+n.d)-th*.7),Y(n.m));xR.stroke()}
  xR.fillStyle='#8df5b4';xR.fillRect(w*.25-1,0,2,h);
  for(const q of trail){if(q.p>p||q.p<p-7)continue;xR.beginPath();xR.arc(X(q.p),Y(q.m),th*.45,0,7);xR.fill()}
  return on}
function listen(p,on,now){
  if(!mic||state!=='play'||now-lastMic<50)return;lastMic=now;const m=pitch(),L=cur.k.lines.some(l=>p>=l.a&&p<=l.b);
  if(cur.mine){if(L){heard++;if(m!=null)voiced++}return}
  if(on){heard++;if(m!=null)voiced++;if(m>0){let d=m-(cur.root+key+on.m);d-=12*Math.round(d/12);if(Math.abs(d)<=1.1)hits++;trail.push({p,m:on.m+d});if(trail.length>200)trail.shift()}}}
async function toggleMic(){
  if(mic){mic.getTracks().forEach(t=>t.stop());mic=null;press('mic',false);say('Mic off.');return}
  try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false}});audio();ac.resume();anMic=ac.createAnalyser();anMic.fftSize=2048;ac.createMediaStreamSource(mic).connect(anMic);press('mic',true);say('Mic is live. It is only used to score pitch; nothing is recorded or sent. Headphones give the fairest score.')}
  catch{mic=null;press('mic',false);say('The microphone isn’t available here. If you just allowed it, press the button once more. Everything else still works.')}}

/* ---------- Video backdrop ---------- */
const cB=$('bg'),xB=cB.getContext('2d'),rnd=s=>{const x=Math.sin(s*127.1)*43758.5;return x-Math.floor(x)};
function grad(h,a,b,y0=0,y1=h){const g=xB.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
const disc=(x,y,r,c)=>{xB.fillStyle=c;xB.beginPath();xB.arc(x,y,r,0,7);xB.fill()};
function scene(kind,t,pulse){
  const[w,h]=size(cB,1);
  if(kind==='city'){
    xB.fillStyle=grad(h,'#1b1464','#d0397f',0,h*.8);xB.fillRect(0,0,w,h);disc(w*.76,h*.3,h*.13,'#ffd9e6');
    [[.42,'#5b2488',.3,14,8],[.6,'#33176a',.36,10,18],[.78,'#160b3d',.34,8,36]].forEach(([y,c,hh,n,sp],L)=>{const bw=w/n;for(let i=-1;i<=n+1;i++){const off=(t*sp)%bw,id=i+Math.floor(t*sp/bw)+L*50,x=i*bw-off,H=h*(hh*.45+rnd(id)*hh*.7),Y=h*(y+.22)-H;xB.fillStyle=c;xB.fillRect(x,Y,bw*.9,h-Y);
      if(L){for(let a=0;a<4;a++)for(let b=0;b<9;b++)if(rnd(id*31+a*7+b)>.55){xB.fillStyle=rnd(id+a*3+b)>.5?'#ffe08a':'#ff8fc0';xB.fillRect(x+bw*(.12+a*.2),Y+h*.025+b*h*.045,bw*.09,h*.018)}
      if(L===2&&rnd(id+9)>.45){xB.fillStyle=rnd(id)>.5?'#5fdcff':'#ff3f8e';xB.fillRect(x+bw*.7,Y+h*.03,bw*.13,H*.34*(.92+.08*pulse))}}}});
    xB.fillStyle=grad(h,'#24104e','#0b0626',h*.86,h);xB.fillRect(0,h*.86,w,h);
    xB.strokeStyle='#ffffff55';xB.lineWidth=1.2;xB.beginPath();for(let i=0;i<70;i++){const x=rnd(i)*w*1.1,y=(rnd(i+99)*h+t*h*1.1)%h;xB.moveTo(x,y);xB.lineTo(x-h*.012,y+h*.05)}xB.stroke();
  }else if(kind==='snow'){
    xB.fillStyle=grad(h,'#0c1b5e','#6c8fd6',0,h*.85);xB.fillRect(0,0,w,h);disc(w*.24,h*.3,h*.15,'#fff7d6');disc(w*.27,h*.28,h*.04,'#eee2b6');
    ['#4767b4','#2c4691','#e6eefc'].forEach((c,L)=>{xB.fillStyle=c;xB.beginPath();xB.moveTo(0,h);for(let x=0;x<=w+8;x+=8)xB.lineTo(x,h*(.55+L*.14)+Math.sin(x/w*(5-L)+L*2+t*.03*(L+1))*h*(.08-L*.018));xB.lineTo(w,h);xB.fill()});
    const x=w*.82,y=h*.86;xB.fillStyle='#1a2150';xB.fillRect(x-h*.008,y-h*.46,h*.016,h*.46);xB.fillRect(x-h*.07,y-h*.46,h*.07,h*.014);disc(x-h*.07,y-h*.42,h*.09,'#ffe9a433');disc(x-h*.07,y-h*.42,h*.03,'#ffe9a4');
    xB.fillStyle='#c7253c';xB.beginPath();xB.roundRect(x-h*.25,y-h*.2,h*.13,h*.17,[h*.06,h*.06,4,4]);xB.fill();xB.fillStyle='#8b1228';xB.fillRect(x-h*.225,y-h*.13,h*.08,h*.014);xB.fillRect(x-h*.2,y-h*.04,h*.03,h*.07);
    for(let i=0;i<80;i++)disc((rnd(i)*w+Math.sin(t*.7+i)*14+w)%w,(rnd(i+50)*h+t*h*(.05+rnd(i+7)*.06))%h,1+rnd(i+3)*h*.006,'#fff');
  }else if(kind==='road'){
    const y=h*.5;xB.fillStyle=grad(h,'#240a3d','#ff5a4d',0,y);xB.fillRect(0,0,w,y);disc(w/2,y,h*.2*(1+.05*pulse),'#ffd36e');xB.fillStyle='#2a0b2e';xB.beginPath();xB.moveTo(0,y);for(let i=0;i<=12;i++)xB.lineTo(w*i/12,y-(i%2?h*.09*rnd(i+2):h*.015));xB.lineTo(w,y);xB.fill();
    xB.fillStyle=grad(h,'#3b0f33','#16061b',y,h);xB.fillRect(0,y,w,h);xB.fillStyle='#0f0a1c';xB.beginPath();xB.moveTo(w*.485,y);xB.lineTo(w*.515,y);xB.lineTo(w*1.1,h);xB.lineTo(-w*.1,h);xB.fill();
    for(let i=0;i<12;i++){const z=((i/12+t*.55)%1)**3,z2=Math.min(1,z*1.25+.002),Y=y+z*(h-y),Y2=y+z2*(h-y);xB.fillStyle='#fff';xB.beginPath();const a=w*.018*z,b=w*.018*z2;xB.moveTo(w/2-a,Y);xB.lineTo(w/2+a,Y);xB.lineTo(w/2+b,Y2);xB.lineTo(w/2-b,Y2);xB.fill();[-1,1].forEach(s=>{const X=w/2+s*w*.68*z+s*w*.018,H=h*.7*z;xB.fillStyle='#ff3f8e';xB.fillRect(X-w*.004*z*3,Y-H,Math.max(1,w*.012*z),H);disc(X,Y-H,h*.03*z+.5,'#ffd9e6')})}
  }else{
    const y=h*.56;xB.fillStyle=grad(h,'#2aa9e0','#ffe0a8',0,y);xB.fillRect(0,0,w,y);disc(w*.7,y-h*.13,h*.11,'#fff3c4');
    for(let i=0;i<4;i++){const x=((rnd(i)*1.4+t*.006*(i+1))%1.4-.2)*w,Y=h*(.14+i*.075);[[0,0,.05],[.06,.012,.038],[-.055,.014,.034]].forEach(q=>disc(x+q[0]*h*1.3,Y+q[1]*h,q[2]*h*1.2,'#ffffffcc'))}
    ['#1f8fc4','#1779ad','#0f6394','#0a4d7a'].forEach((c,L)=>{xB.fillStyle=c;xB.beginPath();xB.moveTo(0,h);for(let x=0;x<=w+8;x+=8)xB.lineTo(x,y+L*h*.1+Math.sin(x/w*(16-L*3)+t*(.5+L*.25))*h*.008*(L+1));xB.lineTo(w,h);xB.fill()});
    const bx=((t*.012)%1.3-.15)*w,by=y+h*.035+Math.sin(t)*h*.005;xB.fillStyle='#fff';xB.beginPath();xB.moveTo(bx,by-h*.17);xB.lineTo(bx+h*.09,by-h*.02);xB.lineTo(bx,by-h*.02);xB.fill();xB.fillStyle='#ff3f8e';xB.beginPath();xB.moveTo(bx-h*.01,by-h*.13);xB.lineTo(bx-h*.06,by-h*.02);xB.lineTo(bx-h*.01,by-h*.02);xB.fill();xB.fillStyle='#7a2142';xB.beginPath();xB.moveTo(bx-h*.08,by);xB.lineTo(bx+h*.1,by);xB.lineTo(bx+h*.07,by+h*.035);xB.lineTo(bx-h*.055,by+h*.035);xB.fill();
  }
}
/* ---------- Frame loop ---------- */
let lastBg=0,lastUi=0;const mmss=s=>`${s/60|0}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function frame(now){
  requestAnimationFrame(frame);let p=0,on;
  if(cur&&cur.k&&(state==='play'||state==='pause')){p=pos();lyrics(p);on=roll(p,now);listen(p,on,now);
    if(now-lastUi>250){lastUi=now;const q=1/(cur.mine?1:cur.bpm/30);if(document.activeElement!==$('seek')||!drag)$('seek').value=p/cur.k.len*1000;$('clock').textContent=mmss(p*q)+(cur.k.len<1e8?' / '+mmss(cur.k.len*q):'')}
    if(state==='play'&&(p>=cur.k.len-.05||hasEl()&&med().ended))finish()
  }else xR.clearRect(0,0,cR.width,cR.height);
  if(now-lastBg>(calm?1000:40)){lastBg=now;const bt=cur&&!cur.mine?(p/2)%1:(now/600)%1;scene(cur?cur.scene||['city','snow','road','sea'][cur.n%4]:'city',calm?3:now/1000,1-bt)}
}
/* ---------- Timing mode ---------- */
function tap(){if(!syncing||state!=='play')return;const s=syncing;if(s.i>=cur.lines.length)return;s.t.push(Math.max(0,pos()-.12*tempo));s.i++;if(s.i>=cur.lines.length){saveSync()}}
async function saveSync(){const s=cur,z=syncing;if(!z)return;if(z.t.length<s.lines.length){let l=z.t.at(-1)??0;while(z.t.length<s.lines.length)z.t.push(l+=3)}s.lines.forEach((l,i)=>l.t=z.t[i]);syncing=null;try{await keep(s);}catch{}idle();say(`Timing saved for ${label(s)}. Press Sing to try it.`)}


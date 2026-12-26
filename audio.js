const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let mine=[],queue=[],hist=store.get('nrb-hist',[]),cur=null,state='idle',tab='all',code='',key=0,tempo=1,token=0;
const opt=Object.assign({rom:true,han:true,mea:false,cut:false,lit:true,vm:80,vg:45},store.get('nrb-opt',{}));
const say=t=>$('msg').textContent=t;
const all=()=>[...mine,...SONGS,...HITS.filter(h=>!mine.some(m=>m.n===h.n))];
const find=n=>all().find(s=>s.n===n);
const WEB=/^https?:$/.test(location.protocol)&&!window.claude&&!/claude/i.test(location.hostname);
if(WEB)HITS.forEach(h=>{if(h.yt)Object.assign(h,{hit:0,mine:1,lines:[],preset:1})});
const can=s=>!s.hit&&(!s.mine||s.lines.length||s.audio||(s.yt&&WEB));
const ytid=t=>(String(t).match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/)||[])[1]||'';
const label=s=>s.title+(s.en?` (${s.en})`:'');

/* ---------- Saved songs (this browser only) ---------- */
const idb=new Promise(ok=>{try{const r=indexedDB.open('nrb',1);r.onupgradeneeded=()=>r.result.createObjectStore('songs',{keyPath:'n'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch{ok(null)}});
const tx=async(mode,f)=>{const d=await idb;if(!d)throw 0;return new Promise((ok,no)=>{const t=d.transaction('songs',mode),r=f(t.objectStore('songs'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const keep=s=>tx('readwrite',o=>o.put({n:s.n,title:s.title,en:s.en||'',artist:s.artist,g:s.g,lines:s.lines,audio:s.audio||null,yt:s.yt||'',mine:1}));

/* ---------- Audio ---------- */
let ac,mus,gui,out,noise,el,cutNodes,mic,anMic;
function audio(){
  if(ac)return;ac=new(window.AudioContext||webkitAudioContext)();
  out=ac.createDynamicsCompressor();out.threshold.value=-12;out.connect(ac.destination);
  mus=ac.createGain();gui=ac.createGain();mus.connect(out);gui.connect(out);
  const dl=ac.createDelay(1),fb=ac.createGain(),wet=ac.createGain();dl.delayTime.value=.28;fb.gain.value=.28;wet.gain.value=.22;gui.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(out);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  el=new Audio();el.preservesPitch=true;const src=ac.createMediaElementSource(el);
  // normal path, and a centre-cancelling path that keeps the bass
  const dry=ac.createGain(),wetc=ac.createGain(),sp=ac.createChannelSplitter(2),inv=ac.createGain(),low=ac.createBiquadFilter(),lg=ac.createGain();
  inv.gain.value=-1;low.type='lowpass';low.frequency.value=150;src.connect(dry);dry.connect(mus);
  const side=ac.createGain();side.channelCount=1;side.channelCountMode='explicit';
  src.connect(sp);sp.connect(side,0);sp.connect(inv,1);inv.connect(side);const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=150;side.connect(hp);hp.connect(wetc);src.connect(low);low.connect(lg);lg.connect(wetc);wetc.connect(mus);
  cutNodes=[dry,wetc];vols();
}
function vols(){if(!ac)return;mus.gain.value=opt.vm/100;gui.gain.value=opt.vg/100*.9;cutNodes[0].gain.value=opt.cut?0:1;cutNodes[1].gain.value=opt.cut?1:0}
const hz=m=>440*2**((m-69)/12);
let live=new Set();
function track(n){live.add(n);n.onended=()=>live.delete(n)}
function hush(){live.forEach(n=>{try{n.stop()}catch{}});live.clear()}
function osc(type,m,t,d,v,cut,att=.008,det=0,rel=.08){
  const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type=type;o.frequency.value=hz(m);o.detune.value=det;f.type='lowpass';f.frequency.setValueAtTime(cut,t);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,Math.max(t+att,t+d-rel));g.gain.linearRampToValueAtTime(0,t+d+.02);
  o.connect(f);f.connect(g);g.connect(mus);o.start(t);o.stop(t+d+.04);track(o);return{f,g}}
function pluck(type,m,t,d,v,cut){const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type=type;o.frequency.value=hz(m);f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(300,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(f);f.connect(g);g.connect(mus);o.start(t);o.stop(t+d+.02);track(o)}
function kick(t,v=.8){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(mus);o.start(t);o.stop(t+.32);track(o)}
function hiss(t,d,v,freq,type='highpass'){const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=noise;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(mus);s.start(t,Math.random()*.5);s.stop(t+d+.02);track(s)}
const snare=(t,v=.35)=>{hiss(t,.18,v,1800,'bandpass');hiss(t,.12,v*.6,5000)},hat=(t,v=.09,d=.04)=>hiss(t,d,v,8000);
const VOW={a:[800,1200,2600],e:[480,1900,2600],i:[300,2300,3000],o:[450,800,2600],u:[330,900,2400]};
function vowel(y){const s=(y?.r||y?.t||'a').toLowerCase();if(/eo/.test(s))return'o';if(/eu/.test(s))return'u';if(/ae|oe|e/.test(s)&&!/ee|ea/.test(s))return'e';return/a/.test(s)?'a':/ee|i|y/.test(s)?'i':/oo|u/.test(s)?'u':/o/.test(s)?'o':'a'}
function voice(m,t,d,y){
  const o=ac.createOscillator(),lfo=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(hz(m)*.985,t);o.frequency.linearRampToValueAtTime(hz(m),t+.05);
  lfo.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(d>.35?14:0,t+Math.min(d,.45));lfo.connect(lg);lg.connect(o.detune);
  VOW[vowel(y)].forEach((f,i)=>{const b=ac.createBiquadFilter(),a=ac.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=[5,8,10][i];a.gain.value=[1.5,.9,.35][i];o.connect(b);b.connect(a);a.connect(g)});
  const w=ac.createBiquadFilter(),wg=ac.createGain();w.type='lowpass';w.frequency.value=500;wg.gain.value=.25;o.connect(w);w.connect(wg);wg.connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.035);g.gain.setValueAtTime(.55,t+Math.max(.04,d-.06));g.gain.linearRampToValueAtTime(0,t+d);
  g.connect(gui);o.start(t);lfo.start(t);o.stop(t+d+.02);lfo.stop(t+d+.02);track(o)}
/* The band: plays one eighth at a time */
function band(s,b,i,t,e){
  const R=s.root+key,c=b.c,tri=[0,2,4].map(x=>R+semi(c+x)),ba=R+semi(c)-24+(semi(c)>7?-12:0),full=b.p==='cho',out_=b.p==='out',st=s.style,M=s.meter||8;
  if(out_&&b===cur.k.bars.at(-1)){if(!i){tri.forEach(m=>osc('triangle',m,t,e*M*.9,.1,1800,.01,0,.6));osc('triangle',ba,t,e*M*.9,.3,500,.01,0,.6);kick(t,.5);hiss(t,1.6,.08,5000)}return}
  const pad=(v,cut)=>{if(!i)tri.forEach(m=>{osc('sawtooth',m,t,e*M,v,cut,.08,-7);osc('sawtooth',m,t,e*M,v,cut,.08,7)})};
  if(!i&&full&&cur.k.bars[cur.k.bars.indexOf(b)-1]?.p!=='cho')hiss(t,1.4,.14,4500);
  if(st==='dance'||st==='disco'){
    if(b.p!=='intro'||st==='disco'){if(i%2===0)kick(t,.75);if(i%4===2)snare(t,.3)}else if(i%2===0)kick(t,.4);
    hat(t,i%2?.13:.05,i%2?.08:.03);pad(full?.03:.018,full?1900:900);
    if(st==='dance'){if(i%2)osc('sawtooth',ba+12,t,e*.8,.2,500);pluck('square',tri[[0,1,2,1,0,2,1,2][i]]+12,t,.22,.045,3200);hat(t+e/2,.04)}
    else{osc('triangle',ba+(i%2?24:12),t,e*.8,.34,900);if([1,3,4,7].includes(i))tri.forEach(m=>pluck('sawtooth',m+12,t,.12,.045,3500))}
  }else if(st==='ballad'){
    pluck('triangle',tri[[0,1,2,1,0,1,2,1][i]]+(i>=4?12:0),t,1.3,.2,2600);if(!i){tri.forEach(m=>pluck('triangle',m,t,2,.12,2000));osc('triangle',ba+12,t,e*7.5,.3,400,.02,0,.3)}
    if(full||out_){pad(.016,1100);if(i===0||i===5)kick(t,.45);if(i===4)snare(t,.2);hat(t,.04)}
  }else if(st==='city'){
    if(i===0||i===3||i===5)kick(t,.65);if(i%4===2)snare(t,.28);hat(t,i%2?.05:.09);hat(t+e/2,.03);
    const bl=[0,null,12,0,null,7,12,10][i];if(bl!=null)osc('sawtooth',ba+12+bl,t,e*.75,.2,650);
    if(i===0||i===3||i===6)[...tri,R+semi(c+6)].forEach(m=>{pluck('triangle',m,t,.5,.12,2800);pluck('sine',m+12,t,.35,.05,4000)});
  }else if(st==='hype'){
    if(i===0||i===3||(full&&i===6))kick(t,.9);if(i===4){snare(t,.42);hiss(t,.2,.2,1200,'bandpass')}
    hat(t,.08);hat(t+e/2,.05);if(i===7){hat(t+e/3,.06);hat(t+2*e/3,.06)}
    if(i===0||i===3||i===6)osc('sawtooth',ba+12,t,e*(i===6?1.8:2.6),.24,full?700:420);
    if(full&&(i===0||i===3||i===5))tri.forEach(m=>{osc('sawtooth',m,t,e*.8,.045,2600,.005,8);osc('sawtooth',m+12,t,e*.8,.03,2600,.005,-8)});else if(!full&&i%2===0)pluck('square',tri[0]+12+(i===4?7:0),t,.18,.05,1800);
  }else if(st==='folk'){
    if(i===0)kick(t,.6);if(i===3)kick(t,.3);if(i===2||i===5||i===4)hiss(t,.06,.14,2400,'bandpass');
    if([0,2,3,5].includes(i))pluck('triangle',tri[[0,0,1,2,0,1][i]],t,.9,.26,2200);if(!i){osc('sine',ba+12,t,e*5.6,.34,400,.03,0,.3);pad(.009,900)}
  }else{
    if(i===0||i===3||i===4)kick(t,.65);if(i%4===2)snare(t,.3);hat(t,i%2?.05:.09);osc('triangle',ba+12,t,e*.85,.32,800);
    [0,1,3,4,6,7].includes(i)&&tri.forEach((m,q)=>pluck('sawtooth',m+(q?0:12),t+q*.008,.3,.055,i%4?2200:3400));if(full)pad(.018,1500);
  }
}


/* ---------- Interface ---------- */
const press=(id,v)=>$(id).setAttribute('aria-pressed',v);
function dials(){$('ko').textContent=(key>0?'+':'')+key;$('to').textContent=Math.round(tempo*100)+'%';const f=hasEl()||cur?.mine;$('kd').disabled=$('ku').disabled=!!f}
function ui(){$('play').textContent=state==='play'?'Pause':state==='pause'?'Resume':'Play';$('now').innerHTML=cur?`<b>현재곡</b> ${cur.n} ${esc(label(cur))} · ${esc(cur.artist)}`:'<b>노래방</b> Ready';['restart','skip','seek'].forEach(i=>$(i).disabled=!cur);if(!cur){$('seek').value=0;$('clock').textContent='0:00'}dials();qs()}
function qs(){const n=queue[0]&&find(queue[0]);$('nextup').textContent=n?`예약 ${n.title}${queue.length>1?` +${queue.length-1}`:''}`:'';
  $('queue').innerHTML=queue.map((x,i)=>{const s=find(x);return s?`<li><span>${esc(label(s))}</span><button data-un="${i}" aria-label="Remove ${esc(s.title)}">Remove</button></li>`:''}).join('')||'<li>Queue a song and it plays after this one.</li>'}
function hs(){$('hist').innerHTML=hist.map(h=>`<li><span>${esc(h.t)}</span><b>${h.s??'–'}</b></li>`).join('')||'<li>Your songs and scores land here.</li>'}
const TABS=[['all','All songs'],['ready','Ready to sing'],['k','K-pop'],['p','Pop'],['mine','My songs']];
function list(){
  $('tabs').innerHTML=TABS.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${tab===k}">${n}</button>`).join('');
  const nz=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),q=nz($('q').value);
  const r=all().filter(s=>(tab==='all'||(tab==='ready'?can(s):tab==='mine'?s.mine&&!s.preset:s.g===tab))&&(!q||nz(s.n+' '+s.title+s.en+s.artist).includes(q)||nz(romLine(s.title)).includes(q)));
  $('list').innerHTML=r.map(s=>{const ko=/[가-힣]/.test(s.title),sub=[ko?romLine(s.title):'',s.en].filter(Boolean).join(' · ');
    const yt='https://www.youtube.com/results?search_query='+encodeURIComponent(`${s.artist} ${s.title} karaoke ${s.g==='k'?'romanized instrumental':'instrumental'}`);
    return`<li class="${cur===s?'sel':''}"><span class="no">${s.n}</span><div><strong>${esc(s.title)}</strong>${sub?`<span>${esc(sub)}</span><br>`:''}<small>${esc(s.artist)}</small></div><div class="acts">${!can(s)?`<a class="btn" href="${esc(s.yt?'https://www.youtube.com/watch?v='+s.yt:yt)}" target="_blank" rel="noopener">Karaoke video</a><button data-load="${s.n}">${s.mine?"Edit":WEB?"Add video or track":"Load track"}</button>`:`<button class="hot" data-sing="${s.n}">Sing</button><button data-q="${s.n}">Queue</button>${s.mine?`${s.lines.length?`<button data-sync="${s.n}">Tap timing</button>`:""}<button data-load="${s.n}">Edit</button>${s.yt&&!s.audio?`<a class="btn" href="https://www.youtube.com/watch?v=${esc(s.yt)}" target="_blank" rel="noopener">YouTube</a>`:""}`:''}`}</div></li>`}).join('')||`<li><span></span><div><strong>${tab==='mine'&&!q?'No songs loaded yet':'No match'}</strong>${tab==='mine'&&!q?'Choose “Load my own song” to add a track and lyrics.':'Try the artist, the romanised title, or load it yourself.'}</div></li>`}
function add2q(n){const s=find(n);if(!s)return;if(!can(s)){say(`${label(s)} needs a track first. Open its karaoke video or load your own.`);$('msg').scrollIntoView({block:'nearest'});return}if(!cur&&state!=='score'){start(s);toTV();return}queue.push(n);qs();say(`${label(s)} added to the queue.`)}
const toTV=()=>$('tv').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.tab){tab=d.tab;list()}else if(d.sing){clearTimeout(auto);start(find(+d.sing));toTV()}else if(d.q)add2q(+d.q);else if(d.sync){clearTimeout(auto);start(find(+d.sync),true);toTV()}else if(d.load)openDlg(find(+d.load));else if(d.un){queue.splice(+d.un,1);qs()}
  else if(d.k)pad(d.k)});
$('pad').innerHTML=['1','2','3','4','5','6','7','8','9','Clear','0','Queue'].map(k=>`<button data-k="${k}" class="${k.length>1?'t':''}">${k}</button>`).join('')+'<button data-k="Start" class="hot" style="grid-column:1/-1">시작 Start</button>';
function pad(k){if(k==='Clear')code='';else if(k==='Queue'||k==='Start'){const s=find(+code);if(!s){$('cname').textContent=code?'No song with that number':'Enter a song number';return}if(!can(s)){$('cname').textContent='Needs a track: use Load track';$('q').value=code;tab='all';list();code='';$('code').textContent='----';return}if(k==='Start'){clearTimeout(auto);start(s);toTV()}else add2q(s.n);code=''}else code=(code.length>=4?'':code)+k;
  $('code').textContent=code||'----';const s=find(+code);$('cname').textContent=code.length<4?(code?'…':'Enter a song number'):s?label(s):'No song with that number'}
$('q').oninput=list;$('first').onclick=()=>start(SONGS[0]);$('snext').onclick=next;
$('play').onclick=()=>state==='play'?pause():state==='pause'?go():state==='score'?next():queue.length?next():start(SONGS[0]);
$('restart').onclick=()=>{setPos(0);hits=voiced=heard=0;trail=[];if(state==='pause')go()};$('skip').onclick=()=>next();
let drag=false;$('seek').oninput=e=>{drag=true;if(cur)setPos(e.target.value/1000*cur.k.len)};$('seek').onchange=()=>drag=false;
const setKey=d=>{key=Math.max(-6,Math.min(6,key+d));dials()},setTempo=d=>{const p=pos();tempo=Math.max(.6,Math.min(1.4,Math.round((tempo+d)*20)/20));if(cur){pos0=p;at0=ac.currentTime;if(hasEl())med().playbackRate=tempo}dials()};
$('kd').onclick=()=>setKey(-1);$('ku').onclick=()=>setKey(1);$('td').onclick=()=>setTempo(-.05);$('tu').onclick=()=>setTempo(.05);
const saveOpt=()=>store.set('nrb-opt',opt);
['vm','vg'].forEach(i=>{$(i).value=opt[i];$(i).oninput=e=>{opt[i]=+e.target.value;vols();if(i==='vm')vid?.y.setVolume(opt.vm);saveOpt()}});
['rom','han','mea','cut','lit'].forEach(i=>{press(i,opt[i]);$(i).onclick=()=>{opt[i]=!opt[i];press(i,opt[i]);shown='';vols();$('lights').classList.toggle('off',!opt.lit);saveOpt();if(i==='cut')say(opt.cut?'Vocal reduction is on for loaded stereo tracks. Results vary with the mix.':'Vocal reduction is off.')}});
$('lights').classList.toggle('off',!opt.lit);$('mic').onclick=toggleMic;
$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():$('tv').requestFullscreen?.()??Promise.reject()).catch?.(()=>say('Full screen isn’t available in this view.'))};
$('tapbtn').onclick=tap;$('tapundo').onclick=()=>{if(syncing?.i){syncing.i--;syncing.t.pop()}};$('tapdone').onclick=saveSync;
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,dialog')||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='t'||e.key==='T'){tap()}else if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();$('play').click()}else if(/^\d$/.test(e.key))pad(e.key);else if(e.key==='Enter'&&code&&!e.target.closest('button,a'))pad('Start');
  else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&cur&&!syncing){e.preventDefault();const p=pos(),L=cur.k.lines,u=cur.mine?1.2:3,i=e.key==='ArrowRight'?L.findIndex(l=>l.a>p+u+.1):L.findLastIndex(l=>l.a<p-u);if(i>=0)setPos(L[i].a-u);else if(e.key==='ArrowLeft')setPos(0)}});
$('lights').innerHTML=Array.from({length:46},(_,i)=>{const z=8+rnd(i)*22;return`<i style="left:${rnd(i+60)*100}%;top:${rnd(i+200)*100}%;width:${z}px;height:${z}px;background:${['#ff3f8e','#5fdcff','#8df5b4','#ffd36e','#a78bff'][i%5]}"></i>`}).join('');

/* ---------- Load a song ---------- */
let edit=null;
function parse(t){const out=[],m=/\[(\d+):(\d+(?:[.:]\d+)?)\]/g;t.split(/\r?\n/).forEach(l=>{const ts=[...l.matchAll(m)].map(x=>+x[1]*60+ +x[2].replace(':','.')),tx=l.replace(m,'').replace(/<\d+:[\d.]+>/g,'').replace(/^\[[a-z]+:.*\]$/i,'').trim();if(!tx||/^\[.*\]$/.test(tx))return;ts.length?ts.forEach(t=>out.push({t,text:tx})):out.push({t:null,text:tx})});
  if(out.some(l=>l.t!=null)){const o=out.filter(l=>l.t!=null).sort((a,b)=>a.t-b.t);return o}return out}
const stamp=t=>`[${String(t/60|0).padStart(2,'0')}:${(t%60).toFixed(2).padStart(5,'0')}] `;
function openDlg(s){edit=s||null;$('ft').value=s?.title||'';$('fa').value=s?.artist||'';$('ff').value=$('flf').value='';$('fy').value=s?.yt?'https://www.youtube.com/watch?v='+s.yt:'';$('fl').value=s?.mine?s.lines.map(l=>(l.t!=null?stamp(l.t):'')+l.text).join('\n'):'';$('fdel').hidden=!s?.mine||!!s.preset;$('dh').textContent=s?`Load ${s.title}`:'Load a song';preview();$('dlg').showModal()}
function preview(){const l=parse($('fl').value).slice(0,4).filter(x=>/[가-힣]/.test(x.text));$('prev').hidden=!l.length;$('prev').textContent=l.map(x=>romLine(x.text)).join('\n')}
$('add').onclick=()=>openDlg();$('fcancel').onclick=()=>$('dlg').close();$('fl').oninput=preview;
$('flf').onchange=async e=>{const f=e.target.files[0];if(f){$('fl').value=await f.text();preview()}};
$('frm').onsubmit=async e=>{e.preventDefault();const lines=parse($('fl').value),yt=ytid($('fy').value),bad=(id,m)=>{$(id).setCustomValidity(m);$(id).reportValidity();$(id).setCustomValidity('')};
  if($('fy').value.trim()&&!yt)return bad('fy','Paste a full YouTube link');if(!lines.length&&!yt&&!$('ff').files[0]&&!edit?.audio)return bad('fl','Add lyrics, an audio file or a video link');
  const s={n:edit?.n??Math.max(9000,...mine.filter(m=>m.n>9000).map(m=>m.n))+1,title:$('ft').value.trim(),en:edit?.title===$('ft').value.trim()?edit.en:'',artist:$('fa').value.trim()||'Unknown artist',g:edit?.g||(/[가-힣]/.test($('fl').value)?'k':'p'),lines,audio:$('ff').files[0]||edit?.audio||null,yt,mine:1};
  mine=[s,...mine.filter(m=>m.n!==s.n)];$('dlg').close();tab='mine';$('q').value='';list();
  let ok=true;try{await keep(s)}catch{ok=false}
  say(`${s.title} loaded as number ${s.n}. ${!can(s)?'The Karaoke video button now opens your link.':lines[0]&&lines[0].t==null?'Use Tap timing once so the words follow the music.':'Press Sing.'}${ok?'':' This browser would not store it, so it lasts until you close the page.'}`)};
$('fdel').onclick=async()=>{const n=edit.n;if(cur?.n===n)idle();mine=mine.filter(m=>m.n!==n);queue=queue.filter(x=>x!==n);$('dlg').close();list();qs();try{await tx('readwrite',o=>o.delete(n))}catch{}say('Song deleted.')};
$('how').textContent=WEB?'Songs with “Sing” play on the TV. For the others, find a karaoke video, copy its link into “Add video or track”, and it plays here from then on.':'For chart hits, load your own track and lyrics: the machine romanises and times them. “Karaoke video” opens YouTube.';
$('fyh').textContent=WEB?'Paste a YouTube link and the video plays on the TV. No lyrics or audio needed.':'Opens from the song list. It can only play on the TV in the version hosted on your own site.';
$('many').onchange=async e=>{
  const nz=x=>x.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),G={};for(const f of e.target.files){const b=f.name.replace(/\.[^.]+$/,'').normalize('NFC');(G[nz(b)]??={b})[/\.(lrc|txt)$/i.test(f.name)?'l':'a']=f}e.target.value='';
  let hit=0,neu=0,lost=0,plain=0;
  for(const[k,g]of Object.entries(G)){const pool=all().filter(s=>s.n>=2000),names=s=>[s.title,s.en,romLine(s.title)].filter(Boolean).map(nz).filter(Boolean);
    const m=pool.map(s=>{const a=nz(s.artist),t=Math.max(0,...names(s).map(n=>k===n?99:k.includes(a)&&k.replace(a,'').includes(n)?n.length:0));return[t,s]}).sort((x,y)=>y[0]-x[0])[0],old=m&&m[0]?m[1]:null;
    const parts=g.b.split(/\s+-\s+/),lines=g.l?parse(await g.l.text()):old?.lines||[];if(lines[0]&&lines[0].t==null)plain++;old?hit++:neu++;
    const s={n:old?.n??Math.max(9000,...mine.filter(m=>m.n>9000).map(m=>m.n))+1,title:old?.title??(parts[1]||g.b),en:old?.en||'',artist:old?.artist??(parts[1]?parts[0]:'Unknown artist'),g:old?.g||(lines.some(l=>/[가-힣]/.test(l.text))?'k':'p'),lines,audio:g.a||old?.audio||null,yt:old?.yt||'',mine:1};
    mine=[s,...mine.filter(m=>m.n!==s.n)];try{await keep(s)}catch{lost++}}
  if(!hit&&!neu)return;tab='mine';$('q').value='';list();say(`${hit} matched to the song list, ${neu} added as new.${plain?` ${plain} need Tap timing once.`:''}${lost?` ${lost} could not be stored and last until you close the page.`:''}`)};
tx('readonly',o=>o.getAll()).then(r=>{mine=r||[];list()}).catch(()=>{});
hs();ui();list();requestAnimationFrame(frame);
window.__k={get cur(){return cur},get state(){return state},pos,setPos,get err(){return shown}};

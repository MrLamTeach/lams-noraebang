/* ---------- Korean romanisation, one result per syllable, with sound changes ---------- */
const RL='g kk n d tt r m b pp s ss - j jj ch k t p h'.split(' '), RV='a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' ');
const FT=['','k','k','ks','n','nj','nh','t','l','lg','lm','lb','ls','lt','lp','lh','m','p','ps','t','t','ng','t','t','k','t','p','h'];
const LINK=['','g','kk','k|s','n','n|j','|n','d','r','l|g','l|m','l|b','l|s','l|t','l|p','|r','m','b','p|s','s','ss','ng|','j','ch','k','t','p','|'];
const END={ks:'k',nj:'n',nh:'n',lg:'k',lm:'m',lb:'l',ls:'l',lt:'l',lp:'p',lh:'l',ps:'p',h:'t'};
const isH=c=>c>='가'&&c<='힣';
function romWord(w){
  const S=[...w].map(c=>{if(!isH(c))return{raw:c};const n=c.charCodeAt(0)-44032;return{l:n/588|0,v:(n%588)/28|0,t:n%28}});
  S.forEach(s=>{if(!s.raw){s.on=s.l===11?'':RL[s.l]}});
  S.forEach((s,i)=>{ if(s.raw)return; const f=FT[s.t],x=S[i+1];
    if(!s.t){s.end='';return}
    if(!x||x.raw){s.end=END[f]||f;return}
    if(x.l===11){const k=LINK[s.t];let[a,b]=k.includes('|')?k.split('|'):['',k];if(x.v===20&&(s.t===7||s.t===25||s.t===13))b=s.t===7?'j':'ch';s.end=a;x.on=b;return}
    let e=END[f]||f;const o=RL[x.l];
    if(f==='h'||f==='nh'||f==='lh'){const base=f==='h'?'':e;const asp={g:'k',d:'t',j:'ch',s:'ss'}[o];if(asp){s.end=base;x.on=asp;return}if(o==='n'){s.end=f==='h'?'n':e;x.on=f==='lh'?'l':'n';return}s.end=f==='h'?'t':e;return}
    if(o==='h'&&/^[ktp]$/.test(e)){x.on=(s.t===22||s.t===5)?'ch':e;s.end='';return}
    if(/^[ktp]$/.test(e)&&/^[nmr]$/.test(o)){s.end={k:'ng',t:'n',p:'m'}[e];if(o==='r')x.on='n';return}
    if((e==='m'||e==='ng')&&o==='r'){x.on='n'}
    if((e==='n'||e==='l')&&o==='r'){e='l';x.on='l'} else if(e==='l'&&o==='n')x.on='l';
    s.end=e});
  return S.map(s=>s.raw??s.on+RV[s.v]+s.end);
}
const romLine=t=>t.replace(/[가-힣]+/g,m=>romWord(m).join(''));
/* Text -> words -> singable syllables */
function split(text){
  return text.trim().split(/\s+/).filter(Boolean).map(w=>{
    if(/[가-힣]/.test(w)){const r=romWord(w),out=[];[...w].forEach((c,i)=>{if(isH(c)||/[\p{L}\p{N}]/u.test(c)&&(!out.length||isH([...w][i-1])))out.push({t:c,r:isH(c)?r[i]:c});else if(out.length)out.at(-1).t+=c,out.at(-1).r+=/[\p{L}\p{N}]/u.test(c)?c:'';else out.push({t:c,r:''})});return out}
    return w.split('-').filter(Boolean).map(t=>({t,r:''}));
  });
}

/* ---------- Original songs (words and music written for this machine) + one folk song ----------
   Notes: scale degree, - low / + high octave; length in eighths: plain 1, _ 2, . 3, = 4, : 6; r rest; ~ slur */
const SONGS=[
{n:1001,title:'네온 소나기',en:'Neon Shower',artist:"Lam's House Band",g:'k',bpm:122,root:60,style:'dance',scene:'city',
 V:['3 3 3 5 3 2 1 2 3_ 3_','1 1 1 3 2 1 1 2_ 1_','5 5 5 3 5_ 3 2 1_','2 2 3 2 5_ 4 3 2_'],Vc:[6,6,4,4,1,1,5,5],
 C:['6 6 5 6_ +1_ 6 5_ 3','5 5 5 6_ 5 5 3 2=','5 5 3 5_ +1_ 6 5_ 3','6 5 5 3 5_ 3 2 1='],Cc:[4,4,5,5,3,3,6,6],
 v1:['밤거리에 번진 분홍 불빛|Pink light spreading down the night street','우산 없이 너와 뛰어가|Running with you, no umbrella','젖은 신발 웃음소리|Soaked shoes, the sound of laughing','지금 이 순간을 잡아|Catch this very moment'],
 c:['쏟아져라 ne-on show-er|Pour down, neon shower','우리 둘만 춤추는 밤|A night when only we two dance','쏟아져라 ne-on show-er|Pour down, neon shower','해가 떠도 멈추지 마|Even at sunrise, don’t stop'],
 v2:['신호등이 바뀌는 그 사이|In the moment the lights change','네 손끝이 내게 닿으면|When your fingertips reach me','빗방울도 박자 맞춰|Even the raindrops keep time','심장은 더 크게 울려|My heart rings louder']},
{n:1002,title:'달빛 우체통',en:'Moonlight Postbox',artist:"Lam's House Band",g:'k',bpm:76,root:62,style:'ballad',scene:'snow',
 V:['3 3 3 2 1 1 2_ 3_ 5_','6 6 6 5 3 3 2_ 3_ 3=','4 4 4 5 6_ 5_ 3_ 1_','4 4 4 3 2_ 3_ 2_ 5='],Vc:[1,5,6,3,4,1,4,5],
 C:['5. 5 +1_ 7_ 6_ 5=','6_ 6 5 6_ 5_ 4_ 4=','4_ 4 5 6_ 5_ 3_ 2=','3_ 3 2 3_ 2_ -7_ 1='],Cc:[1,5,6,4,4,5,1,1],
 v1:['달빛 아래 낡은 우체통|An old postbox under the moonlight','부치지 못한 편지 한 장|One letter I could never send','네 이름만 적어 두고|I wrote down only your name','돌아서던 그 겨울날|And turned away, that winter day'],
 c:['바람아 전해 줘|Wind, please tell them','아직 여기 있다고|That I am still here','계절이 다 지나도|Though every season passes','나는 너를 기다려|I am waiting for you'],
 v2:['가로등이 하나둘 꺼져|One by one the street lamps go out','골목 끝에 눈이 쌓이고|Snow piles at the end of the lane','답장 없는 하루 끝에|At the end of a day with no reply','네 목소리 들려온다|I hear your voice arriving']},
{n:1003,title:'새벽 편의점',en:'Corner Store at 2 a.m.',artist:"Lam's House Band",g:'k',bpm:102,root:63,style:'city',scene:'city',
 V:['r 5 5 3 5 6_ 5 3_ 2_','r 3 3 2 3 5_ 3 2_ 1_','r 5 5 3 5 6_ 5 3_ 2_','r 3 3 2 3 2_ 1 -6_ 1_'],Vc:[4,3,6,6,4,5,1,1],
 C:['6_ 6 5. 5 6 7_ 5_','5 5 5 3 5 5 6 5_ 3_','6_ 6 4. 4 6 5_ 2_','3 3 3 2 3_ 2 1 1='],Cc:[4,5,3,6,2,5,1,1],
 v1:['새벽 두 시 편의점 앞|Two a.m. outside the corner store','컵라면에 물을 붓고|Pouring water on cup noodles','삼 분 동안 네 생각해|Three minutes, thinking of you','창문에는 김이 서려|Steam fogs up the window'],
 c:['따뜻해 너란 사람|You are such a warm person','빨간 의자 나란히 앉아|Side by side on red chairs','따뜻해 이 작은 밤|It’s warm, this little night','집에 가기 싫은 이유|The reason I won’t go home'],
 v2:['삼각김밥 반을 나눠|Splitting a rice triangle in half','별거 아닌 얘기하다|Talking about nothing much','첫차 소리 들려오면|When we hear the first bus','괜히 신발 끈을 묶어|I retie my laces for no reason']},
{n:1004,title:'불꽃 엔진',en:'Spark Engine',artist:"Lam's House Band",g:'k',bpm:138,root:62,style:'hype',scene:'road',
 V:['-6 -6 1 -6 3_ 2 1 -6_','-6 -6 1 2 3_ 3 2 3_','4 4 4 3 4_ 3 1 1_','5 5 5 4 5_ 7_ 5_ 7_'],Vc:[6,6,6,6,4,4,5,5],
 C:['6. 6. 6_ 5 5 6_ 7_','+1. 7. 6_ 5 3 5_ 6_','6. 6. 6_ 5 5 6_ 7_','7. 7. 5_ 3 5 6_ 6_'],Cc:[4,5,6,6,4,5,3,6],
 v1:['시동 걸어 어둠 속에|Start it up in the dark','겁은 벌써 두고 왔어|I already left my fear behind','발끝부터 타오르는|Burning up from my toes','내 이름을 기억해 둬|Remember my name'],
 c:['불꽃처럼 달려가|Running like a spark','멈출 수 없는 en-gine|An engine that can’t be stopped','하늘 끝을 넘어가|Over the edge of the sky','우린 더는 안 숨어|We don’t hide any more'],
 v2:['넘어져도 괜찮다고|It’s all right to fall','상처마저 빛이 되고|Even scars turn into light','막힌 벽은 문이 되어|The wall becomes a door','두드리면 열릴 거야|Knock and it will open']},
{n:1005,title:'Window Seat',en:'',artist:"Lam's House Band",g:'p',bpm:112,root:62,style:'pop',scene:'sea',
 V:['3 3 3 5_ 3 2 1 2_ 3_','4 4 4 6_ 5 4 3 2_ 1_','3 3 3 5_ 6 5 3 2_ 1_','2 2 2 3_ 2 1 -7 1_ 2_'],Vc:[1,1,4,4,6,6,5,5],
 C:['5_ 5 5. 6 5_ 2=','6_ 6 6. +1 6_ 4=','5 5 5_ 6_ 5 3_ 2=','4 4 4_ 3_ 2 1_ 1='],Cc:[1,5,6,4,1,5,4,1],
 v1:['Pack a bag and leave the rest be-hind','Sand is stuck in-side my sec-ond shoes','You pick songs and I pick road-side fruit','We have no-where that we need to be'],
 c:['Save me the win-dow seat','I’ll save the view for you','Ev-ery mile the sky gets wide','Sum-mer’s on-ly pass-ing through'],
 v2:['Cof-fee cool-ing on a mo-tel sill','Post-cards writ-ten up-side down to you','Ev-ery wrong turn brings a bet-ter hill','So let’s take the wrong one, take it too']},
{n:1006,title:'Stack the Chairs',en:'',artist:"Lam's House Band",g:'p',bpm:120,root:60,style:'disco',scene:'city',
 V:['3 3_ 3 5_ 3 3_ 2 1_','1 1_ 1 3_ 1 2_ 3 2_','3 3_ 3 5_ 3 3_ 2 1_','1 1_ 2 3_ 2 2_ 3 5_'],Vc:[6,4,1,5,6,4,1,5],
 C:['6 6 +1_ 6 +1_ 7 5=','5 5 7_ 5 7_ 6 6=','6 6 +1_ 6 5 5 5_ 7=','5 3 5_ 3_ 2_ 1='],Cc:[4,5,3,6,4,5,1,1],
 v1:['They stacked the chairs and swept the floor','The band went home at half past two','But there’s a ra-di-o next door','And I still want to dance with you'],
 c:['So be the last one danc-ing','The last one danc-ing with me','Turn the street-light in-to a stage','And let the whole block see'],
 v2:['The moon is run-ning out of sky','Your coat is slip-ping off one arm','A tax-i slows and pass-es by','We wave it off, we’re keep-ing warm']},
{n:1007,title:'아리랑',en:'Arirang',artist:'Korean folk song',g:'k',bpm:92,root:65,style:'folk',scene:'snow',meter:6,lineBars:4,order:['c','v1','c','v2'],
 C:['-5. -6 -5~-6 1. 2 1~2 3_ 2~1 -6~-5 1=','-5. -6 -5~-6 1. 2 1~2 3~2 1~-6 -5~-6 1='],Cc:[1,4,6,1,1,4,5,1],
 V:['5= 5_ 5_ 3_ 2_ 3_ 2~1 -6~-5 1. 2','3~2 1~-6 -5~-6 1. 2 1~2 3~2 1~-6 -5~-6 1='],Vc:[1,1,6,1,1,4,5,1],
 c:['아리랑 아리랑 아라리요|Arirang, arirang, arariyo','아리랑 고개로 넘어간다|Crossing over Arirang Pass'],
 v1:['나를 버리고 가시는 님은|The one who leaves me behind','십 리도 못 가서 발병 난다|Will have sore feet before ten ri'],
 v2:['청천 하늘엔 잔별도 많고|Many stars in the clear sky','우리네 가슴엔 꿈도 많다|Many dreams in our hearts']}
];
/* ---------- Chart hits: titles and artists only ---------- */
const HITS=`k|봄날|Spring Day|BTS
k|DNA||BTS
k|피 땀 눈물|Blood Sweat & Tears|BTS
k|작은 것들을 위한 시|Boy With Luv|BTS
p|Dynamite||BTS
p|Butter||BTS
k|뚜두뚜두|DDU-DU DDU-DU|BLACKPINK
k|마지막처럼|As If It's Your Last|BLACKPINK
k|How You Like That||BLACKPINK
k|APT.||ROSÉ & Bruno Mars
k|CHEER UP||TWICE
k|TT||TWICE
k|What is Love?||TWICE
k|FANCY||TWICE
k|Feel Special||TWICE
k|빨간 맛|Red Flavor|Red Velvet
k|피카부|Peek-A-Boo|Red Velvet
k|Psycho||Red Velvet
k|Hype Boy||NewJeans
k|Ditto||NewJeans
k|Super Shy||NewJeans
k|좋은 날|Good Day|IU
k|밤편지|Through the Night|IU
k|에잇|eight|IU
k|거짓말|Lies|BIGBANG
k|하루하루|Haru Haru|BIGBANG
k|뱅뱅뱅|BANG BANG BANG|BIGBANG
k|으르렁|Growl|EXO
k|첫 눈|The First Snow|EXO
k|다시 만난 세계|Into the New World|Girls' Generation
k|Gee||Girls' Generation
k|누난 너무 예뻐|Replay|SHINee
k|쏘리 쏘리|Sorry, Sorry|Super Junior
k|내가 제일 잘 나가|I Am the Best|2NE1
k|Tell Me||Wonder Girls
k|4 Walls||f(x)
k|아주 NICE|Very Nice|SEVENTEEN
k|神메뉴|God's Menu|Stray Kids
k|Next Level||aespa
k|Supernova||aespa
k|LOVE DIVE||IVE
k|I AM||IVE
k|ANTIFRAGILE||LE SSERAFIM
k|TOMBOY||(G)I-DLE
k|퀸카|Queencard|(G)I-DLE
k|Magnetic||ILLIT
k|한 페이지가 될 수 있게|Time of Our Life|DAY6
k|예뻤어|You Were Beautiful|DAY6
k|아무노래|Any Song|ZICO
k|사계|Four Seasons|Taeyeon
k|강남스타일|Gangnam Style|PSY
p|Golden||HUNTR/X
p|Call Me Maybe||Carly Rae Jepsen
p|I Really Like You||Carly Rae Jepsen
p|Run Away with Me||Carly Rae Jepsen
p|Dancing Queen||ABBA
p|Bohemian Rhapsody||Queen
p|Someone Like You||Adele
p|Rolling in the Deep||Adele
p|Love Story||Taylor Swift
p|Shake It Off||Taylor Swift
p|Cruel Summer||Taylor Swift
p|Don't Stop Believin'||Journey
p|I Wanna Dance with Somebody||Whitney Houston
p|Just the Way You Are||Bruno Mars
p|Mr. Brightside||The Killers
p|Unwritten||Natasha Bedingfield
p|A Thousand Miles||Vanessa Carlton
p|I Want It That Way||Backstreet Boys
p|...Baby One More Time||Britney Spears
p|Bad Romance||Lady Gaga
p|Teenage Dream||Katy Perry
p|Umbrella||Rihanna
p|drivers license||Olivia Rodrigo
p|Espresso||Sabrina Carpenter
p|Pink Pony Club||Chappell Roan
p|BIRDS OF A FEATHER||Billie Eilish
p|Torn||Natalie Imbruglia
p|Chandelier||Sia
p|Africa||Toto
p|Flowers||Miley Cyrus
p|Levitating||Dua Lipa
p|Wonderwall||Oasis`.split('\n').map((l,i)=>{const[g,title,en,artist]=l.split('|');return{n:2001+i,g,title,en,artist,hit:1}});

/* Karaoke videos on YouTube (song number, video id), played through YouTube's own player */
const VIDEOS=`2001 0eZ7U9_0nJE
2002 XKNAOZEzvGY
2003 McZqTE7vv7c
2004 ikCksEDHjp8
2005 d5ValQHR_9A
2006 vm-eHFZpP-I
2008 8FPKUhHyqvo
2009 9F3bo-bu07s
2010 mY8uE2YlVGs
2011 3sIQ5bhT2V0
2012 S_KNV0_LvCM
2013 eNdki1GziRE
2014 AaT_toG4gCQ
2019 nTL2KONavNQ
2020 OVwHRL3IUi8
2021 oDG_GhmUcPI
2022 NbmtT4n2hyk
2023 Glcf-665ZkM
2024 6_E9uOr3kag
2025 p3XgUpNd9w8
2026 KzbGhGU5Nis
2027 6d3gUqQJZIk
2028 lddAkNQk3R0
2030 KQUGe-LYXsw
2031 P3OhQDl4L70
2039 6HK1fFRiSac
2040 Sc4zuBwM9nI
2041 Irto8j9ULZw
2042 WACGS6_8lss
2047 J15TV9vUXmI
2052 gWCGFjSH5HI
2053 qG520Uw8lUA
2056 WHayJZ3eMcE
2057 9Lxm0iSnKNc
2058 _uORhCSX2f8
2059 LOd3u6FtkAk
2061 -i5MU14JLdw
2062 N2ScieGmSGQ
2063 c8wn2fMYvns
2066 c1X3Lg7RVkk
2069 NxilU56kPu0
2074 C3y6jGCXiUA
2075 dJa-R_Pdyo0
2081 fO4wsNsXtDg`.split('\n').map(l=>l.split(' '));
VIDEOS.forEach(([n,yt])=>{const h=HITS.find(h=>h.n===+n);if(h)h.yt=yt});

/* ---------- Compile a song into lines, notes and band events (time in eighths) ---------- */
const LEN={'_':2,'.':3,'=':4,':':6};
function tok(s){return s.split('~').map(p=>{const m=p.match(/^(r|[+-]?\d)([_.=:]?)$/);let deg=null;if(m[1]!=='r'){deg=+m[1].slice(-1)-1+(m[1][0]==='+'?7:m[1][0]==='-'?-7:0)}return{deg,d:LEN[m[2]]||1}})}
const SC=[0,2,4,5,7,9,11],semi=d=>SC[((d%7)+7)%7]+12*Math.floor(d/7);
function compile(s){
  if(s.k)return s.k;
  const M=s.meter||8,LB=s.lineBars||2,lines=[],notes=[],bars=[];let t=0;
  const bar=(c,p)=>{bars.push({t,c:c-1,p});t+=M};
  s.Cc.slice(-4).forEach(c=>bar(c,'intro'));
  (s.order||['v1','c','v2','c']).forEach((key,oi)=>{
    if(oi===2&&!s.meter){s.Vc.slice(0,2).forEach(c=>bar(c,'intro'))}
    const cho=key==='c',mel=cho?s.C:s.V,ch=cho?s.Cc:s.Vc,t0=t;
    s[key].forEach((raw,i)=>{const[text,mean='']=raw.split('|');const words=split(text),syl=words.flat();let p=t0+i*M*LB,j=0;
      mel[i].split(' ').forEach(k=>{const ns=tok(k),st=p;ns.forEach(n=>{if(n.deg!=null){notes.push({t:p,d:n.d,m:semi(n.deg),v:syl[j]});}p+=n.d});if(ns[0].deg!=null){const y=syl[j++];if(y){y.a=st;y.b=p}}});
      if(j!==syl.length)console.error('syllable mismatch',s.n,key,i,j,syl.length);
      if(p>t0+(i+1)*M*LB)console.error('line too long',s.n,key,i);
      lines.push({words,syl,mean,a:syl[0].a,b:syl.at(-1).b})});
    ch.forEach(c=>bar(c,cho?'cho':'ver'))});
  s.Cc.slice(-2).forEach(()=>bar(1,'out'));
  if(s.style==='hype'||s.style==='dance')bars.slice(-2).forEach(b=>b.c=5);
  return s.k={lines,notes,bars,len:t,M};
}
function compileMine(s,dur){
  const L=s.lines.length;let ts=s.lines.map(l=>l.t);
  if(ts.some(x=>x==null)){const a=dur?dur*.08:4,step=dur?dur*.84/L:4;ts=ts.map((_,i)=>a+i*step)}
  const lines=s.lines.map((l,i)=>{const words=split(l.text),syl=words.flat(),a=ts[i],gap=(ts[i+1]??Math.min(dur||1e9,a+6))-a;
    const w=syl.map(y=>isH(y.t[0])?1:Math.max(1,y.t.length*.38)),W=w.reduce((p,c)=>p+c,0)||1,span=Math.max(.3,Math.min(gap*.93,W*.5));let p=a;
    syl.forEach((y,j)=>{y.a=p;p+=span*w[j]/W;y.b=p});return{words,syl,mean:'',a,b:p}}).filter(l=>l.syl.length);
  return{lines,notes:[],bars:[],len:dur||(lines.at(-1)?.b||0)+4};
}

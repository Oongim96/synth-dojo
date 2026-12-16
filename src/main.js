import "./style.css";

{
const $=s=>document.querySelector(s);
// ---------- 연습용 신스 ----------
const D={w1:'sawtooth',w2:'sawtooth',o2:0,fine:0,tune:0,noise:0,ft:'lowpass',cut:1,res:0,fenv:0,fd:.3,a:.005,d:.3,s:1,r:.1,lfoT:'none',lfoW:'sine',lfoR:5,lfoA:.2,dly:0,dt:.3,dfb:.35,rev:0,mono:0,glide:.1};
const P={...D};
const PRE={organ:{a:.005,d:.3,s:1,r:.05},pad:{a:.8,d:.8,s:.8,r:1.2},pluck:{a:.003,d:.25,s:0,r:.2,cut:.4,fenv:.55,fd:.22},bass:{a:.003,d:.4,s:.6,r:.1,cut:.42},
 fat:{o2:.7,fine:9},
 t1:{w1:'sawtooth',w2:'sawtooth',o2:.7,fine:10,cut:.82,res:2,a:.005,d:.3,s:.9,r:.15,dly:.22,dt:.3,dfb:.3},
 t2:{w1:'square',w2:'sawtooth',o2:.5,tune:-12,cut:.4,res:5,fenv:.35,fd:.2,a:.003,d:.3,s:.7,r:.08},
 t3:{w1:'triangle',w2:'square',o2:.3,tune:12,cut:.45,res:3,fenv:.6,fd:.18,a:.003,d:.22,s:0,r:.25,rev:.3}};
const fq=v=>Math.min(20000,40*2**(v*9));
let ac,master,an,lfo,lfoP,lfoC,dly,dfb,dlv,rvl,nbuf;
const V=new Map(); // 울리고 있는 보이스: 키 → 보이스
let MS=[];        // 모노일 때 누르고 있는 건반 [키, 음] (마지막이 지금 울리는 음)
let kbT=null;     // 건반이 목표 소리를 내는 중이면 그 이름 (맞추기 장)
let LN=null;      // 마지막으로 친 음 (엔벨로프·필터 그림용)
const cur=()=>kbT?{...D,...PRE[kbT]}:P;
function boot(){
 if(ac){if(ac.state!=='running')ac.resume();return}
 ac=new (window.AudioContext||window.webkitAudioContext)();
 master=ac.createGain();master.gain.value=.2;const comp=ac.createDynamicsCompressor();an=ac.createAnalyser();an.fftSize=4096;an.smoothingTimeConstant=.7;
 dly=ac.createDelay(1.5);dfb=ac.createGain();dlv=ac.createGain();master.connect(dly);dly.connect(dfb);dfb.connect(dly);dly.connect(dlv);
 const rev=ac.createConvolver(),L=Math.floor(ac.sampleRate*2.2),ib=ac.createBuffer(2,L,ac.sampleRate);
 for(let c=0;c<2;c++){const d=ib.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)}
 rev.buffer=ib;rvl=ac.createGain();master.connect(rev);rev.connect(rvl);
 [master,dlv,rvl].forEach(n=>n.connect(comp));comp.connect(an);an.connect(ac.destination);
 nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);{const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 lfo=ac.createOscillator();lfoP=ac.createGain();lfoC=ac.createGain();lfo.connect(lfoP);lfo.connect(lfoC);lfo.start();
 const st=()=>{$('#snd').hidden=ac.state==='running'};ac.onstatechange=st;st();
 apply();
}
// 모든 보이스가 같이 쓰는 것: LFO, 딜레이, 리버브
function fx(Q){
 const t=ac.currentTime;
 dly.delayTime.setTargetAtTime(Q.dt,t,.05);dfb.gain.value=Q.dfb;dlv.gain.value=Q.dly;rvl.gain.value=Q.rev;
 lfo.type=Q.lfoW;lfo.frequency.value=Q.lfoR;lfoP.gain.value=Q.lfoT==='pitch'?Q.lfoA*Q.lfoA*1200:0;lfoC.gain.value=Q.lfoT==='cut'?Q.lfoA*3600:0;
}
function apply(){
 if(!ac)return;const t=ac.currentTime;fx(cur());
 V.forEach(v=>{if(v.fixed)return;v.o1.type=P.w1;v.o2.type=P.w2;v.o2.detune.value=P.tune*100+P.fine;v.g2.gain.value=P.o2;v.gn.gain.value=P.noise;v.f.type=P.ft;v.f.Q.value=P.res;v.f.frequency.cancelScheduledValues(t);v.f.frequency.setTargetAtTime(fq(P.cut),t,.02)});
}
// 보이스 하나 만들기. fixed = 슬라이더를 움직여도 바뀌지 않는 소리(시범·목표 소리)
function voice(n,key,Q,fixed){
 const t=ac.currentTime,hz=440*2**((n-69)/12);
 if(V.has(key))release(key);
 const v={r:Q.r,gl:Q.glide,fixed};v.o1=ac.createOscillator();v.o2=ac.createOscillator();v.ns=ac.createBufferSource();v.ns.buffer=nbuf;v.ns.loop=true;
 v.g1=ac.createGain();v.g2=ac.createGain();v.gn=ac.createGain();v.f=ac.createBiquadFilter();v.a=ac.createGain();
 v.o1.type=Q.w1;v.o2.type=Q.w2;v.o1.frequency.value=hz;v.o2.frequency.value=hz;v.o2.detune.value=Q.tune*100+Q.fine;
 v.g1.gain.value=.6;v.g2.gain.value=Q.o2;v.gn.gain.value=Q.noise;v.f.type=Q.ft;v.f.Q.value=Q.res;
 v.o1.connect(v.g1).connect(v.f);v.o2.connect(v.g2).connect(v.f);v.ns.connect(v.gn).connect(v.f);v.f.connect(v.a).connect(master);
 lfoP.connect(v.o1.detune);lfoP.connect(v.o2.detune);lfoC.connect(v.f.detune);
 const base=fq(Q.cut),pk=Math.min(20000,base*2**(Q.fenv*7));v.f.frequency.setValueAtTime(pk,t);if(Q.fenv>0)v.f.frequency.setTargetAtTime(base,t,Q.fd/3);
 v.a.gain.setValueAtTime(0,t);v.a.gain.linearRampToValueAtTime(1,t+Q.a);v.a.gain.setTargetAtTime(Q.s,t+Q.a,Q.d/3+.001);
 [v.o1,v.o2,v.ns].forEach(x=>x.start(t));V.set(key,v);
 LN={v,t0:t,t1:null,g1:0,a:Q.a,d:Q.d,s:Q.s,r:Q.r};
 return v;
}
const glideTo=(v,n)=>{const t=ac.currentTime,hz=440*2**((n-69)/12);[v.o1,v.o2].forEach(o=>o.frequency.setTargetAtTime(hz,t,v.gl/3+.001))};
// 엔벨로프 높이 계산 (소리와 그림이 같은 식을 써요)
const envAt=(e,t)=>t<e.a?t/e.a:e.s+(1-e.s)*Math.exp(-(t-e.a)/(e.d/3+.001));
function release(key){
 const v=V.get(key);if(!v)return;V.delete(key);const t=ac.currentTime,g=v.a.gain,r=v.fixed?v.r:P.r;
 if(LN&&LN.v===v){LN.g1=envAt(LN,t-LN.t0);LN.t1=t;LN.r=r}
 if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t)}
 g.setTargetAtTime(0,t,r/3+.005);const e=t+r*1.7+.15;[v.o1,v.o2,v.ns].forEach(x=>x.stop(e));
 setTimeout(()=>{try{lfoP.disconnect(v.o1.detune);lfoP.disconnect(v.o2.detune);lfoC.disconnect(v.f.detune);v.a.disconnect()}catch(e){}},(r*1.7+.3)*1000);
}
function on(n,key=n){
 boot();const Q=cur();
 if(Q.mono){ // 모노: 보이스 하나를 계속 쓰고, 이어 치면 음높이만 옮겨요
  MS=MS.filter(x=>x[0]!==key);MS.push([key,n]);const v=V.get('_m');
  if(v)glideTo(v,n);else voice(n,'_m',Q,!!kbT);return}
 voice(n,key,Q,!!kbT);
}
function off(key){
 if(!ac)return;const i=MS.findIndex(x=>x[0]===key);
 if(i>=0){const top=i===MS.length-1;MS.splice(i,1);
  if(MS.length){const v=V.get('_m');if(top&&v)glideTo(v,MS[MS.length-1][1]);return} // 아직 누르고 있는 음으로 돌아가요
  key='_m'}
 release(key);
}
let demoT=0,demoT2=0;
function demo(pr,n=60,dur=900){ // 다른 설정으로 한 음만 들려주기
 boot();clearTimeout(demoT);clearTimeout(demoT2);const Q={...D,...pr,mono:0};fx(Q);voice(n,'demo',Q,true);
 demoT=setTimeout(()=>{release('demo');demoT2=setTimeout(apply,700)},dur);
}
// ---------- 컨트롤 ----------
const hz=v=>{const f=fq(v);return f>=1000?(f/1000).toFixed(1)+' kHz':Math.round(f)+' Hz'},sec=v=>v<1?Math.round(v*1000)+' ms':v.toFixed(1)+' 초',pc=v=>Math.round(v*100)+'%';
const C={o2:['OSC 2 음량',0,1,.01,pc],fine:['OSC 2 미세 조율 (디튠)',0,30,1,v=>'+'+v+' 센트'],noise:['노이즈',0,.5,.01,v=>pc(v*2)],
 cut:['컷오프',0,1,.005,hz],res:['레조넌스',0,20,.5,v=>v.toFixed(1)],fenv:['필터 엔벨로프 양',0,1,.01,pc],fd:['필터 엔벨로프 디케이',.05,1.5,.01,sec],
 a:['A 어택',.003,2,.001,sec],d:['D 디케이',.02,2,.01,sec],s:['S 서스테인 (높이)',0,1,.01,pc],r:['R 릴리즈',.02,3,.01,sec],
 lfoR:['LFO 속도',.2,12,.1,v=>v.toFixed(1)+' Hz'],lfoA:['LFO 양',0,1,.01,pc],
 dly:['딜레이 음량',0,.6,.01,v=>pc(v/.6)],dt:['딜레이 시간',.05,.8,.01,sec],dfb:['피드백 (반복 횟수)',0,.8,.01,v=>pc(v/.8)],rev:['리버브 음량',0,.8,.01,v=>pc(v/.8)],glide:['글라이드',0,.6,.01,sec]};
const ctl=(...ks)=>'<div class="grid2">'+ks.map(k=>`<label class="c" for="c_${k}"><span>${C[k][0]}<b id="v_${k}"></b></span><input type="range" id="c_${k}" data-k="${k}" min="${C[k][1]}" max="${C[k][2]}" step="${C[k][3]}"></label>`).join('')+'</div>';
const seg=(k,o,l)=>`<div class="row"><span>${l}</span>${o.map(x=>`<button data-k="${k}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
const WV=[['sine','사인'],['triangle','삼각'],['square','사각'],['sawtooth','톱니']],FT=[['lowpass','LP 로우패스'],['highpass','HP 하이패스'],['bandpass','BP 밴드패스']];
// 그림은 실습 칸 맨 위에 붙어 있어서, 아래 슬라이더를 움직이는 동안에도 계속 보여요
const viz='<div class="viz"><canvas id="cvS"></canvas><canvas id="cvF"></canvas></div>';
const vizF='<div class="viz"><canvas id="cvS"></canvas><canvas id="cvF" data-filt="1"></canvas></div>';
const vizE='<div class="viz one"><canvas id="cvE"></canvas></div>';
const vizM='<div class="viz one"><canvas id="cvM"></canvas></div>';
const pre=(o,l)=>`<div class="row"><span>${l}</span>${o.map(x=>`<button data-p="${x[0]}">${x[1]}</button>`).join('')}</div>`;
const LAB={
 scope:()=>viz+'<p class="note">건반을 낮은 음부터 높은 음까지 눌러보세요. 왼쪽은 파형, 오른쪽은 스펙트럼(왼쪽이 저음)이에요.</p>',
 wave:()=>viz+seg('w1',WV,'파형'),
 quiz:()=>'<div class="row"><button class="pri" data-quiz>문제 듣기</button></div>'+`<div class="row"><span>어떤 파형일까요?</span>${WV.map(w=>`<button data-ans="${w[0]}">${w[1]}</button>`).join('')}</div><p id="msg" aria-live="polite"></p>`+`<div class="row"><span>헷갈리면 비교해서 듣기</span>${WV.map(w=>`<button class="ghost" data-hear="${w[0]}">${w[1]}</button>`).join('')}</div>`,
 osc:()=>viz+seg('w1',WV,'OSC 1')+seg('w2',WV,'OSC 2')+ctl('o2','fine')+seg('tune',[[0,'같은 음'],[12,'+12 한 옥타브 위'],[7,'+7 5도 위'],[-12,'−12 한 옥타브 아래']],'OSC 2 음정')+ctl('noise'),
 filt:()=>vizF+seg('ft',FT,'종류')+ctl('cut','res'),
 env:()=>vizE+pre([['organ','오르간'],['pad','패드'],['pluck','플럭'],['bass','베이스']],'레시피')+ctl('a','d','s','r')+'<p class="note">바꾼 값은 다음에 치는 음부터 들려요. 건반을 길게 눌렀다 떼면서 점이 움직이는 걸 보세요.</p>',
 fenv:()=>vizF+ctl('cut','fenv','fd','res')+'<p class="note">컷오프를 낮추고 양을 올린 뒤 건반을 끊어서 쳐보세요. 칠 때마다 초록 선(필터)이 오른쪽으로 열렸다가 돌아와요.</p>',
 lfo:()=>vizF+seg('lfoT',[['none','연결 안 함'],['pitch','음높이로'],['cut','컷오프로']],'LFO 연결')+seg('lfoW',WV,'LFO 모양')+ctl('lfoR','lfoA','cut','res'),
 fx:()=>ctl('dly','dt','dfb','rev')+seg('mono',[[0,'폴리 (여러 음)'],[1,'모노 (한 음)']],'보이스')+ctl('glide'),
 match:s=>vizM+`<div class="row"><button class="pri" data-demo="${s.tg}">목표 소리 듣기</button><button data-mine>내 소리 듣기</button></div>`
  +`<div class="row"><span>건반으로 칠 소리</span><button data-kbt="" class="on">내 소리</button><button data-kbt="${s.tg}">목표 소리</button></div>`
  +`<div class="row"><button data-judge>채점하고 힌트 보기</button><button class="ghost" data-p="${s.tg}">정답 설정 불러오기</button></div><p id="msg" aria-live="polite"></p>`+LAB.all(),
 all:()=>seg('w1',WV,'OSC 1')+seg('w2',WV,'OSC 2')+ctl('o2','fine')+seg('tune',[[0,'0'],[12,'+12'],[7,'+7'],[-12,'−12']],'OSC 2 음정')+seg('ft',FT,'필터')+ctl('cut','res','fenv','fd','a','d','s','r')+seg('lfoT',[['none','끔'],['pitch','음높이'],['cut','컷오프']],'LFO')+ctl('lfoR','lfoA','dly','dt','rev')+seg('mono',[[0,'폴리'],[1,'모노']],'보이스')+ctl('glide')
};
// 맞추기 채점: 일곱 가지 질문 순서대로 목표와 다른 점을 찾아요
function judge(tg){
 const T={...D,...PRE[tg]},out=[];let tot=0;
 const chk=(g,ok,m)=>{tot++;if(!ok)out.push(`<b>${g}:</b> ${m}`)};
 const dir=(g,k,tol,hi,lo)=>chk(g,Math.abs(P[k]-T[k])<=tol,P[k]>T[k]?hi:lo);
 const rat=(g,k,f,hi,lo)=>{const r=(P[k]+.02)/(T[k]+.02);chk(g,r<=f&&r>=1/f,r>1?hi:lo)};
 chk('파형',P.w1===T.w1,'OSC 1 파형이 달라요. 네 가지를 하나씩 바꿔가며 목표와 비교해보세요.');
 dir('두께','o2',.2,'OSC 2가 목표보다 커요. 음량을 줄여보세요.','목표는 소리가 두 겹이에요. OSC 2 음량을 올려보세요.');
 if(T.o2>.05){
  chk('두께',P.w2===T.w2,'OSC 2 파형이 달라요.');
  chk('두께',P.tune===T.tune,'OSC 2 음정이 달라요. 목표에 옥타브 위나 아래 음이 겹쳐 들리는지 들어보세요.');
  dir('두께','fine',4,'출렁임이 목표보다 빨라요. 디튠을 줄여보세요.',T.fine>4?'목표는 더 출렁여요. 디튠을 올려보세요.':'디튠이 조금 달라요.')}
 chk('밝기',P.ft===T.ft,'필터 종류가 달라요.');
 dir('밝기','cut',.08,'목표보다 밝아요. 컷오프를 내려보세요.','목표보다 어두워요. 컷오프를 올려보세요.');
 dir('밝기','res',2.5,'목표보다 뾰옹거려요. 레조넌스를 줄여보세요.','목표는 컷오프 근처가 더 도드라져요. 레조넌스를 올려보세요.');
 dir('한 음 안의 변화','fenv',.15,'칠 때 밝기가 변하는 폭이 목표보다 커요. 필터 엔벨로프 양을 줄여보세요.','목표는 칠 때마다 밝았다가 어두워져요. 필터 엔벨로프 양을 올려보세요.');
 if(T.fenv>.05)rat('한 음 안의 변화','fd',2,'밝기가 목표보다 천천히 어두워져요. 필터 엔벨로프 디케이를 줄여보세요.','밝기가 목표보다 빨리 어두워져요. 필터 엔벨로프 디케이를 늘려보세요.');
 rat('시작과 끝','a',3,'목표보다 천천히 들어와요. 어택을 줄여보세요.','목표는 더 천천히 들어와요. 어택을 늘려보세요.');
 dir('시작과 끝','s',.2,'누르고 있을 때 목표보다 소리가 많이 남아요. 서스테인을 내려보세요.','누르고 있을 때 목표보다 소리가 작아져요. 서스테인을 올려보세요.');
 if(T.s<.85)rat('시작과 끝','d',2.2,'목표보다 천천히 줄어들어요. 디케이를 줄여보세요.','목표보다 빨리 줄어들어요. 디케이를 늘려보세요.');
 rat('시작과 끝','r',2.5,'건반을 뗀 뒤 목표보다 길게 남아요. 릴리즈를 줄여보세요.','건반을 뗀 뒤 목표보다 빨리 끊겨요. 릴리즈를 늘려보세요.');
 chk('움직임',P.lfoT===T.lfoT,T.lfoT==='none'?'목표에는 LFO 흔들림이 없어요. LFO를 꺼보세요.':'목표에는 주기적인 흔들림이 있어요. LFO 연결을 확인해보세요.');
 dir('공간','dly',.12,'메아리가 목표보다 커요. 딜레이 음량을 줄여보세요.','목표에는 메아리가 들려요. 딜레이 음량을 올려보세요.');
 if(T.dly>.05)dir('공간','dt',.08,'메아리 간격이 목표보다 길어요.','메아리 간격이 목표보다 짧아요.');
 dir('공간','rev',.15,'울림이 목표보다 커요. 리버브를 줄여보세요.','목표에는 울림이 더 있어요. 리버브를 올려보세요.');
 chk('보이스',P.mono===T.mono,'모노/폴리 설정이 달라요.');
 return{score:Math.round((tot-out.length)/tot*100),out};
}
// ---------- 교재 내용 ----------
const flow='<div class="flow"><div>오실레이터<small>파형 = 재료</small></div><i>→</i><div>필터<small>깎기 = 밝기</small></div><i>→</i><div>앰프<small>음량</small></div><i>→</i><div>이펙트<small>공간</small></div><i>→</i><div>출력</div></div>';
const CH=[
{n:'시작',s:[
 {t:'이렇게 배워요',h:`<p>한 장씩 넘기면서 <b>직접 소리를 바꿔 보는</b> 교재예요. 목표는 두 가지예요.</p><ul><li>신디사이저가 소리를 만드는 원리를 귀와 손으로 익히기</li><li>그 원리로 MicroMonsta 2(MM2)에서 신보물섬 같은 음색을 직접 만들기</li></ul><p>화면 맨 아래 건반을 누르면 이 앱 안의 <b>연습용 신스</b>가 소리를 내요. 건반 위의 <b>− +</b>로 옥타브를 옮기고, <b>음 유지</b>를 켜면 손을 떼도 소리가 계속 나서 슬라이더만 움직이며 들을 수 있어요(같은 건반을 다시 누르면 꺼져요). PC에서는 A W S E D F T G Y H U J K 키로 치고 Z·X로 옥타브를 옮겨요. ← → 키로 장을 넘겨요.</p><p>소리를 낼 수 없는 곳에서는 위쪽 버튼으로 <b>읽기 모드</b>로 바꾸면 글과 그림만으로 이론을 볼 수 있어요.</p><p class="note">연습용 신스는 구조를 단순하게 줄인 것이라 MM2와 음색이 똑같지는 않아요. 원리를 익힌 뒤 각 장의 "MM2 본체"와 "Vital" 안내대로 실제 악기에서 다시 해보세요. 진도와 체크는 이 브라우저에 저장돼요.</p>`,c:['건반을 눌러 소리가 나는 걸 확인했다 (안 나면 오른쪽 위 "소리 켜기")','"음 유지"를 켜고 꺼봤다']},
 {t:'신스는 네 칸으로 되어 있어요',k:'오실레이터가 만들고, 필터가 깎고, 앰프가 음량을 정하고, 이펙트가 공간을 입혀요.',h:flow+`<p>재료를 만들고(오실레이터) → 필요 없는 부분을 깎고(필터) → 음량을 정하고(앰프) → 공간을 입혀요(이펙트). 조각가가 돌덩이를 깎는 것과 비슷해서 <b>감산 합성</b>이라고 불러요.</p><p>여기에 <b>엔벨로프</b>(시간에 따른 변화)와 <b>LFO</b>(주기적인 흔들림)가 노브를 대신 움직여 줘요. 앞으로 한 칸씩 배워요.</p>`,lab:'scope',
  m:`<ul><li>1~4번째 칸이 그대로 메뉴예요: OSC·MIXER → FILTER → ENV → FX.</li><li>화면은 2줄 16글자예요. 위 줄에 이름 4개, 아래 줄에 값 4개가 나오고 <b>엔코더 1~4</b>가 왼쪽부터 그 값을 바꿔요.</li></ul>`,
  v:`<ul><li>화면 왼쪽 위가 오실레이터(OSC 1~3), 왼쪽 아래가 필터, 오른쪽이 엔벨로프(ENV)와 LFO예요.</li><li>이펙트는 위쪽 EFFECTS 탭에 따로 있어요.</li></ul>`},
 {t:'MM2 본체 기본 조작',h:`<p>MM2는 화면이 작아서, 처음에 <b>불러오기·저장·초기화·내장 키보드</b> 네 가지만 손에 익히면 나머지가 쉬워요.</p>`,
  m:`<ul><li><b>소리 내기:</b> Alt/No를 한 번 탭하면 OSC~FX 7개 버튼이 건반이 돼요. A+B/Yes를 탭하면 엔코더 1~4로 루트음·스케일·코드·옥타브를 바꿔요.</li><li><b>프리셋 불러오기:</b> A를 두 번 탭 → 엔코더 1로 카테고리, 다른 엔코더로 음색 → Yes 확정, No 되돌리기.</li><li><b>초기화:</b> UTILITY의 U01에서 Yes를 길게. 저장 안 한 편집은 사라져요.</li><li><b>저장:</b> A를 길게 → 엔코더 1 글자 위치, 2 글자, 3 무작위 이름, 4 저장할 칸 → Yes. 고른 칸은 덮어써져요.</li><li><b>섹션 버튼:</b> 탭 = 흰 글씨 메뉴(다시 탭하면 다음 페이지), 길게 = 주황 글씨 메뉴.</li></ul><p class="note">FILTER·ENV·LFO·VOICE·SYSTEM·UTILITY가 어느 버튼에 있는지는 기기 패널의 흰 글씨·주황 글씨를 보고 찾으세요.</p><p class="note">이 교재의 MM2 메뉴 번호(S01, U01, V01 등)와 화면 표기는 펌웨어 버전에 따라 달라요. 예를 들어 공식 매뉴얼 v2.1에는 시스템 메뉴 번호와 프리셋 고르는 엔코더가 여기 적힌 것과 다르게 나와요. 화면과 다르면 기기 화면과 자기 펌웨어 버전의 매뉴얼을 따르세요.</p>`,
  c:['내장 키보드로 소리를 냈다','프리셋을 불러오고 Yes/No로 골라봤다','초기화하고 빈 칸에 저장해봤다']}
]},
{n:'소리와 파형',f:['osc'],s:[
 {t:'음높이는 진동수예요',k:'빨리 떨리면 높은 음이에요. 한 옥타브 위는 진동수 2배.',h:`<p>소리는 공기의 떨림이에요. 1초에 몇 번 떨리는지가 <b>음높이</b>(Hz), 얼마나 크게 떨리는지가 <b>음량</b>이에요. 한 옥타브 올라가면 진동수가 정확히 2배가 돼요.</p><p>낮은 음과 높은 음을 번갈아 쳐보세요. 높은 음일수록 파형이 촘촘해지고, 스펙트럼의 봉우리가 오른쪽으로 옮겨가요.</p>`,lab:'scope',p:{w1:'sine'},c:['한 옥타브 위를 치면 파형 간격이 절반이 되는 걸 봤다']},
 {t:'파형이 음색을 정해요',k:'음높이가 같아도 파형이 다르면 음색이 달라요. 톱니가 가장 밝아요.',h:`<p>같은 음이어도 파형이 다르면 다른 악기처럼 들려요. 네 가지를 바꿔가며 같은 음을 쳐보세요.</p><ul><li><b>사인:</b> 맑고 순함. 휘파람</li><li><b>삼각:</b> 부드럽고 살짝 피리 같음</li><li><b>사각:</b> 속이 빈 듯함. 레트로 게임</li><li><b>톱니:</b> 가장 밝고 거침. 신스 리드와 패드의 기본 재료</li></ul>`,lab:'wave',
  m:`<ol><li>초기화(U01) 후 <b>OSC</b>를 눌러 OSC1 페이지를 열어요.</li><li>알고리즘(파형)을 Sine → TrSw(SHAPE 0이면 삼각) → Squr → Saw로 바꿔요.</li><li>줄임말: Squr 사각, Saw 톱니, Sup1·2 슈퍼소, SwHs·SqHs 싱크, Fm으로 시작하는 것 FM(OSC1만), Wt01~08 웨이브테이블(OSC2·3만)</li></ol>`,
  v:`<ol><li>프리셋 메뉴에서 Init Preset을 골라요.</li><li>OSC 1 위쪽 이름을 눌러 Basic Shapes를 골라요.</li><li>오실레이터 아래 슬라이더(웨이브테이블 위치)를 끌면 사인 → 삼각 → 톱니 → 사각으로 바뀌어요.</li></ol>`,
  c:['눈 감고 들어도 사인과 톱니를 구분할 수 있다']},
 {t:'음색의 정체는 배음이에요',k:'배음이 많으면 밝고 거칠고, 적으면 맑고 순해요.',h:`<p>스펙트럼을 보면서 파형을 바꿔보세요. 사인은 봉우리가 <b>하나</b>뿐이에요. 톱니는 오른쪽으로 갈수록 작아지는 봉우리가 <b>줄줄이</b> 서 있어요. 이 추가 봉우리들이 <b>배음</b>이에요.</p><p>배음이 많을수록 밝고 거칠게 들려요. 사각은 봉우리가 하나씩 건너뛰어요(홀수 배음만). 그래서 속이 빈 느낌이 나요.</p><p>톱니가 재료로 가장 많이 쓰이는 이유는 배음이 전부 있어서, 다음 장의 필터로 깎을 게 많기 때문이에요.</p>`,lab:'wave',c:['사각파 스펙트럼에서 봉우리가 건너뛰는 걸 봤다','"음색은 배음의 구성"을 내 말로 설명할 수 있다']},
 {t:'귀로 맞혀보기',h:`<p>화면을 보지 않고 소리만으로 파형을 맞혀보세요. 세 번 연속 맞히면 아래 확인 칸이 자동으로 체크돼요.</p>`,lab:'quiz',c:['세 번 연속 맞혔다']}
]},
{n:'오실레이터',f:['osc'],s:[
 {t:'두 개를 살짝 어긋나게: 디튠',k:'같은 파형 두 개를 몇 센트만 어긋나게 하면 소리가 두꺼워져요.',h:`<p>OSC 2 음량을 올려도 처음엔 그냥 커진 톱니로 들려요. 이제 <b>미세 조율을 +5 → +15</b>로 올려보세요. "우웅" 하고 출렁이는 두꺼운 소리가 돼요.</p><p>합창단이 완벽하게 같은 음을 못 내서 풍성하게 들리는 것과 같은 원리예요. 신스 리드가 두껍게 들리는 가장 흔한 비결이에요.</p>`,lab:'osc',p:{o2:.7},
  m:`<ol><li><b>OSC</b>를 다시 눌러 OSC2 페이지로 가서 Saw를 골라요.</li><li><b>OSC를 길게</b> 눌러 MIXER를 열고 OSC2 레벨을 올려요. 레벨이 0이면 소리가 안 나요.</li><li>OSC2 페이지의 <b>FINE</b>을 +5 ~ +15로 올려요.</li></ol>`,
  v:`<ol><li>OSC 2 왼쪽 동그라미를 눌러 켜요.</li><li>PITCH 칸의 오른쪽 숫자(센트)를 위로 끌어요.</li><li>Vital은 오실레이터마다 UNISON(예: 4v)과 디튠 %가 따로 있어서, 그걸로도 같은 효과를 내요.</li></ol>`,
  c:['디튠을 올릴수록 출렁임이 빨라지는 걸 들었다']},
 {t:'음정을 쌓기',k:'+12는 밝은 두께, +7은 힘, −12는 무게를 더해요.',h:`<p>OSC 2를 <b>한 옥타브 위(+12)</b>로 올리면 밝고 오르간 같은 두께가, <b>5도 위(+7)</b>면 파워코드 같은 힘이, <b>한 옥타브 아래(−12)</b>면 묵직함이 생겨요. 하나씩 눌러 비교해보세요.</p>`,lab:'osc',p:{o2:.7,fine:0},
  m:`<ul><li>OSC2(또는 OSC3) 페이지의 <b>TUNE</b>을 +12, +7, −12로 바꿔요. TUNE은 반음 단위(±24), FINE은 미세 조율이에요.</li></ul>`,
  v:`<ul><li>PITCH 칸의 왼쪽 숫자(반음)를 +12, +7, −12로 바꿔요.</li></ul>`,c:['+12, +7, −12의 차이를 말로 설명할 수 있다']},
 {t:'노이즈와 과제',h:`<p>노이즈를 조금 섞으면 "쉬익" 하는 숨소리가 더해져요. 플루트나 타악기 느낌을 낼 때 써요.</p><p><b>과제:</b> 톱니 2개 + 디튠 9 정도로 두꺼운 리드 재료를 만들어 두세요. 다음 장부터 이 소리를 깎아요.</p>`,lab:'osc',
  m:`<ul><li>MIXER(OSC 길게)에서 노이즈 레벨을 올려요.</li><li>MIXER에서 <b>Alt</b>를 누르면 DRIVE 페이지로 가요. 소리를 거칠고 두껍게 만들어요.</li><li>마음에 들면 A를 길게 눌러 <b>W2FAT</b>으로 저장해요.</li></ul>`,
  v:`<ul><li>맨 아래 SMP 칸을 켜고 White Noise를 골라요.</li></ul>`,c:['두꺼운 톱니 리드 재료를 만들었다 (MM2: W2FAT 저장)']}
]},
{n:'필터',f:['filt'],s:[
 {t:'컷오프: 밝기 노브',k:'컷오프를 내리면 고음 배음이 깎여서 어두워져요.',h:`<p>필터는 배음을 <b>깎는</b> 장치예요. 건반을 누른 채 <b>컷오프를 천천히 내려보세요.</b> 초록 선(필터)이 왼쪽으로 오면서 스펙트럼의 오른쪽(고음 배음)이 사라지고 소리가 어둡고 둥글어져요.</p><p>신스에서 가장 많이 만지는 노브예요. 초록 선보다 오른쪽에 있는 배음이 깎여요.</p>`,lab:'filt',p:{o2:.7,fine:9},
  m:`<ul><li><b>노브 F</b>가 컷오프예요. 어느 화면에서든 바로 돌릴 수 있어요.</li><li>필터 섹션 버튼을 누르면 종류(LP1~LP4, HP2, BP2, Not, Pha)와 컷오프·레조넌스가 나와요.</li></ul>`,
  v:`<ul><li>FILTER 1 왼쪽 동그라미를 켜고, 아래 OSC1·OSC2 버튼을 켜서 오실레이터가 필터를 거치게 해요.</li><li>필터 그래프를 좌우로 끌면 컷오프예요.</li></ul>`,c:['컷오프를 내리면 왜 어두워지는지 "배음"으로 설명할 수 있다']},
 {t:'레조넌스: 컷오프 근처를 볼록하게',k:'레조넌스는 컷오프 주변만 강조해요. 컷오프를 움직이면 "와우"가 돼요.',h:`<p>컷오프를 중간에 두고 <b>레조넌스를 올려보세요.</b> 초록 선의 꺾이는 자리가 뾰족하게 솟아요. 그 상태에서 컷오프를 왔다 갔다 하면 "우와와" 하는 신스 특유의 소리가 나요.</p><p class="note">레조넌스를 많이 올리면 소리가 갑자기 커질 수 있어요. 기기 볼륨을 조금 낮춰두세요.</p>`,lab:'filt',p:{o2:.7,fine:9,cut:.5},
  m:`<ul><li><b>노브 Q</b>가 레조넌스예요. 한 손으로 건반, 다른 손으로 F와 Q를 돌려보세요.</li><li>캐릭터를 MM2 ↔ VNT(빈티지)로 바꾸면 레조넌스 성격이 달라져요.</li></ul>`,
  v:`<ul><li>필터 그래프를 위아래로 끌면 레조넌스예요. DRIVE는 거칠기, MIX는 필터 적용 비율(100%로 두세요)이에요.</li></ul>`,c:['손으로 "와우" 소리를 만들어봤다']},
 {t:'필터 종류',k:'LP는 고음을, HP는 저음을 깎고, BP는 가운데만 남겨요.',h:`<ul><li><b>LP 로우패스:</b> 고음을 깎아요. 거의 모든 리드·베이스·패드에 써요.</li><li><b>HP 하이패스:</b> 저음을 깎아요. 얇은 소리, 다른 악기와 저음이 겹칠 때</li><li><b>BP 밴드패스:</b> 컷오프 근처만 남겨요. 전화기 같은 소리</li></ul><p>종류를 바꿔가며 같은 컷오프 위치에서 들어보세요.</p>`,lab:'filt',p:{o2:.7,fine:9,cut:.5,res:3},
  m:`<ul><li>LP 뒤 숫자(1~4)는 기울기예요. LP4가 가장 가파르게 깎아요.</li><li>필터 두 번째 페이지에 키 트래킹이 있어요. 높은 음일수록 컷오프도 같이 올라가게 해요.</li></ul>`,
  v:`<ul><li>FILTER 제목 칸(예: Analog : 12dB)을 눌러 모델을 골라요. MM2 LP2 ≈ 12dB, LP4 ≈ 24dB.</li><li>그래프 위 슬라이더로 LP ↔ BP ↔ HP를 연속으로 바꿔요.</li></ul>`,
  c:['LP와 HP를 소리로 구분할 수 있다','과제: LP + 낮은 컷오프로 둥근 베이스를 만들었다 (MM2: W3BASS)']}
]},
{n:'엔벨로프',f:['amp','env'],s:[
 {t:'ADSR: 시간에 따른 모양',k:'A·D·R은 시간, S만 높이예요.',h:`<p>엔벨로프는 건반을 누른 순간부터 뗀 뒤까지 값이 어떻게 변할지 정해요.</p><ul><li><b>A 어택:</b> 최대치까지 올라가는 시간</li><li><b>D 디케이:</b> 서스테인 높이까지 내려오는 시간</li><li><b>S 서스테인:</b> 누르고 있는 동안 머무는 <b>높이</b> (시간이 아니에요)</li><li><b>R 릴리즈:</b> 뗀 뒤 사라지는 시간</li></ul><p>서스테인을 0으로 내리고 건반을 꾹 눌러보세요. 누르고 있어도 소리가 사라져요.</p>`,lab:'env',
  m:`<ul><li><b>ENV</b> 섹션 버튼 → ENV1 페이지. 엔코더 1~4가 A·D·S·R(각 0~127)이에요.</li><li>ENV1 = 음량, ENV2 = 필터, ENV3 = 매트릭스에서 자유롭게 연결.</li></ul>`,
  v:`<ul><li>오른쪽 위 ENV 1이 음량이에요. 그래프의 점을 끌거나 아래 노브를 돌려요.</li><li>Vital에는 DELAY와 HOLD 단계가 더 있어요. MM2와 맞추려면 0으로 두세요.</li></ul>`,c:['서스테인이 "시간"이 아니라 "높이"라는 걸 확인했다']},
 {t:'같은 재료로 네 가지 소리',k:'재료가 같아도 ADSR만 바꾸면 오르간도 패드도 플럭도 돼요.',h:`<p>레시피 버튼을 눌러 같은 톱니파가 어떻게 달라지는지 들어보세요. 그다음 슬라이더를 직접 움직여 내 버전을 만들어요.</p><ul><li><b>오르간:</b> 바로 나오고 바로 끊김</li><li><b>패드:</b> 천천히 들어와 길게 남음</li><li><b>플럭:</b> "통" 하고 튀고 사라짐 (서스테인 0)</li><li><b>베이스:</b> 바로 나오고 짧게 끊김</li></ul>`,lab:'env',
  m:`<ul><li>출발 값(A/D/S/R): 오르간 0/64/127/5, 패드 80/70/100/80, 플럭 0/40/0/30, 베이스 0/50/80/10</li><li>각각 W4ORGAN, W4PAD, W4PLUCK, W4BASS로 저장해요.</li></ul>`,
  v:`<ul><li>같은 모양을 ENV 1 그래프에서 점을 끌어 만들어요. 패드는 ATTACK과 RELEASE를 길게, 플럭은 SUSTAIN을 바닥으로.</li></ul>`,c:['패드와 플럭의 차이를 ADSR로 설명할 수 있다']},
 {t:'필터에도 엔벨로프를',k:'엔벨로프를 컷오프에 걸면 한 음 안에서 밝기가 변해요. 양이 0이면 아무 일도 없어요.',h:`<p>컷오프를 낮추고 <b>필터 엔벨로프 양</b>을 올리면, 칠 때마다 필터가 "뽀옹" 하고 열렸다 닫혀요. 플럭과 신스 베이스의 핵심이에요.</p><p>양을 0으로 돌리면 디케이를 아무리 바꿔도 변화가 없어요. <b>엔벨로프는 "양"이 있어야 들려요.</b></p>`,lab:'fenv',p:{cut:.35,fenv:.5,fd:.25,s:.6,d:.3},
  m:`<ol><li>필터 메인 페이지에서 ENV2 양(−99~+99)을 +60 정도로 올려요.</li><li>그 화면에서 <b>Alt</b>를 누르면 ENV2 페이지로 바로 가요. A 0 / D 40 / S 0.</li><li>세게 칠수록 더 열리게 하려면 ENV2 벨로시티 감도를 올려요.</li></ol>`,
  v:`<ol><li>ENV 2 탭을 누르고, 제목 옆 핸들을 FILTER 1의 CUTOFF 위로 <b>끌어다 놓아요.</b></li><li>노브 둘레에 생긴 색 띠를 끌어 양을 정해요.</li></ol>`,c:['양이 0이면 변화가 없다는 걸 확인했다']}
]},
{n:'LFO',f:['lfo'],s:[
 {t:'LFO: 노브를 대신 돌려주는 손',k:'LFO는 느린 파형으로 값을 흔들어요. 음높이에 걸면 비브라토.',h:`<p>LFO는 귀에 안 들릴 만큼 느린 파형으로 다른 값을 주기적으로 흔들어요. <b>음높이로</b> 연결하면 비브라토가 돼요.</p><p>양을 20% → 80%로 올려보세요. 비브라토가 사이렌으로 변해요. 같은 연결도 <b>양</b>에 따라 전혀 다른 효과가 돼요.</p>`,lab:'lfo',p:{lfoT:'pitch',lfoA:.2,lfoR:5.5},
  m:`<ol><li><b>MATRIX</b> 버튼 → 1번 줄을 소스 lfo1, 목적지 ptch, 양 +5로.</li><li><b>LFO</b> 섹션 버튼으로 LFO1의 파형(bi sin)·모드·속도를 바꿔요.</li><li>매트릭스 줄에서 <b>Alt</b>를 누르면 그 줄의 LFO 페이지로 바로 가요.</li></ol><p class="note">MM2는 LFO만 바꿔서는 아무 변화가 없어요. 매트릭스에 연결해야 해요.</p>`,
  v:`<ol><li>LFO 1 탭 제목 옆 핸들을 OSC의 PITCH 위로 끌어다 놓아요.</li><li>생긴 색 띠로 양을 정하고, LFO 아래 TEMPO 칸에서 속도를 정해요.</li><li>연결 목록은 위쪽 MATRIX 탭에서 표로 볼 수 있어요.</li></ol>`,c:['비브라토를 만들었다','양을 올리면 사이렌이 되는 걸 들었다']},
 {t:'컷오프로 연결하면 와우',k:'같은 LFO도 어디에 연결하느냐에 따라 다른 효과가 돼요.',h:`<p>이번엔 <b>컷오프로</b> 연결해요. 3장에서 손으로 하던 "와우"를 LFO가 대신 해줘요. 레조넌스를 올리면 더 진해져요.</p><p>LFO 모양을 사각으로 바꾸면 뚝뚝 끊기는 움직임, 톱니로 바꾸면 한쪽으로 쓸어내리는 움직임이 돼요.</p>`,lab:'lfo',p:{o2:.7,fine:9,lfoT:'cut',lfoA:.5,lfoR:2,cut:.5,res:6},
  m:`<ul><li>매트릭스 2번 줄: lfo2 → cuto, 양 +40.</li><li>LFO 속도를 127 위로 넘기면 /4, /8 같은 <b>템포 싱크</b> 음표가 나와요.</li><li>모드: vce 음마다 따로, one 한 번만, key 칠 때마다 처음부터, fre 계속 돎</li></ul>`,
  v:`<ul><li>LFO 핸들을 FILTER의 CUTOFF로 끌어다 놓아요.</li><li>LFO 그래프에 점을 찍어 모양을 직접 그릴 수 있어요. MM2로 옮길 거면 기본 모양만 써요.</li></ul>`,c:['LFO 와우를 만들었다']},
 {t:'소스 → 목적지 × 양',k:'모듈레이션은 언제나 "무엇이 무엇을 얼마나"예요.',h:`<p>모든 모듈레이션은 이 한 문장이에요. <b>무엇이(소스) 무엇을(목적지) 얼마나(양) 움직이는가.</b></p><ul><li>비브라토 = LFO → 음높이 × 조금</li><li>와우 = LFO → 컷오프 × 중간</li><li>트레몰로 = LFO → 음량</li><li>세게 치면 밝게 = 벨로시티 → 컷오프</li><li>모드휠 비브라토 = LFO×모드휠 → 음높이</li></ul><p>4장의 필터 엔벨로프도 사실 "ENV → 컷오프 × 양"이었어요.</p>`,
  m:`<ul><li>매트릭스는 12줄이에요. 소스에는 lfo1~3, env1~3, velocity, modwheel, aftertch, note 등이 있어요.</li><li>lfo1*whl처럼 *가 붙은 소스는 두 개를 곱한 거예요.</li><li>MATRIX를 여러 번 탭하면 MOD KNOB 페이지가 나와요. 노브 M을 소스 "mod knob"으로 써요.</li><li>과제: 비브라토 + 와우 리드를 W5LEAD로 저장.</li></ul>`,
  v:`<ul><li>VELOCITY, MOD WHEEL 같은 칸도 LFO처럼 끌어다 놓아 연결해요.</li></ul>`,c:['비브라토·와우·트레몰로를 "소스 → 목적지"로 말할 수 있다']}
]},
{n:'이펙트·보이스',f:['fx'],s:[
 {t:'딜레이와 리버브',k:'딜레이는 메아리, 리버브는 울림. 합주에서는 적게 걸어요.',h:`<p><b>딜레이</b>는 메아리예요. 음량을 올리고 짧게 끊어 쳐보세요. 시간은 메아리 간격, 피드백은 반복 횟수예요.</p><p><b>리버브</b>는 방의 울림이에요. 많이 걸면 멋있지만, 합주에서는 소리가 뒤로 밀려서 잘 안 들려요. 합주용 리드는 생각보다 적게 걸어요.</p>`,lab:'fx',p:{o2:.7,fine:9,cut:.8,r:.15},
  m:`<ul><li><b>FX</b> 버튼 → 딜레이(종류 dig·lpf1·lpf2·mod1·mod2, 시간, 피드백, 레벨), 다시 탭 → 리버브.</li><li>딜레이 시간을 127 위로 넘기면 /16, /8, /8., /4 싱크가 돼요.</li><li>FX에서 <b>Alt</b> → 코러스와 EQ.</li></ul>`,
  v:`<ul><li>위쪽 EFFECTS 탭에서 Delay, Reverb, Chorus를 켜요.</li><li>MM2로 옮길 생각이면 MM2에도 있는 코러스·딜레이·리버브·EQ만 써요.</li></ul>`,c:['딜레이 시간과 피드백의 차이를 안다']},
 {t:'모노와 글라이드',k:'모노는 한 번에 한 음, 글라이드는 음 사이를 미끄러지게 해요.',h:`<p>보이스를 <b>모노</b>로 바꾸면 한 번에 한 음만 나요. 앞 음을 누른 채 다음 음을 누르면 음이 이어져요. 글라이드를 올리면 음과 음 사이가 미끄러지듯 이동해요. 신스 리드의 대표적인 표정이에요.</p>`,lab:'fx',p:{o2:.7,fine:9,cut:.8,mono:1,glide:.15},
  m:`<ul><li>VOICE 메뉴 V01: 모드(Modern·Vintage = 폴리, Mono, Legato)와 유니즌(1·2·3·6).</li><li>엔코더 1로 V02~V07을 넘기며 글라이드, 디튠, 팬 스프레드, 벤드 범위를 찾아요.</li><li>과제: 합주용 리드 W6LEAD, 넓은 패드 W6PAD 저장.</li></ul>`,
  v:`<ul><li>오른쪽 아래 VOICES를 1로 하면 모노, LEGATO를 켜면 이어 칠 때 엔벨로프가 다시 시작하지 않아요.</li><li>GLIDE가 미끄러짐 시간이에요.</li></ul>`,c:['모노 + 글라이드 리드를 쳐봤다']}
]},
{n:'따라 만들기',s:[
 {t:'소리를 분해해서 듣는 법',k:'파형 → 두께 → 밝기 → 시작과 끝 → 변화 → 움직임 → 공간 순서로 하나씩 물어봐요.',h:`<p>원곡 음색은 한 번에 맞추려 하지 말고, 배운 순서대로 하나씩 물어보세요.</p><ol><li><b>파형:</b> 거칠고 밝은가(톱니), 속이 빈가(사각), 둥근가(삼각·사인)?</li><li><b>두께:</b> 한 줄인가, 출렁이는가(디튠), 옥타브가 겹쳤는가?</li><li><b>밝기:</b> 쨍한가, 눌렸는가(컷오프)? 뾰옹거리는가(레조넌스)?</li><li><b>시작과 끝:</b> 탁 나오는가, 스으윽 들어오는가? 뚝 끊기는가, 남는가?</li><li><b>한 음 안의 변화:</b> 밝기가 변하는가(필터 엔벨로프)?</li><li><b>움직임:</b> 떨리는가(비브라토), 주기적으로 밝아지는가(와우)?</li><li><b>공간:</b> 메아리가 박자에 맞게 들리는가, 울림이 큰가?</li></ol><p>다음 장부터 이 순서로 목표 소리를 맞춰보는 연습을 해요.</p>`,c:['일곱 가지 질문을 외웠다']},
 {t:'맞추기 1 · 두꺼운 리드',h:`<p>"목표 소리 듣기"와 "내 소리 듣기"를 번갈아 누르면서, 아래 컨트롤로 같은 소리를 만들어보세요. 건반으로 목표 소리를 직접 쳐볼 수도 있어요.</p><p>막히면 "채점하고 힌트 보기"를 누르세요. 일곱 가지 질문 순서대로 가장 먼저 다른 점 하나를 알려줘요. 정답 설정은 마지막에만 여세요.</p>`,lab:'match',tg:'t1',p:{},c:['정답을 보지 않고 일치도 100%를 만들었다']},
 {t:'맞추기 2 · 신스 베이스',h:`<p>낮은 음에서 치는 소리라고 생각하고 들어보세요. 파형 두 개가 다르고, 필터가 움직여요.</p>`,lab:'match',tg:'t2',p:{},c:['정답을 보지 않고 일치도 100%를 만들었다']},
 {t:'맞추기 3 · 플럭',h:`<p>서스테인, 필터 엔벨로프, 그리고 공간이 힌트예요.</p>`,lab:'match',tg:'t3',p:{},c:['정답을 보지 않고 일치도 100%를 만들었다']},
 {t:'신보물섬에 적용하기',h:`<p>이제 진짜 원곡으로 해요. 원곡의 신스 파트(리드, 왼손 파트)를 하나씩 골라 일곱 가지 질문에 답을 적고, MM2에서 초기화부터 하나씩 맞춰가요.</p><ul><li>원곡과 내 소리를 <b>같은 음, 같은 음량</b>으로 번갈아 들어요.</li><li>한 번에 하나만 바꿔요. 세 번 이상 고쳐서 저장해요.</li><li>밝기가 헷갈리면 원곡을 틀어 놓고 컷오프만 올렸다 내렸다 하면서 어느 쪽이 원곡에 가까워지는지 들어보세요.</li></ul><p class="note">원곡의 실제 설정값은 공개돼 있지 않아요. 위 세 가지 목표 소리도 연습용으로 만든 것이고 신보물섬 음색 자체는 아니에요.</p>`,
  m:`<ul><li>리드는 SHINLEAD, 왼손 파트는 SHINLEFT로 저장해요.</li><li>막히면 무엇을 했고 어디가 다르게 들리는지 적어서 Claude에게 보내세요.</li></ul>`,
  v:`<ul><li>Vital로 먼저 빠르게 가설을 시험하고, 맞는 방향을 찾으면 MM2로 옮겨도 좋아요. MM2에 없는 기능(필터 2개, 디스토션 등)은 쓰지 마세요.</li></ul>`,c:['리드 음색 v1을 저장했다','왼손 파트 음색 v1을 저장했다']}
]},
{n:'합주 세팅',s:[
 {t:'건반을 둘로 나누기: 스플릿',k:'콤비의 스플릿으로 건반 하나에서 왼손 음색과 리드를 같이 써요.',h:`<p>MM2는 음색 칸이 A와 B 두 개예요. <b>콤비 모드의 splitAB</b>를 쓰면 건반 하나에서 아래쪽은 왼손 음색, 위쪽은 리드가 나요.</p><ul><li><b>stackAB:</b> 두 음색을 겹쳐서</li><li><b>splitAB:</b> 건반을 나눠서</li><li><b>multiAB:</b> MIDI 채널을 나눠서</li></ul>`,
  m:`<ol><li>SYSTEM <b>S01</b>에서 모드를 combi로.</li><li>COMBI <b>C01</b>: mode를 splitAB로, spl로 스플릿 포인트를 정해요.</li><li><b>C02</b>: 엔코더 3 = A 음량, 엔코더 4 = B 음량.</li><li><b>C03</b>: A·B 옥타브 이동.</li><li>A나 B를 길게 → 이름 → Yes → 엔코더 4로 칸 → Yes로 콤비 저장. 불러올 땐 A+B/Yes를 두 번 탭.</li></ol>`,
  v:`<ul><li>Vital 하나에는 건반을 나누는 기능이 없어요. 합주용 스플릿은 MM2에서 해요.</li></ul>`,c:['splitAB 콤비를 만들어 저장했다']},
 {t:'합주실 연결',h:`<ul><li>RD-88 MIDI OUT → 5핀 MIDI 케이블 → TRS 어댑터 → MM2 MIDI IN</li><li>RD-88은 건반 전체를 MM2 레이어 A 채널 하나로 보내고, 그 존의 내장 소리는 꺼요. 나누는 일은 MM2가 해요.</li><li>MM2 3.5mm 스테레오 출력 → RD-88의 외부 입력(INPUT) 단자 (또는 Y케이블로 앰프)</li><li>MM2 전원: 보조배터리 → C암/B수 젠더</li></ul>`,
  m:`<ul><li><b>S02</b> MIDI 채널, <b>S06</b> 오디오 출력은 Stereo (A+B)로. "Mono A:L B:R"에서 케이블을 한 줄만 쓰면 한 레이어가 안 들려요.</li><li>펌웨어 3으로 올린 직후에는 시스템 설정이 기본값으로 돌아가니 S01·S02·S06을 다시 확인해요.</li></ul>`,c:['집에서 연결을 미리 테스트했다']},
 {t:'합주 전 체크',h:`<p>음색을 잘 만들어도 합주에서 묻히면 소용없어요. 드럼과 기타가 같이 울릴 때 들리는지가 기준이에요.</p><ul><li>리드가 안 들리면 리버브부터 줄이고, 컷오프를 조금 올려요.</li><li>왼손 파트가 베이스 기타와 부딪히면 옥타브를 올리거나 HP 필터로 저음을 덜어요.</li><li>두 레이어 음량은 C02에서 맞춰요.</li></ul>`,c:['보조배터리 충전, 젠더·MIDI 케이블·TRS 어댑터·3.5mm 케이블 챙김','음색과 콤비를 백업했다 (U02·U03 또는 에디터)','합주에서 리드가 들리는 걸 확인했다']}
]}];
// ---------- 화면 ----------
let ci=0,si=0,tab='m',qa=null,streak=0,ST={},mode='lab',usedAns=false;
try{ST=JSON.parse(localStorage.getItem('synthlab'))||{};ci=ST.ci||0;si=ST.si||0;tab=ST.tab||'m'}catch(e){}
ST.ck=ST.ck||{};if(!CH[ci]||!CH[ci].s[si]){ci=0;si=0}
const save=()=>{ST.ci=ci;ST.si=si;ST.tab=tab;try{localStorage.setItem('synthlab',JSON.stringify(ST))}catch(e){}};
const chDone=i=>CH[i].s.every((s,j)=>(s.c||[]).every((_,k)=>ST.ck[i+'.'+j+'.'+k]));
const SOUND_ONLY={quiz:1,match:1,fx:1}; // 소리가 있어야 의미가 있는 실습
const FL=[['osc','오실레이터'],['filt','필터'],['amp','앰프'],['fx','이펙트'],['env','엔벨로프'],['lfo','LFO']];
const mini=f=>f?`<div class="mini" aria-label="지금 배우는 칸">${FL.map((x,i)=>`${i===4?'<i>+</i>':i?'<i>'+(i<4?'→':'·')+'</i>':''}<span class="${f.includes(x[0])?'on':''}">${x[1]}</span>`).join('')}</div>`:'';
function render(fresh){
 const ch=CH[ci],st=ch.s[si],read=mode==='read';
 if(fresh){allOff();kbT=null;usedAns=false;qa=null;CAPS.tg=CAPS.me=null;Object.assign(P,D,st.p||{});apply()}
 $('#chips').innerHTML=CH.map((c,i)=>`<button data-ch="${i}" class="${i===ci?'on':''} ${chDone(i)?'dn':''}">${i} ${c.n}</button>`).join('');
 const how=(st.m||st.v)?`<section class="how"><div class="row">${st.m?`<button data-tab="m" class="${tab==='m'||!st.v?'on':''}">MM2 본체에서는</button>`:''}${st.v?`<button data-tab="v" class="${tab==='v'||!st.m?'on':''}">Vital에서는</button>`:''}</div>${(tab==='v'&&st.v)||!st.m?st.v:st.m}</section>`:'';
 const ck=st.c&&!read?`<section class="chk"><h3>확인</h3>${st.c.map((x,k)=>`<label><input type="checkbox" id="ck${k}" data-ck="${ci}.${si}.${k}" ${ST.ck[ci+'.'+si+'.'+k]?'checked':''}><span>${x}</span></label>`).join('')}</section>`:'';
 let lab='';
 if(st.lab){
  if(read&&SOUND_ONLY[st.lab])lab='<p class="note box">이 부분은 소리를 들어야 하는 실습이에요. 실습 모드에서 해보세요.</p>';
  else lab=`<section class="lab"><h3>${read?'그림으로 보기 — 소리 없이 움직여볼 수 있어요':'해보기 — 건반을 치거나 "음 유지"를 켜고 움직여보세요'}</h3>${LAB[st.lab](st)}<div class="row"><button class="ghost" data-reset>처음 ${read?'그림으':'소리'}로 되돌리기</button></div></section>`}
 const key=st.k?`<p class="key"><b>핵심</b> ${st.k}</p>`:'';
 // 글 / 실습 / 기기 안내 세 덩어리. 넓은 화면(폴드 펼침, PC)에서는 글 옆에 실습이 나란히 놓여요
 $('#art').className=lab.startsWith('<section')?'two':'';
 $('#art').innerHTML=`<div class="txt"><p class="crumb">${ci}장 · ${ch.n} · ${si+1}/${ch.s.length}</p>${mini(st.f||ch.f)}<h2>${st.t}</h2>${st.h||''}${key}${lab.startsWith('<section')?'':lab}</div>${lab.startsWith('<section')?lab:''}${how||ck?`<div class="aft">${how}${ck}</div>`:''}`;
 let n=0,tot=0;CH.forEach((c,i)=>c.s.forEach((s,j)=>{tot++;if(i<ci||(i===ci&&j<=si))n++}));
 $('#bar i').style.width=n/tot*100+'%';
 $('#prev').disabled=ci===0&&si===0;$('#next').textContent=si<ch.s.length-1?'다음 →':ci<CH.length-1?'다음 장 →':'끝';$('#next').disabled=ci===CH.length-1&&si===ch.s.length-1;
 sync();save();if(fresh){$('main').scrollTop=0;const b=$('#chips .on');if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest',inline:'center'})}
}
function sync(){
 document.querySelectorAll('input[data-k]').forEach(i=>{const k=i.dataset.k;i.value=P[k];$('#v_'+k).textContent=C[k][4](+P[k])});
 document.querySelectorAll('button[data-v]').forEach(b=>b.classList.toggle('on',String(P[b.dataset.k])===b.dataset.v));
 document.querySelectorAll('button[data-kbt]').forEach(b=>b.classList.toggle('on',(kbT||'')===b.dataset.kbt));
}
function go(d){const ch=CH[ci];if(d>0){if(si<ch.s.length-1)si++;else if(ci<CH.length-1){ci++;si=0}else return}else{if(si>0)si--;else if(ci>0){ci--;si=CH[ci].s.length-1}else return}render(true)}
const check=k=>{const key=ci+'.'+si+'.'+k;if(ST.ck[key])return;ST.ck[key]=true;save();const el=$('#ck'+k);if(el)el.checked=true;$('#chips').children[ci].classList.toggle('dn',chDone(ci))};
// 시작 메뉴: 실습 모드 / 읽기 모드
function setMode(m){
 mode=m;allOff();document.body.dataset.mode=m;$('#start').hidden=true;
 $('#mode').textContent=m==='read'?'읽기 모드':'실습 모드';
 if(m==='read'){if(ac&&ac.state==='running')ac.suspend();$('#snd').hidden=true}else if(ac)ac.resume();else $('#snd').hidden=false;
 buildKb();render(true);
}
function menu(){
 allOff();const resume=ci||si?`<p class="note">이어서 볼 곳: ${ci}장 ${CH[ci].n} · ${CH[ci].s[si].t}</p>`:'';
 $('#start').innerHTML=`<div class="sheet"><h2>신스 배우기</h2><p>어떻게 공부할까요? 위쪽 버튼으로 언제든 바꿀 수 있어요.</p>
 <button data-mode="lab"><b>실습 모드</b><span>소리를 내면서 건반과 슬라이더를 직접 만져요. 집이나 이어폰이 있을 때.</span></button>
 <button data-mode="read"><b>읽기 모드</b><span>소리 없이 글과 그림으로 이론만 읽어요. 지하철이나 야외에서. 글자가 크고 건반이 없어요.</span></button>${resume}</div>`;
 $('#start').hidden=false;
}
$('#start').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){setMode(b.dataset.mode);if(b.dataset.mode==='lab')boot()}};
$('#mode').onclick=menu;
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);$('#snd').onclick=boot;
$('#chips').onclick=e=>{const b=e.target.closest('button');if(b){ci=+b.dataset.ch;si=0;render(true)}};
$('#art').addEventListener('input',e=>{const k=e.target.dataset.k;if(k){P[k]=+e.target.value;$('#v_'+k).textContent=C[k][4](P[k]);apply()}});
$('#art').addEventListener('change',e=>{const k=e.target.dataset.ck;if(k){ST.ck[k]=e.target.checked;save();$('#chips').children[ci].classList.toggle('dn',chDone(ci))}});
const tgNote=()=>CH[ci].s[si].tg==='t2'?43:60;
$('#art').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset,msg=$('#msg'),quiet=mode==='read';
 if(d.v!==undefined){const was=P.mono;P[d.k]=isNaN(d.v)?d.v:+d.v;if(d.k==='mono'&&was!==P.mono)allOff();apply();sync();if(d.k==='w1'&&ac&&!quiet&&!V.size)demo({...P},60,500)}
 else if(d.p){Object.assign(P,D,PRE[d.p]);if(PRE[d.p].w1)usedAns=true;apply();sync();if(!quiet)demo({...P},CH[ci].s[si].tg?tgNote():60,700)}
 else if(d.demo){demo(PRE[d.demo],tgNote(),1100);capture('tg',1500)}
 else if('mine' in d){demo({...P},tgNote(),1100);capture('me',1500)}
 else if(d.kbt!==undefined){allOff();kbT=d.kbt||null;apply();sync()}
 else if('judge' in d){const j=judge(CH[ci].s[si].tg);
  if(!j.out.length){msg.innerHTML='일치도 100%. 모든 항목이 목표와 가까워요. 귀로 한 번 더 비교해보세요.';if(!usedAns)check(0)}
  else msg.innerHTML=`일치도 ${j.score}%. 힌트 — ${j.out[0]}`}
 else if('reset' in d){allOff();Object.assign(P,D,CH[ci].s[si].p||{});apply();sync()}
 else if(d.tab){tab=d.tab;render()}
 else if('quiz' in d){if(!qa)qa=WV[Math.floor(Math.random()*4)][0];demo({w1:qa},60,1000);b.textContent='다시 듣기';msg.textContent='어떤 파형인지 아래에서 고르세요. 몇 번이든 다시 들어도 돼요.'}
 else if(d.hear)demo({w1:d.hear},60,700)
 else if(d.ans){if(!qa){msg.textContent='먼저 "문제 듣기"를 누르세요.';return}const ok=d.ans===qa;streak=ok?streak+1:0;
  msg.textContent=(ok?'정답이에요. ':'아쉬워요. 정답은 "'+WV.find(w=>w[0]===qa)[1]+'"예요. ')+'연속 '+streak+'번 맞힘'+(streak>=3?' — 통과!':'');
  if(streak>=3)check(0);qa=null;$('[data-quiz]').textContent='다음 문제 듣기'}
});
// ---------- 건반 ----------
let OCT=4,hold=false;const kb=$('#kb'),held=new Map(),kd=new Map(),latch=new Set();
const WH=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24],BL=[[1,0],[3,1],[6,3],[8,4],[10,5],[13,7],[15,8],[18,10],[20,11],[22,12]];
const narrow=matchMedia('(max-width:560px)'); // 폴드 8 커버 화면(10:16)은 한 옥타브
const note=i=>12*(OCT+1)+i,keyEl=n=>kb.querySelector(`[data-i="${n-12*(OCT+1)}"]`),mark=(n,f)=>{const el=keyEl(n);el&&el.classList.toggle('dn',f)};
function buildKb(){ // 좁은 화면(폴드 접었을 때 등)은 한 옥타브만 크게, 넓으면 두 옥타브
 const N=narrow.matches?8:15,bw=60/N;
 kb.innerHTML=WH.slice(0,N).map(i=>`<div class="w" data-i="${i}">${i%12===0?'C'+(OCT+i/12):''}</div>`).join('')+BL.filter(b=>b[1]<N-1).map(b=>`<div class="k" data-i="${b[0]}" style="left:${(b[1]+1)/N*100-bw/2}%;width:${bw}%"></div>`).join('');
 $('#octv').textContent='옥타브 '+OCT;
}
function allOff(){ // 울리는 음을 모두 끄기 (장 이동, 창 전환, 모드 변경 때)
 if(ac)[...V.keys()].forEach(k=>k!=='demo'&&release(k));MS=[];held.clear();kd.clear();latch.clear();
 kb.querySelectorAll('.dn').forEach(e=>e.classList.remove('dn'));
}
function press(n){ // 건반 누름. "음 유지"가 켜져 있으면 누를 때마다 켜고 끄기
 if(mode==='read')return false;
 if(!hold){on(n);mark(n,true);return true}
 if(latch.has(n)){off(n);latch.delete(n);mark(n,false);return false}
 const old=[...latch];on(n);latch.add(n);mark(n,true);old.forEach(m=>{off(m);latch.delete(m);mark(m,false)});return false;
}
const lift=n=>{off(n);mark(n,false)};
kb.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-i]');if(!k)return;e.preventDefault();const n=note(+k.dataset.i);if(press(n))held.set(e.pointerId,n)});
kb.addEventListener('pointermove',e=>{ // 누른 채 옆 건반으로 미끄러지면 그 음으로
 const h=held.get(e.pointerId);if(h===undefined)return;const el=document.elementFromPoint(e.clientX,e.clientY),k=el&&el.closest('#kb [data-i]');if(!k)return;
 const n=note(+k.dataset.i);if(n===h)return;on(n);mark(n,true);lift(h);held.set(e.pointerId,n)});
const up=e=>{const h=held.get(e.pointerId);if(h!==undefined){lift(h);held.delete(e.pointerId)}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('blur',allOff);document.addEventListener('visibilitychange',()=>{if(document.hidden)allOff()});
const setOct=o=>{o=Math.max(1,Math.min(6,o));if(o===OCT)return;allOff();OCT=o;buildKb()};
$('#octd').onclick=()=>setOct(OCT-1);$('#octu').onclick=()=>setOct(OCT+1);
$('#hold').onclick=()=>{hold=!hold;$('#hold').classList.toggle('on',hold);$('#hold').setAttribute('aria-pressed',hold);if(!hold)allOff()};
narrow.addEventListener('change',()=>{allOff();buildKb()});
// e.code를 써서 한글 입력 상태에서도 같은 자리의 키가 건반이 돼요
const KM={KeyA:0,KeyW:1,KeyS:2,KeyE:3,KeyD:4,KeyF:5,KeyT:6,KeyG:7,KeyY:8,KeyH:9,KeyU:10,KeyJ:11,KeyK:12};
addEventListener('keydown',e=>{if(!$('#start').hidden)return;const tg=e.target,rng=tg.type==='range';if(tg.tagName==='INPUT'&&!rng&&tg.type!=='checkbox')return;if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.code;
 if(e.key==='ArrowRight'&&!rng){go(1);return}if(e.key==='ArrowLeft'&&!rng){go(-1);return}
 if(k==='KeyZ')setOct(OCT-1);if(k==='KeyX')setOct(OCT+1);
 if(k in KM){const n=note(KM[k]);if(press(n))kd.set(k,n)}});
addEventListener('keyup',e=>{const k=e.code;if(kd.has(k)){lift(kd.get(k));kd.delete(k)}});
// ---------- 그림 ----------
const oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100),ff=oc.createBiquadFilter();
const NF=160,fr=new Float32Array(NF).map((_,i)=>40*2**(i/(NF-1)*9)),mg=new Float32Array(NF),ph=new Float32Array(NF);
let td,fd,cap=null,lastSound=-1e9,COL=null,ideal=null,idealKey='';
const CAPS={tg:null,me:null}; // 맞추기: 목표 소리와 내 소리의 스펙트럼(가장 컸던 값)
function capture(w,ms){if(!an)return;CAPS[w]=new Uint8Array(an.frequencyBinCount);cap={buf:CAPS[w],until:performance.now()+ms}}
const colors=()=>{const cs=getComputedStyle(document.documentElement),g=k=>cs.getPropertyValue(k).trim();COL={acc:g('--acc'),dim:g('--dim'),line:g('--line'),warm:g('--warm'),ok:g('--ok')}};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>COL=null);
function cx(id){const c=document.getElementById(id);if(!c)return null;const d=devicePixelRatio||1,w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(!w||!h)return null;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.clearRect(0,0,w,h);return[g,w,h,d,c]}
// 소리가 안 날 때(읽기 모드 포함) 보여줄 계산한 그림: 가운데 도(C4) 한 음의 배음을 필터에 통과시킨 것
const HARM={sine:n=>n===1?1:0,sawtooth:n=>(n%2?1:-1)*2/Math.PI/n,square:n=>n%2?4/Math.PI/n:0,triangle:n=>n%2?(n%4===1?1:-1)*8/Math.PI**2/n/n:0};
function calcIdeal(Q){
 const key=[Q.w1,Q.w2,Q.o2,Q.fine,Q.tune,Q.ft,Q.cut,Q.res].join();if(key===idealKey)return ideal;idealKey=key;
 const f0=261.63,ps=[];
 for(let n=1;n<=60;n++){const a=HARM[Q.w1](n)*.6;if(a)ps.push([f0*n,a])}
 if(Q.o2>.01){const r=2**((Q.tune*100+Q.fine)/1200);for(let n=1;n<=60;n++){const a=HARM[Q.w2](n)*Q.o2;if(a)ps.push([f0*r*n,a])}}
 const fs=new Float32Array(ps.map(p=>Math.min(p[0],22000))),m=new Float32Array(fs.length),p=new Float32Array(fs.length);
 ff.type=Q.ft;ff.frequency.value=fq(Q.cut);ff.Q.value=Q.res;ff.getFrequencyResponse(fs,m,p);
 const parts=ps.filter(x=>x[0]<20000).map((x,i)=>[x[0],x[1]*m[i],p[i]]),W=300,wave=new Float32Array(W);let pk=.001;
 for(let x=0;x<W;x++){const t=x/W*3/f0;let y=0;for(const q of parts)y+=q[1]*Math.sin(2*Math.PI*q[0]*t+q[2]);wave[x]=y;pk=Math.max(pk,Math.abs(y))}
 return ideal={parts,wave,pk:Math.max(pk,.9)};
}
function draw(){
 requestAnimationFrame(draw);if(!COL)colors();const{acc,dim,line,warm,ok}=COL,now=performance.now();
 const lab=(g,d,t)=>{g.fillStyle=dim;g.font=11*d+'px sans-serif';g.fillText(t,6*d,14*d)};
 if(an&&!td){td=new Float32Array(an.fftSize);fd=new Uint8Array(an.frequencyBinCount)}
 if(V.size)lastSound=now;const live=an&&mode!=='read'&&now-lastSound<2500,Q=cur();
 if(an&&live){an.getByteFrequencyData(fd);if(cap){if(now<cap.until){const b=cap.buf;for(let i=0;i<b.length;i++)if(fd[i]>b[i])b[i]=fd[i]}else cap=null}}
 const fx_=(w,f)=>Math.log2(f/40)/9*w; // 주파수 → 가로 위치
 let r=cx('cvS');if(r){const[g,w,h,d]=r;g.strokeStyle=line;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();g.strokeStyle=acc;g.lineWidth=2*d;g.beginPath();
  if(live){an.getFloatTimeDomainData(td);let t=0;for(let i=1;i<2000;i++)if(td[i-1]<0&&td[i]>=0){t=i;break}for(let x=0;x<w;x+=2){const y=h/2-td[t+Math.floor(x/w*1100)]*h*1.6;x?g.lineTo(x,y):g.moveTo(x,y)}}
  else{const I=calcIdeal(Q);for(let x=0;x<w;x+=2){const y=h/2-I.wave[Math.min(299,Math.floor(x/w*300))]/I.pk*h*.38;x?g.lineTo(x,y):g.moveTo(x,y)}}
  g.stroke();lab(g,d,live?'파형':'파형 (계산한 그림)')}
 r=cx('cvF');if(r){const[g,w,h,d,c]=r;
  if(live){const bw=ac.sampleRate/an.fftSize;g.beginPath();g.moveTo(0,h);for(let x=0;x<w;x+=2){const f=40*2**(x/w*9),v=fd[Math.min(fd.length-1,Math.round(f/bw))]/255;g.lineTo(x,h-v*h*.92)}g.lineTo(w,h);g.closePath();g.fillStyle=warm;g.globalAlpha=.75;g.fill();g.globalAlpha=1}
  else{const I=calcIdeal(Q);g.strokeStyle=warm;g.lineWidth=2.5*d;g.beginPath();for(const q of I.parts){const v=Math.max(0,(20*Math.log10(Math.abs(q[1])+1e-6)+54)/54);if(v<=0)continue;const x=fx_(w,q[0]);g.moveTo(x,h);g.lineTo(x,h-v*h*.85)}g.stroke()}
  if(c.dataset.filt){ // 필터 곡선을 스펙트럼 위에 겹쳐서: 선 아래로 내려간 곳의 배음이 깎여요
   let fc=fq(Q.cut);if(live&&LN&&V.size&&!LN.t1)fc=LN.v.f.frequency.value;
   ff.type=Q.ft;ff.frequency.value=fc;ff.Q.value=Q.res;ff.getFrequencyResponse(fr,mg,ph);const y=m=>h*.3-Math.max(-48,Math.min(24,20*Math.log10(m+1e-6)))/48*h*.68;
   g.beginPath();for(let i=0;i<NF;i++){const x=i/(NF-1)*w;i?g.lineTo(x,y(mg[i])):g.moveTo(x,y(mg[i]))}g.strokeStyle=ok;g.lineWidth=2.5*d;g.stroke();g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fillStyle=ok;g.globalAlpha=.12;g.fill();g.globalAlpha=1}
  lab(g,d,c.dataset.filt?'스펙트럼 · 초록 = 필터':live?'스펙트럼 · 저음 → 고음':'스펙트럼 (계산한 그림)')}
 r=cx('cvM');if(r){const[g,w,h,d]=r,bw=ac?ac.sampleRate/an.fftSize:1,path=b=>{g.beginPath();g.moveTo(0,h);for(let x=0;x<w;x+=2){const f=40*2**(x/w*9);g.lineTo(x,h-b[Math.min(b.length-1,Math.round(f/bw))]/255*h*.9)}g.lineTo(w,h)};
  if(CAPS.me){path(CAPS.me);g.fillStyle=acc;g.globalAlpha=.35;g.fill();g.globalAlpha=1}
  if(CAPS.tg){path(CAPS.tg);g.strokeStyle=warm;g.lineWidth=2*d;g.stroke()}
  lab(g,d,CAPS.tg||CAPS.me?'주황 선 = 목표 · 보라 = 내 소리':'두 "듣기" 버튼을 누르면 스펙트럼이 겹쳐 보여요')}
 r=cx('cvE');if(r){const[g,w,h,d]=r,E=P,HOLD=.5,T=E.a+E.d+HOLD+E.r,p=10*d,X=t=>p+t/T*(w-2*p),Y=v=>h-p-v*(h-2*p-10*d),tr=E.a+E.d+HOLD,g0=envAt(E,tr),rel=(g1,t,rr)=>g1*Math.exp(-t/(rr/3+.005));
  g.beginPath();g.moveTo(X(0),Y(0));for(let i=1;i<=120;i++){const t=i/120*T;g.lineTo(X(t),Y(t<tr?envAt(E,t):rel(g0,t-tr,E.r)))}g.strokeStyle=acc;g.lineWidth=2.5*d;g.stroke();g.lineTo(X(T),Y(0));g.lineTo(X(0),Y(0));g.fillStyle=acc;g.globalAlpha=.15;g.fill();g.globalAlpha=1;
  const xr=X(tr);g.setLineDash([4*d,4*d]);g.strokeStyle=dim;g.lineWidth=d;g.beginPath();g.moveTo(xr,p);g.lineTo(xr,h-p);g.stroke();g.setLineDash([]);
  g.fillStyle=dim;g.font=11*d+'px sans-serif';[['A',E.a/2],['D',E.a+E.d/2],['S',E.a+E.d+HOLD/2],['R',tr+E.r/2]].forEach(a=>g.fillText(a[0],X(a[1])-3*d,h-1*d));
  if(LN&&ac&&mode!=='read'){const t=ac.currentTime;let px,py; // 지금 소리가 어디쯤인지 점으로
   if(LN.t1===null){const e=t-LN.t0;px=X(Math.min(e,tr-.02));py=Y(envAt(LN,e))}else{const e=t-LN.t1;if(e<LN.r*1.5){px=X(tr+Math.min(e,E.r));py=Y(rel(LN.g1,e,LN.r))}}
   if(px!==undefined){g.beginPath();g.arc(px,py,6*d,0,7);g.fillStyle=warm;g.fill()}}
  lab(g,d,mode==='read'?'점선 = 건반을 떼는 순간':'점선 = 건반 뗌 · 주황 점 = 지금 소리')}
}
buildKb();document.body.dataset.mode=mode;render(true);draw();menu();
}

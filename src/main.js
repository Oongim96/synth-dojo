import "./style.css";
import {MMH,MME,panel,lcd,g as GES,waves,figSup,figWT,figFM} from "./mm2.js";
import {tryChapters} from "./mm2try.js";
import {assembleHardware} from "./mm2hw.js";

const TRY=tryChapters({panel,lcd,g:GES,figWT,figFM,figSup});
const WORD_AT=4; // 예전 저장 진도 옮기기: 화면 글자 뜻 장이 끼어 있던 자리
MMH.splice(0,MMH.length,...assembleHardware(MMH,TRY[0],TRY[1]));
import {VT} from "./vital.js";
import {GL,figCent,figBeat} from "./glossary.js";
import {TONES} from "./tones.js";
import {CH_READ,SHEET_MM2,SHEET_VT} from "./review.js";
import {SONGS_MM2} from "./songs.js";
import {MMC} from "./custom.js";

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
let ac,master,an,lfo,lfoP,lfoC,dly,dfb,dlv,rvl,nbuf,bnd;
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
 bnd=ac.createConstantSource();bnd.offset.value=0;bnd.start(); // MIDI 건반의 피치 벤드 (센트)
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
function voice(n,key,Q,fixed,vel=1){
 const t=ac.currentTime,hz=440*2**((n-69)/12);
 if(V.has(key))release(key);
 const v={r:Q.r,gl:Q.glide,fixed};v.o1=ac.createOscillator();v.o2=ac.createOscillator();v.ns=ac.createBufferSource();v.ns.buffer=nbuf;v.ns.loop=true;
 v.g1=ac.createGain();v.g2=ac.createGain();v.gn=ac.createGain();v.f=ac.createBiquadFilter();v.a=ac.createGain();v.vg=ac.createGain();v.vg.gain.value=vel;
 v.o1.type=Q.w1;v.o2.type=Q.w2;v.o1.frequency.value=hz;v.o2.frequency.value=hz;v.o2.detune.value=Q.tune*100+Q.fine;
 v.g1.gain.value=.6;v.g2.gain.value=Q.o2;v.gn.gain.value=Q.noise;v.f.type=Q.ft;v.f.Q.value=Q.res;
 v.o1.connect(v.g1).connect(v.f);v.o2.connect(v.g2).connect(v.f);v.ns.connect(v.gn).connect(v.f);v.f.connect(v.a).connect(v.vg).connect(master);
 lfoP.connect(v.o1.detune);lfoP.connect(v.o2.detune);lfoC.connect(v.f.detune);bnd.connect(v.o1.detune);bnd.connect(v.o2.detune);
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
 setTimeout(()=>{try{lfoP.disconnect(v.o1.detune);lfoP.disconnect(v.o2.detune);lfoC.disconnect(v.f.detune);bnd.disconnect(v.o1.detune);bnd.disconnect(v.o2.detune);v.vg.disconnect()}catch(e){}},(r*1.7+.3)*1000);
}
function on(n,key=n,vel=1){
 boot();const Q=cur();
 if(Q.mono){ // 모노: 보이스 하나를 계속 쓰고, 이어 치면 음높이만 옮겨요
  MS=MS.filter(x=>x[0]!==key);MS.push([key,n]);const v=V.get('_m');
  if(v)glideTo(v,n);else voice(n,'_m',Q,!!kbT,vel);return}
 voice(n,key,Q,!!kbT,vel);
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
const C={o2:['OSC 2 음량',0,1,.01,pc],fine:['OSC 2 미세 조율 (올리면 디튠)',0,30,1,v=>'+'+v+' 센트'],noise:['노이즈',0,.5,.01,v=>pc(v*2)],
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
 quiz:s=>{const z=QZ[s.qz||'wave'];return '<div class="row"><button class="pri" data-quiz>문제 듣기</button></div>'+`<div class="row"><span>${z.q}</span>${z.o.map((w,i)=>`<button data-ans="${i}">${w[0]}</button>`).join('')}</div><p id="msg" aria-live="polite"></p>`+`<div class="row"><span>헷갈리면 비교해서 듣기</span>${z.o.map((w,i)=>`<button class="ghost" data-hear="${i}">${w[0]}</button>`).join('')}</div>`},
 osc:()=>viz+seg('w1',WV,'OSC 1')+seg('w2',WV,'OSC 2')+ctl('o2','fine')+seg('tune',[[0,'같은 음'],[12,'+12 한 옥타브 위'],[7,'+7 5도 위'],[-12,'−12 한 옥타브 아래']],'OSC 2 음정')+ctl('noise'),
 filt:()=>vizF+seg('ft',FT,'종류')+ctl('cut','res'),
 env:()=>vizE+pre([['organ','오르간'],['pad','패드'],['pluck','플럭'],['bass','베이스']],'레시피')+ctl('a','d','s','r')+'<p class="note">바꾼 값은 다음에 치는 음부터 들려요. 건반을 길게 눌렀다 떼면서 점이 움직이는 걸 보세요.</p>',
 fenv:()=>vizF+ctl('cut','fenv','fd','res')+'<p class="note">컷오프를 낮추고 양을 올린 뒤 건반을 끊어서 쳐보세요. 칠 때마다 초록 선(필터)이 오른쪽으로 열렸다가 돌아와요.</p>',
 lfo:()=>vizF+seg('lfoT',[['none','연결 안 함'],['pitch','음높이로'],['cut','컷오프로']],'LFO 연결')+seg('lfoW',WV,'LFO 모양')+ctl('lfoR','lfoA','cut','res'),
 fx:()=>ctl('dly','dt','dfb','rev')+seg('mono',[[0,'폴리 (여러 음)'],[1,'모노 (한 음)']],'보이스')+ctl('glide'),
 match:s=>vizM+`<div class="row"><button class="pri" data-demo="${s.tg}">목표 소리 듣기</button><button data-mine>내 소리 듣기</button></div>`
  +`<div class="row"><span>건반으로 칠 소리</span><button data-kbt="" class="on">내 소리</button><button data-kbt="${s.tg}">목표 소리</button></div>`
  +(GD[s.tg]?gdHTML(s.tg):MEND(s.tg)),
 all:()=>seg('w1',WV,'OSC 1')+seg('w2',WV,'OSC 2')+ctl('o2','fine')+seg('tune',[[0,'0'],[12,'+12'],[7,'+7'],[-12,'−12']],'OSC 2 음정')+seg('ft',FT,'필터')+ctl('cut','res','fenv','fd','a','d','s','r')+seg('lfoT',[['none','끔'],['pitch','음높이'],['cut','컷오프']],'LFO')+ctl('lfoR','lfoA','dly','dt','rev')+seg('mono',[[0,'폴리'],[1,'모노']],'보이스')+ctl('glide')
};
// 귀 훈련 문제: 보기마다 [이름, 들려줄 설정]
const QZ={
 wave:{q:'어떤 파형일까요?',o:WV.map(w=>[w[1],{w1:w[0]}])},
 det:{q:'두께가 어떤가요?',o:[['한 겹',{}],['두 겹 (디튠 없음)',{o2:.7}],['두 겹 + 디튠',{o2:.7,fine:12}],['옥타브 겹침',{o2:.7,tune:12}]]},
 cut:{q:'얼마나 밝은가요?',o:[['밝음 (컷오프 높음)',{o2:.7,fine:9,cut:1}],['중간',{o2:.7,fine:9,cut:.58}],['어두움 (컷오프 낮음)',{o2:.7,fine:9,cut:.36}],['뾰옹 (레조넌스)',{o2:.7,fine:9,cut:.5,res:14}]]},
 env:{q:'시작과 끝이 어떤가요?',o:[['바로 나오고 바로 끊김',{a:.005,s:1,r:.05}],['천천히 들어옴 (어택 김)',{a:.5,s:1,r:.1}],['통 하고 사라짐 (서스테인 0)',{a:.003,d:.2,s:0,r:.2}],['떼도 길게 남음 (릴리즈 김)',{a:.005,s:1,r:1.4}]],dur:700},
 mod:{q:'무엇이 움직이나요?',o:[['움직임 없음',{o2:.7,fine:9}],['비브라토 (음높이)',{o2:.7,fine:9,lfoT:'pitch',lfoA:.25,lfoR:5.5}],['와우 (컷오프)',{o2:.7,fine:9,lfoT:'cut',lfoA:.5,lfoR:3,cut:.5,res:6}],['칠 때 밝았다 어두워짐 (필터 엔벨로프)',{o2:.7,fine:9,cut:.35,fenv:.6,fd:.25}]],dur:1400}};
// 맞추기의 끝부분: 전체 채점과 모든 컨트롤
const MEND=tg=>`<div class="row"><button data-judge>채점하고 힌트 보기</button><button class="ghost" data-p="${tg}">정답 설정 불러오기</button></div><p id="msg" aria-live="polite"></p>`+LAB.all();
// 같이 맞추기: 일곱 질문을 한 번에 하나씩, 그 질문에 쓰는 컨트롤만 보여 줘요. [질문, 들어볼 것, 그 질문의 컨트롤]
const GQ=[
 ['파형','거칠고 밝은가, 속이 빈가, 둥근가?',()=>seg('w1',WV,'OSC 1')],
 ['두께','한 줄인가, 출렁이는가, 옥타브가 겹쳤는가?',()=>seg('w2',WV,'OSC 2')+ctl('o2','fine')+seg('tune',[[0,'같은 음'],[12,'+12 한 옥타브 위'],[7,'+7 5도 위'],[-12,'−12 한 옥타브 아래']],'OSC 2 음정')],
 ['밝기','쨍한가, 눌렸는가? 뾰옹거리는가?',()=>seg('ft',FT,'필터')+ctl('cut','res')],
 ['시작과 끝','탁 나오는가, 스으윽 들어오는가? 뚝 끊기는가, 남는가?',()=>ctl('a','d','s','r')],
 ['한 음 안의 변화','칠 때 밝았다가 어두워지는가?',()=>ctl('fenv','fd')],
 ['움직임','떨리는가, 주기적으로 밝아지는가?',()=>seg('lfoT',[['none','연결 안 함'],['pitch','음높이로'],['cut','컷오프로']],'LFO 연결')+ctl('lfoR','lfoA')],
 ['공간','끝난 뒤에 메아리가 들리는가, 울림이 큰가?',()=>ctl('dly','dt','rev')]];
// 목표 소리마다 질문별 안내. t1은 무엇을 왜 그렇게 놓는지까지, t2는 들을 거리만 알려 줘요.
const GD={
 t1:['<b>목표 소리 듣기</b>를 누르고, 아래 OSC 1 파형 네 개를 하나씩 눌러 비교해요. 누를 때마다 내 소리가 나요. 목표는 거칠고 밝아요. 네 개 중 가장 거칠고 밝은 것이 톱니라서 <b>톱니</b>를 골라요. 아직 목표보다 얇게 들리는 게 정상이에요. 두께는 다음 질문에서 맞춰요.',
  '목표는 한 줄이 아니라 여러 대가 같이 내는 것처럼 두껍고, 천천히 출렁여요. 같은 파형 두 개를 살짝 어긋나게 겹친 소리(디튠)예요. 순서대로 해요.<br>① OSC 2 파형은 <b>톱니</b> 그대로 둬요.<br>② <b>OSC 2 음량</b>을 70% 근처까지 올려요. 소리가 두 겹이 돼요.<br>③ <b>미세 조율</b>을 +10 센트 근처로 올려요. 출렁임이 생겨요.<br>④ OSC 2 음정은 <b>같은 음</b>으로 둬요. 목표에서 옥타브 위나 아래 음이 따로 들리지 않으니까요.',
  '목표는 쨍하지만 맨 위의 따가운 부분이 살짝 깎여 있어요. <b>컷오프</b>가 지금은 끝까지 열려 있어요(20 kHz). 조금씩 내리면서 목표와 번갈아 들어요. 6~7 kHz 근처에서 비슷해져요. 뾰옹거리는 소리는 거의 없으니 <b>레조넌스</b>는 2 근처로만 올려요. 필터 종류는 LP 그대로예요.',
  '목표는 탁 하고 바로 나오고, 누르는 동안 거의 그대로이고, 떼면 아주 조금 남아요. 처음 값이 이미 가까워요. <b>어택</b>은 그대로 두고, <b>서스테인</b>을 90% 근처로, <b>릴리즈</b>를 150 ms 근처로 살짝만 옮겨요. 건반을 길게 눌렀다 떼면서 끝이 얼마나 남는지 비교해요.',
  '목표 소리의 밝기가 한 음 안에서 변하는지 들어요. 처음부터 끝까지 같아요. 그래서 <b>필터 엔벨로프 양</b>은 0% 그대로 둬요. 변화가 없으면 안 만지는 것이 답이에요.',
  '목표에는 떨림(비브라토)도, 주기적으로 밝아지는 소리(와우)도 없어요. <b>LFO 연결</b>은 "연결 안 함" 그대로 둬요.',
  '목표 소리가 끝난 뒤에 같은 소리가 작게 한두 번 더 들려요. 메아리, 곧 딜레이예요. <b>딜레이 음량</b>을 35~40% 근처로 올려요. 간격은 처음 값(300 ms)이 맞아요. 방에서 울리는 느낌은 거의 없으니 <b>리버브</b>는 0% 그대로 둬요.'],
 t2:['낮은 음에서 나는 소리예요. 거칠게 갈리는 소리인지, 속이 빈 듯한 "뿌" 소리인지 들어 보세요. 톱니는 아니에요.',
  '아래에 더 낮은 음이 같이 깔려 있는지 들어 보세요. 출렁임은 없어요. OSC 2는 OSC 1과 다른 파형이고, 크기는 OSC 1의 절반쯤이에요.',
  '많이 눌린 어두운 소리예요. 컷오프를 500 Hz 근처까지 내려 보세요. 컷오프 근처가 살짝 도드라지니 레조넌스도 조금 있어요.',
  '바로 나오고, 누르고 있으면 조금 줄어든 채로 이어지고, 떼면 바로 끊겨요. 서스테인과 릴리즈를 봐요.',
  '이번에는 변해요. 칠 때마다 잠깐 밝았다가 금방 어두워져요. 필터 엔벨로프 양을 올리고, 디케이는 짧게 잡아요.',
  '떨림이나 와우가 있는지 들어 보세요. 없으면 그대로 둬요.',
  '메아리나 울림이 있는지 들어 보세요. 베이스는 보통 공간을 거의 안 써요.']};
let gstep=0;
function gdHTML(tg){
 if(gstep>=GQ.length)return `<div class="gd" id="gd"><p class="gdh">일곱 질문을 다 지났어요</p><p>이제 전체를 채점해요. 다른 점이 남아 있으면 일곱 질문 순서대로 가장 먼저 다른 것 하나를 알려 줘요. 아래에는 모든 컨트롤이 다 나와 있어요.</p><div class="row"><button data-gnav="-1">← 이전 질문</button></div></div>`+MEND(tg);
 const q=GQ[gstep];
 return `<div class="gd" id="gd"><p class="gdh">질문 ${gstep+1} / ${GQ.length} · ${q[0]}</p><p class="gdq">${q[1]}</p><p>${GD[tg][gstep]}</p>${q[2]()}<div class="row"><button data-gchk>이 질문만 확인하기</button></div><p id="gmsg" aria-live="polite"></p><div class="row">${gstep?'<button data-gnav="-1">← 이전 질문</button>':''}<button class="pri" data-gnav="1">${gstep===GQ.length-1?'전체 채점으로 →':'다음 질문 →'}</button></div></div>`}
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
const CH_ALL=[
{n:'시작',s:[
 {t:'이렇게 배워요',h:`<p>한 장씩 넘기면서 <b>직접 소리를 바꿔 보는</b> 교재예요. 목표는 두 가지예요.</p><ul><li>신디사이저가 소리를 만드는 원리를 귀와 손으로 익히기</li><li>그 원리로 좋아하는 곡의 음색을 내 신스에서 직접 만들기</li></ul><p>화면 맨 아래 건반을 누르면 이 앱 안의 <b>연습용 신스</b>가 소리를 내요. 건반 위의 <b>− +</b>로 옥타브를 옮기고, <b>음 유지</b>를 켜면 손을 떼도 소리가 계속 나서 슬라이더만 움직이며 들을 수 있어요(같은 건반을 다시 누르면 꺼져요). PC에서는 A W S E D F T G Y H U J K 키로 치고 Z·X로 옥타브를 옮겨요. ← → 키로 장을 넘겨요.</p><p>소리를 낼 수 없는 곳에서는 왼쪽 위 <b>☰ 메뉴</b>에서 <b>복습</b>로 가면 배운 것을 표로 정리한 복습 글을 볼 수 있어요.</p><p class="note">연습용 신스는 구조를 단순하게 줄인 것이라 실제 신스와 음색이 똑같지는 않아요. 원리를 익힌 뒤 각 쪽 아래의 신스별 안내대로 실제 신스에서 다시 해보세요. 진도와 체크는 이 브라우저에 저장돼요.</p>`,c:['건반을 눌러 소리가 나는 걸 확인했다 (안 나면 오른쪽 위 "소리 켜기")','"음 유지"를 켜고 꺼봤다']},
 {t:'신스는 네 칸으로 되어 있어요',k:'오실레이터가 만들고, 필터가 깎고, 앰프가 음량을 정하고, 이펙트가 공간을 입혀요.',h:flow+`<p>재료를 만들고(오실레이터) → 필요 없는 부분을 깎고(필터) → 음량을 정하고(앰프) → 공간을 입혀요(이펙트). 조각가가 돌덩이를 깎는 것과 비슷해서 <b>감산 합성</b>이라고 불러요.</p><p>여기에 <b>엔벨로프</b>(시간에 따른 변화)와 <b>LFO</b>(주기적인 흔들림)가 노브를 대신 움직여 줘요. 앞으로 한 칸씩 배워요.</p>`,lab:'scope',
  m:`${panel({OSC:'',FILTER:'',ENV:'',FX:''})}<ul><li>섹션 버튼 순서가 신호 순서와 거의 같아요: OSC(길게 누르면 MIXER) → FILTER → ENV → … → FX.</li><li>화면은 2줄 16글자예요. 위 줄에 이름 4개, 아래 줄에 값 4개가 나오고 <b>엔코더 1~4</b>가 왼쪽부터 그 값을 바꿔요.</li></ul>`,
  v:VT[0]},
 {dev:1,t:'본체 기본 조작',h:`<p>MM2는 화면이 작아서, 처음에 <b>불러오기·저장·초기화·내장 키보드</b> 네 가지만 손에 익히면 나머지가 쉬워요.</p>`,
  m:`${panel({A:'',YES:'',NO:'',FX:''})}<ul><li><b>소리 내기:</b> A+B/Yes를 탭하면 OSC~FX 버튼 7개가 건반이 돼요. 엔코더 1~4로 루트 음·스케일·코드·옥타브를 바꿔요. Alt/No를 탭하면 편집 화면을 그대로 둔 채 건반이 돼요.</li><li><b>프리셋 불러오기:</b> A를 <span class="ges d">두 번 탭</span> → 엔코더 4로 한 칸씩(엔코더 3은 10칸씩, 엔코더 1은 분류) → Yes 확정, No 되돌리기.</li><li><b>초기화:</b> FX를 <span class="ges h">길게</span> → UTILITY의 U01 → Yes를 <span class="ges h">길게</span>. 저장 안 한 편집은 사라져요.</li><li><b>저장:</b> A를 <span class="ges h">길게</span> → 엔코더 1 글자 위치, 2 글자, 3 무작위 이름, 4 저장할 칸 → Yes. 고른 칸은 덮어써져요.</li><li><b>섹션 버튼:</b> 탭 = 흰 글씨 화면(다시 탭하면 다음 쪽), 길게 = 주황 글씨 메뉴.</li><li><b>주황 메뉴:</b> OSC → MIXER, ENV → VOICE, LFO → PROGRAM, MATRIX → COMBI, ARP → SYSTEM, FX → UTILITY</li></ul><p class="note">공식 매뉴얼 v3.1.1 기준이에요. 버튼 하나하나를 그림으로 배우려면 <b>본체</b> 안내를 보세요.</p>`,
  c:['내장 키보드로 소리를 냈다','프리셋을 불러오고 Yes/No로 골라봤다','초기화하고 빈 칸에 저장해봤다']}
]},
{n:'소리와 파형',f:['osc'],s:[
 {t:'음높이는 진동수예요',k:'빨리 떨리면 높은 음이에요. 한 옥타브 위는 진동수 2배.',h:`<p>소리는 공기의 떨림이에요. 1초에 몇 번 떨리는지(<b>진동수</b>)가 <b>음높이</b>를 정하고, 얼마나 크게 떨리는지가 <b>음량</b>을 정해요. 진동수의 단위는 <b>Hz</b>(헤르츠)예요. 440Hz는 1초에 440번 떨린다는 뜻이에요.</p><p><b>옥타브</b>는 "도"에서 다음 높은 "도"까지의 거리예요. 한 옥타브 올라가면 진동수가 정확히 2배가 돼요.</p><p>아래 그림 두 개 중 위쪽은 <b>파형</b>(공기가 떨리는 모양)이고, 아래쪽은 <b>스펙트럼</b>(어떤 높이의 소리가 얼마나 들어 있는지 보여주는 그림. 오른쪽일수록 높은 소리)이에요.</p><p>낮은 음과 높은 음을 번갈아 쳐보세요. 높은 음일수록 파형이 촘촘해지고, 스펙트럼의 봉우리가 오른쪽으로 옮겨가요.</p><details class="tmi"><summary>TMI 팁 · 옥타브는 왜 하필 2배일까?</summary><p>순서가 반대예요. "2배 관계인 두 음"이 워낙 특별하게 들려서, 그 거리에 옥타브라는 이름을 붙인 거예요.</p><ul><li>악기 소리에는 기본 음 위에 2배, 3배, 4배… 높이의 <b>배음</b>이 같이 들어 있어요(이 장 세 번째 쪽에서 배워요). 200Hz 음의 배음은 400, 600, 800…이고 400Hz 음의 배음은 400, 800, 1200…이에요. 위 음의 성분이 <b>전부 아래 음 안에 이미 들어 있어요.</b> 그래서 둘을 같이 쳐도 거의 한 음처럼 섞이고, "같은 음인데 높이만 다르다"고 느껴요.</li><li>이 2:1 관계는 사람 귀에 가장 잘 어울리게 들려서, 세계 거의 모든 음악 문화가 기준으로 써요.</li><li>요즘 건반은 이 2배 구간을 <b>똑같은 비율 12칸</b>(반음)으로 나눠요. 한 칸 올라갈 때마다 진동수가 약 1.0595배(2의 12제곱근)가 되고, 12칸을 올라가면 정확히 2배가 돼요. 이 방식을 12평균율이라고 해요.</li></ul></details>`,lab:'scope',p:{w1:'sine'},c:['한 옥타브 위를 치면 파형 간격이 절반이 되는 걸 봤다']},
 {t:'파형이 음색을 정해요',k:'음높이가 같아도 파형이 다르면 음색이 달라요. 톱니가 가장 밝아요.',h:`<p>같은 음이어도 파형이 다르면 다른 악기처럼 들려요. 네 가지를 바꿔가며 같은 음을 쳐보세요.</p>${waves}<ul><li><b>사인:</b> 맑고 순함. 휘파람</li><li><b>삼각:</b> 부드럽고 살짝 피리 같음</li><li><b>사각:</b> 속이 빈 듯함. 레트로 게임</li><li><b>톱니:</b> 가장 밝고 거침. 신스 리드(멜로디를 치는 음색)와 패드(길게 깔아 주는 음색)의 기본 재료</li></ul>`,lab:'wave',
  m:`${panel({FX:'1 길게',YES:'2 길게',OSC:'3 탭',E1:'4 파형'},'누르는 순서: 초기화한 뒤 OSC 화면에서 엔코더 1')}${lcd('OSC1 shp coa fin','Saw   52  +0  -5',['알고리즘','shp 모양','coa 반음','fin 센트'])}<ol><li>초기화(FX 길게 → U01 → Yes 길게) 후 <b>OSC</b>를 탭해 OSC1 화면을 열어요.</li><li>엔코더 1로 알고리즘을 Sine → TrSw(shp 0이면 삼각) → Squr → Saw로 바꿔요.</li><li>줄임말: Squr 사각, Saw 톱니, Sup1·2 슈퍼소, SwHs·SqHs 싱크, fmSi·fmTr·fmSw·fmSq FM(OSC1만), WT01~WT48 웨이브테이블(OSC2·3만)</li></ol>`,
  v:VT[1],
  c:['눈 감고 들어도 사인과 톱니를 구분할 수 있다']},
 {t:'음색의 정체는 배음이에요',k:'배음이 많으면 밝고 거칠고, 적으면 맑고 순해요.',h:`<p>스펙트럼을 보면서 파형을 바꿔보세요. 사인은 봉우리가 <b>하나</b>뿐이에요. 톱니는 오른쪽으로 갈수록 작아지는 봉우리가 <b>줄줄이</b> 서 있어요. 이 추가 봉우리들이 <b>배음</b>이에요.</p><p>배음이 많을수록 밝고 거칠게 들려요. 사각은 봉우리가 하나씩 건너뛰어요(홀수 배음만). 그래서 속이 빈 느낌이 나요.</p><p>톱니가 재료로 가장 많이 쓰이는 이유는 배음이 전부 있어서, 다음 장의 필터로 깎을 게 많기 때문이에요.</p>`,lab:'wave',c:['사각파 스펙트럼에서 봉우리가 건너뛰는 걸 봤다','"음색은 배음의 구성"을 내 말로 설명할 수 있다']},
 {t:'귀로 맞혀보기',h:`<p>화면을 보지 않고 소리만으로 파형을 맞혀보세요. 세 번 연속 맞히면 아래 확인 칸이 자동으로 체크돼요.</p>`,lab:'quiz',c:['세 번 연속 맞혔다']},
 {t:'1장 복습',h:`<p>이 장에서 배운 것을 카드로 훑어보고, 문제로 확인해요. 소리 없이 풀 수 있어요.</p>`,sum:1,rq:[{q:'한 옥타브 위의 음은 진동수가 어떻게 되나요?',o:['2배','1.5배','10배'],a:0,w:'옥타브는 진동수 2배예요. 5도 위가 약 1.5배예요.'},{q:'배음이 가장 많아서 필터로 깎을 재료가 많은 파형은?',o:['사인','삼각','톱니'],a:2,w:'톱니는 모든 배음이 다 있어요. 사인은 배음이 없어요.'},{q:'사각파가 속이 빈 듯 들리는 이유는?',o:['음량이 작아서','홀수 배음만 있어서','진동수가 낮아서'],a:1,w:'사각파는 짝수 배음이 빠져 있어요.'}],c:['복습 문제를 모두 맞혔다']}
]},
{n:'오실레이터',f:['osc'],s:[
 {t:'오실레이터: 소리가 처음 만들어지는 곳',k:'오실레이터(OSC)는 파형을 만들어내는 부품이에요. 여러 개를 겹쳐 쓰고, 음높이는 반음과 센트로 맞춰요. 센트 단위로 옮기는 노브가 미세 조율, 그걸로 일부러 어긋나게 하는 게 디튠이에요.',h:`<p><b>오실레이터</b>(oscillator, 줄여서 <b>OSC</b>)는 1장에서 본 파형을 실제로 만들어내는 부품이에요. 신스 소리는 전부 여기서 출발해요.</p><ul><li>신스에는 오실레이터가 보통 2~3개 있고 <b>OSC 1, OSC 2</b>처럼 번호로 불러요. 이 앱의 연습용 신스는 2개예요.</li><li>각 오실레이터는 <b>파형</b>, <b>음량</b>(얼마나 섞을지), <b>음높이</b>(건반 음에서 얼마나 옮길지)를 따로 정해요.</li><li>지금까지는 OSC 1만 울렸어요. 이 장에서는 OSC 2를 같이 울려서 소리를 두껍게 만들어요.</li></ul><p>오실레이터의 음높이를 옮길 때 쓰는 단위가 두 가지 있어요.</p>${figCent}<ul><li><b>반음</b>: 건반에서 바로 옆 건반(검은 건반 포함)까지의 거리예요. 12칸이면 한 옥타브예요. "+12"는 한 옥타브 위, "+7"은 5도 위라는 뜻이에요.</li><li><b>센트</b>: 반음 한 칸을 100으로 나눈 아주 작은 단위예요. "+10센트"는 옆 건반 쪽으로 10분의 1만큼만 높인다는 뜻이에요. 따로 들으면 같은 음으로 들릴 만큼 작아요.</li><li>센트 단위로 조금만 바꾸는 조절을 <b>미세 조율</b>(fine tune)이라고 해요. 신스에는 보통 <b>FINE</b>이라고 적혀 있어요. 반음 단위로 크게 옮기는 조절은 <b>COARSE</b>나 SEMI라고 적혀 있어요.</li></ul><div class="defs"><p><b>미세 조율</b>(파인 튠, fine tune)과 <b>디튠</b>(detune)은 한 쌍이에요.</p><ul><li><b>미세 조율 = 노브 이름.</b> 음높이를 센트 단위로 조금만 옮기는 조절 장치예요.</li><li><b>디튠 = 그 노브로 하는 일.</b> tune(조율)에 "벗어나게"라는 뜻의 de-가 붙은 말로, 같은 음을 내는 두 오실레이터 중 하나를 <b>일부러 살짝 어긋나게</b> 만드는 것, 그리고 그렇게 어긋난 상태를 말해요.</li><li>그래서 "디튠해라" = "OSC 2의 미세 조율 노브를 0에서 조금 올려라"예요. "디튠 +10" = "10센트 어긋나게".</li></ul></div><p>왜 일부러 어긋나게 하는지는 다음 쪽에서 소리로 확인해요. 이 쪽에서는 아래 미세 조율 슬라이더는 0에 두세요.</p><p><b>해보기:</b> 건반을 누른 채 아래 "OSC 2 음량"을 0에서 올렸다 내렸다 해보세요. 같은 톱니가 하나 더 겹쳐서 그냥 커지기만 해요. 두꺼워지지는 않아요. 다음 쪽에서 그 이유와 해결법을 배워요.</p>`,lab:'osc',p:{o2:0,fine:0},
  m:`${panel({OSC:'탭 / 길게',E1:'파형',E2:'shp',E3:'coa',E4:'fin'},'OSC 탭 = 오실레이터 화면, 길게 = MIXER')}${lcd('OSC1 shp coa fin','Saw   52  +0  -5',['알고리즘','shp 모양','coa 반음','fin 센트'],'왼쪽 위 글자가 지금 보고 있는 오실레이터예요')}<ul><li><b>OSC</b> 버튼을 탭할 때마다 OSC1 → OSC2 → OSC3 화면으로 넘어가요. 화면 왼쪽 위에 지금 어느 오실레이터인지 나와요.</li><li>화면의 네 칸은 알고리즘(파형 종류), shp(모양), <b>coa</b>(반음), <b>fin</b>(센트)예요.</li><li>각 오실레이터의 음량은 OSC를 <span class="ges h">길게</span> 눌러 나오는 MIXER에서 정해요.</li></ul>`,
  c:['오실레이터, 반음, 센트가 무엇인지 말할 수 있다']},
 {t:'두 개를 살짝 어긋나게: 디튠',k:'디튠은 같은 음 두 개 중 하나를 몇 센트만 어긋나게 하는 거예요. 같이 울리면 출렁이면서 두꺼워져요.',h:`<p><b>디튠이 뭔가요?</b> 같은 음을 내는 오실레이터 두 개 중 하나의 음높이를 <b>일부러 몇 센트만 어긋나게</b> 하는 거예요. 영어 detune은 tune(조율) 앞에 "벗어나게"라는 뜻의 de-가 붙은 말이에요.</p><p><b>어떻게 하나요?</b> 앞 쪽에서 본 <b>미세 조율</b>(파인 튠) 노브로 해요. 미세 조율은 노브 이름이고, 디튠은 그 노브를 0에서 조금 돌려서 만든 "어긋남"이에요. 미세 조율이 0이면 디튠이 없는 것이고, +10이면 10센트 디튠된 거예요. 센트는 반음의 100분의 1이에요.</p><p>+10센트 어긋난 소리는 혼자 들으면 원래 음과 구별이 안 돼요. 그런데 <b>둘을 같이 울리면</b> 이야기가 달라져요.</p>${figBeat}<p>조금 높은 쪽은 파형이 조금 더 촘촘해요. 그래서 두 파형은 딱 맞았다가, 서서히 엇갈렸다가, 다시 맞기를 되풀이해요. 맞을 때는 소리가 커지고 엇갈릴 때는 작아져서 "우웅 우웅" 하고 출렁여요. 이 출렁임을 <b>맥놀이</b>라고 해요. 귀는 이걸 "여러 악기가 같이 연주하는 두꺼운 소리"로 느껴요. 합창단이 완벽하게 같은 음을 못 내서 오히려 풍성하게 들리는 것과 같은 원리예요.</p><ul><li>조금 어긋나면(+5센트) 느리게 출렁여요.</li><li>많이 어긋나면(+15센트) 빠르게 출렁이고 더 두꺼워져요.</li><li>너무 많이(+30센트 이상) 어긋나면 음이 틀린 것처럼 들려요.</li></ul><p><b>해보기:</b></p><ol><li>아래 "OSC 2 음량"이 올라가 있는지 봐요. 두 개가 같이 울려야 해요.</li><li>"OSC 2 미세 조율" 슬라이더를 <b>0</b>에 두고(디튠 없음) 건반을 길게 눌러요. 그냥 커진 톱니예요.</li><li>미세 조율을 <b>+5</b>로 올려요(5센트 디튠). 느리게 "우우웅" 출렁여요.</li><li><b>+15</b>로 올려요. 출렁임이 빨라지고 두꺼워져요. 신스 리드가 두껍게 들리는 가장 흔한 비결이에요.</li></ol>`,lab:'osc',p:{o2:.7},
  m:`${panel({OSC:'탭 → 길게',E2:'mx2',E4:'fin'},'OSC2 화면에서는 엔코더 4가 fin, MIXER에서는 엔코더 2가 mx2')}<ol><li><b>OSC</b>를 다시 탭해 OSC2 화면으로 가서 Saw를 골라요.</li><li><b>OSC를 <span class="ges h">길게</span></b> 눌러 MIXER를 열고 mx2(OSC2 음량)를 올려요. 0이면 소리가 안 나요.</li><li>OSC2 화면의 <b>fin</b>(엔코더 4)을 +5 ~ +15로 올려요.</li></ol>${lcd('MIX1 mx2 mx3 nze',' 84   65   0   0',['OSC1 음량','OSC2 음량','OSC3 음량','노이즈'])}`,
  v:VT[2],
  c:['디튠을 올릴수록 출렁임이 빨라지는 걸 들었다']},
 {t:'음정을 쌓기',k:'+12는 밝은 두께, +7은 힘, −12는 무게를 더해요.',h:`<p>OSC 2를 <b>한 옥타브 위(+12)</b>로 올리면 밝고 오르간 같은 두께가, <b>5도 위(+7)</b>면 파워코드 같은 힘이, <b>한 옥타브 아래(−12)</b>면 묵직함이 생겨요. 하나씩 눌러 비교해보세요.</p>`,lab:'osc',p:{o2:.7,fine:0},
  m:`${panel({OSC:'탭',E3:'coa'})}${lcd('OSC2 shp coa fin','Saw   52 +12  +0',['','','coa 반음 ±24','fin 센트 ±25'],'coa를 +12로 올린 모습 (다른 값은 예시)')}<ul><li>OSC2(또는 OSC3) 화면의 <b>coa</b>(엔코더 3)를 +12, +7, −12로 바꿔요. coa는 반음 단위(±24), fin은 센트 단위(±25)예요.</li></ul>`,
  v:VT[3],c:['+12, +7, −12의 차이를 말로 설명할 수 있다']},
 {t:'노이즈와 과제',h:`<p>노이즈를 조금 섞으면 "쉬익" 하는 숨소리가 더해져요. 플루트나 타악기 느낌을 낼 때 써요.</p><p><b>과제:</b> 톱니 2개 + 디튠 9 정도로 두꺼운 리드 재료를 만들어 두세요. 다음 장부터 이 소리를 깎아요.</p>`,lab:'osc',
  m:`${panel({OSC:'길게',E4:'nze',NO:'누른 채 = DRIVE',A:'길게 = 저장'})}${lcd('MIX1 mx2 mx3 nze',' 84   65   0  25',['','','','nze 노이즈'],'MIXER 화면')}${lcd('         drv mix','          32  +3',['','','drv 드라이브','mix 출력'],'MIXER에서 Alt를 누르고 있는 동안')}<ul><li>MIXER(OSC 길게)에서 nze(노이즈)를 올려요.</li><li>MIXER에서 <span class="ges a">Alt 누른 채</span> DRIVE 화면이 보여요. drv를 올리면 소리가 거칠고 두꺼워져요.</li><li>마음에 들면 A를 길게 눌러 <b>W2FAT</b>으로 저장해요.</li></ul>`,
  v:VT[4],c:['두꺼운 톱니 리드 재료를 만들었다']},
 {t:'귀로 맞혀보기: 두께',h:`<p>오실레이터가 한 개인지, 두 개가 겹쳤는지, 디튠이 있는지, 옥타브가 겹쳤는지 소리로 맞혀보세요. 출렁임이 들리면 디튠이에요. 세 번 연속 맞히면 아래 확인 칸이 자동으로 체크돼요.</p>`,lab:'quiz',qz:'det',c:['세 번 연속 맞혔다']},
 {t:'재료 더하기 1 · 슈퍼소',k:'슈퍼소는 디튠된 톱니 여러 개를 오실레이터 하나로 내는 소리예요.',h:`${figSup}<p>앞에서 톱니 두 개를 어긋나게 해서 두께를 만들었죠. <b>슈퍼소</b>(supersaw)는 그 일을 오실레이터 하나가 해주는 기능이에요. 톱니 여러 개를 조금씩 어긋나게 한꺼번에 내요. 신스에 따라 Supersaw, Unison 같은 이름으로 들어 있어요. 오실레이터 여러 개에 모두 걸면 아주 넓고 두꺼운 리드와 패드가 돼요.</p><p>이 앱의 연습용 신스에는 슈퍼소가 없어요. 톱니 2개 + 디튠으로 원리만 익히고, 소리는 실제 신스에서 확인하세요.</p>`,m:`${panel({OSC:'탭',E1:'Sup1·Sup2',E2:'shp'})}${lcd('OSC1 shp coa fin','Sup1  64  +0  +0',['알고리즘 Sup1','shp','',''],'값은 예시')}<ul><li>OSC 화면에서 엔코더 1로 <b>Sup1</b> 또는 <b>Sup2</b>를 골라요.</li><li><b>shp</b>(엔코더 2)를 돌리면서 두께가 어떻게 변하는지 들어보세요.</li><li>더 넓히려면 VOICE(ENV 길게) V01의 유니즌, V03의 디튠도 써볼 수 있어요. 유니즌을 올리면 동시에 낼 수 있는 음 수가 줄어요.</li></ul><p class="note">shp가 슈퍼소에서 정확히 무엇을 바꾸는지는 매뉴얼에 설명이 없어서 귀로 확인해야 해요.</p>`,v:VT[5],c:['슈퍼소가 디튠과 어떻게 이어지는지 설명할 수 있다']},
 {t:'재료 더하기 2 · 웨이브테이블',k:'웨이브테이블은 파형 조각 묶음이에요. 읽는 위치를 옮기면 음색이 변해요.',h:`${figWT}<p>기본 파형은 모양이 고정돼 있지만, <b>웨이브테이블</b>은 서로 다른 파형 조각이 줄지어 있는 묶음이에요. 읽는 위치를 옮기면 음색이 연속으로 변해요. 위치를 LFO나 엔벨로프로 움직이면 필터 없이도 살아 움직이는 소리가 돼요.</p>`,m:`${panel({OSC:'탭해서 OSC2',E1:'WT01~WT48',E2:'shp 위치'})}${lcd('OSC2 shp coa fin','WT05  40  +0  +0',['WT 번호','shp 읽는 위치','',''],'값은 예시')}<ul><li><b>OSC2와 OSC3에서만</b> 고를 수 있어요. 엔코더 1로 <b>WT01~WT48</b>을 골라요. 고르는 순간 화면에 이름이 잠깐 보여요.</li><li><b>shp</b>가 읽는 위치예요. 건반을 누른 채 천천히 돌려보세요.</li><li>움직이게 하려면 매트릭스에서 lfo1 → <b>shp2</b>(OSC2의 shp)로 연결해요.</li><li>MIXER에서 mx2를 올리고 MIX1을 내리면 웨이브테이블만 들을 수 있어요.</li></ul>`,v:VT[6],c:['웨이브테이블이 기본 파형과 무엇이 다른지 설명할 수 있다']},
 {t:'재료 더하기 3 · FM',k:'FM은 한 오실레이터가 다른 오실레이터의 음높이를 아주 빠르게 흔들어 금속성 배음을 만들어요.',h:`${figFM}<p>음높이를 느리게 흔들면 가늘게 떨리는 소리(비브라토)가 돼요. 5장 LFO에서 직접 해봐요. 그 흔드는 속도가 귀에 들리는 음높이만큼 빨라지면, 떨림이 아니라 <b>새로운 배음</b>으로 들려요. 종소리, 일렉트릭 피아노, 금속성 베이스가 이렇게 만들어져요.</p><p>필터가 배음을 깎는 방법이라면, FM은 배음을 <b>더하는</b> 방법이에요.</p>`,m:`${panel({OSC:'탭',E1:'fmSi…',E2:'shp = FM 양'})}${lcd('OSC1 shp coa fin','fmSi  30  +0  +0',['FM 알고리즘','shp FM 양','',''],'OSC1 화면 (값은 예시). 흔드는 쪽인 OSC3의 coa는 OSC3 화면에서 바꿔요.')}<ul><li><b>OSC1에서만</b> fmSi, fmTr, fmSw, fmSq를 고를 수 있어요.</li><li>이때 OSC1의 <b>shp</b>가 OSC3에서 오는 FM 양이에요. 0에서 천천히 올려보세요.</li><li>OSC3의 <b>coa</b>를 +12, +19, +24로 바꾸면 배음 구성이 달라져요.</li><li>OSC3 소리 자체는 MIXER에서 mx3을 0으로 두면 안 들려요. 흔드는 역할만 해요.</li><li>칠 때마다 같은 소리가 나게 하려면 VOICE V07의 Phase Reset을 켜요.</li></ul>`,v:VT[7],c:['FM이 필터와 반대로 배음을 더하는 방법이라는 걸 설명할 수 있다']},
 {t:'2장 복습',h:`<p>이 장에서 배운 것을 카드로 훑어보고, 문제로 확인해요. 소리 없이 풀 수 있어요.</p>`,sum:1,rq:[{q:'톱니 두 개를 몇 센트 어긋나게 하면 생기는 것은?',o:['소리가 작아진다','출렁이며 두꺼워진다','한 옥타브 올라간다'],a:1,w:'미세한 음정 차이가 출렁임(맥놀이)을 만들고, 그게 두께로 들려요.'},{q:'OSC 2를 +12로 올리면?',o:['5도 위가 겹친다','한 옥타브 위가 겹친다','디튠이 커진다'],a:1,w:'+12 반음이 한 옥타브예요. +7이 5도예요.'},{q:'필터가 배음을 깎는다면, FM은?',o:['배음을 더한다','음량을 줄인다','음을 한 옥타브 올린다'],a:0,w:'FM은 음높이를 아주 빠르게 흔들어 없던 배음을 만들어요.'}],c:['복습 문제를 모두 맞혔다']}
]},
{n:'필터',f:['filt'],s:[
 {t:'컷오프: 밝기 노브',k:'컷오프를 내리면 고음 배음이 깎여서 어두워져요.',h:`<p>필터는 배음을 <b>깎는</b> 장치예요. 건반을 누른 채 <b>컷오프를 천천히 내려보세요.</b> 초록 선(필터)이 왼쪽으로 오면서 스펙트럼의 오른쪽(고음 배음)이 사라지고 소리가 어둡고 둥글어져요.</p><p>신스에서 가장 많이 만지는 노브예요. 초록 선보다 오른쪽에 있는 배음이 깎여요.</p>`,lab:'filt',p:{o2:.7,fine:9},
  m:`${panel({F:'컷오프',FILTER:'탭'},'컷오프는 왼쪽 위 노브 F')}${lcd('FLTR cut res env','LP2  100  32 +12',['종류','cut 컷오프','res 레조넌스','env ENV2 양'])}<ul><li><b>노브 F</b>가 컷오프예요. 어느 화면에서든 바로 돌릴 수 있어요.</li><li><b>FILTER</b>를 탭하면 종류(LP1~LP4, HP2, BP2, Not, Pha)와 cut·res·env가 나와요.</li></ul>`,
  v:VT[8],c:['컷오프를 내리면 왜 어두워지는지 "배음"으로 설명할 수 있다']},
 {t:'레조넌스: 컷오프 근처를 볼록하게',k:'레조넌스는 컷오프 주변만 강조해요. 컷오프를 움직이면 "와우"가 돼요.',h:`<p>컷오프를 중간에 두고 <b>레조넌스를 올려보세요.</b> 초록 선의 꺾이는 자리가 뾰족하게 솟아요. 그 상태에서 컷오프를 왔다 갔다 하면 "우와와" 하는 신스 특유의 소리가 나요.</p><p class="note">레조넌스를 많이 올리면 소리가 갑자기 커질 수 있어요. 기기 볼륨을 조금 낮춰두세요.</p>`,lab:'filt',p:{o2:.7,fine:9,cut:.5},
  m:`${panel({F:'컷오프',Q:'레조넌스',FILTER:'한 번 더 탭'})}${lcd('FLTR     kbd fm3','MM2       34  15',['응답 MM2/VNT','','kbd 키 트래킹','fm3 OSC3 FM'],'FILTER를 한 번 더 탭하면 나오는 보조 화면')}<ul><li><b>노브 Q</b>가 레조넌스예요. 한 손으로 건반, 다른 손으로 F와 Q를 돌려보세요.</li><li>FILTER를 한 번 더 탭하면 보조 화면이에요. 응답을 MM2 ↔ VNT로 바꾸면 레조넌스를 올렸을 때의 성격이 달라져요.</li></ul>`,
  v:VT[9],c:['손으로 "와우" 소리를 만들어봤다']},
 {t:'필터 종류',k:'LP는 고음을, HP는 저음을 깎고, BP는 가운데만 남겨요.',h:`<ul><li><b>LP 로우패스:</b> 고음을 깎아요. 거의 모든 리드·베이스·패드에 써요.</li><li><b>HP 하이패스:</b> 저음을 깎아요. 얇은 소리, 다른 악기와 저음이 겹칠 때</li><li><b>BP 밴드패스:</b> 컷오프 근처만 남겨요. 전화기 같은 소리</li></ul><p>종류를 바꿔가며 같은 컷오프 위치에서 들어보세요.</p>`,lab:'filt',p:{o2:.7,fine:9,cut:.5,res:3},
  m:`${panel({FILTER:'탭',E1:'종류'})}${lcd('FLTR cut res env','LP4  100  32 +12',['종류 LP1~LP4, HP2, BP2, Not, Pha','','',''],'엔코더 1로 종류를 바꿔요')}<ul><li>LP 뒤 숫자(1~4)는 기울기예요. LP4가 가장 가파르게 깎아요.</li><li>FILTER 보조 화면의 <b>kbd</b>가 키 트래킹이에요. 높은 음일수록 컷오프도 같이 올라가게 해요.</li></ul>`,
  v:VT[10],
  c:['LP와 HP를 소리로 구분할 수 있다','과제: LP + 낮은 컷오프로 둥근 베이스를 만들었다']},
 {t:'귀로 맞혀보기: 밝기',h:`<p>같은 재료인데 필터 설정만 달라요. 밝은지, 어두운지, 레조넌스가 걸렸는지 맞혀보세요. 세 번 연속 맞히면 아래 확인 칸이 자동으로 체크돼요.</p>`,lab:'quiz',qz:'cut',c:['세 번 연속 맞혔다']},
 {t:'3장 복습',h:`<p>이 장에서 배운 것을 카드로 훑어보고, 문제로 확인해요. 소리 없이 풀 수 있어요.</p>`,sum:1,rq:[{q:'컷오프를 내리면 소리가 어두워지는 이유는?',o:['음량이 줄어서','고음 배음이 깎여서','음높이가 내려가서'],a:1,w:'로우패스 필터는 컷오프보다 높은 배음을 깎아요. 음높이는 그대로예요.'},{q:'레조넌스가 하는 일은?',o:['컷오프 근처를 강조한다','저음을 키운다','소리를 길게 만든다'],a:0,w:'컷오프 주변만 볼록하게 솟아요.'},{q:'왼손 파트가 베이스 기타와 부딪힐 때 쓸 만한 필터는?',o:['LP','HP','필터 없음'],a:1,w:'하이패스로 저음을 덜어내면 자리가 생겨요.'}],c:['복습 문제를 모두 맞혔다']}
]},
{n:'엔벨로프',f:['amp','env'],s:[
 {t:'ADSR: 시간에 따른 모양',k:'A·D·R은 시간, S만 높이예요.',h:`<p>엔벨로프는 건반을 누른 순간부터 뗀 뒤까지 값이 어떻게 변할지 정해요.</p><ul><li><b>A 어택:</b> 최대치까지 올라가는 시간</li><li><b>D 디케이:</b> 서스테인 높이까지 내려오는 시간</li><li><b>S 서스테인:</b> 누르고 있는 동안 머무는 <b>높이</b> (시간이 아니에요)</li><li><b>R 릴리즈:</b> 뗀 뒤 사라지는 시간</li></ul><p>서스테인을 0으로 내리고 건반을 꾹 눌러보세요. 누르고 있어도 소리가 사라져요.</p>`,lab:'env',
  m:`${panel({ENV:'탭',E1:'A',E2:'D',E3:'S',E4:'R'})}${lcd('ADSR1       ENV1','  0   64 127   5',['A 어택','D 디케이','S 서스테인','R 릴리즈'],'화면 글자 배치는 예시')}<ul><li><b>ENV</b> 버튼 → 엔코더 1~4가 A·D·S·R(각 0~127)이에요.</li><li>ENV1 = 음량, ENV2 = 필터, ENV3 = 매트릭스에서 자유롭게 연결.</li></ul>`,
  v:VT[11],c:['서스테인이 "시간"이 아니라 "높이"라는 걸 확인했다']},
 {t:'같은 재료로 네 가지 소리',k:'재료가 같아도 ADSR만 바꾸면 오르간도 패드도 플럭도 돼요.',h:`<p>레시피 버튼을 눌러 같은 톱니파가 어떻게 달라지는지 들어보세요. 그다음 슬라이더를 직접 움직여 내 버전을 만들어요.</p><ul><li><b>오르간:</b> 바로 나오고 바로 끊김</li><li><b>패드:</b> 천천히 들어와 길게 남음</li><li><b>플럭:</b> "통" 하고 튀고 사라짐 (서스테인 0)</li><li><b>베이스:</b> 바로 나오고 짧게 끊김</li></ul>`,lab:'env',
  m:`${lcd('ADSR1       ENV1',' 80   70 100  80',['A 80','D 70','S 100','R 80'],'패드 값을 넣은 모습 (화면 글자 배치는 예시)')}${lcd('ADSR1       ENV1','  0   40   0  30',['A 0','D 40','S 0','R 30'],'플럭 값을 넣은 모습')}${panel({ENV:'탭',A:'길게 = 저장'})}<ul><li>출발 값(A/D/S/R): 오르간 0/64/127/5, 패드 80/70/100/80, 플럭 0/40/0/30, 베이스 0/50/80/10</li><li>각각 W4ORGAN, W4PAD, W4PLUCK, W4BASS로 저장해요.</li></ul>`,
  v:VT[12],c:['패드와 플럭의 차이를 ADSR로 설명할 수 있다']},
 {t:'필터에도 엔벨로프를',k:'엔벨로프를 컷오프에 걸면 한 음 안에서 밝기가 변해요. 양이 0이면 아무 일도 없어요.',h:`<p>컷오프를 낮추고 <b>필터 엔벨로프 양</b>을 올리면, 칠 때마다 필터가 "뽀옹" 하고 열렸다 닫혀요. 플럭과 신스 베이스의 핵심이에요.</p><p>양을 0으로 돌리면 디케이를 아무리 바꿔도 변화가 없어요. <b>엔벨로프는 "양"이 있어야 들려요.</b></p>`,lab:'fenv',p:{cut:.35,fenv:.5,fd:.25,s:.6,d:.3},
  m:`${panel({FILTER:'1 탭',E4:'2 env',NO:'3 누른 채',ENV:'길게 = VOICE'},'누르는 순서')}${lcd('FLTR cut res env','LP2   90  32 +60',['','','','env +60'],'1~2: FILTER 주 화면에서 env를 올려요')}${lcd('ADSR2       ENV2','  0   40   0  32',['A 0','D 40','S 0','R'],'3: Alt를 누르고 있는 동안 ENV2 (화면 글자 배치는 예시)')}<ol><li>FILTER 주 화면에서 엔코더 4의 <b>env</b>(−99~+99)를 +60 정도로 올려요.</li><li>그 화면에서 <span class="ges a">Alt 누른 채</span> ENV2 화면이 보여요. A 0 / D 40 / S 0으로 맞춰요.</li><li>세게 칠수록 더 열리게 하려면 VOICE(ENV 길게)의 V05에서 <b>flt</b>를 올려요.</li></ol>`,
  v:VT[13],c:['양이 0이면 변화가 없다는 걸 확인했다']},
 {t:'귀로 맞혀보기: 시작과 끝',h:`<p>음량 엔벨로프만 다른 네 가지 소리예요. 어떻게 시작하고 어떻게 끝나는지 들어보세요. 세 번 연속 맞히면 아래 확인 칸이 자동으로 체크돼요.</p>`,lab:'quiz',qz:'env',c:['세 번 연속 맞혔다']},
 {t:'4장 복습',h:`<p>이 장에서 배운 것을 카드로 훑어보고, 문제로 확인해요. 소리 없이 풀 수 있어요.</p>`,sum:1,rq:[{q:'ADSR 중 시간이 아닌 것은?',o:['어택','서스테인','릴리즈'],a:1,w:'서스테인은 누르고 있는 동안 머무는 높이예요.'},{q:'"통" 하고 튀고 사라지는 플럭을 만들려면?',o:['서스테인을 0으로','어택을 길게','릴리즈를 0으로'],a:0,w:'서스테인이 0이면 누르고 있어도 디케이 뒤에 소리가 사라져요.'},{q:'필터 엔벨로프 양이 0이면?',o:['필터가 닫힌다','엔벨로프를 바꿔도 변화가 없다','소리가 안 난다'],a:1,w:'엔벨로프는 양이 있어야 목적지를 움직여요.'}],c:['복습 문제를 모두 맞혔다']}
]},
{n:'LFO',f:['lfo'],s:[
 {t:'LFO: 노브를 대신 돌려주는 손',k:'LFO는 느린 파형으로 값을 흔들어요. 음높이에 걸면 비브라토.',h:`<p>LFO는 귀에 안 들릴 만큼 느린 파형으로 다른 값을 주기적으로 흔들어요. <b>음높이로</b> 연결하면 비브라토가 돼요.</p><p>양을 20% → 80%로 올려보세요. 비브라토가 사이렌으로 변해요. 같은 연결도 <b>양</b>에 따라 전혀 다른 효과가 돼요.</p>`,lab:'lfo',p:{lfoT:'pitch',lfoA:.2,lfoR:5.5},
  m:`${panel({MATRIX:'탭 = 연결',LFO:'탭 = LFO',E2:'목적지',E3:'소스',E4:'양'})}${lcd('M01 Src:lfo1','Dst:ptch Amt: +5',['줄','목적지','소스','양'])}<ol><li><b>MATRIX</b> 탭 → M01 줄에서 엔코더 3으로 소스 lfo1, 엔코더 2로 목적지 ptch, 엔코더 4로 양 +5.</li><li><b>LFO</b> 버튼으로 LFO1의 wav(bi sin)·spd(속도)·mod(모드)를 바꿔요.</li><li>매트릭스 줄에서 <span class="ges a">Alt 누른 채</span> 그 줄의 소스(LFO) 화면이 보여요.</li></ol><p class="note">MM2는 LFO만 바꿔서는 아무 변화가 없어요. 매트릭스에 연결해야 해요.</p>${lcd('LFO1 wav spd mod','bi sin    48 vce',['wav 파형','wav 파형','spd 속도','mod 모드'],'LFO 버튼을 탭하면 나오는 LFO1 화면')}`,
  v:VT[14],c:['비브라토를 만들었다','양을 올리면 사이렌이 되는 걸 들었다']},
 {t:'컷오프로 연결하면 와우',k:'같은 LFO도 어디에 연결하느냐에 따라 다른 효과가 돼요.',h:`<p>이번엔 <b>컷오프로</b> 연결해요. 3장에서 손으로 하던 "와우"를 LFO가 대신 해줘요. 레조넌스를 올리면 더 진해져요.</p><p>LFO 모양을 사각으로 바꾸면 뚝뚝 끊기는 움직임, 톱니로 바꾸면 한쪽으로 쓸어내리는 움직임이 돼요.</p>`,lab:'lfo',p:{o2:.7,fine:9,lfoT:'cut',lfoA:.5,lfoR:2,cut:.5,res:6},
  m:`${panel({MATRIX:'탭',LFO:'탭 = LFO 화면',E1:'줄 M02'})}${lcd('M02 Src:lfo2','Dst:cuto Amt:+40',['줄 M02','목적지 cuto','소스 lfo2','양 +40'])}<ul><li>매트릭스 M02 줄: lfo2 → cuto, 양 +40.</li><li>LFO의 spd를 127 위로 넘기면 /4, /8 같은 <b>템포 싱크</b> 값이 나와요.</li><li>모드: vce 음마다 따로, one 한 번만, key 칠 때마다 처음부터, fre 계속 돎</li></ul>`,
  v:VT[15],c:['LFO 와우를 만들었다']},
 {t:'소스 → 목적지 × 양',k:'모듈레이션은 언제나 "무엇이 무엇을 얼마나"예요.',h:`<p>모든 모듈레이션은 이 한 문장이에요. <b>무엇이(소스) 무엇을(목적지) 얼마나(양) 움직이는가.</b></p><ul><li>비브라토 = LFO → 음높이 × 조금</li><li>와우 = LFO → 컷오프 × 중간</li><li>트레몰로(음량이 떨림) = LFO → 음량</li><li>세게 치면 밝게 = 벨로시티(건반을 친 세기) → 컷오프</li><li>모드휠 비브라토 = LFO×모드휠(건반 왼쪽의 바퀴) → 음높이. 바퀴를 올릴 때만 떨려요.</li></ul><p>4장의 필터 엔벨로프도 사실 "ENV → 컷오프 × 양"이었어요.</p>`,
  m:`${panel({MATRIX:'탭',M:'모드 노브',E1:'줄 넘기기'})}${lcd('M01 Src:lfo1*whl','Dst:ptch Amt: +8',['줄 M01~M12','목적지 Dst','소스 Src','양 −99~+99'],'*가 붙은 소스: LFO1 × 모드휠')}<ul><li>매트릭스는 12줄(M01~M12)이에요. 소스에는 lfo1~3, env1~3, velocity, modwheel, aftertch, note 등이 있어요.</li><li>lfo1*whl처럼 *가 붙은 소스는 두 개를 곱한 거예요.</li><li>MATRIX를 두 번 더 탭하면 모드 노브 화면이 나와요. 노브 M을 소스 "mod knob"으로 써요.</li><li>과제: 비브라토 + 와우 리드를 W5LEAD로 저장.</li></ul>`,
  v:VT[16],c:['비브라토·와우·트레몰로를 "소스 → 목적지"로 말할 수 있다']},
 {t:'귀로 맞혀보기: 움직임',h:`<p>한 음 안에서 무엇이 움직이는지 맞혀보세요. 음높이가 떨리는지, 밝기가 주기적으로 변하는지, 칠 때 한 번만 변하는지. 세 번 연속 맞히면 아래 확인 칸이 자동으로 체크돼요.</p>`,lab:'quiz',qz:'mod',c:['세 번 연속 맞혔다']},
 {t:'5장 복습',h:`<p>이 장에서 배운 것을 카드로 훑어보고, 문제로 확인해요. 소리 없이 풀 수 있어요.</p>`,sum:1,rq:[{q:'LFO를 음높이에 조금 걸면?',o:['와우','비브라토','트레몰로'],a:1,w:'음높이 = 비브라토, 컷오프 = 와우, 음량 = 트레몰로예요.'},{q:'LFO 속도만 바꿨는데 아무 변화가 없다면?',o:['고장이다','LFO가 어디에도 연결되지 않았거나 양이 0이다','볼륨이 작다'],a:1,w:'LFO는 목적지에 연결하고 양을 줘야 들려요.'},{q:'모듈레이션을 설명하는 세 가지는?',o:['소스, 목적지, 양','파형, 필터, 앰프','어택, 디케이, 릴리즈'],a:0,w:'무엇이 무엇을 얼마나 움직이는가예요.'}],c:['복습 문제를 모두 맞혔다']}
]},
{n:'이펙트·보이스',f:['fx'],s:[
 {t:'딜레이와 리버브',k:'딜레이는 메아리, 리버브는 울림. 합주에서는 적게 걸어요.',h:`<p><b>딜레이</b>는 메아리예요. 음량을 올리고 짧게 끊어 쳐보세요. 시간은 메아리 간격, 피드백은 반복 횟수예요.</p><p><b>리버브</b>는 방의 울림이에요. 많이 걸면 멋있지만, 합주에서는 소리가 뒤로 밀려서 잘 안 들려요. 합주용 리드는 생각보다 적게 걸어요.</p>`,lab:'fx',p:{o2:.7,fine:9,cut:.8,r:.15},
  m:`${panel({FX:'탭',NO:'누른 채 = 코러스·EQ'})}${lcd('DLAY tim fbk lvl','dig   64  40  30',['종류','tim 시간','fbk 피드백','lvl 음량'],'값은 예시')}<ul><li><b>FX</b> 탭 → 딜레이(종류 dig·lpf1·lpf2·mod1·mod2·pp1·pp2), 다시 탭 → 리버브(dcy, mod, lvl).</li><li>딜레이 tim을 127 위로 넘기면 /16, /8t, /8, /4t, /8., /4 싱크가 돼요.</li><li>FX에서 <span class="ges a">Alt 누른 채</span> 코러스와 EQ(P04)가 보여요.</li></ul>${lcd('REVB dcy mod lvl','      70  20  25',['','dcy 길이','mod 흔들림','lvl 음량'],'FX를 한 번 더 탭하면 리버브 (값은 예시)')}`,
  v:VT[17],c:['딜레이 시간과 피드백의 차이를 안다']},
 {t:'모노와 글라이드',k:'모노는 한 번에 한 음, 글라이드는 음 사이를 미끄러지게 해요.',h:`<p><b>보이스</b>는 신스가 동시에 낼 수 있는 음 하나하나예요. 보통은 여러 음이 같이 나는 폴리 방식이에요. 이걸 <b>모노</b>로 바꾸면 한 번에 한 음만 나요. 앞 음을 누른 채 다음 음을 누르면 음이 이어져요. 글라이드를 올리면 음과 음 사이가 미끄러지듯 이동해요. 신스 리드의 대표적인 표정이에요.</p>`,lab:'fx',p:{o2:.7,fine:9,cut:.8,mono:1,glide:.15},
  m:`${panel({ENV:'길게 = VOICE',E1:'쪽 V01~',A:'길게 = 저장'},'ENV 아래 주황 글씨가 VOICE예요. 엔코더 1로 쪽을 넘겨요.')}<ul><li>ENV를 <span class="ges h">길게</span> 눌러 VOICE → V01: 모드(Modern·Vintage = 폴리, Mono, Legato)와 유니즌(1·2·3·6).</li><li>엔코더 1로 쪽을 넘겨요. V02 글라이드(gld), V03 디튠, V04 벤드 범위.</li><li>과제: 합주용 리드 W6LEAD, 넓은 패드 W6PAD 저장.</li></ul>`,
  v:VT[18],c:['모노 + 글라이드 리드를 쳐봤다']},
 {t:'6장 복습',h:`<p>이 장에서 배운 것을 카드로 훑어보고, 문제로 확인해요. 소리 없이 풀 수 있어요.</p>`,sum:1,rq:[{q:'딜레이의 피드백을 올리면?',o:['메아리 간격이 길어진다','메아리가 더 여러 번 반복된다','울림이 어두워진다'],a:1,w:'간격은 시간, 반복 횟수는 피드백이에요.'},{q:'합주에서 리드가 묻힐 때 먼저 할 일은?',o:['리버브를 늘린다','리버브를 줄인다','서스테인을 내린다'],a:1,w:'리버브가 많으면 소리가 뒤로 밀려요.'},{q:'모노에서 음과 음 사이를 미끄러지게 하는 것은?',o:['글라이드','디튠','레조넌스'],a:0,w:'글라이드(포르타멘토)예요.'}],c:['복습 문제를 모두 맞혔다']}
]},
{n:'따라 만들기',s:[
 {t:'소리를 분해해서 듣는 법',k:'파형 → 두께 → 밝기 → 시작과 끝 → 변화 → 움직임 → 공간 순서로 하나씩 물어봐요.',h:`<p>원곡 음색은 한 번에 맞추려 하지 말고, 배운 순서대로 하나씩 물어보세요.</p><ol><li><b>파형:</b> 거칠고 밝은가(톱니), 속이 빈가(사각), 둥근가(삼각·사인)?</li><li><b>두께:</b> 한 줄인가, 출렁이는가(디튠), 옥타브가 겹쳤는가?</li><li><b>밝기:</b> 쨍한가, 눌렸는가(컷오프)? 뾰옹거리는가(레조넌스)?</li><li><b>시작과 끝:</b> 탁 나오는가, 스으윽 들어오는가? 뚝 끊기는가, 남는가?</li><li><b>한 음 안의 변화:</b> 밝기가 변하는가(필터 엔벨로프)?</li><li><b>움직임:</b> 떨리는가(비브라토), 주기적으로 밝아지는가(와우)?</li><li><b>공간:</b> 메아리가 박자에 맞게 들리는가, 울림이 큰가?</li></ol><p>다음 쪽부터 이 순서로 목표 소리를 맞춰요. 첫 번째는 질문마다 같이 하고, 두 번째는 힌트만 받고, 세 번째는 혼자 해요.</p>`,c:['일곱 가지 질문을 외웠다']},
 {t:'맞추기 1 · 두꺼운 리드 (같이 하기)',k:'일곱 질문을 한 번에 하나씩. 질문마다 무엇을 듣고 어디를 얼마나 옮기는지 같이 해요.',h:`<p>첫 번째는 같이 해요. 아래 "해보기"에 질문이 <b>한 번에 하나씩</b> 나오고, 그 질문에 쓰는 컨트롤만 보여요.</p><ol><li><b>목표 소리 듣기</b>와 <b>내 소리 듣기</b>를 번갈아 눌러 비교해요.</li><li>질문 아래의 안내대로 컨트롤을 옮겨요.</li><li><b>이 질문만 확인하기</b>를 눌러요. 다르면 어느 쪽으로 옮길지 알려 줘요.</li><li><b>다음 질문</b>으로 넘어가요. 일곱 개를 다 지나면 전체를 채점해요.</li></ol>`,lab:'match',tg:'t1',p:{},c:['정답을 보지 않고 일치도 100%를 만들었다']},
 {t:'맞추기 2 · 신스 베이스 (힌트 받으며)',k:'순서는 똑같이 일곱 질문. 이번에는 값을 알려 주지 않고 들을 거리만 알려 줘요.',h:`<p>두 번째도 질문이 하나씩 나와요. 다만 이번에는 어디에 놓으라고 알려 주지 않고, <b>무엇을 들어야 하는지</b>만 알려 줘요. 값은 귀로 찾고, <b>이 질문만 확인하기</b>로 방향을 확인해요. 낮은 음에서 치는 소리라고 생각하고 들어 보세요.</p>`,lab:'match',tg:'t2',p:{},c:['정답을 보지 않고 일치도 100%를 만들었다']},
 {t:'맞추기 3 · 플럭 (혼자서)',k:'이번에는 질문도 직접 떠올려요. 파형 → 두께 → 밝기 → 시작과 끝 → 변화 → 움직임 → 공간.',h:`<p>세 번째는 혼자 해요. 모든 컨트롤이 한꺼번에 나와 있어요. 앞의 두 번처럼 일곱 질문을 위에서부터 하나씩 스스로 물으면서 맞춰요.</p><p>힌트는 서스테인, 필터 엔벨로프, 그리고 공간이에요. 막히면 "채점하고 힌트 보기"를 누르세요. 일곱 질문 순서대로 가장 먼저 다른 점 하나를 알려 줘요. 정답 설정은 마지막에만 여세요.</p>`,lab:'match',tg:'t3',p:{},c:['정답을 보지 않고 일치도 100%를 만들었다']},
 {t:'좋아하는 곡에 적용하기',h:`<p>이제 진짜 원곡으로 해요. 따라 만들고 싶은 곡의 신스 파트를 하나 골라 일곱 가지 질문에 답을 적고, 내 신스에서 초기화부터 하나씩 맞춰가요.</p><ul><li>원곡과 내 소리를 <b>같은 음, 같은 음량</b>으로 번갈아 들어요.</li><li>한 번에 하나만 바꿔요. 세 번 이상 고쳐서 저장해요.</li><li>밝기가 헷갈리면 원곡을 틀어 놓고 컷오프만 올렸다 내렸다 하면서 어느 쪽이 원곡에 가까워지는지 들어보세요.</li></ul><p class="note">원곡의 실제 설정값은 공개돼 있지 않아요. 앞의 세 가지 목표 소리도 연습용으로 만든 것이에요.</p>`,
  m:`${panel({A:'길게',E1:'글자 위치',E2:'글자',E3:'무작위',E4:'저장 칸',YES:'확정'},'저장')}${lcd('[S]tarDust  SAVE','',[],'저장 화면의 예. 괄호가 지금 고치는 글자예요.')}<ul><li>리드는 SHINLEAD, 왼손 파트는 SHINLEFT로 저장해요.</li><li>막히면 무엇을 했고 어디가 다르게 들리는지 적어서 Claude에게 보내세요.</li></ul>`,
  v:VT[19],nv:1,c:['첫 번째 음색 v1을 저장했다','세 번 이상 고쳐서 다시 저장했다']},
 {t:'예시: 일곱 질문에 답 적어보기',h:`<p class="note box"><b>이건 원곡 분석이 아니에요.</b> 이 앱은 원곡을 들을 수 없어서, 아래는 "밝은 신스 리드"와 "왼손 받침 음색"을 가정하고 답을 적는 <b>방법의 예시</b>예요. 원곡을 들으며 여러분의 답으로 바꿔 쓰세요. 공식 설정값이 아니에요.</p><table class="tbl"><thead><tr><th>질문</th><th>리드 (예시 답)</th><th>왼손 파트 (예시 답)</th><th>먼저 만질 곳</th></tr></thead><tbody><tr><td>1 파형</td><td>밝고 거침 → 톱니</td><td>둥글고 속이 참 → 톱니를 많이 깎거나 사각</td><td>오실레이터 파형</td></tr><tr><td>2 두께</td><td>출렁임 있음 → 톱니 2개 + 디튠, 또는 슈퍼소</td><td>한 줄에 가깝게 → 디튠 조금</td><td>오실레이터 2, 미세 조율</td></tr><tr><td>3 밝기</td><td>쨍하지만 날카롭진 않음 → 컷오프 높게, 레조넌스 조금</td><td>눌린 느낌 → 컷오프 중간 아래</td><td>컷오프, 레조넌스</td></tr><tr><td>4 시작과 끝</td><td>탁 나오고 떼면 바로 끝남</td><td>바로 나오고 조금 남음</td><td>음량 엔벨로프</td></tr><tr><td>5 한 음 안의 변화</td><td>거의 없음</td><td>칠 때 살짝 밝았다 어두워짐</td><td>필터 엔벨로프</td></tr><tr><td>6 움직임</td><td>긴 음 끝에 비브라토</td><td>없음</td><td>LFO × 모드휠 → 음높이</td></tr><tr><td>7 공간</td><td>박자에 맞는 짧은 메아리 조금</td><td>거의 없음</td><td>딜레이</td></tr></tbody></table><p>이렇게 표를 채우면 답 하나가 신스의 칸 하나로 이어져요. 틀린 칸은 원곡과 번갈아 들으면서 하나씩만 고쳐요.</p>`,m:`${panel({FX:'1',OSC:'2',FILTER:'3',ENV:'4',MATRIX:'5',A:'6'},'표를 위에서 아래로 맞추는 순서: 1 초기화(길게) → 2 OSC·MIXER → 3 FILTER → 4 ENV·VOICE(길게) → 5 MATRIX → 다시 FX → 6 저장(길게)')}<p>위 예시 답을 MM2에서 시작할 때의 출발 값이에요. 정답이 아니라 출발점이에요.</p><table class="tbl"><thead><tr><th></th><th>리드 출발 값</th><th>왼손 출발 값</th></tr></thead><tbody><tr><td>OSC</td><td>OSC1 Saw, OSC2 Saw fin +10</td><td>OSC1 Saw, OSC2 Squr coa −12</td></tr><tr><td>MIXER</td><td>MIX1 100, mx2 90</td><td>MIX1 100, mx2 60</td></tr><tr><td>FILTER</td><td>LP2, cut 200, res 15</td><td>LP2, cut 110, res 20, env +30</td></tr><tr><td>ENV1</td><td>A 0 / D 64 / S 115 / R 15</td><td>A 0 / D 50 / S 90 / R 30</td></tr><tr><td>ENV2</td><td>그대로</td><td>A 0 / D 40 / S 0</td></tr><tr><td>MATRIX</td><td>lfo1*whl → ptch +8</td><td>없음</td></tr><tr><td>FX</td><td>DLAY /8. , fbk 30, lvl 25 · REVB lvl 15</td><td>REVB lvl 10</td></tr><tr><td>VOICE</td><td>V01 Legato, V02 gld 15</td><td>V01 Modern</td></tr></tbody></table><p class="note">숫자는 범위 안에서 고른 연습용 출발 값이고, 기기에서 소리를 확인한 값이 아니에요.</p>`,c:['원곡을 들으며 내 답으로 표를 다시 채웠다']}
]},
{n:'합주 세팅',s:[
 {t:'음색 두 개를 같이 쓰기: 레이어와 스플릿',k:'레이어는 두 음색을 겹치는 것, 스플릿은 건반을 나눠 양손에 다른 음색을 주는 거예요.',h:`<p>합주에서는 한 사람이 음색 두 개를 맡는 일이 많아요. 방법은 세 가지예요.</p><div class="kbsplit"><div>왼손 음색<small>스플릿 음보다 아래</small></div><div>오른손 음색<small>스플릿 음부터 위</small></div></div><ul><li><b>레이어(겹치기):</b> 건반 하나를 누르면 두 음색이 같이 나요. 두껍게 만들 때 써요.</li><li><b>스플릿(나누기):</b> 정한 음을 기준으로 아래쪽과 위쪽에 다른 음색을 줘요. 왼손 베이스 + 오른손 리드처럼 써요.</li><li><b>채널 나누기:</b> 음색마다 MIDI 채널을 다르게 해서 건반 두 대로 따로 쳐요.</li></ul><p>이 기능은 신스 쪽에 있을 수도 있고 건반(마스터 키보드) 쪽에 있을 수도 있어요. 둘 다 있으면 한쪽에서만 나누세요.</p>`,c:['레이어와 스플릿의 차이를 설명할 수 있다']},
 {t:'합주 전 체크',h:`<p>음색을 잘 만들어도 합주에서 묻히면 소용없어요. 드럼과 기타가 같이 울릴 때 들리는지가 기준이에요.</p><ul><li>리드가 안 들리면 리버브부터 줄이고, 컷오프를 조금 올려요.</li><li>왼손 파트가 베이스 기타와 부딪히면 옥타브를 올리거나 HP 필터로 저음을 덜어요.</li><li>두 음색의 음량 균형은 합주 음량에서 다시 맞춰요. 혼자 들을 때와 달라요.</li><li>건반과 신스의 MIDI 채널이 같은지 봐요. 다르면 소리가 안 나요.</li></ul>`,c:['케이블과 전원을 챙겼다','음색을 백업했다','집에서 연결을 미리 테스트했다','합주에서 리드가 들리는 걸 확인했다']},
 {dev:1,t:'건반을 둘로 나누기: 스플릿',k:'콤비의 스플릿으로 건반 하나에서 왼손 음색과 리드를 같이 써요.',h:`<p>MM2는 음색 칸이 A와 B 두 개예요. <b>콤비 모드의 splitAB</b>를 쓰면 건반 하나에서 아래쪽은 왼손 음색(A), 위쪽은 리드(B)가 나요.</p><div class="kbsplit"><div>A 왼손<small>스플릿 음보다 아래</small></div><div>B 리드<small>스플릿 음부터 위</small></div></div><ul><li><b>stackAB:</b> 두 음색을 겹쳐서</li><li><b>splitAB:</b> 건반을 나눠서</li><li><b>multiAB:</b> MIDI 채널을 나눠서</li></ul>`,
  m:`${panel({ARP:'1 길게 = SYSTEM',MATRIX:'2 길게 = COMBI',E3:'mode',E4:'spl',A:'길게 = 저장'},'누르는 순서')}<ol><li>ARP를 <span class="ges h">길게</span> 눌러 SYSTEM <b>S01</b>에서 모드를 combi로. 저장 안 한 편집은 사라지니 먼저 저장해요.</li><li>MATRIX를 <span class="ges h">길게</span> 눌러 COMBI <b>C01</b>: 엔코더 3으로 mode를 splitAB로, 엔코더 4의 spl로 스플릿 음을 정해요. 스플릿 음보다 아래는 A, 그 음부터 위는 B예요.</li><li><b>C02</b>: 엔코더 3 = A 음량, 엔코더 4 = B 음량.</li><li><b>C03</b>: A·B 옥타브 이동.</li><li>A를 길게 → 이름 → Yes → 엔코더 4로 칸 → Yes로 콤비 저장. 불러올 땐 A+B/Yes를 두 번 탭.</li></ol>`,
  v:VT[20],c:['splitAB 콤비를 만들어 저장했다']},
 {dev:1,t:'합주실 연결',h:`<ul><li>RD-88 MIDI OUT → 5핀 MIDI 케이블 → TRS 어댑터 → MM2 MIDI IN</li><li>RD-88은 건반 전체를 MM2 레이어 A 채널 하나로 보내고, 그 존의 내장 소리는 꺼요. 나누는 일은 MM2가 해요.</li><li>MM2 3.5mm 스테레오 출력 → RD-88의 외부 입력(INPUT) 단자 (또는 Y케이블로 앰프)</li><li>MM2 전원: 보조배터리 → C암/B수 젠더</li></ul>`,
  m:`${panel({ARP:'길게',E1:'S02·S10',E4:'값'},'SYSTEM: 엔코더 1로 쪽, 엔코더 4로 값')}<ul><li>SYSTEM(ARP 길게) <b>S02</b> MIDI 채널, <b>S10</b> 오디오 출력은 stereo (A+B)로. "mono (A:L, B:R)"에서 케이블을 한 줄만 쓰면 한 레이어가 안 들려요.</li><li>SYSTEM을 바꾼 뒤에는 ARP를 다시 길게 눌러 저장해요.</li><li>펌웨어를 올린 직후에는 시스템 설정이 기본값으로 돌아가니 S01·S02·S10을 다시 확인해요.</li></ul>`,c:['집에서 연결을 미리 테스트했다']},
 {dev:1,t:'합주 전 체크',h:`<p>음색을 잘 만들어도 합주에서 묻히면 소용없어요. 드럼과 기타가 같이 울릴 때 들리는지가 기준이에요.</p><ul><li>리드가 안 들리면 리버브부터 줄이고, 컷오프를 조금 올려요.</li><li>왼손 파트가 베이스 기타와 부딪히면 옥타브를 올리거나 HP 필터로 저음을 덜어요.</li><li>두 레이어 음량은 C02에서 맞춰요.</li></ul>`,c:['보조배터리 충전, 젠더·MIDI 케이블·TRS 어댑터·3.5mm 케이블 챙김','음색과 콤비를 백업했다 (UTILITY U02·U03 또는 에디터)','합주에서 리드가 들리는 걸 확인했다']}
]}];
// 교재(기본기 수련)는 특정 기기 전용 쪽 없이 보편적으로. dev:1인 쪽(MicroMonsta2 전용)은 신스별 사용법에서만 보여요
const CH_MAIN=CH_ALL.map(c=>({...c,s:c.s.filter(s=>!s.dev)})).filter(c=>c.s.length);
const MML=CH_ALL.map(c=>({n:c.n==='시작'?'기본 조작':c.n,g:'MicroMonsta2 · 요약과 합주 세팅',s:c.s.filter(s=>s.dev).map(s=>({t:s.t,k:s.k,h:(s.h||'')+(s.m||''),c:s.c}))})).filter(c=>c.s.length).concat(SHEET_MM2,SONGS_MM2);
const VTL=CH_ALL.map(c=>({n:c.n,g:'Vital · 기본기 수련 따라 하기',f:c.f,s:c.s.filter(s=>s.v&&!s.dev&&!s.nv).map(s=>({t:s.t,k:s.k&&'원리: '+s.k,h:s.v,f:s.f}))})).filter(c=>c.s.length).concat(SHEET_VT);
// ---------- 화면 ----------
let CH=CH_MAIN,ci=0,si=0,tab='m',qa=null,streak=0,ST={},mode='lab',usedAns=false;
try{ST=JSON.parse(localStorage.getItem('synthlab'))||{};ci=ST.ci||0;si=ST.si||0;tab=ST.tab||'m'}catch(e){}
ST.ck=ST.ck||{};
if(!ST.ver){const n={};for(const k in ST.ck){const m=k.match(/^2\.(\d+)\.(\d+)$/);n[m?'2.'+(+m[1]+1)+'.'+m[2]:k]=ST.ck[k]}ST.ck=n;if(ST.ci===2&&ST.si!=null){ST.si++;si=ST.si}ST.ver=2}
if(ST.ver<3){for(const k in ST.ck)if(/^(0\.2|8\.\d+)\./.test(k))delete ST.ck[k];if(ST.ci===0&&ST.si===2){ST.si=1;si=1}if(ST.ci===8){ST.si=0;si=0}ST.ver=3}
if(ST.ver<4){const n={};for(const k in ST.ck){const m=k.match(/^h(\d+)\.(.*)$/);n[m&&+m[1]>=5?'h'+(+m[1]+TRY.length)+'.'+m[2]:k]=ST.ck[k]}ST.ck=n;if(ST.hci>=5)ST.hci+=TRY.length;ST.ver=4} // 본체 조작에 장 2개가 끼어들어 뒤 장 번호가 밀림
if(ST.ver<5){const n={};for(const k in ST.ck){const m=k.match(/^h(\d+)\.(.*)$/);n[m&&+m[1]>=WORD_AT?'h'+(+m[1]+1)+'.'+m[2]:k]=ST.ck[k]}ST.ck=n;if(ST.hci>=WORD_AT)ST.hci+=1;ST.ver=5} // 본체 조작에 화면 글자 뜻 장이 끼어들어 뒤 장 번호가 밀림
if(ST.ver<6){const map={0:0,1:1,2:2,3:12,4:1,5:11,6:3,7:11,8:6};const n={};for(const k in ST.ck){const m=k.match(/^h(\d+)\.(\d+)\.(.*)$/);if(!m||+m[1]>2)continue;const pg=+m[1]===1&&+m[2]>=4?+m[2]+1:+m[2];n['h'+m[1]+'.'+pg+'.'+m[3]]=ST.ck[k]}ST.ck=n;if(ST.hci>2){ST.hci=map[ST.hci]??3;ST.hsi=0}else if(ST.hci===1&&ST.hsi>=4)ST.hsi+=1;ST.ver=6} // 본체 안내를 화면 장으로 다시 묶음
if(ST.ver<7){for(const k in ST.ck)if(/^h\d+\./.test(k))delete ST.ck[k];ST.hsi=0;ST.ver=7} // 같은 화면을 두 쪽에서 설명하던 쪽을 합침
if(!CH[ci]||!CH[ci].s[si]){ci=0;si=0}
const GUIDE={read:['r',CH_READ],mm2:['h',MMH],mg:['g',MME],mml:['l',MML],mmc:['c',MMC],vt:['v',VTL],tone:['t',TONES]}; // 본체 조작 / MonstaGuru 에디터: 서로 독립된 두 안내
const PX=()=>GUIDE[mode]?GUIDE[mode][0]:'';
const save=()=>{const x=PX();ST[x+'ci']=ci;ST[x+'si']=si;ST.tab=tab;try{localStorage.setItem('synthlab',JSON.stringify(ST))}catch(e){}};
const chDone=i=>CH[i].s.every((s,j)=>(s.c||[]).every((_,k)=>ST.ck[PX()+i+'.'+j+'.'+k]));
const SOUND_ONLY={quiz:1,match:1,fx:1}; // 소리가 있어야 의미가 있는 실습
const FL=[['osc','오실레이터'],['filt','필터'],['amp','앰프'],['fx','이펙트'],['env','엔벨로프'],['lfo','LFO']];
const mini=f=>f?`<div class="mini" aria-label="지금 배우는 칸">${FL.map((x,i)=>`${i===4?'<i>+</i>':i?'<i>'+(i<4?'→':'·')+'</i>':''}<span class="${f.includes(x[0])?'on':''}">${x[1]}</span>`).join('')}</div>`:'';
function render(fresh){
 const ch=CH[ci],st=ch.s[si],read=mode==='read',mm=!!GUIDE[mode];
 if(fresh){gstep=0;allOff();kbT=null;usedAns=false;qa=null;streak=0;CAPS.tg=CAPS.me=null;Object.assign(P,D,st.p||{});apply()}
 $('#chips').innerHTML=CH.map((c,i)=>`<button data-ch="${i}" class="${i===ci?'on':''} ${chDone(i)?'dn':''}">${mm?i+1:i} ${c.n}</button>`).join('');
 const how=(st.m||st.v)?`<section class="how"><div class="row">${st.m?`<button data-tab="m" class="${tab==='m'||!st.v?'on':''}">MM2 본체에서는</button>`:''}${st.v?`<button data-tab="v" class="${tab==='v'||!st.m?'on':''}">Vital에서는</button>`:''}</div>${(tab==='v'&&st.v)||!st.m?st.v:st.m}</section>`:'';
 const ck=st.c&&!read?`<section class="chk"><h3>확인</h3>${st.c.map((x,k)=>`<label><input type="checkbox" id="ck${k}" data-ck="${PX()}${ci}.${si}.${k}" ${ST.ck[PX()+ci+'.'+si+'.'+k]?'checked':''}><span>${x}</span></label>`).join('')}</section>`:'';
 let lab='';
 if(st.lab){
  if(read&&SOUND_ONLY[st.lab])lab='<p class="note box">이 부분은 소리를 들어야 하는 실습이에요. 기본기 수련에서 해보세요.</p>';
  else lab=`<section class="lab"><h3>${read?'그림으로 보기 — 소리 없이 움직여볼 수 있어요':'해보기 — 건반을 치거나 "음 유지"를 켜고 움직여보세요'}</h3>${LAB[st.lab](st)}<div class="row"><button class="ghost" data-reset>처음 ${read?'그림으':'소리'}로 되돌리기</button></div></section>`}
 const key=st.k?`<p class="key"><b>핵심</b> ${st.k}</p>`:'';
 // 장 끝 복습: 그 장의 핵심 모음(요약 카드)과 객관식 문제. 소리 없이도 풀 수 있어요
 const sum=st.sum?`<section class="sum"><h3>이 장의 핵심 카드</h3>${ch.s.filter(x=>x.k).map(x=>`<div><b>${x.t}</b><span>${x.k}</span></div>`).join('')}</section>`:'';
 const rq=st.rq?`<section class="rqs"><h3>복습 문제</h3>${st.rq.map((q,i)=>`<div class="rq"><p>${i+1}. ${q.q}</p><div class="row">${q.o.map((o,j)=>`<button data-rq="${i}" data-o="${j}">${o}</button>`).join('')}</div><p class="why" aria-live="polite"></p></div>`).join('')}</section>`:'';
 // 글 / 실습 / 기기 안내 세 덩어리. 넓은 화면(폴드 펼침, PC)에서는 글 옆에 실습이 나란히 놓여요
 $('#art').className=lab.startsWith('<section')?'two':'';
 $('#art').innerHTML=`<div class="txt"><p class="crumb">${mm?ch.g+' · '+ch.n:(read?'복습':'기본기 수련')+' · '+ci+'장 · '+ch.n} · ${si+1}/${ch.s.length}</p>${mini(st.f||ch.f)}<h2>${st.t}</h2>${mm?key:''}${st.h||''}${mm?'':key}${sum}${rq}${lab.startsWith('<section')?'':lab}</div>${lab.startsWith('<section')?lab:''}${how||ck?`<div class="aft">${how}${ck}</div>`:''}`;
 let n=0,tot=0;CH.forEach((c,i)=>c.s.forEach((s,j)=>{tot++;if(i<ci||(i===ci&&j<=si))n++}));
 $('#bar i').style.width=n/tot*100+'%';
 $('#prev').disabled=ci===0&&si===0;$('#next').textContent=si<ch.s.length-1?'다음 →':ci<CH.length-1?'다음 장 →':'끝';$('#next').disabled=ci===CH.length-1&&si===ch.s.length-1;
 annotate($('#art'));$('#gtip').hidden=true;sync();save();if(fresh){$('main').scrollTop=0;const b=$('#chips .on');if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest',inline:'center'})}
}
const GLX=GL.map(g=>[g[0],new RegExp(g[3]||g[1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))]),GLM=Object.fromEntries(GL.map(g=>[g[0],g]));
function annotate(root){
 const seen=new Set(),skip=n=>{for(let e=n.parentElement;e&&e!==root;e=e.parentElement){if(/^(svg|BUTTON|H2|H3|FIGCAPTION|SUMMARY|SELECT|LABEL|TH|A)$/i.test(e.tagName)||e.classList.contains('gl')||e.classList.contains('crumb')||e.classList.contains('mini')||e.classList.contains('lab'))return true}return false};
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
 for(let node of nodes){if(skip(node))continue;
  for(;;){let best=null;const t=node.nodeValue;
   for(const [k,re] of GLX){if(seen.has(k))continue;const m=re.exec(t);if(m&&(!best||m.index<best[1].index||(m.index===best[1].index&&m[0].length>best[1][0].length)))best=[k,m]}
   if(!best)break;const [k,m]=best;seen.add(k);const after=node.splitText(m.index);node=after.splitText(m[0].length);
   const b=document.createElement('span');b.className='gl';b.dataset.g=k;b.tabIndex=0;b.setAttribute('role','button');b.textContent=m[0];after.replaceWith(b)}}
}
function tip(k,el){const g=GLM[k];if(!g)return;$('#gtip').innerHTML=`<b>${g[1]}</b><p>${g[2]}</p><div class="row"><button data-gall="${k}">용어 사전 전체 보기</button><button data-gx class="pri">닫기</button></div>`;$('#gtip').hidden=false}
function sync(){
 document.querySelectorAll('input[data-k]').forEach(i=>{const k=i.dataset.k;i.value=P[k];$('#v_'+k).textContent=C[k][4](+P[k])});
 document.querySelectorAll('button[data-v]').forEach(b=>b.classList.toggle('on',String(P[b.dataset.k])===b.dataset.v));
 document.querySelectorAll('button[data-kbt]').forEach(b=>b.classList.toggle('on',(kbT||'')===b.dataset.kbt));
}
function go(d){const ch=CH[ci];if(d>0){if(si<ch.s.length-1)si++;else if(ci<CH.length-1){ci++;si=0}else return}else{if(si>0)si--;else if(ci>0){ci--;si=CH[ci].s.length-1}else return}render(true)}
const check=k=>{const key=PX()+ci+'.'+si+'.'+k;if(ST.ck[key])return;ST.ck[key]=true;save();const el=$('#ck'+k);if(el)el.checked=true;$('#chips').children[ci].classList.toggle('dn',chDone(ci))};
// 시작 메뉴: 기본기 수련 / 복습
function setMode(m){
 save();mode=m;ST.last=m;allOff();document.body.dataset.mode=m;$('#start').hidden=true;
 CH=GUIDE[m]?GUIDE[m][1]:CH_MAIN;ci=ST[PX()+'ci']||0;si=ST[PX()+'si']||0;if(!CH[ci]||!CH[ci].s[si]){ci=0;si=0}
 if(m!=='lab'){if(ac&&ac.state==='running')ac.suspend();$('#snd').hidden=true}else if(ac)ac.resume();else $('#snd').hidden=false;
 hwShow();buildKb();render(true);
}
// 신스별 사용법: 모듈을 고르고, 그 모듈의 안내(본체 / 에디터)를 골라요. 모듈이 늘면 여기에 한 줄씩 추가해요
const MODULES=[{id:'mm2',n:'MicroMonsta2',d:'Audiothingies의 데스크톱 신스 모듈',tool:['mm2-editor/index.html','커스텀 비주얼 에디터','음색을 그래프로 보면서 고치는 직접 만든 에디터. PC Chrome + USB 연결'],g:[
 ['mm2','본체','본체의 버튼과 노브로 하는 법. 화면마다 글자 뜻과 돌려 보는 순서를 한 장에서 끝내요. MIDI로 본체를 연결하면 안내를 보면서 바로 칠 수 있어요. 공식 매뉴얼 v3.1.1 기준.'],
 ['mg','MonstaGuru 에디터','컴퓨터 브라우저의 MonstaGuru 에디터 3.0으로 다루는 법. 연결부터 음색 만들기, 라이브러리언까지 한 단계씩.'],
 ['mml','요약과 합주 세팅','기본 조작 한 장 요약, 건반 나누기와 합주실 연결, 자리표, 곡별 음색.'],
 ['mmc','커스텀 비주얼 에디터 사용법','아래 커스텀 비주얼 에디터를 쓰는 법. 연결, 펌웨어, 값 보내기, .syx 저장까지 실제 화면 그림으로 한 단계씩.']]},
 {id:'vital',n:'Vital',d:'무료로 쓸 수 있는 소프트웨어 신스',g:[
 ['vt','기본기 수련 따라 하기','기본기 수련에서 배운 내용을 Vital 화면에서 하나씩 해보는 법과 자리표.']]}];
// 메뉴는 세 단계(처음 → 모듈 고르기 → 안내 고르기)이고, 단계마다 브라우저 기록을 하나씩 쌓아요.
// 그래서 휴대폰의 뒤로 가기(제스처·버튼)가 사이트를 나가지 않고 한 단계 위로 올라가요.
const MNAME={lab:'기본기 수련',read:'복습',tone:'음색 도감'};MODULES.forEach(M=>M.g.forEach(x=>MNAME[x[0]]=M.n+' · '+x[1]));
const where=m=>{const g=GUIDE[m],x=g?g[0]:'',L=g?g[1]:CH_MAIN,a=ST[x+'ci']||0,b=ST[x+'si']||0;return (a||b)&&L[a]&&L[a].s[b]?`<em>이어서 · ${g?a+1+'. ':a+'장 '}${L[a].n} · ${L[a].s[b].t}</em>`:''};
const card=(attr,t,d,m)=>`<button ${attr}${m&&ST.last===m?' class="last"':''}><b>${t}${m&&ST.last===m?'<i>마지막으로 본 곳</i>':''}</b>${d?`<span>${d}</span>`:""}${m?where(m):''}</button>`;
function menu(view){
 allOff();save();const M=MODULES.find(x=>x.id===view),inMod=m=>MODULES.some(x=>x.g.some(y=>y[0]===m));
 const path=[['top','처음']].concat(M||view==='mods'?[['mods','신스별 사용법']]:[],M?[[M.id,M.n]]:[]);
 const head=path.length>1?`<div class="mhead"><button class="back" data-back aria-label="한 단계 뒤로"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><nav aria-label="현재 위치">${path.map((x,i)=>i<path.length-1?`<button data-up="${path.length-1-i}">${x[1]}</button><i>›</i>`:`<b>${x[1]}</b>`).join('')}</nav></div>`:'';
 $('#start').innerHTML=`<div class="sheet">${head}`+(M?`<h2>${M.n}</h2><p>${M.d}</p>
 ${M.g.map(x=>card(`data-mode="${x[0]}"`,x[1],x[2],x[0])).join('')}${M.tool?`<a class="go" href="${M.tool[0]}"><b>${M.tool[1]}</b><span>${M.tool[2]}</span></a>`:''}`
 :view==='mods'?`<h2>신스별 사용법</h2>
 ${MODULES.map(x=>card(`data-menu="${x.id}"`,x.n,x.d+'. '+x.g.map(y=>y[1]).join(' / '))).join('')}`
 :`<h2>신스 도조</h2><p>신디사이저를 단계별로 배우는 곳</p>
 <button data-mode="lab" class="hero${ST.last==='lab'?' last':''}"><small>처음이라면 여기부터</small><b>기본기 수련</b><span>소리를 직접 만지며 원리를 익히는 가장 중요한 기초</span>${where('lab')}</button>
 ${card('data-mode="read"','복습','','read')}
 <button data-menu="mods"${inMod(ST.last)?' class="last"':''}><b>신스별 사용법${inMod(ST.last)?'<i>마지막으로 본 곳</i>':''}</b><span>${MODULES.map(x=>x.n).join('<br>')}</span></button>
 ${card('data-mode="tone"','음색 도감','Brass, Pad, Lead, Strings처럼 프리셋에 흔히 붙는 음색 이름의 뜻, 느낌, 역사, 만드는 법을 모았어요. 왜 Synth가 붙는지도요.','tone')}
 <button data-gloss><b>용어 사전</b><span>강의 글에서 점선 밑줄이 있는 단어를 눌러도 풀이를 볼 수 있어요.</span></button>`)+`</div>`;
 $('#start').hidden=false;$('#start').scrollTop=0;const f=$('#start .last')||$('#start .sheet>button');if(f&&matchMedia('(hover:hover)').matches)f.focus({preventScroll:true});
}
// 화면 상태 하나를 보여줘요: {v:'top'|'mods'|모듈 id} 는 메뉴, {v:'app',m:모드} 는 공부 화면
const depth=s=>!s?0:s.v==='app'?(GUIDE[s.m]?3:1):s.v==='top'?0:s.v==='mods'?1:2;
function show(s){closeQ();if(s&&s.v==='app'&&(MNAME[s.m])){if(!($('#start').hidden&&mode===s.m))setMode(s.m);if(s.q)openQ()}else menu(s&&s.v!=='top'?s.v:undefined);if(s&&s.g)openG(s.gk)}
const nav=s=>{history.pushState(s,'');show(s)};
// 위로 n단계. 기록이 모자라면(새로고침 직후 등) 그 자리에서 바꿔요
function goUp(n,to){const d=depth(history.state);if(history.length>1&&d>=n&&(history.state||{}).k)history.go(-n);else{history.replaceState(to,'');show(to)}}
const parentOf=s=>{if(!s||s.v==='top')return {v:'top'};if(s.v==='app'){const M=MODULES.find(x=>x.g.some(y=>y[0]===s.m));return M?{v:M.id}:{v:'top'}}return s.v==='mods'?{v:'top'}:{v:'mods'}};
// 바로 이동 창: ☰ 메뉴를 누르면 지금 화면 위에 전체 목록이 뜨고, 고르면 한 번에 그곳으로 가요
document.body.insertAdjacentHTML('beforeend','<div id="quick" hidden></div><div id="gtip" hidden role="status"></div>');
document.addEventListener('click',e=>{const g=e.target.closest('.gl');if(g){e.preventDefault();return tip(g.dataset.g,g)}const a=e.target.closest('[data-gall]');if(a){$('#gtip').hidden=true;return goG(a.dataset.gall)}if(e.target.closest('[data-gx]')||!e.target.closest('#gtip'))$('#gtip').hidden=true});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('gl')){e.preventDefault();tip(e.target.dataset.g,e.target)}});
let pend=null,qOpen=null; // 창을 닫는 기록 이동이 끝난 뒤에 갈 곳
function openQ(){
 const it=(m,t)=>`<button data-go="${m}"${m===mode?' class="cur" aria-current="page"':''}><b>${t}${m===mode?'<i>지금 여기</i>':''}</b>${m===mode?'':where(m)}</button>`;
 $('#quick').innerHTML=`<div class="qp" role="dialog" aria-modal="true" aria-label="메뉴"><div class="qh"><b>어디로 갈까요?</b><button data-qclose aria-label="닫기"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>
 ${it('lab','기본기 수련')}${it('read','복습')}
 <p class="qg">신스별 사용법</p>${MODULES.map(M=>{const cur=M.g.some(x=>x[0]===mode),op=qOpen===M.id||(qOpen==null&&cur);return `<button data-qmod="${M.id}" class="qm${cur?' cur':''}" aria-expanded="${op}"><b>${M.n}${cur?'<i>지금 여기</i>':''}</b><span class="chev" aria-hidden="true">${op?'▴':'▾'}</span></button>${op?`<div class="qsub">${M.g.map(x=>it(x[0],x[1])).join('')}${M.tool?`<a class="go" href="${M.tool[0]}"><b>${M.tool[1]}</b><span>PC Chrome + USB</span></a>`:''}</div>`:''}`}).join('')}
 ${it('tone','음색 도감 (Brass, Pad…)')}
 <button data-gloss><b>용어 사전</b></button>
 <button data-go="top" class="home">처음 화면으로</button></div>`;
 $('#quick').hidden=false;
}
function openG(focus){
 $('#quick').innerHTML=`<div class="qp gls" role="dialog" aria-modal="true" aria-label="용어 사전"><div class="qh"><b>용어 사전</b><button data-qclose aria-label="닫기"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>
 <input id="gq" type="search" placeholder="찾을 말을 적어요 (예: 센트)" aria-label="용어 찾기"><dl>${GL.map(g=>`<div data-t="${g[1]} ${g[2]}" id="g_${g[0]}"><dt>${g[1]}</dt><dd>${g[2]}</dd></div>`).join('')}</dl></div>`;
 $('#quick').hidden=false;$('#gq').oninput=e=>{const q=e.target.value.trim().toLowerCase();document.querySelectorAll('.gls dl>div').forEach(d=>d.hidden=!!q&&!d.dataset.t.toLowerCase().includes(q))};
 const f=focus&&$('#g_'+focus);if(f){f.classList.add('cur');f.scrollIntoView({block:'center'})}
}
const goG=k=>{const c=history.state||{v:'top'};history.pushState({...c,q:0,g:1,gk:k||'',k:1},'');openG(k)};
function closeQ(){qOpen=null;$('#quick').hidden=true;$('#quick').innerHTML=''}
$('#quick').onclick=e=>{if(e.target.closest('[data-gloss]')){const c=history.state;history.replaceState({...c,q:0,g:1,gk:''},'');return openG()}const qm=e.target.closest('[data-qmod]');if(qm){const M=MODULES.find(x=>x.id===qm.dataset.qmod),op=qm.getAttribute('aria-expanded')==='true';qOpen=op?'':M.id;return openQ()}const g=e.target.closest('[data-go]');
 if(g){if(g.dataset.go===mode)return history.back();pend=g.dataset.go;return history.back()}
 if(e.target.closest('[data-qclose]')||e.target===$('#quick'))history.back()};
addEventListener('popstate',e=>{
 if(pend){const m=pend;pend=null;if(m==='top'){history.replaceState({v:'top'},'');return show({v:'top'})}
  const s={v:'app',m,k:1};history.replaceState(s,'');show(s);if(m==='lab')boot();return}
 show(e.state||{v:'top'})});
$('#start').onclick=e=>{const t=e.target,cur=history.state||{v:'top'};
 if(t.closest('[data-gloss]'))return goG();
 if(t.closest('[data-back]'))return goUp(1,parentOf(cur));
 const u=t.closest('[data-up]');if(u){const n=+u.dataset.up;return goUp(n,n>1||cur.v==='mods'?{v:'top'}:{v:'mods'})}
 const n=t.closest('button[data-menu]');if(n)return nav({v:n.dataset.menu,k:1});
 const b=t.closest('button[data-mode]');if(b){nav({v:'app',m:b.dataset.mode,k:1});if(b.dataset.mode==='lab')boot()}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#quick').hidden)return history.back();if(e.key==='Escape'&&!$('#start').hidden&&(history.state||{}).v!=='top'&&history.state)goUp(1,parentOf(history.state))});
// ☰ 메뉴: 바로 이동 창을 열어요. 기록을 하나 쌓아서 휴대폰 뒤로 가기로도 닫혀요
$('#mode').onclick=()=>{if(!$('#quick').hidden)return history.back();history.pushState({v:'app',m:mode,q:1,k:1},'');openQ()};
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);$('#snd').onclick=boot;
$('#chips').onclick=e=>{const b=e.target.closest('button');if(b){ci=+b.dataset.ch;si=0;render(true)}};
$('#art').addEventListener('input',e=>{const k=e.target.dataset.k;if(k){P[k]=+e.target.value;$('#v_'+k).textContent=C[k][4](P[k]);apply()}});
$('#art').addEventListener('change',e=>{const k=e.target.dataset.ck;if(k){ST.ck[k]=e.target.checked;save();$('#chips').children[ci].classList.toggle('dn',chDone(ci))}});
const tgNote=()=>CH[ci].s[si].tg==='t2'?43:60;
$('#art').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset,msg=$('#msg'),quiet=mode!=='lab';
 if(d.v!==undefined){const was=P.mono;P[d.k]=isNaN(d.v)?d.v:+d.v;if(d.k==='mono'&&was!==P.mono)allOff();apply();sync();if(d.k==='w1'&&ac&&!quiet&&!V.size)demo({...P},60,500)}
 else if(d.p){Object.assign(P,D,PRE[d.p]);if(PRE[d.p].w1)usedAns=true;apply();sync();if(!quiet)demo({...P},CH[ci].s[si].tg?tgNote():60,700)}
 else if(d.demo){demo(PRE[d.demo],tgNote(),1100);capture('tg',1500)}
 else if('mine' in d){demo({...P},tgNote(),1100);capture('me',1500)}
 else if(d.kbt!==undefined){allOff();kbT=d.kbt||null;apply();sync()}
 else if('judge' in d){const j=judge(CH[ci].s[si].tg);
  if(!j.out.length){msg.innerHTML='일치도 100%. 모든 항목이 목표와 가까워요. 귀로 한 번 더 비교해보세요.';if(!usedAns)check(0)}
  else msg.innerHTML=`일치도 ${j.score}%. 힌트 — ${j.out[0]}`}
 else if('gchk' in d){const g=GQ[gstep][0],m=judge(CH[ci].s[si].tg).out.find(x=>x.startsWith('<b>'+g+':'));$('#gmsg').innerHTML=m?m.replace(/^<b>.*?<\/b> /,''):'좋아요. 이 질문은 목표와 가까워요. 다음으로 넘어가요.'}
 else if(d.gnav){gstep=Math.max(0,Math.min(GQ.length,gstep+ +d.gnav));const tg=CH[ci].s[si].tg;while($('#gd').nextSibling&&!$('#gd').nextSibling.querySelector?.('[data-reset]'))$('#gd').nextSibling.remove();$('#gd').outerHTML=gdHTML(tg);sync();$('#gd').scrollIntoView({block:'nearest',behavior:'smooth'})}
 else if('reset' in d){allOff();Object.assign(P,D,CH[ci].s[si].p||{});apply();sync()}
 else if(d.tab){tab=d.tab;render()}
 else if('quiz' in d){const z=QZ[CH[ci].s[si].qz||'wave'];if(qa===null)qa=Math.floor(Math.random()*z.o.length);demo(z.o[qa][1],60,z.dur||1000);b.textContent='다시 듣기';msg.textContent='들은 소리를 아래에서 고르세요. 몇 번이든 다시 들어도 돼요.'}
 else if(d.hear){const z=QZ[CH[ci].s[si].qz||'wave'];demo(z.o[+d.hear][1],60,z.dur||800)}
 else if(d.ans){const z=QZ[CH[ci].s[si].qz||'wave'];if(qa===null){msg.textContent='먼저 "문제 듣기"를 누르세요.';return}const ok=+d.ans===qa;streak=ok?streak+1:0;
  msg.textContent=(ok?'정답이에요. ':'아쉬워요. 정답은 "'+z.o[qa][0]+'"예요. ')+'연속 '+streak+'번 맞힘'+(streak>=3?' — 통과!':'');
  if(streak>=3)check(0);qa=null;$('[data-quiz]').textContent='다음 문제 듣기'}
 else if(d.rq!==undefined){const q=CH[ci].s[si].rq[+d.rq],ok=+d.o===q.a,box=b.closest('.rq');box.querySelectorAll('button').forEach((x,i)=>{x.classList.toggle('ok',ok&&i===q.a);x.classList.toggle('no',x===b&&!ok)});box.querySelector('.why').innerHTML=ok?'<b>맞아요.</b> '+q.w:'<b>다시 생각해보세요.</b>';
  if(ok){box.dataset.ok=1;if(mode!=='read'&&[...document.querySelectorAll('.rq')].every(x=>x.dataset.ok))check(0)}}
});
// ---------- 건반 ----------
let OCT=4,hold=false,ped=false;const kb=$('#kb'),held=new Map(),kd=new Map(),latch=new Set(),mdn=new Set(),msus=new Set();
const WH=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24],BL=[[1,0],[3,1],[6,3],[8,4],[10,5],[13,7],[15,8],[18,10],[20,11],[22,12]];
const narrow=matchMedia('(max-width:560px)'); // 폴드 8 커버 화면(10:16)은 한 옥타브
const note=i=>12*(OCT+1)+i,keyEl=n=>kb.querySelector(`[data-i="${n-12*(OCT+1)}"]`),mark=(n,f)=>{const el=keyEl(n);el&&el.classList.toggle('dn',f)};
function buildKb(){ // 좁은 화면(폴드 접었을 때 등)은 한 옥타브만 크게, 넓으면 두 옥타브
 const N=narrow.matches?8:15,bw=60/N;
 kb.innerHTML=WH.slice(0,N).map(i=>`<div class="w" data-i="${i}">${i%12===0?'C'+(OCT+i/12):''}</div>`).join('')+BL.filter(b=>b[1]<N-1).map(b=>`<div class="k" data-i="${b[0]}" style="left:${(b[1]+1)/N*100-bw/2}%;width:${bw}%"></div>`).join('');
 $('#octv').textContent='옥타브 '+OCT;
}
function allOff(){ // 울리는 음을 모두 끄기 (장 이동, 창 전환, 모드 변경 때)
 if(ac)[...V.keys()].forEach(k=>k!=='demo'&&release(k));MS=[];held.clear();kd.clear();latch.clear();mdn.clear();msus.clear();ped=false;if(ac)bnd.offset.value=0;
 hwPanic();
 kb.querySelectorAll('.dn').forEach(e=>e.classList.remove('dn'));
}
function press(n){ // 건반 누름. "음 유지"가 켜져 있으면 누를 때마다 켜고 끄기
 if(hwLearn())return hwPress(n);
 if(mode!=='lab')return false;
 if(!hold){on(n);mark(n,true);return true}
 if(latch.has(n)){off(n);latch.delete(n);mark(n,false);return false}
 const old=[...latch];on(n);latch.add(n);mark(n,true);old.forEach(m=>{off(m);latch.delete(m);mark(m,false)});return false;
}
const lift=n=>{if(hwLearn())hwNote(n,false);else off(n);mark(n,false)};
kb.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-i]');if(!k)return;e.preventDefault();const n=note(+k.dataset.i);if(press(n))held.set(e.pointerId,n)});
kb.addEventListener('pointermove',e=>{ // 누른 채 옆 건반으로 미끄러지면 그 음으로
 const h=held.get(e.pointerId);if(h===undefined)return;const el=document.elementFromPoint(e.clientX,e.clientY),k=el&&el.closest('#kb [data-i]');if(!k)return;
 const n=note(+k.dataset.i);if(n===h)return;if(hwLearn()){lift(h);if(press(n))held.set(e.pointerId,n);else held.delete(e.pointerId)}else{on(n);mark(n,true);lift(h);held.set(e.pointerId,n)}});
const up=e=>{const h=held.get(e.pointerId);if(h!==undefined){lift(h);held.delete(e.pointerId)}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('blur',allOff);document.addEventListener('visibilitychange',()=>{if(document.hidden)allOff()});
const setOct=o=>{o=Math.max(1,Math.min(6,o));if(o===OCT)return;allOff();OCT=o;buildKb()};
$('#octd').onclick=()=>setOct(OCT-1);$('#octu').onclick=()=>setOct(OCT+1);
$('#hold').onclick=()=>{hold=!hold;$('#hold').classList.toggle('on',hold);$('#hold').setAttribute('aria-pressed',hold);if(!hold)allOff()};
narrow.addEventListener('change',()=>{allOff();buildKb()});
// e.code를 써서 한글 입력 상태에서도 같은 자리의 키가 건반이 돼요
const KM={KeyA:0,KeyW:1,KeyS:2,KeyE:3,KeyD:4,KeyF:5,KeyT:6,KeyG:7,KeyY:8,KeyH:9,KeyU:10,KeyJ:11,KeyK:12};
addEventListener('keydown',e=>{if(!$('#start').hidden)return;const tg=e.target,rng=tg.type==='range';if(tg.tagName==='SELECT'||tg.tagName==='TEXTAREA'||(tg.tagName==='INPUT'&&!rng&&tg.type!=='checkbox'))return;if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.code;
 if(e.key==='ArrowRight'&&!rng){go(1);return}if(e.key==='ArrowLeft'&&!rng){go(-1);return}
 if(k==='KeyZ')setOct(OCT-1);if(k==='KeyX')setOct(OCT+1);
 if(k in KM){const n=note(KM[k]);if(press(n))kd.set(k,n)}});
addEventListener('keyup',e=>{const k=e.code;if(kd.has(k)){lift(kd.get(k));kd.delete(k)}});
// ---------- MIDI 건반 (Web MIDI가 있는 브라우저에서만) ----------
// 받는 것: 노트(세기 포함), 서스테인 페달(CC 64), 피치 벤드(±2 반음), 모든 음 끄기(CC 120·123). 나머지 CC는 무시해요.
// (카시오 건반은 건반을 칠 때마다 CC 88을 같이 보내는데 이것도 여기서 걸러져요)
const mOff=n=>{if(mdn.delete(n)){if(ped)msus.add(n);else{off('m'+n);mark(n,false)}}};
function midiMsg(e){
 const d=e.data;if(!d||d.length<2||mode!=='lab'||!$('#start').hidden)return;const s=d[0]&0xf0,a=d[1],b=d[2]||0;
 if(s===0x90&&b){if(a<21||a>108)return;msus.delete(a);mdn.add(a);on(a,'m'+a,.3+.7*(b/127)**1.5);mark(a,true)}
 else if(s===0x80||s===0x90)mOff(a);
 else if(s===0xb0){
  if(a===64){const p=b>=64;if(ped&&!p)msus.forEach(n=>{off('m'+n);mark(n,false)}),msus.clear();ped=p}
  else if(a===120||a===123){[...mdn,...msus].forEach(n=>{off('m'+n);mark(n,false)});mdn.clear();msus.clear()}}
 else if(s===0xe0&&ac)bnd.offset.setTargetAtTime(((b<<7|a)-8192)/8192*200,ac.currentTime,.005);
}
const mb=$('#midi');let MA=null;
function midiScan(){
 const ins=[...MA.inputs.values()].filter(i=>i.state!=='disconnected');ins.forEach(i=>{i.onmidimessage=midiMsg});
 if(!ins.length){[...mdn,...msus].forEach(n=>{off('m'+n);mark(n,false)});mdn.clear();msus.clear();ped=false}
 mb.classList.toggle('on',ins.length>0);mb.title=ins.length?'연결됨: '+ins.map(i=>i.name).join(', '):'연결된 MIDI 건반이 없어요. USB로 꽂으면 바로 잡혀요.';
}
async function midiOn(ask){
 if(MA)return midiScan();
 try{MA=await navigator.requestMIDIAccess();MA.onstatechange=midiScan;midiScan();if(ask&&!mb.classList.contains('on'))alert(mb.title)}
 catch(e){mb.title='브라우저에서 MIDI 사용이 막혀 있어요. 주소창 왼쪽 사이트 설정에서 MIDI를 허용해 주세요.';if(ask)alert(mb.title)}
}
if(navigator.requestMIDIAccess){mb.hidden=false;mb.onclick=()=>{boot();midiOn(true)};
 // 전에 허용해 둔 적이 있으면 묻지 않고 바로 연결해요
 if(navigator.permissions)navigator.permissions.query({name:'midi'}).then(r=>{if(r.state==='granted')midiOn(false)}).catch(()=>{})}
// ---------- MM2 학습용 MIDI: 안내를 보면서 실제 본체를 쳐요 ----------
// 커스텀 에디터와 같이, 건반에서는 연주 정보만 넘기고 음색을 바꾸는 CC와 프로그램 체인지는 막아요.
const HWLEARN={mm2:1,mg:1,mml:1,mmc:1},hwLearn=()=>!!HWLEARN[mode];
const HWCC=new Set([1,64,120,123]),hwHeld=new Set();
let HMA=null,HWOUT=null,HWIN=null,hwChan=0;
const hwStat=t=>{$('#hwstat').textContent=t};
function hwShow(){
 const on=hwLearn();$('#hwmidi').hidden=!on;
 if(on&&navigator.permissions)navigator.permissions.query({name:'midi'}).then(r=>{if(r.state==='granted')hwConnect(false)}).catch(()=>{});
 if(!on)hwPanic();
}
function hwNote(n,down){
 if(!HWOUT)return;
 HWOUT.send([(down?0x90:0x80)|hwChan,n,down?100:0]);
 if(down)hwHeld.add(n);else hwHeld.delete(n);
 mark(n,down);
}
function hwPress(n){
 if(!HWOUT){hwStat('먼저 MIDI 연결을 누르고 MM2 칸에서 MicroMonsta2를 고르세요.');return false}
 hwNote(n,true);return true;
}
function hwPanic(){
 if(HWOUT){hwHeld.forEach(n=>HWOUT.send([0x80|hwChan,n,0]));HWOUT.send([0xB0|hwChan,123,0])}
 hwHeld.clear();
}
function hwFill(){
 const outs=[...HMA.outputs.values()].filter(o=>o.state!=='disconnected');
 const ins=[...HMA.inputs.values()].filter(i=>i.state!=='disconnected');
 const o=$('#hwout'),k=$('#hwkbd'),ov=o.value,kv=k.value;
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 o.innerHTML='<option value="">출력 없음</option>'+outs.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
 k.innerHTML='<option value="">건반 없음</option>'+ins.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
 const auto=outs.find(x=>/monsta|mm2/i.test(x.name||''));
 o.value=ov&&[...o.options].some(x=>x.value===ov)?ov:(auto?auto.id:'');
 k.value=kv&&[...k.options].some(x=>x.value===kv)?kv:'';
 hwSetOut();hwSetKbd();
}
function hwSetOut(){
 hwPanic();
 HWOUT=HMA&&HMA.outputs.get($('#hwout').value)||null;
 $('#hwconn').classList.toggle('on',!!HWOUT);
 hwStat(HWOUT?'연결됨: '+HWOUT.name+' · 채널 '+(hwChan+1)+'. 화면 건반이나 USB 건반으로 치면 본체에서 소리가 나요.':'MIDI는 열렸지만 MM2가 안 보여요. USB를 확인하고 MM2 칸에서 고르세요.');
}
function hwSetKbd(){
 if(HWIN)HWIN.onmidimessage=null;
 HWIN=HMA&&HMA.inputs.get($('#hwkbd').value)||null;
 if(HWIN)HWIN.onmidimessage=hwFwd;
}
function hwFwd(e){
 const d=e.data;if(!d||!HWOUT||!hwLearn()||!$('#start').hidden)return;const s=d[0],t=s&0xF0;
 if(s<0x80||s>=0xF0||t===0xC0||(t===0xB0&&!HWCC.has(d[1])))return;
 if(HWOUT&&HWIN&&HWIN.name===HWOUT.name)return;
 const m=Array.from(d);m[0]=t|hwChan;HWOUT.send(m);
 if(t===0x90&&d[2])mark(d[1],true);else if(t===0x80||t===0x90)mark(d[1],false);
}
async function hwConnect(ask){
 if(!navigator.requestMIDIAccess){hwStat('이 브라우저는 Web MIDI를 지원하지 않아요. PC Chrome으로 여세요.');return}
 if(HMA)return hwFill();
 try{HMA=await navigator.requestMIDIAccess();HMA.onstatechange=hwFill;hwFill()}
 catch(e){hwStat('MIDI 권한이 막혀 있어요. 주소창 왼쪽 사이트 설정에서 MIDI를 허용해 주세요.');if(ask)alert($('#hwstat').textContent)}
}
$('#hwch').innerHTML=[...Array(16)].map((_,i)=>`<option value="${i}">${i+1}</option>`).join('');
$('#hwconn').onclick=()=>hwConnect(true);
$('#hwout').onchange=hwSetOut;
$('#hwkbd').onchange=hwSetKbd;
$('#hwch').onchange=e=>{hwPanic();hwChan=+e.target.value;if(HWOUT)hwStat('연결됨: '+HWOUT.name+' · 채널 '+(hwChan+1)+'. 본체 SYSTEM S02와 같은 번호로 맞추세요.')};
// ---------- 그림 ----------
const oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100),ff=oc.createBiquadFilter();
const NF=160,fr=new Float32Array(NF).map((_,i)=>40*2**(i/(NF-1)*9)),mg=new Float32Array(NF),ph=new Float32Array(NF);
let td,fd,cap=null,lastSound=-1e9,COL=null,ideal=null,idealKey='';
const CAPS={tg:null,me:null}; // 맞추기: 목표 소리와 내 소리의 스펙트럼(가장 컸던 값)
function capture(w,ms){if(!an)return;CAPS[w]=new Uint8Array(an.frequencyBinCount);cap={buf:CAPS[w],until:performance.now()+ms}}
const colors=()=>{const cs=getComputedStyle(document.documentElement),g=k=>cs.getPropertyValue(k).trim();COL={acc:g('--acc'),dim:g('--dim'),line:g('--line'),warm:g('--warm'),ok:g('--ok')}};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>COL=null);
function cx(id){const c=document.getElementById(id);if(!c)return null;const d=devicePixelRatio||1,w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(!w||!h)return null;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.clearRect(0,0,w,h);return[g,w,h,d,c]}
// 소리가 안 날 때(복습 포함) 보여줄 계산한 그림: 가운데 도(C4) 한 음의 배음을 필터에 통과시킨 것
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
 if(V.size)lastSound=now;const live=an&&mode==='lab'&&now-lastSound<2500,Q=cur();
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
  if(LN&&ac&&mode==='lab'){const t=ac.currentTime;let px,py; // 지금 소리가 어디쯤인지 점으로
   if(LN.t1===null){const e=t-LN.t0;px=X(Math.min(e,tr-.02));py=Y(envAt(LN,e))}else{const e=t-LN.t1;if(e<LN.r*1.5){px=X(tr+Math.min(e,E.r));py=Y(rel(LN.g1,e,LN.r))}}
   if(px!==undefined){g.beginPath();g.arc(px,py,6*d,0,7);g.fillStyle=warm;g.fill()}}
  lab(g,d,mode!=='lab'?'점선 = 건반을 떼는 순간':'점선 = 건반 뗌 · 주황 점 = 지금 소리')}
}
buildKb();document.body.dataset.mode=mode;render(true);draw();{const s0=history.state;if(s0&&s0.v&&s0.v!=='app')show(s0);else{history.replaceState({v:'top'},'');menu()}}
}

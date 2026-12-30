/* VIRALIS — fictional tabletop-style response scoring, not an epidemiological
   or clinical model. Every unit, cost and effect is invented for the game. */
(function(root){
const SPEC=[
 {id:"001",name:"NEXUS",kr:"넥서스",type:"DNA",color:"#B4ED48",concept:"기본 전략",traits:[4,2,2],route:"호흡기",research:2,level:1,desc:"첫 대응의 균형을 시험하는 입문 시나리오. 한정된 자원을 효과적으로 사용하십시오.",shape:"poly"},
 {id:"002",name:"CRIMSON",kr:"크림슨",type:"RNA",color:"#F23848",concept:"위기 관리",traits:[2,3,5],route:"접촉",research:3,level:3,desc:"의료 부담이 큰 가상 위기입니다. 시민 보호와 의료 지원의 균형을 판단하십시오.",shape:"sphere"},
 {id:"003",name:"PHANTOM",kr:"팬텀",type:"RNA",color:"#43D9E1",concept:"정보 분석",traits:[3,5,3],route:"매개체",research:4,level:4,desc:"초기 보고서의 불확실성이 높은 시나리오. 정보가 갱신되면 계획을 재검토하십시오.",shape:"coil"},
 {id:"004",name:"HELIX",kr:"헬릭스",type:"DNA",color:"#69F1B5",concept:"연구 협력",traits:[3,3,2],route:"복합",research:1,level:2,desc:"연구 카드의 가치가 높은 표본입니다. 초기 연구와 다른 대응 분야 사이의 균형을 고려하세요.",shape:"helix"},
 {id:"005",name:"ONYX",kr:"오닉스",type:"RNA",color:"#C2A0FF",concept:"의료 안정",traits:[2,4,4],route:"접촉",research:5,level:4,desc:"의료 카드와 정보 카드의 효율이 높으며 연구 투자에는 제약이 있습니다.",shape:"onyx"},
 {id:"006",name:"PULSE",kr:"펄스",type:"RNA",color:"#FFAD54",concept:"초기 조율",traits:[5,1,2],route:"호흡기",research:3,level:3,desc:"초기 조율 카드의 영향이 큰 가상 표본입니다. 후반 자원과 초기 투자의 균형을 판단하세요.",shape:"pulse"},
 {id:"007",name:"SPECTRE",kr:"스펙터",type:"DNA",color:"#B8A5EC",concept:"정보 불확실",traits:[2,5,3],route:"매개체",research:4,level:4,desc:"정보 카드에 높은 가치가 부여된 시나리오입니다. 중간 보고의 변화에 주목하세요.",shape:"spectre"},
 {id:"008",name:"TITAN",kr:"타이탄",type:"DNA",color:"#FF6D64",concept:"치료 자원",traits:[3,2,5],route:"접촉",research:4,level:5,desc:"의료 지원 카드의 가치가 높지만 다른 분야를 완전히 포기하면 손해가 발생하는 표본입니다.",shape:"titan"},
 {id:"009",name:"ECHO",kr:"에코",type:"RNA",color:"#69BFFF",concept:"복합 지원",traits:[3,3,3],route:"복합",research:3,level:2,desc:"여러 게임 카드가 비슷한 가치를 지닙니다. 돌발 사건에 맞춘 선택이 중요합니다.",shape:"echo"},
 {id:"010",name:"PRISM",kr:"프리즘",type:"DNA",color:"#6DE7D5",concept:"분산 전략",traits:[4,4,2],route:"매개체",research:2,level:3,desc:"현장 지원과 정보, 연구 카드의 조합을 검토하는 표본입니다.",shape:"prism"},
 {id:"011",name:"OMEGA",kr:"오메가",type:"RNA",color:"#F1CE62",concept:"고난도 균형",traits:[4,3,4],route:"접촉",research:5,level:5,desc:"여러 분야의 균형과 까다로운 자원 배분을 요구하는 고난도 표본입니다.",shape:"omega"},
 {id:"012",name:"JUNK",kr:"정크",type:"DNA",color:"#C5EC50",concept:"변칙 대응",traits:[3,4,3],route:"복합",research:3,level:4,desc:"조율과 연구에 특별 협력이 제공되는 변칙 표본입니다. 긴 잠복기의 정보 불확실성도 고려하십시오.",shape:"junk"}
];
const ROUTE_CARD={"호흡기":2,"접촉":1,"매개체":3,"복합":4};
// Card values derive from the printed five-point game traits and the printed
// specimen concept. These are invented tabletop modifiers, not clinical rules.
// A mild theme modifier differentiates specimens with adjacent trait profiles.
const CONCEPT_MOD={
 "연구 협력":[1,1,1,1,1.15],
 "정보 분석":[1,1,1,1.12,1],
 "정보 불확실":[1,1,1,1.12,1],
 "치료 자원":[1,1.12,1,1,1],
 "의료 안정":[1,1.05,1,1.10,1],
 "초기 조율":[1,1,1.12,1,1],
 "분산 전략":[1.12,1,1,1.08,1],
 "변칙 대응":[1,1,1.80,1,1.55]
};
const profileCache=new WeakMap();
function cardWeights(p){
 // Immutable authored specimens get cached; hypothetical copies in tests do not
 // affect the actual scenario. All five base values are positive.
 if(SPEC.includes(p)&&profileCache.has(p))return profileCache.get(p);
 const [spread,latency,fatal]=p.traits, difficulty=p.research;
 const traitValues=[
  Math.exp(.36*(spread-3)),
  Math.exp(.68*(fatal-3)),
  Math.exp(.22*(spread-3)+.40*(3-latency)),
  Math.exp(.47*(latency-3)),
  Math.exp(.68*(3-difficulty))
 ];
 const theme=CONCEPT_MOD[p.concept]||[1,1,1,1,1];
 const w=traitValues.map((v,i)=>v*theme[i]*(i===ROUTE_CARD[p.route]?1.08:1));
 // Preserve a common total card-value budget while letting printed traits shift priorities.
 const scale=5.4/w.reduce((a,b)=>a+b,0);
 const values=Object.freeze(w.map(v=>v*scale));
 if(SPEC.includes(p))profileCache.set(p,values);
 return values;
}
const POLICY=[
 {name:"격리 위치",english:"ISOLATION",symbol:"◎",labels:["기존 체계","자가 격리 지원","분산 격리 운영","전문 시설 운영"],cost:[0,5,15,25],descs:["추가 지원 없음","생활 지원","기존 공공시설 지원","전문 인력과 시설 지원"]},
 {name:"병원 치료",english:"TREATMENT",symbol:"✚",labels:["기존 의료","의료 물자 지원","의료진 지원","의료시설 확충"],cost:[0,10,20,30],descs:["기존 지원 유지","기초 의료 자원","전문 인력 지원","가상 수용 능력 강화"]},
 {name:"대응 속도",english:"RESPONSE",symbol:"◷",labels:["일반 대응","현장 조율 강화","비상 대응"],cost:[0,10,20],descs:["일반 일정","지원 일정 조정","추가 준비 지원"]},
 {name:"감시",english:"SURVEILLANCE",symbol:"⌖",labels:["기본 보고","감시 지원","검사 체계 지원","통합 감시망"],cost:[0,5,15,25],descs:["기초 데이터","보고서 보강","정보 정확도 개선","추가 분석 지원"]},
 {name:"백신",english:"VACCINATION",symbol:"⌬",labels:["연구 보류","기초 연구 지원","연구 시설 지원","집중 연구"],cost:[0,10,20,35],descs:["추가 연구 없음","연구 프로젝트 개시","연구 자원 확대","가상의 집중 프로젝트"]}
];
// All modifiers are dimensionless, fictional board-game card multipliers.
const option=(title,cost,mod,desc)=>({title,cost,mod,desc});
const EVENTS=[
 {id:"AID",title:"긴급 자원 지원",desc:"추가로 10 RP를 확보했습니다. 지원 방식에 따라 후반 카드 효율이 달라집니다.",bonus:10,focus:[0,1,2],options:[
 option("일반 예산 편입",0,[1,1,1,1,1],"장점: 10 RP 전액 자유 사용 · 단점: 별도 카드 강화 없음"),
 option("현장 조율 지원",5,[1.18,1,1.28,1,1],"장점: 격리·조율 카드 강화 · 단점: 5 RP 사용"),
 option("의료·연구 협력",5,[1,1.20,1,1,1.22],"장점: 의료·연구 카드 강화 · 단점: 5 RP 사용")]},
 {id:"MED",title:"의료 체계에 부담",desc:"가상의 의료 지원 카드에 부담이 발생했습니다.",bonus:0,focus:[1,2],options:[
 option("기존 계획 유지",0,[1,.76,1,1,1],"장점: RP 보존 · 단점: 의료 카드 약화"),
 option("긴급 의료 지원",10,[1,1.30,1,1,1],"장점: 의료 카드 효율 회복 및 강화 · 단점: 10 RP 사용"),
 option("지원 인력 재배치",0,[.84,1.06,.85,1,1],"장점: 의료 카드 회복 · 단점: 격리·조율 카드 약화")]},
 {id:"DELAY",title:"연구 일정 지연",desc:"가상 연구 프로젝트에 일정 조정이 필요합니다.",bonus:0,focus:[4,3,0],options:[
 option("일정 수용",0,[1,1,1,1,.65],"장점: RP 보존 · 단점: 연구 카드 효율·진척 저하"),
 option("긴급 연구 지원",10,[1,1,1,1,1.18],"장점: 연구 카드·진척 회복 · 단점: 10 RP 사용"),
 option("연구 자원 재배치",0,[1.12,1.12,1,1.15,.35],"장점: 격리·의료·감시 카드 강화 · 단점: 연구 효율 추가 저하")]},
 {id:"SUPPORT",title:"시민 협조 확대",desc:"자원봉사 지원을 어떤 게임 분야에 연결할지 결정하세요.",bonus:0,focus:[0,3],options:[
 option("기본 협조 체계",0,[1.08,1,1,1.08,1],"장점: 격리·감시 소폭 강화 · 단점: 집중 지원 없음"),
 option("현장 지원 집중",5,[1.38,1,1.12,1,1],"장점: 격리·조율 강화 · 단점: 5 RP 사용"),
 option("정보 지원 집중",5,[1,1,1,1.40,1],"장점: 감시 카드 강화 · 단점: 5 RP 사용")]},
 {id:"DATA",title:"새로운 조사 보고서",desc:"추가 자료를 받았습니다. 처리 방식에 따라 카드 가치가 변합니다.",bonus:0,focus:[3,1],options:[
 option("기본 자료 반영",0,[1,1,1,1.10,1],"장점: RP 보존 · 단점: 감시 소폭 강화에 그침"),
 option("통합 분석",5,[1,1,1,1.42,1.12],"장점: 감시·연구 강화 · 단점: 5 RP 사용"),
 option("의료진에 우선 전달",0,[1,1.15,1,0.88,1],"장점: 의료 카드 강화 · 단점: 감시 효율 약화")]},
 {id:"LOG",title:"지원 물자 부족",desc:"가상의 지원물자 배분에 문제가 생겼습니다.",bonus:0,focus:[0,1],options:[
 option("기존 배송 일정",0,[.85,.85,1,1,1],"장점: RP 보존 · 단점: 격리·의료 약화"),
 option("긴급 물자 계약",10,[1.12,1.12,1,1,1],"장점: 격리·의료 강화 · 단점: 10 RP 사용"),
 option("내부 자원 전환",0,[1.08,1.08,1,.88,.88],"장점: 격리·의료 회복 · 단점: 감시·연구 약화")]},
 {id:"SHIFT",title:"근무 체계 조정",desc:"대응본부의 가상 조직 운영을 재검토합니다.",bonus:0,focus:[2,1],options:[
 option("기존 운영 유지",0,[1,1,.78,1,1],"장점: RP 보존 · 단점: 조율 약화"),
 option("지원 교대팀 구성",5,[1,1.10,1.28,1,1],"장점: 의료·조율 강화 · 단점: 5 RP 사용"),
 option("업무 재분배",0,[.85,1,1.12,.84,1],"장점: 조율 회복 · 단점: 격리·감시 약화")]},
 {id:"LAB",title:"공동 연구 제안",desc:"외부 가상 연구팀이 협력 프로젝트를 제안했습니다.",bonus:0,focus:[4,3],options:[
 option("독립 연구 유지",0,[1,1,1,1,1],"장점: RP 보존 · 단점: 협력 강화 없음"),
 option("공동 연구 승인",10,[1,1,1,1.08,1.48],"장점: 연구·감시 강화 · 단점: 10 RP 사용"),
 option("자료 공유만 승인",0,[1,1,.90,1.15,1.08],"장점: 감시·연구 소폭 강화 · 단점: 조율 약화")]},
 {id:"SYS",title:"전산 체계 장애",desc:"가상의 정보 지원 시스템에 장애가 발생했습니다.",bonus:0,focus:[3,2],options:[
 option("수동 업무",0,[1,1,.9,.68,1],"장점: RP 보존 · 단점: 조율·감시 약화"),
 option("복구팀 투입",10,[1,1,1.08,1.23,1],"장점: 정보·조율 강화 · 단점: 10 RP 사용"),
 option("임시 지원 전환",0,[1,.85,1.1,1,.82],"장점: 조율·감시 회복 · 단점: 의료·연구 약화")]},
 {id:"FUND",title:"시민 지원 기금",desc:"5 RP의 추가 자원과 특별 협력 선택권이 제공됩니다.",bonus:5,focus:[0,1,3],options:[
 option("자유 배분",0,[1,1,1,1,1],"장점: 5 RP 자유 사용 · 단점: 카드 강화 없음"),
 option("지원 본부 협력",5,[1.25,1.15,1,1,1],"장점: 격리·의료 강화 · 단점: 5 RP 사용"),
 option("정보 연구 협력",5,[1,1,1,1.22,1.25],"장점: 감시·연구 강화 · 단점: 5 RP 사용")]}
];
function eventChoice(s,i=0){return s.event.options[i]||s.event.options[0]}
function phaseBudget(s,a,i=0){return 100-cost(a)+s.event.bonus-eventChoice(s,i).cost}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const softCap=(x,knee,cap)=>x<=knee?Math.max(0,x):cap-(cap-knee)*Math.exp(-(x-knee)/(cap-knee));
function hash(s){let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0}
function rand(seed){let a=hash(seed);return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function assignSpecimen(seed){return SPEC[Math.floor(rand("specimen|"+String(seed))()*SPEC.length)].id}
function scenario(seed,id){
 id=id||assignSpecimen(seed);
 const r=rand(seed+"|"+id),p=SPEC.find(x=>x.id===id)||SPEC[0];
 const event=EVENTS[Math.floor(r()*EVENTS.length)];
 return {seed:String(seed),id:p.id,event,urban:[.88+r()*.25,.88+r()*.25,.9+r()*.2,.88+r()*.25,.85+r()*.25],baseline:[Math.round(1800+1000*r()),Math.round(2200+1200*r())],areas:Array.from({length:6},()=>Math.round(20+r()*65)),facility:Math.round(55+r()*30)};
}
function cost(a){return a.reduce((s,l,i)=>s+POLICY[i].cost[l],0)}
function upgradeCost(a,b){return b.reduce((s,l,i)=>s+Math.max(0,POLICY[i].cost[l]-POLICY[i].cost[a[i]]),0)}
const gain=[0,.27,.50,.92];
const tierGain=(i,l)=>i===2&&l===2?.68:gain[l];
// Initial field capacity tapers gradually rather than using a hard budget cutoff.
const deploymentEfficiency=(rp,s)=>Math.max(0,1-(.000075+(70-(s?.facility??70))*.0000022)*Math.pow(Math.max(0,rp-45),2));
function researchProgress(s,a,b=a,choice=0,p=SPEC.find(x=>x.id===s.id)){
 const scale=135*(1.13-p.research*.085);
 const first=Math.round(clamp(.39*gain[a[4]]*scale,0,100));
 const final=Math.max(first,Math.round(clamp(gain[b[4]]*scale*eventChoice(s,choice).mod[4],0,100)));
 return {first,final};
}
function outcome(s,a,b,choice=0){
 const p=SPEC.find(x=>x.id===s.id),event=s.event,decision=eventChoice(s,choice);
 const base=s.baseline,total=base[0]+base[1],weights=cardWeights(p),research=researchProgress(s,a,b,choice,p);
 const per=(levels,phase)=>{
  let v=levels.map((l,i)=>{
   // Fictional event commissioning: a supported card's newly added tier
   // gains graded deployment value. Existing cards retain their full second-stage benefit.
   const inc=phase===2?Math.max(0,tierGain(i,l)-tierGain(i,a[i])):0;
   const commissioning=phase===2?inc*(.08+Math.min(.84,Math.max(0,decision.mod[i]-1)*2.4)):0;
   return (tierGain(i,l)+commissioning)*weights[i]*s.urban[i]*(phase===1?1:decision.mod[i]);
  });
  if(phase===1){
   const capacity=deploymentEfficiency(cost(levels),s);
   v=v.map(x=>x*capacity);
   v[4]*=.52;
  }
  else v[4]*=(a[4]>0?1.58:.53);
  const synergy=(Math.min(v[0],v[3])*.19+Math.min(v[1],v[2])*.22+Math.min(v[1],v[4])*.1);
  const prevention=softCap(.29*v[0]+.16*v[2]+.17*v[3]+.23*v[4]+.08*v[1]+synergy*.22,.70,.90);
  const care=softCap(.43*v[1]+.13*v[2]+.12*v[3]+.13*v[0]+.13*v[4]+synergy,.72,.93);
  const benefit=softCap((prevention*.45+care*.62)*1.12,.78,.96);
  return {prevention,care,benefit,research:phase===1?research.first:research.final};
 };
 const m=per(a,1),f=per(b,2);
 const make=(v,base)=>{const infected=Math.round(base*3.2*(1-v.prevention)),loss=Math.min(infected,Math.round(base*(1-v.benefit)*.38));return {loss,infected,recovered:Math.min(infected-loss,Math.round(base*1.4*(.3+v.care*.7))),load:Math.round(clamp(90-v.care*73,10,99)),research:v.research}};
 const first=make(m,base[0]),last=make(f,base[1]),baselineFirst=Math.round(base[0]*.38),baselineLast=Math.round(base[1]*.38),baselineLoss=baselineFirst+baselineLast;
 const baselineInfected=Math.round(base[0]*3.2)+Math.round(base[1]*3.2);
 const loss=first.loss+last.loss,infected=first.infected+last.infected,recovered=first.recovered+last.recovered;
 const saved=Math.max(0,baselineLoss-loss),reduce=saved/baselineLoss;
 const prev=1-infected/(total*3.2),eff=Math.min(1,reduce/.66),stability=(100-(first.load+last.load)/2)/100;
 // The raw response index is an invented game outcome measure. It is deliberately
 // not a calibrated prediction or a real-world response recommendation.
 const impact=reduce*.60+prev*.25+eff*.10+stability*.05;
 // Event effects are already part of the impact. No separate reward for
 // increasing a card that was already well prepared in phase one.
 const raw=impact;
 return {first,last,loss,infected,recovered,saved,baselineLoss,baselineInfected,preventedInfections:Math.max(0,baselineInfected-infected),population:100000,reduce,raw,spent:cost(a)+upgradeCost(a,b)+decision.cost,eventChoice:choice,eventDecision:decision.title,research:f.research,firstRelief:clamp(1-first.loss/baselineFirst,0,1),lastRelief:clamp(1-last.loss/baselineLast,0,1)};
}
// Challenge benchmark: sample legal high-budget game plans and some plans that
// commit early, using only the invented policy-card rules. The distribution and elite reference are
// reproducible for each scenario; it is not based on actual players.
const plans=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<3;c++)for(let d=0;d<4;d++)for(let e=0;e<4;e++){const q=[a,b,c,d,e];plans.push({q,cost:cost(q)})}
const benchCache=new Map();
function benchmark(s){
 const key=s.seed+"|"+s.id+"|"+s.event.id;
 if(benchCache.has(key))return benchCache.get(key);
 const cap=100+s.event.bonus,legal=plans.filter(p=>p.cost>=85&&p.cost<=cap);
 const r=rand("alpha06-benchmark|"+key),sample=[],early=[],eliteCandidates=new Map();
 // Include every legal early-commitment plan to make simply spending the full
 // budget early a demanding comparison, in addition to two-phase plans.
 for(const plan of legal)if(plan.cost<=100){const raw=outcome(s,plan.q,plan.q).raw;sample.push(raw);early.push(raw)}
 const eligibleByChoice=s.event.options.map(o=>legal.filter(p=>p.cost<=cap-o.cost));
 for(let k=0;k<2400;k++){
  const choice=Math.floor(r()*s.event.options.length);
  const eligible=eligibleByChoice[choice];
  const b=eligible[Math.floor(r()*eligible.length)].q;
  const a=b.map(l=>r()<.45?l:Math.floor(r()*(l+1)));
  while(cost(a)>100){const candidates=a.map((l,i)=>l>0?i:-1).filter(i=>i>=0);a[candidates[Math.floor(r()*candidates.length)]]--}
  sample.push(outcome(s,a,b,choice).raw);
  let strong=-1;
  for(let trial=0;trial<3;trial++){
   const x=b.slice(),target=60+5*Math.floor(r()*7);
   while(cost(x)>Math.min(target,100)){const choices=x.map((l,i)=>l>0?i:-1).filter(i=>i>=0);x[choices[Math.floor(r()*choices.length)]]--;}
   strong=Math.max(strong,outcome(s,x,b,choice).raw);
  }
  sample.push(strong);
  const candidateKey=choice+"|"+b.join(",");
  if(strong>(eliteCandidates.get(candidateKey)?.raw??-1)) eliteCandidates.set(candidateKey,{b,choice,raw:strong});
 }
 // A separate deterministic elite reference: examine all legal phase-one
 // allocations for the strongest sampled final card configurations. It is
 // a bounded game search, not a population or epidemiological estimate.
 let peak=Math.max(...sample);
 const finalists=[...eliteCandidates.values()].sort((a,b)=>b.raw-a.raw).slice(0,24);
 for(const f of finalists)for(const p of plans)if(p.cost<=100&&p.q.every((l,i)=>l<=f.b[i])){
  peak=Math.max(peak,outcome(s,p.q,f.b,f.choice).raw);
 }
 sample.sort((a,b)=>a-b);early.sort((a,b)=>a-b);const result={sample,early,peak};benchCache.set(key,result);
 if(benchCache.size>60)benchCache.delete(benchCache.keys().next().value);
 return result;
}
function rating(s,raw){
 const {sample,early,peak}=benchmark(s);
 function percentileIn(values){let lo=0,hi=values.length;while(lo<hi){let m=(lo+hi)>>>1;if(values[m]<=raw+1e-10)lo=m+1;else hi=m}return lo/values.length}
 const percentile=.90*percentileIn(sample)+.10*percentileIn(early);
 // Alpha 0.8: distinguish a reasonable B from elite A/S while still requiring
 // a strong relative outcome for C. The anchors are validated on blind and
 // independently authored game-card strategies, not real player statistics.
 const anchors=[[0,0],[.30,40],[.70,60],[.78,74],[.975,86],[.997,95],[1,100]];
 let score=0;
 for(let i=1;i<anchors.length;i++)if(percentile<=anchors[i][0]){let [x0,y0]=anchors[i-1],[x1,y1]=anchors[i];score=Math.floor(y0+(percentile-x0)/(x1-x0)*(y1-y0)+1e-8);break}
 // F remains F, but acknowledge absolute game impact rather than compressing
 // useful yet weak responses to almost zero points. Zero investment stays zero.
 if(score<40)score=Math.max(score,Math.min(39,Math.floor(raw*60)));
 // A/S additionally require closeness to a strong scenario-specific reference.
 // This prevents percentile inflation from merely beating poor sampled plans.
 if(score>=86){
   const quality=peak>0?raw/peak:0;
   const eliteCap=quality<.985?85:quality<.998?Math.floor(86+(quality-.985)/.013*9):Math.min(100,95+Math.floor((quality-.998)/.002*5+1e-8));
   score=Math.min(score,eliteCap);
 }
 const grade=score>=95?"S":score>=86?"A":score>=74?"B":score>=60?"C":score>=40?"D":"F";
 return {score,grade,percentile};
}
function calc(s,a,b,choice=0){
 const p=SPEC.find(x=>x.id===s.id),base=s.baseline;
 const o=outcome(s,a,b,choice),{first,last}=o,{score,grade,percentile}=rating(s,o.raw);
 const initial=interimAssessment(s,first);
 const alternatives=s.event.options.map((option,i)=>({i,cost:option.cost})).filter(x=>upgradeCost(a,b)<=phaseBudget(s,a,x.i)).map(x=>({...x,impact:x.i===choice?o.raw:outcome(s,a,b,x.i).raw}));
 const bestAlt=Math.max(o.raw,...alternatives.map(x=>x.impact)),worstAlt=Math.min(o.raw,...alternatives.map(x=>x.impact));
 const gap=bestAlt-o.raw,eventFit=alternatives.length<2?null:gap<=.002?1:clamp(1-gap/Math.max(.015,bestAlt-worstAlt),0,1);
 const weights=cardWeights(p),values=b.map((l,i)=>l*weights[i]),best=values.indexOf(Math.max(...values));
 const title=grade==="S"?"생명의 수호자":grade==="A"?"탁월한 대응 책임자":grade==="F"?"재검토가 필요한 대응":["현장 조정관","의료 대응 전문가","신속 대응 책임자","역학 분석 전문가","연구 전략가"][best];
 const history=Array.from({length:31},(_,d)=>{let fraction=d<=15?d/15:(d-15)/15;let q=Math.pow(fraction,1.37);return {day:d,infected:Math.round((d<=15?0:first.infected)+(d<=15?first.infected:last.infected)*q),loss:Math.round((d<=15?0:first.loss)+(d<=15?first.loss:last.loss)*q),recovered:(d<=15?0:first.recovered)+Math.floor((d<=15?first.recovered:last.recovered)*q),baseline:Math.round((d<=15?0:Math.round(base[0]*3.2))+Math.round((d<=15?base[0]:base[1])*3.2)*q)}});
 for(const h of history)h.recovered=Math.min(h.recovered,h.infected-h.loss);
 return {...o,score,grade,title,history,assessment:{percentile,eventFit,eventGap:gap,alternatives:alternatives.length,initial,firstRelief:o.firstRelief,lastRelief:o.lastRelief,remaining:100+s.event.bonus-o.spent}};
}
// Qualitative, deliberately coarse feedback against an authored game benchmark;
 // not an estimate of population averages or a real medical recommendation.
 const firstBenchCache=new Map();
 function firstIndex(s,first){
  const baseLoss=Math.max(1,Math.round(s.baseline[0]*.38));
  const lossRelief=clamp(1-first.loss/baseLoss,0,1);
  const trendRelief=clamp(1-first.infected/(s.baseline[0]*3.2),0,1);
  return .55*lossRelief+.30*trendRelief+.15*(1-first.load/100);
 }
 function interimAssessment(s,first){
  const key=s.seed+"|"+s.id;
  let best=firstBenchCache.get(key);
  if(best===undefined){
   best=0;
   for(const p of plans)if(p.cost<=100)best=Math.max(best,firstIndex(s,outcome(s,p.q,p.q,0).first));
   firstBenchCache.set(key,best);
   if(firstBenchCache.size>60)firstBenchCache.delete(firstBenchCache.keys().next().value);
  }
  const index=firstIndex(s,first), relative=clamp(index/Math.max(best,.01),0,1);
  const entries=[
   [.94,"excellent","매우 안정적","현재 조건에서 가능한 초기 대응 성과에 가까워졌습니다."],
   [.80,"stable","안정적","초기 대응 효과가 뚜렷합니다. 남은 상황에 대비하세요."],
   [.60,"caution","주의","초기 대응 효과가 확인되지만 개선의 여지가 있습니다."],
   [.32,"danger","위험","초기 대응 효과가 제한적입니다. 추가 대응을 재검토하세요."],
   [0,"critical","심각","초기 대응의 성과가 부족합니다. 남은 자원을 신중히 활용하세요."]
  ];
  const [,tone,label,description]=entries.find(e=>relative>=e[0]);return {tone,label,description,index,relative};
 }
 root.Viralis={deploymentEfficiency,cardWeights,researchProgress,ROUTE_CARD,SPEC,POLICY,EVENTS,scenario,assignSpecimen,interimAssessment,cost,upgradeCost,calc,eventChoice,phaseBudget};
if(typeof module!=="undefined")module.exports=root.Viralis;
})(typeof globalThis!=="undefined"?globalThis:window);

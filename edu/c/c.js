/* 내 식사 점검 3분 v0.2 — 모든 계산은 이 기기 안에서만. 주소·코드에 이름·번호 없음 */
(function(){
var app=document.getElementById("app");
var IMG=function(id){return "../img/"+id+".webp"};
var Q=[
 {k:"age",sec:"기본",t:"연세가 어떻게 되세요?",s:"",g2:1,o:[["45","64세 이하"],["70","65~74세"],["78","75세 이상"]]},
 {k:"rice",sec:"식사",t:"한 끼에 밥을 얼마나 드세요?",s:"평소 집에서 먹는 양",g2:1,o:[["0.67","⅔공기 이하","F002"],["1","1공기","F002"],["1.5","1½공기","F001"],["2","2공기 이상","F001"]]},
 {k:"fruit",sec:"식사",t:"과일은 얼마나 드세요?",s:"",o:[["0","거의 안 먹음"],["1","하루 1번 조금"],["2","하루 1번 큰 접시"],["3","하루 2번 이상"]]},
 {k:"drink",sec:"식사",t:"단 음료를 드세요?",s:"믹스커피 · 콜라·사이다 · 주스 · 식혜",o:[["0","안 마심"],["1","하루 1잔"],["2","하루 2잔 이상"]]},
 {k:"out",sec:"식사",t:"면·분식·배달·외식은 얼마나 자주?",s:"",o:[["0","주 1번 이하"],["1","주 2~4번"],["2","주 5번 이상"]]},
 {k:"life",sec:"식사",multi:1,t:"해당하는 것을 모두 눌러 주세요",s:"없으면 ‘해당 없음’",o:[["shift","교대·야간 근무"],["night","밤늦게 먹음(야식)"],["fast","10분 안에 빨리 먹음"],["snack","빵·떡·과자 간식 자주"],["lowProt","고기·생선·달걀·두부 반찬 적음"],["veg","김치 말고 채소 반찬 거의 없음"],["alc","술 주 2번 이상"],["hid","고구마·감자·선식·즙을 건강식으로 자주"],["none","해당 없음"]]},
 {k:"meal",sec:"식사",t:"하루에 보통 몇 끼 드세요?",s:"평소 평일 기준",o:[["3","세 끼 — 비슷한 시간에"],["b","두 끼 — 아침을 거름"],["2","두 끼 — 점심이나 저녁을 거름"],["1","한 끼"],["v","날마다 달라요 (불규칙)"]]},
 {k:"big",sec:"식사",t:"하루 중 가장 많이 드시는 때는?",s:"",g2:1,o:[["e","비슷해요"],["a","아침"],["l","점심"],["d","저녁"],["n","밤늦게 (야식)"]]},
 {k:"med",sec:"약",multi:1,t:"쓰고 있는 약을 눌러 주세요",s:"잘 모르면 ‘잘 모르겠어요’",o:[["hypo","인슐린 주사 · 아마릴(글리메피리드) 같은 약"],["sglt","소변으로 당을 빼는 약 (포시가·자디앙 등)"],["glp1","마운자로 · 위고비 · 오젬픽 주사"],["unk","잘 모르겠어요"],["none","해당 없음"]]},
 {k:"gate",sec:"확인",multi:1,t:"해당하는 것을 모두 눌러 주세요",s:"없으면 ‘해당 없음’",o:[["ckd","콩팥(신장)이 나쁘다는 말을 들었어요"],["preg","임신 중이거나 수유 중이에요"],["edema","발목이 붓거나 숨이 차요"],["swallow","삼킬 때 사레가 들거나 씹기 힘들어요"],["none","해당 없음"]]},
 {k:"w",sec:"몸",t:"최근 6개월 사이 몸무게는?",s:"",o:[["s","그대로"],["u","3kg 넘게 늘었어요"],["i","일부러 뺐어요"],["d","빼려고 안 했는데 줄었어요"]]},
 {k:"h",sec:"몸",t:"최근 한 달, 이런 적이 있으세요?",s:"식은땀 · 손떨림 · 가슴 두근거림 · 갑자기 심한 허기",o:[["0","없어요"],["1","1~2번"],["2","3번 이상"]]},
 {k:"lv",sec:"운동",t:"요즘 운동은 어느 정도 하세요?",s:"걷기 포함",o:[["0","거의 안 함"],["1","가끔 (주 1~2번)"],["2","꾸준히 (주 3번 이상)"]]},
 {k:"ex",sec:"운동",multi:1,t:"해당하는 것을 모두 눌러 주세요",s:"없으면 ‘해당 없음’",o:[["knee","무릎·발이 불편해요"],["senior","근육이 줄까 걱정 · 잘 넘어져요"],["indoor","밖에 나가기 어려워요 (날씨·근무)"],["none","해당 없음"]]}];
var TC={rice:["rice","grainrice","order"],fruit:["fruit","fruit1","juice"],drink:["juice","coffee","zero"],out:["eatout","delivery","noodle"],shift:["shift","night","mealtime"],skip:["breakfast","bfmenu","mealtime"],snack:["snack","snacklist","label"],alcohol:["alcohol","second","meat"],hidden:["potato","healthdrink","shake"],veg:["veg","dressing","side"],one:["onemeal","mealtime","hungry"],dinner:["dinner","mealtime","hungry"],fast:["fast","order"],night:["night","snacklist","dinner"],irreg:["mealtime","busy","cvs"],senior:["appetite","protein","balance"],base:["order","label","walk10"],protein:["protein","egg","side"]};
var PL={rice:"R",fruit:"U",drink:"K",out:"O",shift:"T",skip:"P",snack:"N",protein:"E",alcohol:"A",hidden:"H",veg:"V",one:"Q",dinner:"J",fast:"F",night:"Y",senior:"G",irreg:"Z",base:"B"};
var XL={h:"저혈당이 올 수 있는 약을 쓰신다면",s:"SGLT2 억제제를 드신다면",c:"콩팥 기능이 떨어졌다면",s0:"싱겁게 드셔야 한다면"};
var step=-1,A={};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function has(k,v){return (A[k]||[]).indexOf(v)>=0}
function buildO(){
 var o={rice:+A.rice,fruit:+A.fruit,drink:+A.drink,out:+A.out,plan:"P1800",hypo:has("med","hypo")||has("med","unk"),ckd:false,age:+A.age};
 (A.life||[]).forEach(function(k){if(k!=="none")o[k]=true});(A.gate||[]).forEach(function(k){if(k!=="none")o[k]=true});
 if(has("ex","senior"))o.sarc=true;if(A.w==="d")o.wloss=true;
 if(A.meal==="b")o.skipB=true;if(A.meal==="1")o.one=true;if(A.meal==="v")o.irreg=true;if(A.big==="d")o.dinner=true;if(A.big==="n")o.night=true;if(A.pick)o.pick=A.pick;return o}
function pickQ(){var o=buildO();delete o.pick;var t=mealPlan(o).types.slice(0,4);return t.length>=2?{k:"pick",sec:"마지막",t:"이 중에서 가장 먼저 바꿔 볼 것 하나를 골라 주세요",s:"직접 고른 것부터 시작하면 오래 갑니다",o:t.map(function(k){return[k,MTYPES[k].nm+" — "+MTYPES[k].one,MTYPES[k].ph]})}:null}
function QA(){var pq=step>=Q.length?pickQ():null;return pq?Q.concat([pq]):Q}
function draw(){
 window.scrollTo(0,0);
 if(step<0){app.innerHTML='<div class="hero"><h1>내 식사 점검 3분</h1><p class="lead" style="margin:0">질문 14개를 눌러서 답하면<br>내 식사에서 <b>먼저 바꿀 것</b>과 <b>내 카드</b>가 나옵니다.</p><button class="go" id="go">시작하기</button><ul><li>이름·전화번호를 묻지 않아요.</li><li>답은 이 휴대폰 안에서만 계산돼요.</li><li>약·검사 수치는 여기서 판단하지 않고 진료실에서 봅니다.</li></ul></div>';document.getElementById("go").onclick=function(){step=0;draw()};return}
 var QQ=QA();if(step>=QQ.length)return result();
 var q=QQ[step],v=A[q.k],n=Q.length+1;
 app.innerHTML='<div class="stp"><span>'+esc(q.sec)+'</span><span>'+(step+1)+' / '+n+'</span></div><div class="bar"><i style="width:'+((step+1)/n*100)+'%"></i></div><div class="qt">'+esc(q.t)+'</div><p class="qs">'+esc(q.s||"")+'</p><div class="opts'+(q.g2?" g2":"")+'">'+q.o.map(function(o){var on=q.multi?(v||[]).indexOf(o[0])>=0:v===o[0];return '<button class="opt'+(on?" on":"")+'" data-v="'+o[0]+'">'+(o[2]?'<img src="'+IMG(o[2])+'" alt="">':"")+'<span>'+esc(o[1])+'</span></button>'}).join("")+'</div><div class="navb">'+(step>0?'<button class="bk" id="bk">← 이전</button>':"")+(q.multi?'<button class="nx" id="nx"'+(v&&v.length?"":" disabled")+'>다음 →</button>':"")+'</div>';
 [].forEach.call(app.querySelectorAll(".opt"),function(b){b.onclick=function(){var val=b.getAttribute("data-v");
  if(q.multi){var a=A[q.k]||[];if(val==="none"||val==="unk")a=a.indexOf(val)>=0?[]:[val];else{a=a.filter(function(x){return x!=="none"&&x!=="unk"});a=a.indexOf(val)>=0?a.filter(function(x){return x!==val}):a.concat([val])}A[q.k]=a;draw()}
  else{A[q.k]=val;draw();setTimeout(function(){step++;draw()},220)}}});
 var bk=document.getElementById("bk"),nx=document.getElementById("nx");if(bk)bk.onclick=function(){step--;draw()};if(nx)nx.onclick=function(){step++;draw()}}
function qcard(id,ME,open){var c=QCARDS.filter(function(x){return x.id===id})[0];if(!c)return"";
 var x=c.x.filter(function(e){return ME[e[0]]}).map(function(e){return '<li class="x"><b>'+XL[e[0]]+'</b> — '+esc(e[1])+'</li>'}).join("");
 return '<details class="qc"'+(open?" open":"")+'><summary>'+esc(c.q)+'</summary><ul>'+c.a.map(function(l){return"<li>"+esc(l)+"</li>"}).join("")+x+'</ul></details>'}
function result(){
 var o=buildO(),R=mealPlan(o),top=R.top.length?R.top:["base"],p=R.p,exf=(A.ex||[]).filter(function(x){return x!=="none"});
 if(o.hypo)exf.push("hypo");if(has("med","glp1"))exf.push("glp1");if(+A.age>=65&&exf.indexOf("senior")<0)exf.push("senior");
 var SL=safeList({preg:o.preg,hm:has("med","hypo"),hsx:+A.h||0,wloss:A.w==="d",edema:o.edema,swallow:o.swallow,ckd:o.ckd,sarc:false});
 if(has("med","sglt")&&(A.meal==="1"||o.one))SL.push("소변으로 당을 빼는 약을 드시면서 <b>하루 한 끼·굶기</b>는 위험할 수 있어요 — 진료실에서 먼저 상의하세요");
 if(+A.h>=2)SL.push("식은땀·손떨림이 한 달에 3번 이상이면 <b>다음 진료를 기다리지 말고 병원에 연락</b>해 주세요");
 var ME={h:o.hypo,s:has("med","sglt"),c:!!o.ckd,s0:false};
 var vids=exPick(A.lv,exf);
 var code=top.map(function(k){return PL[k]||"X"}).join("")+"-"+A.lv+(o.hypo?"h":"")+(ME.s?"s":"")+(o.ckd?"c":"")+(exf.indexOf("knee")>=0?"k":"")+(+A.age>=65?"g":"");
 var h='<h1>내 식사, 여기부터</h1><p class="lead">한 번에 하나씩, 2주만 해 보세요. 다음 진료 때 이 화면을 보여 주시면 같이 봅니다.</p>';
 if(o.preg){h+='<div class="first"><b class="h">임신·수유 중이세요</b>임신 중에는 일반 당뇨 식사 기준과 달라요. 아래 대신 <a href="../gdm/">임신성 당뇨병 안내</a>를 봐 주세요. 식사량을 줄이지 마시고 진료실에서 정한 대로 드세요.</div>';app.innerHTML=h+'<button class="again" id="ag">처음부터 다시</button>';document.getElementById("ag").onclick=function(){A={};step=-1;draw()};return}
 if(SL.length)h+='<div class="first"><b class="h">먼저 알아 두세요</b><ul>'+SL.map(function(x){return"<li>"+x+"</li>"}).join("")+'</ul></div>';
 var t0=MTYPES[top[0]],tips0=t0.tips(p);
 h+='<div class="hw"><small>이번 2주 숙제 하나</small><div>'+tips0[0]+'</div></div>';
 h+='<h2><span class="n">1</span>나의 식사 유형</h2>'+top.map(function(k,i){var t=MTYPES[k];return (i?'<details class="qc"><summary>그다음 볼 것 — '+t.nm+'</summary>':'')+'<section class="card"'+(i?' style="border:0;margin:0;padding:4px 14px 12px"':'')+'><span class="tag">'+(top[0]==="base"?"지금 식사":i===0?"가장 먼저":"그다음")+'</span><div class="type"><img src="'+IMG(t.ph)+'" alt=""><div><b>'+t.nm+'</b><small>'+t.one+'</small></div></div><p class="why">'+t.why+'</p><ol class="tips">'+t.tips(p).slice(0,i?2:3).map(function(x){return"<li>"+x+"</li>"}).join("")+'</ol>'+(i===0&&t.swap?'<div class="swap"><figure><img src="'+IMG(t.swap.a[0])+'" alt=""><figcaption><b>'+t.swap.a[1]+'</b>'+t.swap.a[2]+'</figcaption></figure><div class="ar">→</div><figure><img src="'+IMG(t.swap.b[0])+'" alt=""><figcaption><b>'+t.swap.b[1]+'</b>'+t.swap.b[2]+'</figcaption></figure><div class="d">'+t.swap.d+'</div></div>':"")+(k==="fruit"?'<div class="fruit" style="margin-top:12px">'+FRUIT1.map(function(f){return '<div><img src="'+IMG(f[0])+'" alt=""><b>'+f[1]+'</b><small>'+f[2]+'</small></div>'}).join("")+'</div>':"")+'</section>'+(i?'</details>':'')}).join("");
 var ids=[];top.forEach(function(k){(TC[k]||[]).forEach(function(i){if(ids.indexOf(i)<0)ids.push(i)})});ids=ids.slice(0,4);
 var exc=A.lv==="0"?["walk10","sitbreak"]:A.lv==="1"?["walk10","steps"]:["strength","exwhen"];if(exf.indexOf("knee")>=0)exc=["knee"].concat(exc);if(o.hypo)exc.push("exbefore");exc=exc.filter(function(i){return ids.indexOf(i)<0}).slice(0,3);
 h+='<h2><span class="n">2</span>내 카드 — 궁금할 때 눌러 보세요</h2>'+ids.map(function(i,n){return qcard(i,ME,n===0)}).join("");
 h+='<h2><span class="n">3</span>운동은 이것부터</h2><p class="lead" style="margin-bottom:10px">'+(A.lv==="0"?"지금은 <b>식후 10분 걷기 하나</b>면 충분해요.":A.lv==="1"?"걷는 날을 <b>주 3일 이상</b>으로, 쉬는 날이 이틀 넘지 않게.":"잘하고 계세요. <b>근력운동 주 2번</b>을 더해 보세요.")+'</p>'+exc.map(function(i){return qcard(i,ME,false)}).join("")+vids.slice(0,2).map(function(k){return '<a class="vrow" href="../ex/?v='+k+'"><img src="../ex/v/'+k+'.jpg" alt=""><span><b>'+V[k].t+'</b><small>영상 1분 · '+V[k].s+'</small></span></a>'}).join("");
 h+='<h2><span class="n">4</span>진료 때 보여 주세요</h2><div class="code"><small style="color:var(--mu)">내 점검 코드</small><b>'+code+'</b><small style="color:var(--mu)">이름·번호는 들어 있지 않아요. 이 화면을 캡처해 두셔도 됩니다.</small></div>';
 h+='<div class="safe" style="margin-top:14px"><ul style="margin:0;padding-left:20px"><li><b>지금 바로 119</b> — 의식이 흐림 · 가슴 통증이나 조임 · 갑자기 한쪽 팔다리 힘 빠짐·말이 어눌함 · 숨이 매우 참</li><li><b>오늘 병원에 연락</b> — 혈당 300 이상이 반복 · 구토·복통·숨참이 함께 · 저혈당이 자주 · 발 상처가 붓고 빨개짐</li></ul></div>';
 h+='<p class="noprint" style="margin-top:16px"><a class="btn" href="../q/?c='+ids.concat(exc).join(",")+'&m='+["h","s","c"].filter(function(k){return ME[k]}).join(",")+'">내 카드만 모아 보기</a> &nbsp; <a href="../q/">1분 카드 전체</a></p><button class="again" id="ag">처음부터 다시</button>';
 app.innerHTML=h;document.getElementById("ag").onclick=function(){A={};step=-1;draw()};
 try{localStorage.setItem("c_last",JSON.stringify({at:Date.now(),code:code}))}catch(e){}}
draw();
window.__c={set:function(a){A=a;step=99;draw()}};
})();

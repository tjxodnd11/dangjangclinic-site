/* 당&장내과의원 · 내 식사 패턴 3일 v0.2 — 모든 계산은 기기 안에서만 (규칙: RULES, 3AI 검증 예정) */
const PROMPT="[당&장내과의원 · 3일 식사 기록 도우미]\n지금부터 3일 동안 제가 먹는 것을 사진(또는 글)으로 보낼게요. 당신은 기록 도우미입니다.\n\n1. 사진이나 글을 받을 때마다 아래 한 줄만 짧게 답해 주세요.\n   예) 기록했어요 · 12/19 07:40 아침 · 잡곡밥 ⅔공기, 계란말이 2조각, 김치 · 탄수화물 약 50g\n   - 날짜·시각은 제가 적은 것을 쓰고, 없으면 사진 정보나 지금 시각을 쓰세요.\n   - 끼니는 아침·점심·저녁·간식·야식 중 하나로 적어 주세요. 밤 9시 이후에 먹은 것은 야식입니다.\n   - 밥은 한국 식당 밥 1공기(210g)를 기준으로 ½·⅔·1공기처럼 적어 주세요. 면·빵·떡·과일·음료도 양을 함께 적어 주세요.\n   - 양이 잘 안 보이면 한 번만 짧게 물어보세요.\n2. 식사 조언·칼로리 평가·잔소리는 하지 마세요. 상담은 병원에서 합니다. 기록만 해 주세요.\n3. 제가 \"정리\"라고 쓰면, 그동안 기록한 것을 아래 형식 그대로 한 번에 출력해 주세요. 표로 꾸미지 말고 코드 블록 안에 글자 그대로 적어 주세요. 다른 설명은 붙이지 마세요.\n\n[당앤장 식사 기록]\n날짜|시각|끼니|음식과 양|탄수화물g|단백질g|kcal|채소\n12/19|07:40|아침|잡곡밥 ⅔공기, 계란말이 2조각, 김치|50|14|380|있음\n12/19|15:30|간식|믹스커피 1잔|11|1|60|없음\n[끝]\n\n- 한 줄에 한 번 먹은 것. 숫자 칸에는 숫자만(추정치) 적고, 탄수화물이 없으면 0을 적습니다.\n- 날짜는 12/19처럼 월/일, 시각은 19:30처럼 24시간으로 적습니다.\n- 채소 칸은 채소·나물·쌈이 있으면 \"있음\", 없으면 \"없음\".\n- 음료(커피·주스·탄산·술)도 빠짐없이 한 줄로 적습니다.\n\n준비됐으면 \"기록을 시작할게요\"라고만 답해 주세요.\n";
const RULES={
 dm:{name:"당뇨병·당뇨 전단계",meal:{아침:60,점심:60,저녁:60},snack:20,mealTxt:"한 끼 탄수화물 약 45~60g (잡곡밥 ⅔공기 정도)"},
 gdm:{name:"임신성 당뇨병",meal:{아침:35,점심:50,저녁:50},snack:25,dayMin:175,mealTxt:"아침 약 35g(밥 ½공기) · 점심·저녁 약 50g(밥 ⅔공기) · 간식 15~25g, 하루 175g 이상"},
 night:21, // 21시 이후 = 야식
 sweet:/믹스\s*커피|라떼|바닐라|카라멜|프라푸치노|주스|에이드|탄산|콜라|사이다|환타|스무디|버블티|밀크티|식혜|요구르트\s*음료|요플레|아이스크림|과자|케이크|쿠키|초콜릿|사탕|젤리|도넛|와플|마카롱|약과|초코파이|단팥|잼/,
 bake:/빵(?!가루)|떡(?!볶|국|갈비|만두)|호떡|붕어빵/, // 빵·떡은 간식·야식으로 먹을 때만 단 간식으로 셈
 fruit:/사과|배(?!추)|귤|감(?!자|바스|태)|포도|바나나|딸기|수박|참외|복숭아|망고|파인애플|키위|오렌지|한라봉|천혜향|블루베리|체리|자두|멜론|과일/,
 noodle:/라면|짜장|짬뽕|국수|칼국수|냉면|우동|파스타|스파게티|쫄면|떡볶이|라볶이/,
 alc:/소주|맥주|막걸리|와인|하이볼|위스키|사케|칵테일|샴페인|(^|[\s,·(])술(?=$|[\s,·)\d])/
};
const MEALS=["아침","점심","저녁"],$=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
$("pt").textContent=PROMPT;
$("cp").onclick=async()=>{try{await navigator.clipboard.writeText(PROMPT);$("cpm").textContent="복사됐어요. AI 대화창에 붙여 넣으세요."}catch(e){$("cpm").textContent="복사가 안 되면 '질문문 내용 보기'를 길게 눌러 복사하세요."}};
const num=s=>{const m=String(s||"").replace(/,/g,"").match(/\d+(\.\d+)?/g);if(!m)return null;return m.length>=2&&/[~\-–]/.test(String(s))?Math.round((+m[0]+ +m[1])/2):+m[0]};
const LABEL=(raw,h)=>{const m=(raw||"").replace(/\s/g,"");if(/브런치|아점/.test(m))return h!=null&&h>=11?"점심":"아침";if(/조식/.test(m))return"아침";if(/중식/.test(m))return"점심";if(/석식/.test(m))return"저녁";const k=m.match(/아침|점심|저녁|간식|야식/);return k?k[0]:"간식"};
function parse(t){const out=[];let miss=0;
 for(let line of t.split(/\r?\n/)){line=line.replace(/\*\*|`/g,"").replace(/^\s*\d+[.)]\s+/,"").replace(/^\s*[|│]|[|│]\s*$/g,"").trim();if(!line)continue;
  const c=/[|│]/.test(line)?line.split(/\s*[|│]\s*/):/\t/.test(line)?line.split(/\s*\t\s*/):null;if(!c||c.length<5||/날짜|^[-:\s]+$/.test(c[0]))continue;
  const y=c[0].match(/20\d\d\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/),dm=y||c[0].match(/(\d{1,2})\s*[\/.월-]\s*(\d{1,2})/);if(!dm)continue;
  const tm=c[1].match(/(\d{1,2})\s*[:시]\s*(\d{0,2})/);let h=null;if(tm){h=+tm[1]+(+tm[2]||0)/60;if(/오후|pm/i.test(c[1])&&+tm[1]<12)h+=12;if(/오전|am/i.test(c[1])&&+tm[1]===12)h-=12}
  const meal=LABEL(c[2],h);if(h==null)h={아침:8,점심:12.5,저녁:19,간식:15.5,야식:22.5}[meal];
  const food=(c[3]||"").trim();let carb=num(c[4]);if(carb==null){if(!food)continue;carb=0;var mz=false;if(!/커피|아메리카노|물|차$|차\s|제로|탄산수/.test(food)||/믹스|라떼/.test(food)){miss++;mz=true}}
  const v=(c[7]||"").trim();
  out.push({mz:carb===0&&!!mz&&num(c[4])==null,m:+dm[1],dd:+dm[2],h,meal,food,carb,pro:num(c[5]),kcal:num(c[6]),veg:/있|^o$|^예|^네|yes|✓|✔|○|true/i.test(v)?1:/없|^x$|아니|no|✗|×|false/i.test(v)?0:null})}
 const yr=new Date().getFullYear();
 out.forEach(x=>{if(x.h<4){const d=new Date(yr,x.m-1,x.dd-1);x.m=d.getMonth()+1;x.dd=d.getDate();x.h+=24} // 자정 넘어 먹은 것은 전날 밤으로
  if(x.h>=RULES.night&&x.meal!=="아침"&&x.meal!=="점심")x.meal=x.meal==="저녁"&&x.h<22?"저녁":"야식"});
 const wrap=out.some(x=>x.m>=11)&&out.some(x=>x.m<=2); // 해가 바뀌는 기록
 out.forEach(x=>{x.d=`${x.m}/${x.dd}`;x.key=((wrap&&x.m<=2)?x.m+12:x.m)*100+x.dd});
 out.miss=miss;return Object.assign(out.sort((a,b)=>a.key-b.key||a.h-b.h),{miss})}
const hm=h=>{h=h%24;return `${Math.floor(h)}:${String(Math.round((h%1)*60)).padStart(2,"0")}`};
const short=s=>s.split(/[,，·]/)[0].trim().slice(0,18),label=s=>{s=s.trim();return s.length>24?s.slice(0,23)+"…":s},clean=s=>s.replace(/제로\s*\S+|무가당\s*\S+|탄산수|(무|논)알콜\s*\S+|블랙\s*커피|아메리카노/g,"");
function analyze(L,who){const R=RULES[who],days=[...new Set(L.map(x=>x.d))],nd=days.length;
 const tgt=x=>MEALS.includes(x.meal)?R.meal[x.meal]:R.snack,isSn=x=>!MEALS.includes(x.meal);
 const by=d=>L.filter(x=>x.d===d),dayC=days.map(d=>by(d).reduce((s,x)=>s+x.carb,0));
 // 처음·마지막 날이 반쪽 기록이면(낮에 시작·낮에 끝) 하루 평균과 아침 거름 계산에서 뺌
 const lateStart=nd>1&&Math.min(...by(days[0]).map(x=>x.h))>=11,earlyEnd=nd>1&&Math.max(...by(days[nd-1]).map(x=>x.h))<15;
 let full=days.filter((d,i)=>!(i===0&&lateStart)&&!(i===nd-1&&earlyEnd));if(!full.length)full=days;
 const avg=Math.round(full.reduce((s,d)=>s+dayC[days.indexOf(d)],0)/full.length);
 const over=L.filter(x=>x.meal!=="야식"&&x.carb>tgt(x)*1.25).sort((a,b)=>(b.carb-tgt(b))-(a.carb-tgt(a)));
 const sweet=L.filter(x=>RULES.sweet.test(clean(x.food))||(isSn(x)&&RULES.bake.test(x.food))),fruit=L.filter(x=>RULES.fruit.test(x.food)),alc=L.filter(x=>RULES.alc.test(clean(x.food)));
 // 밤에 먹은 것: 자기 전 가벼운 간식(임당 권장 간식, 우유 1잔 정도)은 문제로 세지 않음
 const night=L.filter(x=>x.meal==="야식"&&x.carb>(who==="gdm"?R.snack*1.25:15));
 const shift=L.some(x=>x.meal==="아침"&&x.h>=11),bfDays=shift?[]:days.filter((d,i)=>!(i===0&&lateStart)),noBf=bfDays.filter(d=>!by(d).some(x=>x.meal==="아침"));
 const mains=L.filter(x=>MEALS.includes(x.meal)),noVeg=mains.filter(x=>x.veg===0),lowPro=mains.filter(x=>x.pro!=null&&x.pro<10);
 const binge=days.map((d,i)=>{const m=by(d);if(m.length<3||m.some(x=>x.mz))return null;const mx=m.reduce((a,b)=>b.carb>a.carb?b:a,{carb:0});return dayC[i]>0&&mx.carb/dayC[i]>0.5&&mx.carb>R.meal.저녁?mx:null}).filter(Boolean);
 const F=[];const ex=(a,n=2)=>a.slice(0,n).map(x=>`${x.d} ${x.meal} ${label(x.food)}`).join(" · "),N=`${nd}일 동안`;
 if(who==="gdm"&&avg<R.dayMin)F.push({s:1e6,t:"굶지 말고 조금 더 드세요",p:`하루 탄수화물이 평균 <b>약 ${avg}g</b>으로 권장(175g 이상)보다 적어요. 너무 적게 먹으면 아기에게 갈 에너지가 모자라요.`,e:"밥을 끊기보다 세 끼 + 간식 2~3번으로 나눠 드세요."});
 if(over.length){const x=over[0],t=tgt(x),r=t/x.carb,how=r<=.6?"절반으로":r<=.8?"⅓ 줄여서":"조금 줄여서";
  F.push({s:over.reduce((s,y)=>s+y.carb-tgt(y),0),t:isSn(x)?"간식을 한 번에 많이 드셨어요":"한 번에 많이 드신 끼니",p:isSn(x)?`<b>${x.d} ${x.meal} — ${esc(label(x.food))}</b> 탄수화물 약 ${x.carb}g. 간식은 한 번에 <b>약 ${t}g까지</b>가 좋아요. 양을 ${how} 줄이거나 우유·견과 한 줌·삶은 달걀로 바꿔 보세요.`:`<b>${x.d} ${x.meal} — ${esc(label(x.food))}</b> 탄수화물 약 ${x.carb}g (목표 약 ${t}g). 다음엔 밥·면·빵을 <b>${how}</b> 드시고 달걀·두부·생선 같은 단백질과 채소를 곁들여 보세요.`,e:over.length>1?`비슷한 때: ${esc(ex(over.slice(1)))}`:""})}
 if(binge.length)F.push({s:binge.length*40,t:"한 끼에 몰아 드세요",p:`하루 탄수화물의 절반 넘게를 한 끼에 드신 날이 <b>${binge.length}일</b> 있어요 (${esc(ex(binge))}). 그 끼니를 줄이고 앞 끼니를 조금 더 챙겨 고르게 나눠 보세요.`,e:""});
 if(noBf.length&&(who==="gdm"||(bfDays.length>=2&&noBf.length>=Math.ceil(bfDays.length/2))))F.push({s:noBf.length*(who==="gdm"?60:35),t:"아침을 거르셨어요",p:`${bfDays.length}일 중 <b>${noBf.length}일</b> 아침 기록이 없었어요. 아침을 거르면 점심·저녁에 몰아 먹기 쉬워요. 삶은 달걀·우유·두유처럼 간단히라도 드세요.`,e:""});
 if(sweet.length){const g=sweet.filter(isSn).reduce((s,x)=>s+x.carb,0);F.push({s:Math.max(g*1.2,sweet.length*15),t:"단 음료·간식",p:`${N} <b>${sweet.length}번</b>${g?`, 간식으로만 탄수화물 약 ${g}g`:""} (${esc(ex(sweet,3))}). 믹스커피·주스·빵·떡은 혈당을 빨리 올려요. 블랙커피·무가당 차·탄산수, 간식은 견과 한 줌·삶은 달걀로 바꿔 보세요.`,e:""})}
 if(night.length)F.push({s:night.length*30+night.reduce((s,x)=>s+x.carb,0)*.6,t:"밤 9시 이후 야식",p:`<b>${night.length}번</b> (${esc(ex(night,3))}). 밤에 먹은 것은 다음 날 아침 혈당까지 올려요. 저녁을 제때 든든히 드시고, 출출하면 우유·두유 1잔이나 오이·방울토마토 정도로.`,e:""});
 const fg=fruit.filter(isSn).reduce((s,x)=>s+x.carb,0);
 if(fruit.length&&fg/nd>30)F.push({s:fg*.8,t:"과일을 많이 드세요",p:`${N} 과일 <b>${fruit.length}번</b>, 간식으로 드신 과일만 하루 평균 탄수화물 약 ${Math.round(fg/nd)}g. 과일은 <b>하루 1~2번, 한 번에 주먹 하나 크기</b>(사과 ½개·귤 2개 정도)로 드세요.`,e:""});
 if(alc.length)F.push({s:alc.length*35,t:"술",p:`<b>${alc.length}번</b> (${esc(ex(alc,3))}). 술과 함께 먹는 안주가 늦은 밤 탄수화물·지방을 크게 늘려요. 횟수부터 줄여 보세요.`,e:""});
 if(mains.length&&noVeg.length/mains.length>=.5)F.push({s:noVeg.length*12,t:"채소가 빠진 끼니",p:`세 끼 식사 ${mains.length}번 중 채소 없는 끼니가 <b>${noVeg.length}번</b>. 채소 반찬을 <b>먼저</b> 드시면 식후 혈당이 덜 올라요.`,e:""});
 if(mains.length&&lowPro.length/mains.length>=.5)F.push({s:lowPro.length*10,t:"단백질이 적은 끼니",p:`세 끼 식사 ${mains.length}번 중 단백질이 적은 끼니가 <b>${lowPro.length}번</b>. 매 끼니 달걀·두부·생선·고기 중 하나를 손바닥 크기만큼 곁들여 보세요.`,e:""});
 F.sort((a,b)=>b.s-a.s);
 const G=[];if(!sweet.length)G.push("단 음료·간식이 거의 없어요");if(!noBf.length&&bfDays.length)G.push("아침을 매일 드셨어요");if(!night.length)G.push("늦은 야식이 없어요");if(mains.length&&mains.some(x=>x.veg!=null)&&noVeg.length/mains.length<.25)G.push("끼니마다 채소를 잘 챙기셨어요");if(!over.length)G.push("한 끼 양이 목표 안에 있어요");
 return {R,who,days,nd,avg,dayC,over,sweet,night,noBf,fix:F.slice(0,3),good:G.slice(0,2),tgt}}
function timeline(L,A){const W=380,rowH=58,top=22,left=44,H=top+A.nd*rowH+10,x=h=>left+(W-left-10)*(Math.min(Math.max(h,5),27)-5)/22;
 let g=`<svg viewBox="0 0 ${W} ${H}">`;[6,9,12,15,18,21,24].forEach(h=>g+=`<line x1="${x(h)}" x2="${x(h)}" y1="${top-4}" y2="${H-8}" stroke="#e2dccf" stroke-width="1"/><text x="${x(h)}" y="${top-8}" font-size="11" text-anchor="middle" fill="#6b6458">${h===24?"0":h}</text>`);
 g+=`<rect x="${x(21)}" y="${top-4}" width="${x(27)-x(21)}" height="${H-top-4}" fill="#1f3554" opacity=".05"/>`;
 A.days.forEach((d,i)=>{const y=top+i*rowH+rowH/2;g+=`<text x="2" y="${y+5}" font-size="13" font-weight="700" fill="#1f3554">${d}</text><line x1="${left}" x2="${W-10}" y1="${y}" y2="${y}" stroke="#cfc8b8" stroke-width="1" stroke-dasharray="2 3"/>`;
  L.filter(z=>z.d===d).forEach(z=>{const r=Math.max(4,Math.min(14,Math.sqrt(z.carb)*1.3)),o=z.carb>A.tgt(z)*1.25;g+=`<circle cx="${x(z.h)}" cy="${y}" r="${r}" fill="${o?"#b5452c":"#1f3554"}" opacity="${MEALS.includes(z.meal)?.9:.55}"/><text x="${x(z.h)}" y="${y-r-3}" font-size="10.5" text-anchor="middle" fill="${o?"#b5452c":"#1f3554"}" font-weight="700">${Math.round(z.carb)}</text>`})});
 return g+`<text x="${x(24)}" y="${H-12}" font-size="10" text-anchor="middle" fill="#6b6458">야식 시간</text></svg>`}
function bars(L,A){const K=["아침","점심","저녁","간식","야식"],W=380,rh=36,left=44,H=K.length*rh+10;const av=k=>Math.round(L.filter(x=>x.meal===k).reduce((s,x)=>s+x.carb,0)/A.nd);
 const t=k=>MEALS.includes(k)?A.R.meal[k]:k==="간식"?A.R.snack*2:A.who==="gdm"?A.R.snack:0;const mx=Math.max(120,...K.map(av),...K.map(t));const xs=v=>left+(W-left-48)*v/mx;
 let g=`<svg viewBox="0 0 ${W} ${H}">`;K.forEach((k,i)=>{const y=i*rh+8,v=av(k),tt=t(k),o=tt?v>tt*1.15:v>15;
  g+=`<text x="4" y="${y+20}" font-size="13.5" font-weight="700" fill="#1f3554">${k}</text><rect x="${left}" y="${y+6}" width="${Math.max(2,xs(v)-left)}" height="18" rx="4" fill="${o?"#b5452c":"#1f3554"}"/><text x="${xs(v)+6}" y="${y+21}" font-size="13" fill="${o?"#b5452c":"#1f3554"}" font-weight="700">${v}g</text>`;
  if(tt)g+=`<line x1="${xs(tt)}" x2="${xs(tt)}" y1="${y+2}" y2="${y+30}" stroke="#1d1d1d" stroke-width="2" stroke-dasharray="3 2"/>`});
 return g+`</svg>`}
function show(L,who){if(!L.length){$("msg").textContent="기록을 읽지 못했어요. AI가 정리한 [당앤장 식사 기록] 표를 통째로 붙여 넣어 주세요.";return}
 const A=analyze(L,who);$("msg").textContent=L.miss?`탄수화물 숫자가 빠진 ${L.miss}줄은 0으로 계산했어요. AI에게 "숫자 칸을 채워서 다시 정리"라고 말해 보세요.`:"";
 $("rt").textContent=`내 식사 패턴 · ${A.days[0]}~${A.days[A.days.length-1]} (${A.nd}일)`;$("rs").textContent=`${A.R.name} 기준 · 목표 ${A.R.mealTxt}`;
 const S=[["하루 평균 탄수화물",`${A.avg}g`,who==="gdm"?(A.avg<175?"175g보다 적어요":"권장 범위"):"",who==="gdm"&&A.avg<175],["목표보다 많은 때",`${A.over.length}번`,`기록 ${L.length}번 중`,A.over.length>0],["단 음료·간식",`${A.sweet.length}번`,`${A.nd}일 동안`,A.sweet.length>0],["야식 · 아침 거름",`${A.night.length}번 · ${A.noBf.length}일`,"",A.night.length+A.noBf.length>0]];
 $("sum").innerHTML=S.map(([a,b,c,bad])=>`<div class="${bad?"bad":""}"><small>${a}</small><b>${b}</b> <span>${c}</span></div>`).join("");
 $("fix").innerHTML=A.fix.length?A.fix.map((f,i)=>`<div class="fix"><h3><span class="n">${i+1}</span>${f.t}</h3><p>${f.p}</p>${f.e?`<p class="ex">${f.e}</p>`:""}</div>`).join(""):`<div class="fix"><h3><span class="n">✓</span>크게 바꿀 것이 없어요</h3><p>지금처럼 유지하세요. 식후 혈당을 함께 보면 더 정확히 맞출 수 있어요.</p></div>`;
 $("good").innerHTML=A.good.length?`<div class="good">👍 잘하고 계신 점: ${A.good.join(" · ")}</div>`:"";
 $("tl").innerHTML=timeline(L,A);$("bar").innerHTML=bars(L,A);$("barcap").textContent="막대 = 내 평균 · 점선 = 목표 (간식 목표는 하루 2번 기준)";
 $("lg").innerHTML=`<table class="lg"><tr><th>날짜</th><th>시각</th><th>끼니</th><th>음식</th><th>탄수</th></tr>${L.map(x=>`<tr><td>${x.d}</td><td>${hm(x.h)}</td><td>${x.meal}</td><td>${esc(x.food)}</td><td class="${x.carb>A.tgt(x)*1.25?"o":""}">${x.carb}</td></tr>`).join("")}</table>`;
 $("rep").style.display="block";$("rep").scrollIntoView({behavior:"smooth"})}
const DEMO=`[당앤장 식사 기록]
날짜|시각|끼니|음식과 양|탄수화물g|단백질g|kcal|채소
12/16|10:20|간식|믹스커피 1잔|11|1|60|없음
12/16|12:40|점심|김치찌개, 흰밥 1공기, 계란말이|80|22|650|있음
12/16|15:30|간식|믹스커피 1잔, 초코파이 1개|30|2|210|없음
12/16|20:10|저녁|짜장면 1그릇, 단무지|110|18|780|없음
12/16|23:10|야식|컵라면 1개|45|7|300|없음
12/17|08:10|아침|식빵 2장, 딸기잼, 우유 1잔|50|12|380|없음
12/17|12:30|점심|제육볶음, 흰밥 1공기, 상추쌈|85|28|720|있음
12/17|15:00|간식|귤 4개|40|2|160|없음
12/17|19:40|저녁|잡곡밥 ⅔공기, 고등어구이, 나물 2가지|50|25|520|있음
12/18|11:30|점심|떡볶이 1인분, 순대 반 접시|105|15|700|없음
12/18|16:00|간식|바닐라라떼 1잔|35|8|250|없음
12/18|19:30|저녁|삼겹살 200g, 흰밥 1공기, 상추·마늘, 소주 반 병|80|40|1100|있음
[끝]`;
$("go").onclick=()=>show(parse($("tx").value),$("who").value);
$("demo").onclick=()=>{$("tx").value=DEMO;show(parse(DEMO),$("who").value)};

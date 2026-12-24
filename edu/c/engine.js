/* 내 식사 점검 — 판정 엔진. 대기실 태블릿 「식사·운동 5분 체크」와 같은 규칙을 그대로 옮긴 것(바꿀 때는 두 곳을 같이) */
function safeList(c){const L=[];
 if(c.preg)L.push("임신·수유 중에는 이 처방 대신 <b>임신 전용 식사 안내</b>를 드립니다");
 if(c.hm)L.push("<b>저혈당 대처</b>: 70 미만이면 주스 ¾컵(약 150~175mL · 제로 음료 안 됨) → 15분 뒤 다시 재서 70 미만이면 한 번 더 · 의식이 흐리면 입으로 먹이지 말고 119");
 else if(c.hsx)L.push("식은땀·허기가 와도 <b>저혈당이 아닐 때가 많습니다</b> — 사탕·주스보다 먼저 혈당을 재서 기록해 오세요 (70 미만일 때만 주스 ¾컵)");
 if(c.wloss)L.push("체중이 저절로 줄었습니다 — <b>식사량을 더 줄이지 말고</b>, 이유를 진료실에서 먼저 확인합니다");
 if(c.edema)L.push("붓기·숨참이 있어 <b>체중 변화는 진료실에서 먼저</b> 확인합니다");
 if(c.swallow)L.push("사레·씹기가 힘들면 <b>부드러운 반찬</b>(연두부·달걀찜·생선찜)으로 · 식사 형태는 상담하세요");
 if(c.ckd)L.push("콩팥 기능 때문에 <b>단백질·우유·과일 양</b>은 의료진과 따로 정합니다");
 if(c.sarc)L.push("근력과 일상 동작을 진료실에서 <b>한 번 확인</b>합니다");
 return L}
function mealPlan(o){
 const p=MPLAN[o.plan]||MPLAN.P1800,sc={};
 if(o.rice>=1.5||(o.rice>=1&&o.snack))sc.rice=o.rice>=2?9:7;
 if(o.fruit>=2)sc.fruit=o.fruit>=3?8:6;
 if(o.drink>=1)sc.drink=o.drink>=2?9:6;
 if(o.out>=1)sc.out=o.out>=2?8:5;
 if(o.shift)sc.shift=7;else if(o.night)sc.night=7;
 if(o.skipB&&!o.one&&!o.dinner)sc.skip=6;
 if(o.snack)sc.snack=5;
 if(o.lowProt)sc.protein=o.ckd?4:6;
 if(o.alc)sc.alcohol=o.hypo?8:7;
 if(o.hid)sc.hidden=7;
 if(o.veg)sc.veg=4;
 if(o.irreg&&!o.shift)sc.irreg=6;
 if(o.one)sc.one=9;
 if(o.dinner&&!o.one)sc.dinner=o.skipB?7:6;
 if(o.fast)sc.fast=4;
 {const hi=o.wloss||(o.age>=65&&(o.sarc||o.bmi<21)),lo=!hi&&(o.age>=75||(o.age>=65&&o.bmi<23));if(hi){sc.senior=10;delete sc.rice;delete sc.protein}else if(lo)sc.senior=7}
 let types=Object.entries(sc).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);if(o.pick&&types.includes(o.pick))types=[o.pick,...types.filter(x=>x!==o.pick)];
 return{p:{...p,hypo:o.hypo,ckd:o.ckd,shift:o.shift,swallow:o.swallow},types,top:types.slice(0,2)}}
function exPick(lv,f){const ord=["hypo","glp1","knee","senior","indoor"];let v=[];
 ord.filter(k=>f.includes(k)).forEach(k=>{const g=G.find(x=>x.id===k);v.push(...g.v.slice(0,2))});
 const base=G.find(x=>x.id===(lv==="0"?"start":"up"));v.push(...base.v);
 return [...new Set(v)].slice(0,4)}

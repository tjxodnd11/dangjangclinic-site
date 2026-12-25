/* 1분 카드 v0.1 — 모든 처리는 이 기기 안에서만. 주소에는 카드 이름만 들어가고 이름·번호는 없음 */
(function(){
var $=function(i){return document.getElementById(i)},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var XL={h:"저혈당이 올 수 있는 약을 쓰신다면",s:"SGLT2 억제제를 드신다면",c:"콩팥 기능이 떨어졌다면",s0:"싱겁게 드셔야 한다면"};
var ME={};try{ME=JSON.parse(localStorage.getItem("q_me")||"{}")||{}}catch(e){ME={}}
var cat="",kw="";
var CATS=[];QCARDS.forEach(function(c){if(CATS.indexOf(c.cat)<0)CATS.push(c.cat)});
function card(c,open){
 var x=c.x.filter(function(e){return ME[e[0]]}).map(function(e){return '<li class="x"><b>'+XL[e[0]]+'</b> — '+esc(e[1].replace(/^\(.*?\)\s*/,""))+'</li>'}).join("");
 return '<details class="qc" id="c-'+c.id+'"'+(open?" open":"")+'><summary>'+esc(c.q)+'</summary><ul>'+c.a.map(function(l){return"<li>"+esc(l)+"</li>"}).join("")+x+'</ul></details>'}
function norm(s){return s.toLowerCase().replace(/\s+/g,"")}
function draw(){
 var k=norm(kw),L=QCARDS.filter(function(c){if(cat&&c.cat!==cat)return false;if(!k)return true;return norm(c.q+c.cat+c.a.join("")+c.x.map(function(e){return e[1]}).join("")).indexOf(k)>=0});
 var h="",last="";
 L.forEach(function(c){if(c.cat!==last){h+='<div class="sec">'+esc(c.cat)+'</div>';last=c.cat}h+=card(c,L.length===1)});
 $("list").innerHTML=h||'<div class="none">찾는 카드가 없어요. 다른 말로 찾아보시거나, 진료 때 물어볼 질문으로 적어 두세요.</div>';
 $("cnt").textContent=(k||cat)?L.length+"장":"모두 "+QCARDS.length+"장"}
function chips(){
 $("chips").innerHTML=['<button class="chip'+(cat?"":" on")+'" data-c="">전체</button>'].concat(CATS.map(function(c){return '<button class="chip'+(cat===c?" on":"")+'" data-c="'+esc(c)+'">'+esc(c)+'</button>'})).join("")}
$("chips").addEventListener("click",function(e){var b=e.target.closest(".chip");if(!b)return;cat=b.getAttribute("data-c");chips();draw()});
$("s").addEventListener("input",function(){kw=this.value;draw()});
[].forEach.call(document.querySelectorAll("#me input"),function(i){var k=i.getAttribute("data-k");i.checked=!!ME[k];i.addEventListener("change",function(){ME[k]=i.checked;try{localStorage.setItem("q_me",JSON.stringify(ME))}catch(e){}mine();draw()})});
/* 진료실에서 정한 내 카드: ?c=rice,fruit,walk10  · 내 상황: &m=h,s0 */
var P=new URLSearchParams(location.search),MY=(P.get("c")||"").split(",").map(function(s){return s.trim()}).filter(Boolean);
(P.get("m")||"").split(",").forEach(function(k){if(XL[k]){ME[k]=true;var i=document.querySelector('#me input[data-k="'+k+'"]');if(i)i.checked=true}});
function mine(){
 var L=MY.map(function(id){return QCARDS.filter(function(c){return c.id===id})[0]}).filter(Boolean);
 if(!L.length){$("mine").innerHTML="";return}
 $("mine").innerHTML='<div class="mine"><div class="sec" style="margin-top:6px">'+(/[?&]t=cgm/.test(location.search)?'연속혈당측정기 쓰는 동안 볼 카드 ':/[?&]t=v/.test(location.search)?'이 영상과 같이 볼 카드 ':'원장님과 정한 내 카드 ')+L.length+'장</div>'+L.map(function(c){return card(c,true).replace('id="c-','id="m-')}).join("")+'</div><div class="sec">다른 카드도 찾아보기</div>'}
chips();mine();draw();
if(location.hash){var t=document.getElementById("c-"+location.hash.slice(1));if(t){t.open=true;t.scrollIntoView()}}
})();

(()=>{
const dive=document.getElementById('dive');if(!dive)return;
const next=dive.nextElementSibling;
const ST=['IT/OT','Storage','Energy & AI','Grid','Integration','Regulation','Connected'];
const qOf=k=>k<6?.12+(k+.5)/7*.88:.955;
let back=false;try{const t=+localStorage.getItem('eak_seen')||0;back=Date.now()-t<864e5}catch(e){}
if(/[?&]back=1/.test(location.search))back=true;
const css=document.createElement('style');css.textContent=`
.skp{position:fixed;right:24px;bottom:24px;z-index:80;display:flex;align-items:center;gap:10px;padding:11px 16px;background:rgba(8,26,31,.9);border:1px solid rgba(34,181,181,.45);color:#F4F3EF;font:500 10px/1 "Helvetica Neue",Helvetica,Inter,Arial,sans-serif;letter-spacing:.24em;text-transform:uppercase;cursor:pointer;opacity:0;transform:translateY(10px);transition:opacity .4s,transform .4s,box-shadow .3s;pointer-events:none}
.skp.on{opacity:1;transform:none;pointer-events:auto}.skp:hover{box-shadow:0 0 22px rgba(34,181,181,.35);border-color:#22B5B5}
.skp b{color:#22B5B5;font-weight:500}
.skp.back{padding:14px 20px;font-size:11px;border-color:#22B5B5;box-shadow:0 0 26px rgba(34,181,181,.3);animation:skg 2.4s ease-in-out infinite}
@keyframes skg{50%{box-shadow:0 0 40px rgba(34,181,181,.5)}}
.rail{position:fixed;right:28px;top:50%;transform:translateY(-50%);height:min(46vh,380px);width:12px;z-index:79;opacity:0;transition:opacity .4s;pointer-events:none}
.rail.on{opacity:1;pointer-events:auto}
.rail .ln{position:absolute;left:5px;top:0;bottom:0;width:1px;background:rgba(163,180,184,.3)}
.rail .fl{position:absolute;left:5px;top:0;width:1px;background:#22B5B5;box-shadow:0 0 6px #22B5B5}
.rail button{position:absolute;left:0;width:12px;height:12px;margin-top:-6px;background:#0a1d22;border:1px solid rgba(163,180,184,.6);cursor:pointer;padding:0}
.rail button.done{border-color:#22B5B5;background:#22B5B5}
.rail button.cur{border-color:#22B5B5;box-shadow:0 0 10px #22B5B5}
.rail button span{position:absolute;right:20px;top:50%;transform:translateY(-50%);white-space:nowrap;font:500 9.5px/1 "Helvetica Neue",Helvetica,Inter,Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#A3B4B8;opacity:0;transition:opacity .25s}
.rail:hover button span,.rail button.cur span{opacity:1}
.rail button.cur span{color:#22B5B5}
@media(max-width:760px){.skp{right:50%;transform:translate(50%,10px);bottom:16px}.skp.on{transform:translate(50%,0)}.rail{right:10px;height:34vh}.rail button span{display:none}.rail:hover button span,.rail button.cur span{display:none}}
`;document.head.appendChild(css);
const pill=document.createElement('button');pill.className='skp'+(back?' back':'');pill.type='button';
pill.innerHTML=back?'Welcome back · <b>Skip intro ↓</b>':'<b>»</b> Skip intro ↓';
document.body.appendChild(pill);
const rail=document.createElement('nav');rail.className='rail';rail.setAttribute('aria-label','Intro progress');
rail.innerHTML='<i class="ln"></i><i class="fl"></i>';
const pts=ST.map((n,k)=>{const b=document.createElement('button');b.type='button';b.style.top=(k/(ST.length-1)*100)+'%';b.innerHTML='<span>'+n+'</span>';b.setAttribute('aria-label',n);b.onclick=()=>go(qOf(k));rail.appendChild(b);return b});
document.body.appendChild(rail);
const span=()=>dive.offsetHeight-innerHeight;
function go(q){scrollTo({top:dive.offsetTop+q*span(),behavior:'smooth'})}
pill.onclick=()=>{if(next)scrollTo({top:next.getBoundingClientRect().top+scrollY,behavior:'smooth'})};
addEventListener('keydown',e=>{if(e.key==='Escape'&&pill.classList.contains('on'))pill.click()});
function tick(){const r=dive.getBoundingClientRect(),q=Math.max(0,Math.min(1,-r.top/span()));const inDive=r.top<innerHeight*.5&&r.bottom>innerHeight*.6;
 pill.classList.toggle('on',inDive&&q<.93);rail.classList.toggle('on',inDive);
 const f=Math.max(0,Math.min(1,(q-.12)/(.955-.12)));rail.querySelector('.fl').style.height=(f*100)+'%';
 let cur=-1;ST.forEach((n,k)=>{if(q>=qOf(k)-.06)cur=k});pts.forEach((b,k)=>{b.classList.toggle('done',k<cur);b.classList.toggle('cur',k===cur)});
 if(q>.9){try{localStorage.setItem('eak_seen',Date.now())}catch(e){}}
 requestAnimationFrame(tick)}
setTimeout(()=>{try{if(!localStorage.getItem('eak_seen'))localStorage.setItem('eak_seen_pending','1')}catch(e){}},0);
requestAnimationFrame(tick);
})();

/* The exercise guide screen: two moving views, hot spots, a grip picture and notes that light up with each phase.
   Needs moves.js, guide.js (words), rep.js (timing, angles) and grip.js, loaded in that order. No dependencies.
   EXGUIDE.has(name), .thumb(name, class), .mount(element, name, {history, best}): stops by itself when the element leaves the page. */
(()=>{
const M=MOVES,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rec=n=>GUIDE.find(x=>x.name===n),has=n=>!!(rec(n)&&REP[n]);
const pose=(c,r,i,k,alone)=>{const f=M.C[c].f,p=r.t[i].slice(1);return p.length<2?f[p[0]]:M.along(M.C[c],p,glide(r,i,k,alone))};
const ACT={shortening:'Squeezing',lengthening:'Stretching',holding:'Holding'},BREATH={in:'Breathe in',out:'Breathe out',hold:'Hold breath',steady:'Breathe steady'};
/* list picture: the same muscles the animation lights up */
const thumb=(n,cls='mvt')=>{const e=rec(n),r=REP[n],v=r.v[(r.thumb||[])[4]||0],lv={};litSet(e).forEach(m=>lv[m]=Math.max(...e.phases.map(p=>p.muscles[m]?p.muscles[m].level:0)));
  const[q,...z]=(r.thumb||[M.C[v[0]].f.length-1,-7,66,66]).slice(0,4);return M.framed(v[0],q%1?M.mix(M.C[v[0]].f[0],M.C[v[0]].f[1],q):M.C[v[0]].f[q],{lv},v[1]||undefined,[...z,(r.thumb||[])[5]],cls)};
const fold=(t,h)=>`<details><summary>${t}</summary>${h}</details>`,list=(a,f)=>`<ul>${a.map(f).join('')}</ul>`;
function html(n,o,on){
  const e=rec(n),best={},gr=GRIP.for(n);e.phases.forEach(p=>Object.entries(p.muscles).forEach(([m,v])=>best[m]=Math.max(best[m]||0,v.level)));
  const many=e.phases.length>5;   // long lifts: one short row a step, and what to feel in a line of its own
  return`<div class="gd${many?' many':''}"><div class="hd"><div><b>${esc(n)}</b><span>${M.EX[n].main.map(m=>M.NAMES[m]).join(', ')}</span></div><button class="ctl" data-gd="speed" aria-label="Speed: normal">1×</button><button class="ctl" data-gd="play" aria-label="${on?'Pause':'Play'}">${on?'❚❚':'▶'}</button><button class="ctl" data-a="close" aria-label="Close">✕</button></div>
  <div class="figs">${REP[n].v.map(v=>`<div role="img" aria-label="${esc(n)}, ${esc(v[2])}"><span>${esc(v[2])}</span><p></p></div>`).join('')}</div><div class="now"></div>${many?'<p class="fl"></p>':''}
  <p class="su"><b>Set up</b> ${esc(e.setup)}</p>${gr?`<p class="su gr">${GRIP.svg(gr[0])}<span><b>Grip</b> ${esc(gr[1])}</span></p>`:''}
  <div class="ph">${e.phases.map((p,i)=>`<button data-gd="${i}" aria-pressed="false"><u></u><b>${esc(p.name)}</b> <span>${esc(p.do)} <em>${esc(p.feel)}</em></span><s>↺ Back to full rep</s><i>${BREATH[p.breath]}</i></button>`).join('')}</div>
  <div style="height:10px"></div>
  ${fold('Your history'+(o.best?` <small>Best ${esc(o.best)}</small>`:''),o.history||'<p class="sm">Not logged yet.</p>')}
  ${fold('Adjust for your build'+(e.build.some(x=>x.grip)?' and grip':''),list(e.build,x=>`<li${x.grip?' class="gi"':''}>${x.grip?GRIP.svg(x.grip):''}<span>${esc(x.text)}</span></li>`))}
  ${fold('Mistakes and safety',list(e.mistakes,m=>`<li><b>${esc(m.wrong)}.</b> ${esc(m.fix)}</li>`)+`<p class="sm">${esc(e.safety)}</p>`)}
  ${fold('All muscles used',`<div class="map">${M.body(M.FM,{lv:best},'Front')}${M.body(M.BM,{lv:best},'Back')}</div><p class="sm">Red works hardest, then orange, then cream. The small bars beside each name show the same thing: three is hardest. Colours are our estimate of effort within this lift, not a measurement of you. A faded muscle is behind an arm or a weight. On a muscle map, a muscle swells as it squeezes.</p>`)}
  ${fold('Sources','<p class="sm">Each says how much we could read: full paper, summary (abstract) or search extract. This is general guidance, not medical advice.</p>'+list(e.sources,s=>`<li><a href="${esc(/^https:/.test(s.url)?s.url:'#')}" target="_blank" rel="noopener">${esc(s.title)}</a> <span class="sm">${esc([s.author,s.year,s.read&&'read: '+s.read].filter(Boolean).join(', '))}</span></li>`))}</div>`;
}
let live=0;
function mount(root,n,o={}){
  const e=rec(n),r=REP[n],T=r.t,tot=T.reduce((s,q)=>s+q[0],0),from=i=>T.slice(0,i).reduce((s,q)=>s+q[0],0),me=++live;
  let on=!matchMedia('(prefers-reduced-motion: reduce)').matches,slow=1,lock=-1,t=0,prev=0,last=-1;
  root.innerHTML=html(n,o,on);
  const el=root.firstElementChild,figs=[...el.querySelectorAll('.figs p')],fl=el.querySelector('.fl'),ph=[...el.querySelectorAll('.ph button')],now=el.querySelector('.now');
  const at=()=>{if(lock>=0)return[lock,Math.min(1,(t%(T[lock][0]+500))/T[lock][0])];let x=t%tot,i=0;while(i<T.length-1&&x>=T[i][0])x-=T[i++][0];return[i,x/T[i][0]]};
  const paint=()=>{
    const[i,k]=at(),x=from(i)*(lock<0)+k*T[i][0],lv=hot(e,r,x,lock),lv2=r.alt?hot(e,r,from(i)+k*T[i][0]+tot/2):undefined;   // alt: the other leg or arm is half a turn behind
    r.v.forEach((v,j)=>figs[j].innerHTML=v[0]==='map'?M.framed('stand',M.C.stand.f[0],{lv,pump:pump(e,i,k)},v[1],[0,88,124],''):M.framed(v[0],pose(v[0],r,i,k,lock>=0),{lv,lv2},v[1]||undefined,[v[3],(r.w||94)*(v[4]||1),(r.h+8)*(v[4]||1),v[5]],''));
    ph.forEach((b,j)=>b.firstChild.style.width=j===i?k*100+'%':0);
    if(i!==last){last=i;if(fl)fl.textContent=e.phases[i].feel;ph.forEach((b,j)=>{b.classList.toggle('on',j===i);b.classList.toggle('lock',j===lock);b.setAttribute('aria-pressed',j===lock);j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
      now.innerHTML=(r.alt?'<span class="sr-only">Right side: </span>':'')+litSet(e).map(m=>`<span data-m="${m}"><i></i>${M.NAMES[m]}<small>${ACT[(e.phases[i].muscles[m]||{}).action]||'Low'}</small><u class="sr-only">, ${['resting','light','medium','hard'][(e.phases[i].muscles[m]||{level:0}).level]} effort</u></span>`).join('')}
    now.querySelectorAll('[data-m]').forEach(s=>{const v=lv[s.dataset.m];const q=Math.round(v)*33.4;s.firstChild.style.background=`linear-gradient(to top,${M.heat(Math.max(1,v))} ${q}%,#39435a ${q}%)`})};
  el.onclick=ev=>{const b=ev.target.closest('[data-gd]');if(!b)return;const d=b.dataset.gd;
    if(d==='play'){on=!on;b.textContent=on?'❚❚':'▶';b.setAttribute('aria-label',on?'Pause':'Play')}
    else if(d==='speed'){slow=slow===1?.5:1;b.textContent=slow===1?'1×':'½×';b.setAttribute('aria-label',slow===1?'Speed: normal':'Speed: half')}
    else{const i=+d;lock=lock===i?-1:i;t=lock<0?from(i):on?0:T[i][0];last=-1;paint()}};
  const step=x=>{if(!el.isConnected||me!==live)return;if(on&&prev){t+=Math.min(60,x-prev)*slow;paint()}prev=x;requestAnimationFrame(step)};
  paint();requestAnimationFrame(step);
}
globalThis.EXGUIDE={has,thumb,mount};
})();

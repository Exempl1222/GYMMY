// Does the movement look like a person doing it? Samples every guide rep at 60 frames a second, as the app plays it, on both bodies.
// Run on its own for a list: node tools/check_motion.mjs
await import('../moves.js');const M=globalThis.MOVES;import{readFileSync}from'fs';
const src=f=>readFileSync(new URL('../guide/'+f,import.meta.url),'utf8');
export function check(){
const{REP,glide}=new Function(src('rep.js')+';return{REP,glide}')(),G=new Function(src('guide.js')+';return GUIDE')(),out=new Set();
const an=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI,w=a=>((a+540)%360)-180,ds=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),dt=1000/60;
for(const body of['m','f']){M.setBody(body);for(const[n,r]of Object.entries(REP)){const e=G.find(x=>x.name===n),fast=n==='Kettlebell Swing',V=[];
 for(const id of new Set(r.v.map(v=>v[0]).filter(c=>c!=='map'))){const c=M.C[id],sd=c.v==='side',fr=[],end=[];
  r.t.forEach((s,i)=>{const p=s.slice(1),N=Math.round(s[0]/dt);for(let j=0;j<N;j++)fr.push(M.solve(c,p.length<2?c.f[p[0]]:M.along(c,p,glide(r,i,j/N))));end.push(fr.length)});
  const T=fr.length,P=fr.map(o=>sd?{hip:o.h,shoulder:o.s,knee:o.P.k,ankle:o.P.a,elbow:o.A.e,hand:o.A.w}:{hip:o.h,shoulder:o.s,knee:o.A.K,ankle:o.A.F,elbow:o.A.E,hand:o.A.H}),J=Object.keys(P[0]);
  const v=Object.fromEntries(J.map(q=>[q,P.map((p,t)=>ds(p[q],P[(t+1)%T][q])*60)])),top=P.map((_,t)=>Math.max(...J.map(q=>v[q][t]))),pk=Math.max(...top),say=x=>out.add(`${n} (${id}): ${x}`);V.push({sd,fr});
  J.forEach(q=>v[q].forEach((x,t)=>{if(Math.abs(v[q][(t+1)%T]-x)>15)say(`${q} changes speed with a jolt`)}));
  if(pk>(fast?200:75))say('moves too fast to follow');
  // a stop part way through one continuous lift
  r.t.forEach((s,i)=>{const z=r.t[(i+1)%r.t.length];if(s.length<3||z.length<3||(s.at(-1)-s[1])*(z.at(-1)-z[1])<0||s.at(-1)!==z[1])return;if(Math.min(...top.slice(end[i]-6,end[i]+6))<pk*.3)say(`stops dead after "${e.phases[i].name}"`)});
  // planted feet and gripping hands must not creep
  for(const q of['ankle','hand']){const x=P.map(p=>p[q][0]),y=P.map(p=>p[q][1]),m=Math.hypot(Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y));if(m>.4&&m<6)say(`${q} slides`)}
  if(sd){if(c.p.some(q=>q[0]==='bar'&&!q[2])&&!/^pulldown/.test(id)){const x=fr.map(o=>o.A.g[0]);if(Math.max(...x)-Math.min(...x)>4)say('bar drifts sideways')}
   // a joint that backs up part way through a phase
   const A=fr.map(o=>({knee:w(an(o.P.k,o.P.a)-an(o.h,o.P.k)),torso:an(o.h,o.s),elbow:-w(an(o.A.e,o.A.w)-an(o.sj,o.A.e))}));
   r.t.forEach((s,i)=>{if(s.length<3)return;const z=A.slice(i?end[i-1]:0,end[i]);for(const q of['knee','torso','elbow']){const net=w(z.at(-1)[q]-z[0][q]);let back=0;for(let t=1;t<z.length;t++){const d=w(z[t][q]-z[t-1][q]);if(d*net<0)back+=Math.abs(d)}if(back>4)say(`${q} goes back on itself in "${e.phases[i].name}"`)}})}}
 // two separately drawn views must travel together
 if(V.length>1)for(const q of['hand','hip','shoulder']){const y=(x,t)=>({hand:(x.sd?x.fr[t].A.g:x.fr[t].A.H),hip:x.fr[t].h,shoulder:x.fr[t].s})[q][1];if(V[0].fr.some((_,t)=>Math.abs(y(V[0],t)-y(V[0],0)-y(V[1],t)+y(V[1],0))>4))out.add(`${n}: the two views disagree about the ${q}`)}
}}M.setBody('m');
// lifts that finish standing tall must really get there
for(const[id,i]of[['deadlift',-1],['sumoSide',-1],['rdl',0],['stiff',0],['rackpull',0],['squatBack',0],['swing',-1]]){const o=M.solve(M.C[id],M.C[id].f.at(i)),k=Math.abs(w(an(o.P.k,o.P.a)-an(o.h,o.P.k))),t=an(o.h,o.s);if(k>12||t>11)out.add(`${id}: not standing tall at the top (knees ${k.toFixed(0)}, lean ${t.toFixed(0)})`)}
return[...out]}
if(process.argv[1]?.endsWith('check_motion.mjs')){const x=check();x.forEach(l=>console.log('FAIL '+l));if(!x.length)console.log('all good');process.exit(x.length?1:0)}

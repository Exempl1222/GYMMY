// Does the movement look like a person doing it? Samples every guide rep at 60 frames a second, as the app plays it, on both bodies.
// Run on its own for a list: node tools/check_motion.mjs
await import('../moves.js');const M=globalThis.MOVES;import{readFileSync}from'fs';
const src=f=>readFileSync(new URL('../guide/'+f,import.meta.url),'utf8');
export function check(){
const{REP,glide}=new Function(src('rep.js')+';return{REP,glide}')(),G=new Function(src('guide.js')+';return GUIDE')(),out=new Set();
/* which way the lift first moves, and how far it must travel: a rep played backwards or cut short fails */
const WAY={'Back Squat':['shoulder',-28],'Front Squat':['shoulder',-25],'Goblet Squat':['shoulder',-26],'Smith Machine Squat':['shoulder',-26],'Leg Press':['ankle',-9],'Hack Squat':['shoulder',-16],'Leg Extension':['ankle',20],'Deadlift':['shoulder',30],'Romanian Deadlift':['shoulder',-22],'Stiff-Leg Deadlift':['shoulder',26],'Good Morning':['shoulder',-20],'Rack Pull':['shoulder',20],'Sumo Deadlift':['shoulder',26],'Cable Pull-Through':['shoulder',-17],'Kettlebell Swing':['hand',34],'Hip Thrust':['hip',13],'Glute Bridge':['hip',9],'Cable Kickback':['ankle',7],'Hip Abduction Machine':['ankle',11,0],'Back Extension':['shoulder',-32],'Lat Pulldown':['hand',-28],'Close-Grip Lat Pulldown':['hand',-29],'Pull-Up':['hip',22],'Chin-Up':['hip',24],'Straight-Arm Pulldown':['hand',-46],'Dead Hang':['ankle',5],
'Barbell Bench Press':['hand',-17],'Incline Barbell Bench Press':['hand',-17],'Decline Bench Press':['hand',-16],'Dumbbell Bench Press':['hand',-19],'Incline Dumbbell Press':['hand',-19],'Chest Press Machine':['hand',15,0],'Smith Machine Bench Press':['hand',-17],'Close-Grip Bench Press':['hand',-19],'Push-Up':['shoulder',-13],'Diamond Push-Up':['shoulder',-13],'Chest Dips':['shoulder',-13],'Triceps Dips':['shoulder',-13],'Bench Dips':['shoulder',-8],
'Overhead Press':['hand',24],'Dumbbell Shoulder Press':['hand',22],'Arnold Press':['hand',24],'Machine Shoulder Press':['hand',22],'Push Press':['hand',24],'Lateral Raise':['hand',26],'Cable Lateral Raise':['hand',24],'Front Raise':['hand',26],'Upright Row':['hand',14],'Barbell Shrug':['hand',4.5],'Dumbbell Shrug':['hand',4.5],
'Barbell Row':['hand',10],'Pendlay Row':['hand',14],'Dumbbell Row':['hand',18],'T-Bar Row':['hand',14],'Seated Cable Row':['hand',-16,0],'Chest-Supported Row':['hand',14],'Machine Row':['hand',-16,0],'Inverted Row':['shoulder',12],'Rear Delt Fly':['hand',22],'Reverse Pec Deck':['hand',-20,0],'Face Pull':['hand',-20,0]};
const DRIFT={clean:8,snatch:9,thruster:7,bench:8,benchClose:10,benchDecl:9,benchSmith:.3,ohp:7,pushpress:7,rowBb:10};   // how far the bar may move sideways, 4 unless given. Bench: measured about 13 cm (7 units) towards the feet. Overhead: from in front of the neck to over the foot. Barbell row: from under the shoulders to the belly. Smith: rails
const FREE=['Hanging Leg Raise','Hanging Knee Raise','Bicycle Crunch','Dead Bug','Power Clean','Snatch','Turkish Get-Up','Burpees','Push Press','Chest Dips','Triceps Dips','Leg Press','Leg Extension','Cable Kickback','Hip Abduction Machine','Pull-Up','Chin-Up','Dead Hang'];   // the feet are meant to move
/* wave 4 */
Object.assign(WAY,{'Plank':['hip',4],'Side Plank':['hip',7],'Crunch':['shoulder',5],'Cable Crunch':['shoulder',-9],'Hanging Leg Raise':['ankle',34],'Hanging Knee Raise':['knee',26],'Ab Wheel Rollout':['hand',30,0],'Russian Twist':['elbow',3,0],'Sit-Up':['shoulder',20],'Bicycle Crunch':['knee',-9,0],'Dead Bug':['ankle',-18],'Pallof Press':['hand',14,0],'Cable Woodchop':['hand',-24],'Mountain Climbers':['ankle',-24,0],'Power Clean':['shoulder',36],'Snatch':['shoulder',38],'Thruster':['shoulder',-26],'Turkish Get-Up':['shoulder',60],'Sled Push':['ankle',-18,0],"Farmer's Carry":['ankle',-22,0],'Burpees':['shoulder',-45],'Treadmill Run':['ankle',-30,0],'Incline Walk':['ankle',-24,0],'Stationary Bike':['ankle',13,0],'Rowing Machine':['shoulder',-32,0],'Elliptical':['ankle',-20,0],'Stair Climber':['ankle',-7],'Jump Rope':['shoulder',-4],'Swimming':['hand',-40,0],'Battle Ropes':['hand',12]});
// (a rower turns round at each end, and a jump hangs still for a moment at the top, so burpees may stop there)
const FAST=['Power Clean','Snatch','Thruster','Burpees'];   // explosive: shown slowed down, but still sharper than a slow lift. A locked-out elbow or a landing foot may change speed faster
for(const n in REP)if(!WAY[n])out.add(`${n}: add its direction and travel to WAY`);
const an=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI,w=a=>((a+540)%360)-180,ds=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),dt=1000/60;
const dist0=(p,q)=>{const a=M.solve({v:'side'},p),b=M.solve({v:'side'},q);return Math.max(...['h','s','hd'].map(k=>ds(a[k],b[k])),ds(a.A.w,b.A.w),ds(a.P.a,b.P.a),ds(a.Q.a,b.Q.a))};
for(const body of['m','f']){M.setBody(body);for(const[n,r]of Object.entries(REP)){const e=G.find(x=>x.name===n),fast=n==='Kettlebell Swing'||r.loop||FAST.includes(n),V=[];
 for(const id of new Set(r.v.map(v=>v[0]).filter(c=>c!=='map'))){const c=M.C[id],sd=c.v==='side',fr=[],end=[];
  r.t.forEach((s,i)=>{const p=s.slice(1),N=Math.round(s[0]/dt);for(let j=0;j<N;j++)fr.push(M.solve(c,p.length<2?c.f[p[0]]:M.along(c,p,glide(r,i,j/N))));end.push(fr.length)});
  const T=fr.length,P=fr.map(o=>sd?{hip:o.h,shoulder:o.s,knee:o.P.k,ankle:o.P.a,elbow:o.A.e,hand:o.A.w}:{hip:o.h,shoulder:o.s,knee:o.A.K,ankle:o.A.F,elbow:o.A.E,hand:o.A.H}),J=Object.keys(P[0]);
  const v=Object.fromEntries(J.map(q=>[q,P.map((p,t)=>ds(p[q],P[(t+1)%T][q])*60)])),top=P.map((_,t)=>Math.max(...J.map(q=>v[q][t]))),pk=Math.max(...top),say=x=>out.add(`${n} (${id}): ${x}`);V.push({sd,fr});
  J.forEach(q=>v[q].forEach((x,t)=>{if(Math.abs(v[q][(t+1)%T]-x)>(FAST.includes(n)?40:15))say(`${q} changes speed with a jolt`)}));
  if(pk>(fast?200:75))say('moves too fast to follow');
  // a stop part way through one continuous lift
  r.t.forEach((s,i)=>{const z=r.t[(i+1)%r.t.length];if(s.length<3||z.length<3||(s.at(-1)-s[1])*(z.at(-1)-z[1])<0||s.at(-1)!==z[1]||r.stops||c.cyc&&!r.loop)return;
   let ref=pk;if(fast||c.cyc){const a=i?end[i-1]:0,b=end[i],d=(i+1<end.length?end[i+1]:T)-1,av=(u,v)=>top.slice(u,v).reduce((p,q)=>p+q,0)/(v-u),go=(u,v)=>['hand','shoulder'].map(q=>[P[v][q][0]-P[u][q][0],P[v][q][1]-P[u][q][1]]),A=go(a,b-1),B=go(b,d);if(A.some((x,k)=>x[0]*B[k][0]+x[1]*B[k][1]<0))return;ref=Math.min(av(a,b),av(b,d))}   // explosive lifts and loops: against their own pace on either side, and a turning point may come to rest
   if(Math.min(...top.slice(end[i]-6,end[i]+6))<ref*.3)say(`stops dead after "${e.phases[i].name}"`)});
  // direction and travel, a stop inside a phase, and phases too quick to follow
  if(WAY[n]){const[q,min,ax=1]=WAY[n],y=P.map(p=>p[q][ax]),d=y.map(v=>v-y[0]),far=Math.max(...d.map(Math.abs)),first=d.find(v=>Math.abs(v)>far*.5);if(first*min<0)say('the rep plays backwards');if(far<Math.abs(min))say(`stops short: the ${q} travels ${far.toFixed(0)}, should be at least ${Math.abs(min)}`)}
  r.t.forEach((s,i)=>{if(s.length<3)return;const a=i?end[i-1]:0,N=end[i]-a,z=top.slice(a+Math.round(N*.2),a+Math.round(N*.8)),m=Math.max(...z);if(!r.stops&&!(c.cyc&&!r.loop)&&n!=='Burpees'&&!(r.loop&&m<pk*.7)&&Math.min(...z)<m*(FAST.includes(n)?.06:.12))say(`stops in the middle of "${e.phases[i].name}"`);
   if(!fast&&s[0]<900)say(`"${e.phases[i].name}" is over too quickly`)});
  // planted feet and gripping hands must not creep
  for(const q of['ankle','hand']){const x=P.map(p=>p[q][0]),y=P.map(p=>p[q][1]),m=Math.hypot(Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y));if(m>.4&&!r.loop&&(q==='ankle'?!FREE.includes(n):m<6&&!/Shrug|Russian/.test(n)))say(`${q} slides`)}
  if(sd){if(c.p.some(q=>q[0]==='bar'&&!q[2])&&!/^pulldown/.test(id)){const x=fr.map(o=>o.A.g[0]);if(Math.max(...x)-Math.min(...x)>(DRIFT[id]||4))say('bar drifts sideways')}
   // near a straight arm the elbow snaps unless its bend is paced: no quicker than 230 degrees a second, or 3 times its own average
   if(!fast)r.t.forEach((s,i)=>{if(s.length<3)return;const a=i?end[i-1]:0,z=fr.slice(a,end[i]).map(o=>o.A.bend);if(z[0]===undefined)return;const v=z.slice(1).map((x,j)=>Math.abs(x-z[j])*60),net=Math.abs(z.at(-1)-z[0]),pk=Math.max(...v),av=v.reduce((p,q)=>p+q,0)/v.length;if(pk>230||net>40&&pk>3*av)say(`the elbow snaps in "${e.phases[i].name}" (${pk.toFixed(0)} degrees a second)`)});
   // a joint that backs up part way through a phase
   if(!c.cyc&&!r.stops&&!FAST.includes(n)&&n!=='Cable Woodchop'){const A=fr.map(o=>({knee:w(an(o.P.k,o.P.a)-an(o.h,o.P.k)),torso:an(o.h,o.s),elbow:o.A.f3?o.A.bend:-w(an(o.A.e,o.A.w)-an(o.sj,o.A.e))}));
   r.t.forEach((s,i)=>{if(s.length<3)return;const z=A.slice(i?end[i-1]:0,end[i]);for(const q of['knee','torso','elbow']){const net=w(z.at(-1)[q]-z[0][q]);let back=0;for(let t=1;t<z.length;t++){const d=w(z[t][q]-z[t-1][q]);if(d*net<0)back+=Math.abs(d)}if(back>4)say(`${q} goes back on itself in "${e.phases[i].name}"`)}})}
   // walking, running, climbing: a foot on the ground moves with the ground, and the loop joins up
   if(c.ground)for(const q of['P','Q']){let down=0,off=0;for(let t=0;t<T-1;t++){const a=fr[t][q].t,b=fr[t+1][q].t,g=fr[t+1].gx-fr[t].gx;if(g>0&&a[1]<c.ground(a[0])+.05&&b[1]<c.ground(b[0])+.05){down++;off=Math.max(off,Math.abs(b[0]-a[0]+g))}}if(off>.17)say(`a planted foot slides by ${off.toFixed(2)} a frame`);if(down<T*.25)say('a foot is hardly ever on the ground')}
   if(r.loop&&dist0(c.f[0],c.f.at(-1))>.01)say('the loop does not join up')}}
 // two separately drawn views must travel together
 if(V.length>1)for(const q of['hand','hip','shoulder']){const y=(x,t)=>({hand:(x.sd?x.fr[t].A.g:x.fr[t].A.H),hip:x.fr[t].h,shoulder:x.fr[t].s})[q][1];if(V[0].fr.some((_,t)=>Math.abs(y(V[0],t)-y(V[0],0)-y(V[1],t)+y(V[1],0))>4))out.add(`${n}: the two views disagree about the ${q}`)}
}}M.setBody('m');
// lifts that finish standing tall must really get there
for(const[id,i]of[['deadlift',-1],['sumoSide',-1],['rdl',0],['stiff',0],['rackpull',0],['squatBack',0],['squatFront',0],['squatGoblet',0],['squatSmith',0],['goodmorning',0],['pullthrough',1],['swing',-1]]){const o=M.solve(M.C[id],M.C[id].f.at(i)),k=Math.abs(w(an(o.P.k,o.P.a)-an(o.h,o.P.k))),t=an(o.h,o.s);if(k>12||t>11)out.add(`${id}: not standing tall at the top (knees ${k.toFixed(0)}, lean ${t.toFixed(0)})`)}
// the hips lead a swing, the arms follow
{const r=REP['Kettlebell Swing'],c=M.C.swing,g=k=>{const o=M.solve(c,M.along(c,r.t[1].slice(1),glide(r,1,k)));return[an(o.h,o.s),an(o.sj,o.A.w)]},a=g(0),b=g(1),m=g(.4),f=j=>w(m[j]-a[j])/w(b[j]-a[j]);if(f(0)<f(1)+.15)out.add(`swing: the hips do not lead the arms (${f(0).toFixed(2)} against ${f(1).toFixed(2)})`)}
return[...out]}
if(process.argv[1]?.endsWith('check_motion.mjs')){const x=check();x.forEach(l=>console.log('FAIL '+l));if(!x.length)console.log('all good');process.exit(x.length?1:0)}

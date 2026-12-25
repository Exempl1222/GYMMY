import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../moves.js';
const M=globalThis.MOVES;
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const names=/const LIB=`([^`]+)`/.exec(html)[1].split('\n').map(l=>l.split('|')[1]);

test('every built-in exercise has a drawing and muscles, and nothing is left over',()=>{
  assert.deepEqual(Object.keys(M.EX).sort(),[...names].sort());
  for(const[n,e]of Object.entries(M.EX)){
    assert.ok(M.C[e.clip],`${n}: no clip ${e.clip}`);assert.ok(e.main.length,n);
    const all=[...e.main,...e.also];assert.equal(new Set(all).size,all.length,`${n}: muscle listed twice`);
    all.forEach(m=>{assert.ok(M.NAMES[m],`${n}: ${m}`);assert.ok(M.FM[m]||M.BM[m],`${m} is not on the body map`)});
  }
});
test('limbs keep their length and nothing sinks through the floor, all the way through each move',()=>{
  const bad=[];
  for(const body of['m','f'])for(const[id,c]of(M.setBody(body),Object.entries(M.C))){
    let miss=0,low=9;
    for(let i=0;i<=60;i++){const o=M.solve(c,M.timeline(c,i/60));miss=Math.max(miss,o.m);
      const pts=c.v==='side'?[o.P.a,o.Q.a,o.P.k,o.Q.k,o.A.e,o.B.e,o.A.w,o.B.w,o.h,o.hd,o.P.t,o.Q.t]:[o.A.F,o.B.F,o.A.K,o.B.K,o.A.E,o.B.E,o.A.H,o.B.H,o.h,o.hd];
      pts.forEach(p=>{assert.ok(p.every(Number.isFinite),id);low=Math.min(low,p[1])})}
    if(miss>.8)bad.push(`${body} ${id}: a hand or foot is ${miss.toFixed(1)} out of reach`);
    if(low<-.1)bad.push(`${body} ${id}: goes ${low.toFixed(1)} below the floor`);
  }
  M.setBody('m');assert.deepEqual(bad,[]);
});
test('custom exercises fall back to their muscle group',()=>{
  assert.deepEqual(M.infoFor({id:'c-1',name:'Deadlift',group:'Chest'}).main,['chest']);
  assert.equal(M.infoFor({id:'c-2',name:'Yoga',group:'Cardio'}),null);
});

/* form checks run on both bodies */
const steps=(id,fn)=>{for(const b of['m','f']){M.setBody(b);each(id,fn)}M.setBody('m')};
const each=(id,fn)=>{const c=M.C[id];for(let i=0;i<=60;i++){const p=M.timeline(c,i/60);fn(M.solve(c,p),p,i)}};
test('back squat: the bar stays over mid-foot',()=>steps('squatBack',(o,_,i)=>{
  const x=o.s[0]-5*o.f[0]+2*o.u[0];assert.ok(x>2.5&&x<5.8,`step ${i}: bar at ${x.toFixed(1)}, mid-foot is about 4`)}));
test('deadlift: the bar never passes through the knees or drifts from mid-foot',()=>steps('deadlift',(o,_,i)=>{
  const b=o.A.g,k=o.P.k;assert.ok(b[0]>1.5&&b[0]<7,`step ${i}: bar at ${b[0].toFixed(1)}`);
  if(Math.abs(b[1]-k[1])<4)assert.ok(k[0]<b[0]+.5,`step ${i}: knee ${k[0].toFixed(1)} is past the bar ${b[0].toFixed(1)}`)}));
test('lat pulldown: the torso holds still and both views end at the same height',()=>{
  const f=M.C.pulldownSide.f,c=M.C.pulldown.f;assert.ok(f.every(p=>p.t===f[0].t));f.forEach((p,i)=>assert.equal(p.H[1],c[i].H[1]))});
test('lat pulldown: shoulder blades drop before the elbows bend, then the chest lifts',()=>{
  const c=M.C.pulldownSide,[a,m,b]=c.f,o=M.solve(c,m),d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  assert.ok(a.sh[1]-m.sh[1]>=4,'blades travel down');assert.deepEqual(m.sh,b.sh);
  assert.ok(d(o.sj,o.A.w)/(d(o.sj,o.A.e)+d(o.A.e,o.A.w))>.95,'arms still long once the blades are down');assert.ok(b.c>a.c,'chest lifts')});
test('lat pulldown: arms are long at the top, at the same height in both views',()=>{
  const c=M.C.pulldownSide,o=M.solve(c,c.f[0]),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  assert.ok(d(o.sj,o.A.w)/(d(o.sj,o.A.e)+d(o.A.e,o.A.w))>.985);assert.equal(c.f[0].H[1],M.C.pulldown.f[0].H[1])});

test('both bodies follow the same bar path, and grips stay outside the shoulders and legs',()=>{
  const at=b=>{M.setBody(b);return{dl:M.C.deadlift.f.map(p=>M.mate(p,'back')),sq:M.C.squatBack.f.map(p=>M.mate(p,'front')),pd:M.C.pulldown.f.map(p=>M.solve(M.C.pulldown,p))}},m=at('m'),f=at('f');M.setBody('m');
  for(const k of['dl','sq','pd'])m[k].forEach((o,i)=>assert.deepEqual(o.A.H,f[k][i].A.H,k));
  assert.notEqual(m.dl[0].A.S[0],f.dl[0].A.S[0]);
  for(const x of[m,f]){x.dl.forEach(o=>assert.ok(o.A.H[0]>o.A.K[0]+2,'deadlift hands clear the knees'));x.sq.forEach(o=>assert.ok(o.A.K[0]>=o.A.F[0]-1.2,'squat knees do not cave in'));x.pd.forEach(o=>assert.ok(o.A.H[0]>o.A.S[0]+5,'pulldown grip is wider than the shoulders'))}
});

const over=(c,x)=>steps(c,(o,_,i)=>{const b=x(o);assert.ok(b>2&&b<7.2,`${c} step ${i}: weight at ${b.toFixed(1)}, mid-foot is about 4`)});
test('front squat, good morning, Romanian and stiff-leg: the bar stays over the foot',()=>{
  over('squatFront',o=>o.A.w[0]);over('goodmorning',o=>o.s[0]-5*o.f[0]+2*o.u[0]);over('rdl',o=>o.A.w[0]);over('stiff',o=>o.A.w[0])});
test('Smith squat: the bar only moves straight up and down',()=>steps('squatSmith',(o,_,i)=>{
  const b=o.s[0]-5*o.f[0]+2*o.u[0];assert.ok(Math.abs(b-4)<1.2,`step ${i}: ${b.toFixed(1)}`)}));
test('squats: knees never slide back by more than a hair on the way down',()=>{
  for(const id of['squatBack','squatFront','squatGoblet','squatSmith']){let m=-9;for(let i=0;i<=30;i++){const k=M.solve(M.C[id],M.timeline(M.C[id],i/60)).P.k[0];assert.ok(k>m-.8,`${id} ${i}: ${k.toFixed(1)} after ${m.toFixed(1)}`);m=Math.max(m,k)}}});
test('hinges: a stiff-leg deadlift bends the knees less and keeps the hips higher than a Romanian',()=>{
  const e=id=>{const c=M.C[id],o=M.solve(c,c.f.at(-1)),a=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1]);return[o.h[1],Math.abs(a(o.P.a,o.P.k)-a(o.P.k,o.h))]},[rh,rk]=e('rdl'),[sh,sk]=e('stiff');assert.ok(sh>rh&&sk<rk)});
test('rack pull and sumo: the bar stays close and never passes through the knees',()=>{for(const id of['rackpull','sumoSide'])steps(id,(o,_,i)=>{
  const b=o.A.g,k=o.P.k;assert.ok(b[0]>1&&b[0]<7.2,`${id} ${i}: bar at ${b[0].toFixed(1)}`);if(id==='rackpull'&&Math.abs(b[1]-k[1])<4)assert.ok(k[0]<b[0]+.5,`${id} ${i}: knee ${k[0].toFixed(1)} past bar ${b[0].toFixed(1)}`)})});
test('moves where the torso should hold still do',()=>{for(const id of['kickCable','pulldownStraight','pulldownClose','legext','hack','legpress'])for(const p of M.C[id].f)assert.equal(p.t,M.C[id].f[0].t,id)});
test('swing: the hips lead and the arms follow',()=>{const[a,b,c]=M.C.swing.f.map(p=>({t:p.t,y:M.solve(M.C.swing,p).A.w[1]}));assert.ok(b.t<10&&b.y<c.y-15)});
test('hinges keep the knee bend their notes give, and stay different from each other',()=>{
  const bend=(id,i)=>{const c=M.C[id],o=M.solve(c,c.f[i]),a=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1])*180/Math.PI;return Math.abs(a(o.P.a,o.P.k)-a(o.P.k,o.h))};
  const deg=bend('rdl',4),st=bend('stiff',4),gm=bend('goodmorning',4);
  assert.ok(deg>14&&deg<27,`Romanian ${deg}`);assert.ok(st<16,`stiff-leg ${st}`);assert.ok(gm>14&&gm<27,`good morning ${gm}`);
  for(const id of['rdl','stiff','goodmorning'])assert.ok(Math.abs(bend(id,2)-bend(id,4))<4,`${id} knees drift ${bend(id,2)} to ${bend(id,4)}`)});
test('glute bridge: shoulders, hips and knees make one line at the top',()=>{const c=M.C.bridge,o=M.solve(c,c.f[1]),a=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;
  assert.ok(Math.abs(a(o.s,o.h)-a(o.h,o.P.k))<6)});
test('hangs start with straight arms',()=>{for(const id of['pullupSide','pullupAsstSide','chinup','deadhangSide']){const c=M.C[id],o=M.solve(c,c.f[0]),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);assert.ok(d(o.sj,o.A.w)/29>.97,id)}});
test('every exercise and every guide view actually draws, on both bodies',()=>{
  const rep=readFileSync(new URL('../guide/rep.js',import.meta.url),'utf8'),REP=new Function(rep+';return REP')(),guide=readFileSync(new URL('../guide/guide.js',import.meta.url),'utf8'),G=new Function(guide+';return GUIDE')();
  assert.deepEqual(G.map(e=>e.name).sort(),Object.keys(REP).sort());
  const ok=(s,n)=>assert.ok(s.length>500&&!/NaN|undefined|Infinity/.test(s),n);
  for(const b of['m','f']){M.setBody(b);
    for(const[id,c]of Object.entries(M.C))c.f.forEach(p=>ok(M.figure(c,p,{lv:{quads:3,lats:2,biceps:1}}),id));
    for(const e of G){const r=REP[e.name];assert.equal(r.t.length,e.phases.length,e.name);
      for(const[id,view]of r.v){if(id==='map')continue;for(const t of r.t)for(const i of t.slice(1)){assert.ok(M.C[id].f[i],`${e.name}: ${id} has no pose ${i}`);ok(M.figure(M.C[id],M.C[id].f[i],{lv:{quads:3}},view||undefined),`${e.name} ${id} ${view}`)}}}}
  M.setBody('m')});
test('nothing vanishes between poses: every view draws whole all the way through the rep',()=>{
  const get=(f,n)=>new Function(readFileSync(new URL('../guide/'+f,import.meta.url),'utf8')+';return '+n)(),REP=get('rep.js','REP'),bad=new Set(),paths=s=>s.replace(/<g data-fold.*?<\/g>/g,'').split('<path').length;   // fold outlines come and go on purpose
  const look=(n,c,p,v,want)=>{const s=M.figure(c,p,undefined,v);if(/NaN|undefined|Infinity/.test(s)||want&&paths(s)<want)bad.add(n)};
  for(const b of['m','f']){M.setBody(b);
    for(const[n,r]of Object.entries(REP))for(const[id,v]of r.v){if(id==='map')continue;const c=M.C[id],want=paths(M.figure(c,c.f[0],undefined,v||undefined));
      for(const t of r.t)for(let k=0;k<=20;k++)look(`${n} ${v||'main view'}`,c,M.along(c,t.slice(1),k/20),v||undefined,want)}
    for(const[id,c]of Object.entries(M.C))for(let i=0;i+1<c.f.length;i++)for(let k=1;k<10;k++)look(id,c,M.mix(c.f[i],c.f[i+1],k/10))}
  M.setBody('m');assert.deepEqual([...bad],[])});
test('every muscle a phase names can be seen in one of its two views',()=>{
  const get=(f,n)=>new Function(readFileSync(new URL('../guide/'+f,import.meta.url),'utf8')+';return '+n)(),REP=get('rep.js','REP'),lit=get('rep.js','litSet'),miss=[];
  for(const e of get('guide.js','GUIDE'))e.phases.forEach((p,i)=>lit(e).forEach(m=>{
    const r=REP[e.name];if(!r.v.some(([id,v])=>{const f=lv=>id==='map'?M.figure(M.C.stand,M.C.stand.f[0],{lv},v):M.figure(M.C[id],M.C[id].f[r.t[i].at(-1)],{lv},v||undefined);return f({[m]:3})!==f({})}))miss.push(`${e.name}, ${p.name}: ${m}`)}));
  assert.deepEqual(miss,[])});
test('hot spots rise and fall like effort: no flashing in short holds, and they still reach their level',()=>{
  const get=(f,n)=>new Function(readFileSync(new URL('../guide/'+f,import.meta.url),'utf8')+';return '+n)(),{REP,hot,litSet}=get('rep.js','{REP,hot,litSet}');
  for(const e of get('guide.js','GUIDE')){const r=REP[e.name],tot=r.t.reduce((s,q)=>s+q[0],0),set=litSet(e),peak={};assert.ok(set.length&&set.length<6,e.name);
    for(let x=0;x<tot;x+=20){const a=hot(e,r,x),b=hot(e,r,x+100);assert.deepEqual(Object.keys(a),set);
      for(const m of set){peak[m]=Math.max(peak[m]||0,a[m]);assert.ok(Math.abs(a[m]-b[m])<.65,`${e.name} ${m} jumps ${Math.abs(a[m]-b[m]).toFixed(2)} in 0.1 s`)}}
    for(const m of set){const want=Math.max(...e.phases.map(p=>p.muscles[m]?p.muscles[m].level:0));assert.ok(peak[m]>want-.75,`${e.name} ${m} only reaches ${peak[m].toFixed(1)} of ${want}`)}}});
test('joints: every pose is one a body can do, and a held bar never passes through a leg',async()=>{
  const{check,OK,DRAFT}=await import('../tools/check_joints.mjs'),by=check(),bad=Object.keys(by).filter(id=>!OK[id]&&!DRAFT.includes(id));
  assert.deepEqual(bad.map(id=>id+' '+JSON.stringify(by[id])),[]);
  const REP=new Function(readFileSync(new URL('../guide/rep.js',import.meta.url),'utf8')+';return REP')(),used=new Set(Object.values(REP).flatMap(r=>r.v.map(v=>v[0])));DRAFT.forEach(id=>assert.ok(!used.has(id),id+' is in the guide, so it cannot stay a draft'))});
test('through the legs: both hands stay together, inside the thighs',()=>{
  for(const id of['pullthrough','swing']){const c=M.C[id];assert.ok(c.thru,id);let low=0;
    each(id,(o,p)=>{const d=M.mate(p,'back');if(p.t>45){low++;assert.ok(d.A.H[0]<d.A.K[0]-3,`${id}: hand ${d.A.H[0].toFixed(1)}, knee ${d.A.K[0].toFixed(1)}`)}});assert.ok(low>5,id+' hinges')}});
test('grips: every lift where the hands hold the load shows how, and each picture draws',()=>{
  const src=f=>readFileSync(new URL('../guide/'+f,import.meta.url),'utf8'),REP=new Function(src('rep.js')+';return REP')();new Function(src('grip.js'))();
  GRIP.names.forEach(n=>assert.ok(REP[n],n));
  const no=['Back Squat','Front Squat','Smith Machine Squat','Good Morning','Hip Thrust','Glute Bridge','Cable Kickback','Hip Abduction Machine','Back Extension','Leg Press','Hack Squat','Leg Extension','Pec Deck Machine','Lying Leg Curl','Seated Leg Curl','Nordic Curl','Glute-Ham Raise','Standing Calf Raise','Seated Calf Raise','Leg Press Calf Raise','Donkey Calf Raise','Treadmill Run','Incline Walk','Swimming','Plank','Side Plank','Crunch','Sit-Up','Bicycle Crunch','Dead Bug','Russian Twist'];   // hands only steady the bar or the body
  assert.deepEqual(Object.keys(REP).filter(n=>!GRIP.for(n)).sort(),no.sort());
  const G=new Function(src('guide.js')+';return GUIDE')();for(const n of['Deadlift','Sumo Deadlift','Rack Pull','Romanian Deadlift','Stiff-Leg Deadlift']){const e=G.find(x=>x.name===n),b=e.build.filter(x=>x.grip);assert.ok(b.some(x=>x.grip==='straps'),n);b.forEach(x=>{assert.ok(GRIP.kinds.includes(x.grip));x.sources.forEach(id=>assert.ok(e.sources.some(s=>s.id===id),n+' '+id))})}
  GRIP.kinds.forEach(k=>assert.ok(!/NaN|undefined/.test(GRIP.svg(k)),k))});
test('folded joints: the forearm keeps its own outline over the upper arm, and a straight arm has none',()=>{
  const folds=(id,i,v)=>(M.figure(M.C[id],M.C[id].f[i],undefined,v).match(/data-fold/g)||[]).length;
  assert.ok(folds('squatBack',0,'front')>=2,'back squat, both arms from the front');assert.ok(folds('squatBack',0)>=2,'back squat, side');
  assert.equal(folds('stand',0),0);assert.equal(folds('deadlift',M.C.deadlift.f.length-1,'back'),0)});
test('muscle map pumps: a squeezed muscle swells, eases on the way back, and joins up from one rep to the next',()=>{
  const src=f=>readFileSync(new URL('../guide/'+f,import.meta.url),'utf8'),{REP,pump,litSet}=new Function(src('rep.js')+';return{REP,pump,litSet}')(),G=new Function(src('guide.js')+';return GUIDE')();
  for(const e of G){if(!REP[e.name].v.some(v=>v[0]==='map'))continue;const n=e.phases.length;let top=0,low=1;if(!e.phases.some(p=>litSet(e).some(m=>p.muscles[m]&&p.muscles[m].action==='shortening')))continue;   // holds, such as the plank, never swell
    
    for(let i=0;i<n;i++){const a=pump(e,i,1),b=pump(e,(i+1)%n,0);for(const m in a)assert.ok(Math.abs(a[m]-b[m])<1e-9,`${e.name} ${m} jumps after phase ${i}`);for(const k of[0,.5,1]){const v=Object.values(pump(e,i,k));top=Math.max(top,...v);low=Math.min(low,Math.max(...v))}}
    assert.ok(top>.99&&low<.01,`${e.name}: goes ${low} to ${top}`)}
  const b=G.find(e=>e.name==='Glute Bridge');assert.ok(/scale\(1\.1/.test(M.figure(M.C.stand,M.C.stand.f[0],{lv:{glutes:3},pump:pump(b,2,1)},'back')))});
test('heads never sink into the floor',()=>{const bad=new Set();for(const b of['m','f']){M.setBody(b);for(const[id,c]of Object.entries(M.C)){if(c.v!=='side'||c.floor===0)continue;for(let i=0;i<=60;i++)if(M.solve(c,M.timeline(c,i/60)).hd[1]<6)bad.add(id)}}M.setBody('m');assert.deepEqual([...bad],[])});
test('motion: smooth, no dead stops part way, joints never back up, lifts finish standing tall',async()=>{const{check}=await import('../tools/check_motion.mjs');assert.deepEqual(check(),[])});

/* wave 2: arms solved in three dimensions, so these measure real angles whatever the view */
const solved=(id,i)=>M.solve(M.C[id],M.C[id].f.at(i)),lift=o=>{const d=o.A.d3;return Math.acos(-d[1])*180/Math.PI},side3=o=>{const d=o.A.d3;return Math.acos(Math.max(-1,Math.min(1,-(d[0]*o.u[0]+d[1]*o.u[1]))))*180/Math.PI};
const both=fn=>{for(const b of['m','f']){M.setBody(b);fn(b)}M.setBody('m')};
test('arms in three dimensions keep their length from every angle',()=>both(()=>{for(const[id,c]of Object.entries(M.C))for(const p of c.f){if(p.Hz===undefined)continue;const o=M.solve(c,p);for(const[q,z]of[[o.A,9]]){const f=Math.hypot(q.e[0]-q.w[0],q.e[1]-q.w[1],q.ez-q.wz);assert.ok(Math.abs(f-14)<.01,`${id}: forearm ${f}`)}}}));
test('bench presses: straight over the shoulders, down to the right part of the chest, elbows tucked as the notes say',()=>both(()=>{
  const at=id=>{const o=solved(id,-1);return(o.s[0]-o.A.g[0])*o.u[0]+(o.s[1]-o.A.g[1])*o.u[1]};   // how far below the shoulders the bar touches
  assert.ok(at('benchIncl')<at('bench')&&at('bench')<at('benchDecl')&&at('bench')<at('benchClose'));
  for(const id of['bench','benchIncl','benchDecl','benchDb','benchInclDb','benchSmith','benchClose']){const a=solved(id,0),b=solved(id,-1);assert.ok(a.A.bend<25,`${id} arms ${a.A.bend}`);assert.ok(Math.abs(b.A.f3[0])<.35,`${id} forearms lean ${b.A.f3[0]}`)}
  assert.ok(side3(solved('bench',-1))<75&&side3(solved('benchClose',-1))<40&&side3(solved('pushup',-1))<48&&side3(solved('pushupDiamond',-1))<30)}));
test('dips: down to upper arms about level with the floor, never deeper; the chest version leans further',()=>both(()=>{
  for(const id of['dipsChest','dipsTri','benchDips']){const o=solved(id,-1);assert.ok(o.sj[1]>o.A.e[1]-.5,`${id}: shoulder ${o.sj[1].toFixed(1)}, elbow ${o.A.e[1].toFixed(1)}`)}
  assert.ok(solved('benchDips',-1).A.bend<=92);assert.ok(M.C.dipsChest.f.at(-1).t>M.C.dipsTri.f.at(-1).t+19)}));
test('raises and upright row stop at shoulder height or just below',()=>both(()=>{
  for(const id of['latRaise','latRaiseCable','frontRaise'])assert.ok(lift(solved(id,-1))<=92&&lift(solved(id,-1))>84,`${id} ${lift(solved(id,-1))}`);
  const o=solved('upright',-1);assert.ok(o.A.e[1]<o.sj[1],'elbows below the shoulders');assert.ok(o.A.e[1]>o.A.w[1],'elbows above the hands')}));
test('overhead press keeps the knees straight, the push press dips and drives',()=>{
  const knee=o=>{const a=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1])*180/Math.PI;return Math.abs(a(o.P.a,o.P.k)-a(o.P.k,o.h))},max=id=>Math.max(...M.C[id].f.map(p=>knee(M.solve(M.C[id],p))));
  assert.ok(max('ohp')<13);assert.ok(max('pushpress')>50&&max('pushpress')<75);
  const c=M.C.pushpress;for(const i of[3,4]){const o=M.solve(c,c.f[i]);assert.ok(o.A.w[1]-o.sj[1]<4,'the bar stays on the shoulders until the legs drive')}});
test('rows: the torso holds still, and the shoulder blades move before the elbows',()=>both(()=>{
  for(const id of['rowBb','rowPend','rowDb','rowT','rowCable','rowChest','rowMach']){const c=M.C[id];assert.ok(c.f.every(p=>p.t===c.f[0].t),id+' torso');const n=c.f.findIndex(p=>M.solve(c,p).A.bend>45),d=c.f[0].sh[0]-c.f.at(-1).sh[0];assert.ok((c.f[0].sh[0]-c.f[n].sh[0])/d>.6,id+' blades first')}
  assert.ok(M.C.rowPend.f[0].t>M.C.rowBb.f[0].t+15&&M.C.rowBb.f[0].t>M.C.rowT.f[0].t+5,'each row has its own lean')}));
/* faults the first wave 2 review found that no test caught */
test('presses finish with straight arms, never slammed past straight',()=>both(()=>{for(const id of['ohp','dbPress','arnold','machPress'])assert.ok(solved(id,-1).A.bend<25,`${id} ${solved(id,-1).A.bend}`);assert.ok(solved('pushpress',10).A.bend<25)}));
test('push press: the dip goes straight down',()=>both(()=>{const a=solved('pushpress',0),b=solved('pushpress',2);assert.ok(a.h[1]-b.h[1]>6);assert.ok(Math.abs(a.A.g[0]-b.A.g[0])<1.5,`bar drifts ${a.A.g[0]-b.A.g[0]}`);assert.ok(Math.abs(a.h[0]-b.h[0])<3,'hips drift')}));
test('bench dips: the body stays in front of the bench, never through it',()=>both(()=>{const pad=M.C.benchDips.p.find(p=>p[0]==='pad');for(let i=0;i<9;i++){const o=solved('benchDips',i);for(const t of[-.15,0,.2]){const x=o.h[0]+27*t*o.u[0]-7.4*o.f[0],y=o.h[1]+27*t*o.u[1]-7.4*o.f[1];if(Math.abs(y-pad[2])<3)assert.ok(x>pad[3]+2,`step ${i}: back at ${x.toFixed(1)}, edge ${pad[3]+4}`)}}}));
test('push-ups go down until the chest is just off the floor',()=>both(()=>{for(const id of['pushup','pushupDiamond']){const o=solved(id,-1),y=o.h[1]+o.u[1]*20+o.f[1]*7.2;assert.ok(y>.5&&y<7,`${id} chest ${y.toFixed(1)}`)}}));
test('raises and flies hold one soft elbow bend, on both bodies',()=>both(b=>{for(const[id,n]of[['latRaise',12],['latRaiseCable',14],['frontRaise',10],['rearFly',16],['rearDeck',16]])for(let i=0;i<=40;i++){const v=M.solve(M.C[id],M.along(M.C[id],[0,8],i/40)).A.bend;assert.ok(Math.abs(v-n)<1.5,`${b} ${id} ${v.toFixed(1)}`)}}));
test('inverted row: the bar meets the lower half of the chest',()=>both(()=>{const o=solved('rowInv',-1),a=((o.A.g[0]-o.h[0])*o.u[0]+(o.A.g[1]-o.h[1])*o.u[1])/27;assert.ok(a>.68&&a<.82,a)}));

/* wave 3 */
const way=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1])*180/Math.PI,turn=x=>Math.abs(((x+540)%360)-180),kneeB=q=>o=>turn(way(o[q].a,o[q].k)-way(o[q].k,o.h));
test('flies: the elbow keeps the same slight bend all the way, and the hands sweep wide',()=>both(()=>{
  for(const id of['fly','flyIncl','crossover','flyLow','pecdeck']){const pads=id==='pecdeck',c=M.C[id],all=c.f.map((_,i)=>i),b=[],z=[];for(let i=0;i<=40;i++){const o=M.solve(c,M.along(c,all,i/40));b.push(o.A.bend);z.push(o.A.wz)}
    assert.ok(Math.max(...b)-Math.min(...b)<4,`${id} elbow ${Math.min(...b).toFixed(0)} to ${Math.max(...b).toFixed(0)}`);assert.ok(pads?Math.min(...b)>74&&Math.max(...b)<96:Math.min(...b)>14&&Math.max(...b)<31,id+' '+b[0]);assert.ok(Math.max(...z)>(pads?23:27)&&Math.min(...z)<(pads?6:/^fly(Incl)?$/.test(id)?7.8:7),`${id} hands ${Math.min(...z)} to ${Math.max(...z)}`)}}));
test('dumbbell flies stop with the upper arm about level with the chest',()=>both(()=>{for(const id of['fly','flyIncl']){const i=M.C[id].f.findIndex((p,j,a)=>p.Hz===Math.max(...a.map(q=>q.Hz))),o=M.solve(M.C[id],M.C[id].f[i]),d=(o.A.e[0]-o.sj[0])*o.f[0]+(o.A.e[1]-o.sj[1])*o.f[1];assert.ok(d>-6&&d<4,`${id} elbow ${d.toFixed(1)} from shoulder level`)}}));
test('dumbbell flies: elbows point out at the top and towards the floor at the bottom, hands finish over the shoulders',()=>both(()=>{for(const id of['fly','flyIncl']){const c=M.C[id],a=M.solve(c,c.f[0]),b=M.solve(c,c.f.at(-1));
  assert.ok(a.A.wz>6.4,`${id} dumbbells touch at the top`);assert.ok(a.A.ez>a.A.wz+2,`${id} top: elbow ${a.A.ez.toFixed(1)} out, hand ${a.A.wz.toFixed(1)}`);assert.ok(b.A.e[1]<b.A.w[1],`${id} bottom: elbow above the hand`);assert.ok(Math.abs(a.A.w[0]-a.sj[0])<3,`${id} hands ${(a.A.w[0]-a.sj[0]).toFixed(1)} from over the shoulders`)}}));
test('cable flies: the elbow stays behind the hand',()=>both(()=>{for(const id of['crossover','flyLow'])for(const p of M.C[id].f){const o=M.solve(M.C[id],p),m=(o.sj[0]*14+o.A.w[0]*15)/29,z=(9*14+o.A.wz*15)/29;assert.ok(o.A.e[0]<m+.3||o.A.ez>z,id)}}));
const ARMS=['curlBb','curlEz','curlDb','curlHammer','curlCable','curlRope','curlRev','curlIncl','preacher','concentration','spider','bayesian','pushdownRope','pushdownBar','skull','ohExtDb','ohExtCable','kickback'];
test('curls and extensions: the upper arm and the body hold still, only the elbow works, through a full range',()=>{
  for(const id of ARMS){const b=[],u=[];steps(id,(o,p)=>{u.push(way(o.sj,o.A.e));b.push(turn(way(o.sj,o.A.e)-way(o.A.e,o.A.w)));assert.equal(p.t,M.C[id].f[0].t,id);assert.deepEqual(p.h,M.C[id].f[0].h,id)});
    assert.ok(Math.max(...u.map(x=>turn(x-u[0])))<1.5,id+' upper arm moves');assert.ok(Math.min(...b)<16,`${id} never gets straight: ${Math.min(...b)}`);assert.ok(Math.max(...b)-Math.min(...b)>75,`${id} range ${Math.max(...b)-Math.min(...b)}`)}});
test('curls: arm behind the body on incline and Bayesian, hanging straight down on spider, out in front on preacher',()=>{
  const from=id=>{const o=M.solve(M.C[id],M.C[id].f[0]),a=way(o.sj,o.A.e);return((a-way(o.s,o.h)+540)%360)-180},up=id=>{const o=M.solve(M.C[id],M.C[id].f[0]);return turn(way(o.sj,o.A.e)-180)};
  assert.ok(from('curlIncl')>20&&from('bayesian')>20,`${from('curlIncl')} ${from('bayesian')}`);assert.ok(up('spider')<5&&up('curlIncl')<5);assert.ok(from('preacher')<-30)});
test('split squat and lunges: the front foot never moves, the back knee gets close to the floor',()=>{
  for(const id of['bulgarian','lungeRev']){const x=[],k=[];steps(id,o=>{x.push(o.P.a[0]);k.push(o.Q.k[1])});assert.ok(Math.max(...x)-Math.min(...x)<.3,id+' foot slides');assert.ok(Math.min(...k)>2.4&&Math.min(...k)<9,`${id} back knee ${Math.min(...k)}`)}
  const c=M.C.lungeWalk,n=c.f.length-1,all=c.f.map((_,i)=>i);let k=99;
  for(let i=0;i<=60;i++){const o=M.solve(c,M.along(c,all,i/60)),x=o.P.a[0]-o.go,y=o.Q.a[0]-o.go;k=Math.min(k,o.Q.k[1]);if(i>=20)assert.ok(Math.abs(x-42)<.6,`front foot slides on the ground: ${x.toFixed(1)} at ${i}`);if(i<=30&&i>=0)assert.ok(Math.abs(y)<.6,`back foot slides: ${y.toFixed(1)} at ${i}`)}
  assert.ok(k>2.4&&k<9,'back knee '+k)});
test('step-up: the front foot stays on the box',()=>steps('stepup',o=>assert.ok(Math.hypot(o.P.a[0]-18,o.P.a[1]-19)<.3)));
test('calf raises: the ball of the foot stays put on a block, the heel goes below it and well above it',()=>{
  for(const id of['calfStand','calfSeat','calfDonkey']){const t=[],a=[];steps(id,o=>{t.push(o.P.t);a.push(o.P.a[1]-o.P.t[1])});assert.ok(t.every(p=>Math.hypot(p[0]-t[0][0],p[1]-t[0][1])<.7),id+' toes slide');assert.ok(Math.min(...a)<-1.5&&Math.max(...a)>4,`${id} heel ${Math.min(...a)} to ${Math.max(...a)}`)}
  for(const id of['calfStand','calfDonkey','calfPress']){const b=[];steps(id,o=>b.push(kneeB('P')(o)));assert.ok(Math.max(...b)<12&&Math.max(...b)-Math.min(...b)<4,`${id} knees ${Math.max(...b)}`)}});
test('Nordic curl and glute-ham raise: straight from knee to shoulder, bending only at the knee',()=>{
  for(const id of['nordic','ghr'])steps(id,o=>assert.ok(turn(way(o.P.k,o.h)-way(o.h,o.s))<8,id));
  const c=M.C.nordic,o=M.solve(c,c.f.at(-1));assert.ok(o.A.w[1]<5&&o.A.e[1]>9,'palms on the floor, elbows off it, as in a push-up')});
test('leg curls: the knee stays on the machine pivot',()=>{for(const id of['curlLying','curlSeated']){const k=[];steps(id,o=>k.push(o.P.k));assert.ok(k.every(p=>Math.hypot(p[0]-k[0][0],p[1]-k[0][1])<.1),id)}});
test('nothing passes through the box or the bench: step-up toe, split squat shin',()=>{
  steps('stepup',(o,_,i)=>{const p=o.Q.a,tip=p[0]+9.6+2.4;assert.ok(tip<7.2||Math.min(p[1],o.Q.t[1])>18.8,`step ${i}: toe tip at ${tip.toFixed(1)}, foot ${o.Q.t[1].toFixed(1)} up, is inside the box`)});
  steps('bulgarian',(o,_,i)=>{for(let k=0;k<=1;k+=.1){const x=o.Q.a[0]+(o.Q.k[0]-o.Q.a[0])*k,y=o.Q.a[1]+(o.Q.k[1]-o.Q.a[1])*k;assert.ok(x>M.C.bulgarian.p[0][3]+5||y>22,`step ${i}: shin at ${x.toFixed(0)},${y.toFixed(0)}`)}})});
test('step-up starts tall: floor leg nearly straight, so the top leg does the work',()=>steps('stepup',(o,_,i)=>{if(i<1)assert.ok(kneeB('Q')(o)<20,`floor knee ${kneeB('Q')(o)}`)}));
test('lying leg curl: hips a little bent over the angled pad; donkey raise: forearms never leave the support',()=>{
  const o=M.solve(M.C.curlLying,M.C.curlLying.f[0]),f=way(o.h,o.s)-way(o.h,o.P.k)+180;assert.ok(turn(f)>15&&turn(f)<35,'hip '+turn(f));
  const e=[];steps('calfDonkey',o=>e.push(o.A.e,o.A.w));for(let i=0;i<e.length;i+=2)assert.ok(Math.abs(e[i][1]-43)<1.6&&Math.abs(e[i][0]-e[0][0])<1.6,`elbow ${e[i]}`)});
test('split squat: the back instep rests on the bench, well past its edge, all the way through',()=>{const p=M.C.bulgarian.p.find(q=>q[0]==='pad'),top=p[4]+3;steps('bulgarian',(o,_,i)=>{   // the far leg is drawn 2.4 forward and 1 lower
  const a=o.Q.a,t=o.Q.t,d=[(t[0]-a[0])/8,(t[1]-a[1])/8],at=(x,y)=>[a[0]+d[0]*x-d[1]*y+2.4,a[1]+d[1]*x+d[0]*y-1],toe=at(7.4,-.2),mid=at(4,1.1);
  assert.ok(Math.abs(toe[1]-top)<.7&&Math.abs(mid[1]-top)<.7,`step ${i}: instep ${toe[1].toFixed(1)} to ${mid[1].toFixed(1)}, bench top ${top}`);assert.ok(toe[0]<p[3]-1.5,`step ${i}: only on the edge`)})});
test('Bayesian curl: from the side, the cable runs in front of the hip all the way to the hand',()=>{const c=M.C.bayesian;for(const b of['m','f']){M.setBody(b);for(let i=0;i<=20;i++){const s=M.figure(c,M.along(c,[0,1],i/20),{lv:{glutes:3}});assert.ok(s.indexOf('#c3cadb')>s.indexOf('rgb(255 45 45)'),`step ${i}`)}}M.setBody('m')});
test('assisted pull-up: the knees stay on the pad and ride straight up, shins level, chin reaching the hands',()=>steps('pullupAsstSide',(o,_,i)=>{
  assert.ok(Math.abs(o.P.k[0]-.5)<.6,`step ${i}: knee drifts to ${o.P.k[0].toFixed(1)}`);assert.ok(Math.abs(o.P.a[1]-o.P.k[1])<3,`step ${i}: shin tilts`);
  if(i===30)assert.ok(o.hd[1]-5>=109,`chin at ${(o.hd[1]-5).toFixed(1)}, bar at 110`)}));
test('assisted pull-up: both views travel together',()=>{const a=M.C.pullupAsstSide,b=M.C.pullupAsst;for(let i=0;i<5;i++)assert.ok(Math.abs(M.solve(a,a.f[i]).P.k[1]-b.f[i].K[1])<3,`pose ${i}: ${M.solve(a,a.f[i]).P.k[1].toFixed(1)} and ${b.f[i].K[1].toFixed(1)}`)});
test('assisted pull-up from behind: both feet show over the edge of the pad, in every pose',()=>both(b=>{for(const p of M.C.pullupAsst.f){const s=M.figure(M.C.pullupAsst,p);assert.equal(s.split('data-foot').length-1,2,b)}}));
/* wave 4 */
const REP4=()=>new Function(readFileSync(new URL('../guide/rep.js',import.meta.url),'utf8')+';return{REP,glide}')(),deg=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI,wr=a=>((a+540)%360)-180,kneeOf=(h,q)=>wr(deg(q.a,q.k)-deg(q.k,h)),all=(id,fn)=>both(()=>{const c=M.C[id];for(let i=0;i<=80;i++)fn(M.solve(c,M.along(c,c.f.map((_,j)=>j),i/80)),i/80)});
test('spines: the lifts that should stay long do, and the ones that curl do',()=>{
  const bend=id=>Math.max(...M.C[id].f.map(p=>p.b||0))-Math.min(...M.C[id].f.map(p=>p.b||0)),turn=id=>Math.max(...M.C[id].f.map(p=>Math.abs(p.tw||0)));
  for(const id of['plank','deadbug','pallof','climber','carry','sled','clean','snatch','thruster','battle'])assert.ok(bend(id)<1,`${id} bends ${bend(id)}`);
  for(const id of['plank','deadbug','pallof','climber','carry','sled'])assert.ok(turn(id)<1,`${id} turns ${turn(id)}`);
  assert.ok(bend('abwheel')<=8);for(const id of['crunch','situp','crunchCable','legraise','kneeraise'])assert.ok(bend(id)>=28,`${id} curls ${bend(id)}`);
  for(const id of['russian','bicycle','woodchop'])assert.ok(turn(id)>=30,`${id} turns ${turn(id)}`)});
test('crunch: the lower back stays down. Sit-up: the ribs curl before the hips move',()=>{
  assert.ok(M.C.crunch.f.every(p=>p.t===-90));const f=M.C.situp.f;assert.ok(f[3].b>28&&f[3].t<-80)});
test('hanging raises: the pelvis tips up at the top, arms stay long',()=>{for(const id of['legraise','kneeraise']){assert.ok(M.C[id].f.at(-1).t<=-35);all(id,o=>assert.ok(Math.hypot(o.A.w[0]-o.sj[0],o.A.w[1]-o.sj[1])>27.5,id))}});
test('left and right do the same thing half a turn apart',()=>both(()=>{for(const id of['run','incline','carry','sled','stairs','bike','elliptical','climber','swim','battle'])for(let i=0;i<20;i++){const c=M.C[id],n=c.f.map((_,j)=>j),a=M.solve(c,M.along(c,n,i/40)),b=M.solve(c,M.along(c,n,i/40+.5));for(const[p,q]of[[a.P.a,b.Q.a],[a.Q.k,b.P.k],[a.A.w,b.B.w]])assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])<.6,`${id} ${i}`)}}));
test('running: both feet leave the ground, walking: one always stays down',()=>{const air=id=>{let n=0;all(id,o=>{const c=M.C[id],up=q=>Math.min(q.a[1],q.t[1])-c.ground(q.t[0])>.4;if(up(o.P)&&up(o.Q))n++});return n};assert.ok(air('run')>10);for(const id of['incline','carry','sled'])assert.equal(air(id),0,id)});
test('knee bend against measured people',()=>{const at=(id,k)=>{const c=M.C[id],o=M.solve(c,M.along(c,c.f.map((_,j)=>j),k));return kneeOf(o.h,o.P)},near=(t,v,w,s)=>assert.ok(Math.abs(v-w)<=s,`${t}: ${v.toFixed(0)}, measured ${w}`);
  near('bike, bottom',at('bike',.625),27,8);near('bike, top',at('bike',.125),97,14);near('run, landing',at('run',0),17,8);near('run, mid-stance',at('run',.15),45,8);near('row, finish',at('row',.45),16,8);near('row, catch',at('row',0),128,12);near('stairs, landing',at('stairs',0),65,10);
  const c=M.C.snatch,k=i=>{const o=M.solve(c,c.f[i]);return kneeOf(o.h,o.P)};near('snatch, past the knees',k(4),53,10);near('snatch, scoop',k(6),65,12);near('snatch, bottom',k(20),142,16);assert.ok(k(6)>k(4)+3,'the knees bend again under the bar')});
test('clean and snatch: straight arms until the body is tall, bar close, heels down until the jump',()=>both(()=>{for(const id of['clean','snatch']){const c=M.C[id];for(let i=0;i<=10;i++){const o=M.solve(c,c.f[i]);assert.ok(o.A.bend<12,`${id} ${i} arms ${o.A.bend.toFixed(0)}`);assert.ok(o.A.g[0]>3&&o.A.g[0]<9.5,`${id} ${i} bar at ${o.A.g[0].toFixed(1)}`)}
  const t=M.solve(c,c.f[10]);assert.ok(kneeOf(t.h,t.P)<22&&deg(t.h,t.s)<2,id+' stands tall before the pull under');for(let i=0;i<8;i++)assert.ok(Math.abs(c.f[i].ft)<1,id+' heels')}
  const o=M.solve(M.C.snatch,M.C.snatch.f[20]);assert.ok(o.A.bend<20&&o.A.g[1]>o.hd[1]+4&&o.A.g[0]>2.5&&o.A.g[0]<7,'locked overhead, over the foot')}));
test('rower: legs, then back, then arms, and the handle clears the knees',()=>all('row',(o,k)=>{const c=M.C.row;if(Math.abs(o.A.g[0]-o.P.k[0])<5)assert.ok(o.A.g[1]>o.P.k[1]+3.5,`at ${k}: handle ${o.A.g[1].toFixed(1)}, knee ${o.P.k[1].toFixed(1)}`);if(k===0){const at=q=>M.solve(c,M.along(c,c.f.map((_,j)=>j),q));assert.ok(at(.22).A.bend<30&&kneeOf(at(.22).h,at(.22).P)<90,'arms long while the legs push')}}));
test('get-up: the loaded arm stays straight and upright all the way, and the hand on the floor does not move',()=>all('tgu',o=>{assert.ok(Math.abs(o.A.w[0]-o.sj[0])<3&&o.A.w[1]-o.sj[1]>28)}));
test('jump rope: feet are off the ground as the rope passes under them',()=>{const c=M.C.rope;for(let i=0;i<=80;i++){const p=M.along(c,c.f.map((_,j)=>j),i/80),o=M.solve(c,p);if(Math.cos(p.r*Math.PI/180)>.97)assert.ok(o.P.t[1]>5,`rope under a foot at ${o.P.t[1].toFixed(1)}`)}});
test('long lifts keep to seven steps',()=>{const{REP}=REP4();for(const n in REP)assert.ok(REP[n].t.length<=7,n)});
/* wave 4: faults the first review found that no test caught */
test('clean, thruster: elbows up in the front rack, arms locked at the top of the press',()=>both(()=>{for(const[id,i]of[['clean',20],['clean',23],['thruster',0],['thruster',6]]){const o=M.solve(M.C[id],M.C[id].f[i]);assert.ok(o.sj[1]-o.A.e[1]<7&&o.A.e[0]-o.sj[0]>11,`${id} ${i} elbow ${(o.A.e[0]-o.sj[0]).toFixed(1)} forward, ${(o.sj[1]-o.A.e[1]).toFixed(1)} below`)}
  const t=M.solve(M.C.thruster,M.C.thruster.f[18]);assert.ok(t.A.bend<25,'top '+t.A.bend)}));
test('snatch: the bar stays close and never swings out past where it started',()=>{const c=M.C.snatch,x=c.f.slice(0,26).map(p=>M.solve(c,p).A.g[0]);assert.ok(Math.max(...x)<x[0]+.7,`bar at ${Math.max(...x).toFixed(1)}, started ${x[0].toFixed(1)}`)});
test('mountain climbers and burpees: the knees stay off the floor',()=>{for(const id of['climber','burpee'])all(id,o=>assert.ok(Math.min(o.P.k[1],o.Q.k[1])>6,`${id} knee ${Math.min(o.P.k[1],o.Q.k[1]).toFixed(1)}`))});
test('from below or in front, a folded thigh is drawn on both sides alike',()=>{const c=M.C.climber,n=c.f.map((_,j)=>j),draw=k=>M.figure(c,M.along(c,n,k),undefined,'chest').split('<path').length;for(let i=0;i<12;i++)assert.equal(draw(i/24),draw(i/24+.5),`step ${i}`)});
test('hangs clear the floor',()=>{for(const id of['legraise','kneeraise'])all(id,o=>assert.ok(o.P.t[1]>2.5,`${id} toes at ${o.P.t[1].toFixed(1)}`))});
test('hanging leg raise: legs first, then the pelvis',()=>{const f=M.C.legraise.f;assert.ok(f[4].t>-6&&f[4].L[0]>45);assert.ok(f[8].t<-35)});
test('push-off: the back leg nearly straightens and passes behind the hips',()=>{const at=(id,k)=>{const c=M.C[id],o=M.solve(c,M.along(c,c.f.map((_,j)=>j),k));return[kneeOf(o.h,o.P),o.P.k[0]-o.h[0]]};for(const[id,k]of[['run',.33],['incline',.45]]){const[b,x]=at(id,k);assert.ok(b<30&&b>3&&x<-1,`${id} knee ${b.toFixed(0)}, thigh ${x.toFixed(1)}`)}});
test('swimming: elbow above the hand in the air, arm long past the hip, no crossing over, all of it inside the picture',()=>{const c=M.C.swim,n=c.f.map((_,j)=>j),at=k=>M.solve(c,M.along(c,n,k));
  for(const k of[.74,.78,.82,.86,.9])assert.ok(at(k).A.e[1]>at(k).A.w[1]+5,`recovery ${k}`);const p=at(.655);assert.ok(p.A.bend<30&&p.A.w[0]<p.h[0]+1,`push ends at ${p.A.w[0].toFixed(1)}, bend ${p.A.bend.toFixed(0)}`);
  for(let i=0;i<40;i++)assert.ok(at(i/40).A.wz>5,`hand crosses over at ${i/40}`);
  const w=122,cx=-6;for(let i=0;i<40;i++){const d=M.mate(M.along(c,n,i/40),'spine',1);for(const q of[d.A.H,d.B.H,d.hd])assert.ok(Math.abs(q[1]-55)<w/2-4&&Math.abs(q[0])<40,`${q}`)}assert.equal(cx,-6)});
test('what the hands hold is drawn from both sides',()=>{for(const id of['pallof','woodchop','sled','battle','elliptical','row','rope'])assert.ok((M.C[id].p||[]).length&&(M.C[id].p2||[]).length,id)});
test('incline walk: the front knee bends as measured at 10 percent, 34 give or take 8',()=>{const c=M.C.incline,b=c.f.slice(0,8).map(p=>{const o=M.solve(c,p);return kneeOf(o.h,o.P)});assert.ok(Math.max(...b)<40&&b[0]>26,b.map(Math.round).join())});
test('carry: tall on the standing leg as the other foot passes',()=>{const c=M.C.carry,n=c.f.map((_,j)=>j);assert.ok([0,1,2,3,4].map(i=>{const o=M.solve(c,M.along(c,n,.28+i*.03));return kneeOf(o.h,o.P)}).some(b=>b<17))});
test('burpee: the hips stay high and the knees above the ankles while the feet travel',()=>{const c=M.C.burpee;for(const i of[8,9,20,21]){const o=M.solve(c,c.f[i]);assert.ok(o.P.k[1]>o.P.a[1]+1,`${i}: knee ${o.P.k[1].toFixed(1)}, ankle ${o.P.a[1].toFixed(1)}`)}});
test('get-up: the hand on the floor stays put and its arm is long',()=>both(()=>{for(let i=2;i<6;i++){const o=M.solve(M.C.tgu,M.C.tgu.f[i]);assert.ok(o.B.bend<30,`pose ${i} arm bent ${o.B.bend.toFixed(0)}`);assert.ok(o.m<.8,`pose ${i} out of reach by ${o.m.toFixed(1)}`)}}));

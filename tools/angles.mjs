// Our joint angles beside measured lifters, to see how lifelike a lift is. node tools/angles.mjs
// Studies measure with markers and define angles differently, so 10 to 15 degrees apart is normal. Report the gap, do not chase it.
import{readFileSync}from'fs';await import('../moves.js');const M=globalThis.MOVES,{REP,glide}=new Function(readFileSync(new URL('../guide/rep.js',import.meta.url),'utf8')+';return{REP,glide}')();
const a2=o=>Math.atan2(o.s[0]-o.h[0],o.s[1]-o.h[1])*180/Math.PI;
const a=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1])*180/Math.PI,pose=(id,p)=>{const o=M.solve(M.C[id],p),s=a(o.P.a,o.P.k),t=a(o.P.k,o.h),r=a(o.h,o.s);return{knee:s-t,hip:r-t,lean:r,shin:s,y:id==='squatBack'?o.s[1]:o.A.g[1]}};
const rise=(id,ph,n,f)=>{const s=REP[n].t[ph].slice(1),c=M.C[id],P=[...Array(201)].map((_,i)=>pose(id,M.along(c,s,glide(REP[n],ph,i/200,true)))),y=P[0].y+f*(P.at(-1).y-P[0].y);return P.find(p=>p.y>=y-1e-6)};
const row=(t,o,m)=>console.log(t.padEnd(34)+Object.entries(m).map(([k,[v,sd]])=>`${k} ${o[k].toFixed(0)} (measured ${v}${sd?' ± '+sd:''})`).join('   '));
console.log('Back squat, high bar: 10 male powerlifters, PMC7739732 table 1. Bend from straight, degrees');
row('bottom',rise('squatBack',3,'Back Squat',0),{knee:[120,10],hip:[115,21],shin:[20,12]});
row('12% of the way up',rise('squatBack',3,'Back Squat',.122),{knee:[107,11],hip:[107,22],shin:[16,11]});
row('40% of the way up (hardest point)',rise('squatBack',3,'Back Squat',.397),{knee:[72,11],hip:[77,21],shin:[8,12]});
console.log('Deadlifts: 30 active men, PMC12148905 table 1. Hip there is thigh to pelvis, ours is thigh to trunk, so ours reads higher');
for(const[n,id,k]of[['Deadlift','deadlift',[[58.6,92],[25.5,53]]],['Sumo Deadlift','sumoSide',[[59,87],[21,47]]]]){const c=M.C[id].f,at=REP[n].t[1].at(-1);row(n+', off the floor',pose(id,c[0]),{knee:[k[0][0]],hip:[k[0][1]]});row(n+', bar passing the knees ',pose(id,c[at]),{knee:[k[1][0]],hip:[k[1][1]]})}
{const u=1.84,s=(id,i)=>M.solve(M.C[id],M.C[id].f.at(i)),a=s('bench',0),b=s('bench',-1),d=s('dipsChest',-1),up=d.A.d3,behind=-Math.asin(up[0]*d.f[0]+up[1]*d.f[1])*180/Math.PI;   // u: one drawing unit in cm, for a 175 cm lifter
console.log('Bench press, bar path in cm: 14 men, PMC7862765');row('chest to straight arms',{travel:(a.A.g[1]-b.A.g[1])*u,drift:(b.A.g[0]-a.A.g[0])*u},{travel:['34 to 40'],drift:[13]});
console.log('Bar dip, lowest point: 15 men, PMC9659300. Ours stops a little higher on purpose');row('bottom, chest version',{lean:a2(d),elbow:d.A.bend,behind},{lean:[37],elbow:[115],behind:[68]})}
{const c=M.C.snatch,at=i=>pose('snatch',c.f[i]),u=1.84,cm=i=>at(i).y*u;
console.log('Snatch: 6 top men, PMC6076374. Bend from straight. The clean is drawn on the same pattern: no open study gives its knee angles through the pull');
row('start',at(0),{knee:[115],hip:[134]});row('bar past the knees',at(4),{knee:[53],hip:[90]});row('scoop, knees back under the bar',at(6),{knee:[65],hip:[62]});row('deepest catch',at(20),{knee:[142],hip:[132]});
console.log(`bar height in cm: top ${Math.max(...[...Array(21)].map((_,i)=>cm(i))).toFixed(0)} (measured 118), catch ${cm(20).toFixed(0)} (measured 101)`)}
{const g=(id,k)=>{const c=M.C[id];return pose(id,M.along(c,c.f.map((_,i)=>i),k))};console.log('Loops, knee bend from straight');
row('run, landing and mid-stance',{a:g('run',0).knee,b:g('run',.15).knee},{a:[17],b:[45]});row('incline walk at 10 percent, stance peak',{a:Math.max(...[0,1,2,3,4,5,6].map(i=>g('incline',i/24).knee))},{a:[34,8]});row('bike, top and bottom',{a:g('bike',.125).knee,b:g('bike',.625).knee},{a:[97],b:[27]});row('rower, catch and finish',{a:g('row',0).knee,b:g('row',.45).knee},{a:[128],b:[16]});row('jump rope, deepest',{a:Math.max(...[...Array(25)].map((_,i)=>g('rope',i/24).knee))},{a:[49]})}

// Our joint angles beside measured lifters, to see how lifelike a lift is. node tools/angles.mjs
// Studies measure with markers and define angles differently, so 10 to 15 degrees apart is normal. Report the gap, do not chase it.
import{readFileSync}from'fs';await import('../moves.js');const M=globalThis.MOVES,{REP,glide}=new Function(readFileSync(new URL('../guide/rep.js',import.meta.url),'utf8')+';return{REP,glide}')();
const a=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1])*180/Math.PI,pose=(id,p)=>{const o=M.solve(M.C[id],p),s=a(o.P.a,o.P.k),t=a(o.P.k,o.h),r=a(o.h,o.s);return{knee:s-t,hip:r-t,lean:r,shin:s,y:id==='squatBack'?o.s[1]:o.A.g[1]}};
const rise=(id,ph,n,f)=>{const s=REP[n].t[ph].slice(1),c=M.C[id],P=[...Array(201)].map((_,i)=>pose(id,M.along(c,s,glide(REP[n],ph,i/200,true)))),y=P[0].y+f*(P.at(-1).y-P[0].y);return P.find(p=>p.y>=y-1e-6)};
const row=(t,o,m)=>console.log(t.padEnd(34)+Object.entries(m).map(([k,[v,sd]])=>`${k} ${o[k].toFixed(0)} (measured ${v}${sd?' ± '+sd:''})`).join('   '));
console.log('Back squat, high bar: 10 male powerlifters, PMC7739732 table 1. Bend from straight, degrees');
row('bottom',rise('squatBack',3,'Back Squat',0),{knee:[120,10],hip:[115,21],shin:[20,12]});
row('12% of the way up',rise('squatBack',3,'Back Squat',.122),{knee:[107,11],hip:[107,22],shin:[16,11]});
row('40% of the way up (hardest point)',rise('squatBack',3,'Back Squat',.397),{knee:[72,11],hip:[77,21],shin:[8,12]});
console.log('Deadlifts: 30 active men, PMC12148905 table 1. Hip there is thigh to pelvis, ours is thigh to trunk, so ours reads higher');
for(const[n,id,k]of[['Deadlift','deadlift',[[58.6,92],[25.5,53]]],['Sumo Deadlift','sumoSide',[[59,87],[21,47]]]]){const c=M.C[id].f,at=REP[n].t[1].at(-1);row(n+', off the floor',pose(id,c[0]),{knee:[k[0][0]],hip:[k[0][1]]});row(n+', bar passing the knees ',pose(id,c[at]),{knee:[k[1][0]],hip:[k[1][1]]})}

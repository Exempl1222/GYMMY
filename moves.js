/* Exercise diagrams: an animated mannequin per exercise and a front/back muscle map. Plain SVG, no dependencies.
   Units: a standing person is about 95 tall, y is up, the floor is y=0, side views face right (+x).
   Angles are degrees from straight down: 0 down, 90 forward, 180 up, -90 back. Torso t: 0 upright, 90 face down, -90 face up.
   Side pose: h hip (or s shoulder), t torso, hd head tilt. Near arm: H hand point (elbow solved, eb=1 bends it the other way),
   Hs hand relative to the shoulder [forward, up the spine] or U [upper, fore] angles. Near leg: F ankle point or L [thigh, shank].
   sh = shoulder blade travel [forward, up], c = upper-back arch (+ lifts the chest). w = wrist angle, lk = leg shortening when the legs are turned out, ft = foot angle (0 flat). A trailing 2 (H2, U2, F2, L2, ft2) is the far limb; without it the far limb copies the near one.
   Arms that leave the side plane (presses, rows, raises): add Hz, how far the hand is from the middle of the body, and pole [forward, up, out], the way the
   elbow points; bend, if given, is the elbow angle to hold and H only sets the direction. The arm is then solved in three dimensions, so the side view foreshortens it and every other view is the same arm from another angle.
   Extra views of a side pose: 'front', 'back', and square on to the body however it leans: 'chest' and 'spine' (y0 = height of the hips in that picture).
   Front pose: explicit points for the right half (E elbow, H hand, K knee, F ankle), mirrored unless a trailing 2 gives the other side.
   A clip is {v view, f key poses, p props, loop, tiles, note}. Each key pose only lists what changes from the one before. */
(()=>{
'use strict';
const TH=23,SH=23,TO=27,UA=15,FA=14,R=Math.PI/180;
const dir=a=>[Math.sin(a*R),-Math.cos(a*R)],add=(p,d,l=1)=>[p[0]+d[0]*l,p[1]+d[1]*l];
let BODY='m';
const JOINT={m:[9,5],f:[8.5,5.4]};   // half width of the shoulder and hip joints
const V=(a,f)=>a.map(f),len=a=>Math.hypot(...a),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const lerp=(a,b,k)=>a+(b-a)*k,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mix2=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];

/* ---------- clips ---------- */
const angd=(a,b)=>((b-a+540)%360+360)%360-180;
const ANG={U:1,U2:1,L:1,L2:1};
const clip=(f,p,o)=>{const k=[];if(f.some(q=>q.hd!==undefined)&&f[0].hd===undefined)f=[{...f[0],hd:0},...f.slice(1)];   // a head tilt that starts part way needs a zero to blend from
  f.forEach((q,i)=>k.push(Object.assign({},k[i-1],q)));return Object.assign({v:'side',f:k,p:p||[]},o)};
const up=(t)=>[Math.sin(t*R),Math.cos(t*R)],fw=t=>[Math.cos(t*R),-Math.sin(t*R)];
const pad=(h,t,a,b,o=-8)=>{const u=up(t),n=fw(t),q=l=>[h[0]+u[0]*l+n[0]*o,h[1]+u[1]*l+n[1]*o];return['pad',...q(a),...q(b)]};
const line=(ax,ay,sy,sg=1)=>{const L=TH+SH+TO,dy=sy-ay,dx=Math.sqrt(L*L-dy*dy)*sg,k=(TH+SH-.05)/L;return{h:[ax+dx*k,ay+dy*k],t:Math.atan2(dx,dy)/R,F:[ax,ay]}};   // a straight body from ankle to shoulder
const pick=(o,...k)=>Object.fromEntries(k.map(x=>[x,o[x]]));
const STAND={h:[0,48.8],t:0,F:[0,3]};
const HANGL=[0,4];
const curl=(prop,a={},o)=>clip([{...STAND,U:[0,8],...a},{U:[8,140]}],prop,o);
const bench=(prop,lo,hi,o)=>clip([{h:[8,25],t:-90,F:[28,3],H:hi},{H:lo}],[['pad',-37,18,11,18],['post',-28,17],['post',4,17],...prop],o);
const seat=(x0,x1,y)=>[['pad',x0,y,x1,y],['post',(x0+x1)/2,y-1]];
const incl=(prop,f,o)=>clip([{h:[4,20],t:-45,F:[26,3],...f[0]},f[1]],[pad([4,20],-45,-1,37),['pad',-1,13,14,13],['post',7,12],['post',-14,26],...prop],o);
const squat=(top,bot,prop,o)=>clip([{h:[0,48.8],t:4,F:[0,3],...top},{h:[-15,25],t:40,...bot}],prop,o);
/* Balanced lifts: the lean (or arm angle) is worked out so the weight stays over mid-foot all the way, as it must in a real rep.
   bal(pose, where the weight is, x) leans the torso until the weight sits at x. */
const bal=(p,at,x)=>{let a=-30,b=92;for(let i=0;i<30;i++){const t=(a+b)/2;at(side({...p,t}))<x?a=t:b=t}return{...p,t:Math.round(a*10)/10}};
const onBack=o=>o.s[0]-5*o.f[0]+2*o.u[0],inHand=o=>o.A.w[0],atChest=o=>o.sj[0]+11*o.f[0]-8*o.u[0];   // where the weight sits
const Z=(a,b)=>k=>({z:a.map((v,i)=>lerp(v,b[i],k))});   // front-view widths: knee, foot, elbow, hand
const SPLIT=[0,.25,.5,.75,1];
/* squat by shin angle and hip height: knees travel forward steadily and never slide back */
const squatB=(o,at,prop,opt)=>{const fx=o.fx||0,end=Math.acos((o.y-3-SH*Math.cos(o.shin[1]*R))/TH)/R;
  return clip(SPLIT.map((k,i)=>{const n=lerp(o.shin[0],o.shin[1],k)*R,g=lerp(o.top===undefined?o.shin[0]:o.top,-end,k)*R,K=[fx+SH*Math.sin(n),3+SH*Math.cos(n)];
    return bal({h:[K[0]+TH*Math.sin(g),K[1]+TH*Math.cos(g)-.05],F:[fx,3],...(o.pose?o.pose(k):{})},at,!o.x?4.2:o.x[2]?o.x[i]:lerp(o.x[0],o.x[1],k))}),prop,{seq:1,tiles:[0,4],...opt})};
/* hinge with straight arms: hips and lean are given, the arms hang so the bar slides down the legs at x */
const hipPath=(a,b,k)=>{const f=q=>[Math.hypot(q[0],q[1]-3),Math.atan2(q[0],q[1]-3)],[d,g]=f(a),[e,j]=f(b),l=lerp(d,e,Math.min(1,k*2.5)),n=lerp(g,j,k);return[l*Math.sin(n),3+l*Math.cos(n)]};   // knees soften early, then hold that bend
const hingeB=(o,prop,opt)=>clip(SPLIT.map(k=>{const p={h:o.knees?[lerp(0,o.h[0],k),lerp(48.8,o.h[1],k)]:hipPath([0,48.8],o.h,k),t:lerp(0,o.t,k),F:[0,3],hd:lerp(0,o.hd||0,k)},q=side({...p,U:[0,0]}),x=lerp(o.x?o.x[0]:5.4,o.x?o.x[1]:4,k),g=Math.asin(Math.max(-1,Math.min(1,(x-q.sj[0])/29)))/R;return{...p,U:[g,g]}}),prop,{seq:1,tiles:[0,4],...opt});
/* pulls from the floor: rows of [bar height, shin angle, arm angle, head, torso-free extras]. The bar rests against the legs, the arms hang straight,
   and the hips are wherever that puts them, so the bar can never pass through a leg. */
const pull=(y,n,a,o={})=>{const k=o.lk||1,K=[SH*k*Math.sin(n*R),3+SH*k*Math.cos(n*R)],at=(p,q,v)=>p[0]+(q[0]-p[0])*(v-p[1])/(q[1]-p[1]);let h=[-10,48],x=5;
  for(let i=0;i<12;i++){x=y<K[1]-1?at([0,3],K,y)+3.6:Math.max(K[0]+(y<K[1]+2?3.8:0),at(K,h,Math.min(y,h[1]))+4.6);x=Math.max(4.4,x);
    const S=[x-31.5*Math.sin(a*R),y+31.5*Math.cos(a*R)];h=ik(K,S,TH*k,TO,1).j;o.S=S}
  const{S,...q}=o;return{h,t:Math.atan2(S[0]-h[0],S[1]-h[1])/R,F:[0,3],U:[a,a],gp:2.5,...q}};
const SUMO=[[12,8,-6,-14],[17,6,-6,-12],[24,1,-7,-9],[31.5,1,-3,-6],[37,1,1,-3],[41.6,0,6,0]].map(([y,n,a,hd])=>pull(y,n,a,{lk:.93,hd}));
/* the body is one straight line from ankle to shoulder; its tilt is whatever keeps the arms at the length asked for: r = shoulder to wrist, top and bottom */
const push=(r0,r1,hx,hz,pole,o)=>{const S=a=>({...line(-48,8,a),ft:-75,hd:-8}),tilt=(r,sh)=>{let a=5,b=45;for(let i=0;i<40;i++){const m=(a+b)/2,q=side({...S(m),sh,U:[0,0]});dist(q.sj,[hx,3])<r?a=m:b=m}return a},f=(r,z)=>Math.sqrt(r*r-(z-9)**2);
  return paced(k=>{const sh=[lerp(1.4,-1.4,k),0];return{...S(tilt(lerp(f(r0,hz),f(r1,hz),k),sh)),sh,z:[5.5,5.5],y0:52,H:[hx,3],Hz:hz,pole}},[],{palm:1,...o})};
/* vertical pulls: reach, blades, finish. Two poses are added on the way so the elbow bends steadily: near a straight arm a tiny
   body movement is a big change of elbow angle, and an even body speed makes the elbow snap. Used by both views, so they stay together. */
const vpull=c=>({...c,f:[c.f[0],c.f[1],mix(c.f[1],c.f[2],.14),mix(c.f[1],c.f[2],.52),c.f[2]],tiles:[0,4],at:[0,.2,.45,.72,1],steady:c.v==='side'});
/* even: hold the elbow bend steady between key poses, on both bodies: a number of degrees, or 1 for whatever each key pose has */
/* presses, rows and raises: P(k) gives the pose k of the way through the lift, 0 to 1. Near a straight arm the elbow snaps if the hand moves evenly, and
   near a folded one the hand jumps if the elbow does, so the nine key poses share the pace between the two. */
const paced=(P,prop,o={})=>{const N=240,s=[0],a=[...Array(N+1)].map((_,i)=>side(P(i/N)));let B=0,D=0;const st=a.slice(1).map((q,i)=>{const p=a[i],b=Math.abs(q.A.bend-p.A.bend),d=Math.hypot(q.A.w[0]-p.A.w[0],q.A.w[1]-p.A.w[1],q.A.wz-p.A.wz)+dist(q.sj,p.sj);B+=b;D+=d;return[b,d]}),w=o.elbow===undefined?.6:o.elbow;
  st.forEach(([b,d],i)=>s.push(s[i]+w*b/(B||1)+(1-w)*d/(D||1)));const T=s[N];let j=0;
  return clip([...Array(9)].map((_,i)=>{while(j<N&&s[j]<T*i/8-1e-9)j++;return P(j/N)}).map(p=>o.even?{...p,bend:o.even===1?side(p).A.bend:o.even}:p),prop,{seq:1,tiles:[0,8],...o})};
/* the same path through poses f, cut into n steps of equal movement */
const evenly=(f,n)=>{const c={f,seq:1},N=200,g=i=>f.length<3?mix(f[0],f[1],i/N):smooth(c,f.map((_,j)=>j),i/N*(f.length-1)),P=[...Array(N+1)].map((_,i)=>g(i)),a=P.map(side),s=[0];for(let i=1;i<=N;i++)s.push(s[i-1]+Math.max(dist(a[i].s,a[i-1].s),dist(a[i].A.w,a[i-1].A.w),dist(a[i].h,a[i-1].h))+Math.abs(a[i].A.bend-a[i-1].A.bend)*.12);
  let j=0;return[...Array(n+1)].map((_,i)=>{while(j<N&&s[j]<s[N]*i/n-1e-9)j++;return P[j]})};
const at=(k,...v)=>{const x=k*(v.length-1),i=Math.min(v.length-2,Math.floor(x)),q=x-i,h=q*q*(3-2*q);return v.length===2?(Array.isArray(v[0])?v[0].map((n,j)=>lerp(n,v[1][j],k)):lerp(v[0],v[1],k)):Array.isArray(v[i])?v[i].map((n,j)=>lerp(n,v[i+1][j],h)):lerp(v[i],v[i+1],h)};   // a value at k of the way through a list
/* bench presses: b is the body, a and d where the hands come down (how far below the shoulders, how far out from the spine), x how far from over the shoulders they finish.
   hz and pole go from arms straight to chest. */
const lieB=(b,{a,d=7,x=0,hz,pole},prop,o)=>{const q=side({...b,U:[0,0]}),lo=[q.s[0]-q.u[0]*a+q.f[0]*d,q.s[1]-q.u[1]*a+q.f[1]*d],z=at(0,...hz),hi=[q.sj[0]+x,q.sj[1]+Math.sqrt(28.7**2-x*x-(z-9)**2)];
  return paced(k=>({...b,H:[at(k,hi[0],lo[0]),at(k,hi[1],lo[1])],Hz:at(k,...hz),pole:at(k,...pole)}),prop,{...o})};
const FLAT={h:[8,25],t:-90,F:[28,3],sh:[-1.2,-.5],c:1.4,z:[10,12]},FLATP=[['pad',-37,18,11,18],['post',-28,17],['post',4,17]],INCB={h:[4,20],t:-60,F:[27,3],sh:[-1.2,-.5],c:1.4,z:[11,13]},INCP=[pad([4,20],-60,-1,37),['pad',-1,13,14,13],['post',7,12],['post',-19,22]],PADB=['padb',0,36,0,84];
const BAR2=[PADB,['fbar',38,'plates']];
/* a long arm held e degrees up from hanging, g degrees forward of straight out to the side, elbow bent by b forwards or by drop towards the floor: gives the hand and which way the elbow points */
const armTo=(p,e,g,b,drop=0)=>{const q=side({...p,U:[0,0]}),d=(e,g)=>[Math.sin(e*R)*Math.sin(g*R),-Math.cos(e*R),Math.sin(e*R)*Math.cos(g*R)],u=d(e,g),f=d(e-drop,g+b),S=[...q.sj,9+(p.sw||0)],E=V(S,(v,i)=>v+u[i]*UA),W=V(E,(v,i)=>v+f[i]*FA);
  return{...p,H:[W[0],W[1]],Hz:W[2],pole:V(E,(v,i)=>v-(S[i]*FA+W[i]*UA)/(UA+FA)+(i===0?-.02:i===1&&drop?.3:0))}};
/* rows: the shoulder blades pull back with the arm still long (the first fifth), then the elbow bends and takes the hand to the ribs.
   a and d are where the hand ends, below the shoulder and out from the spine. from = hand at the start, or hanging straight down. */
const rowB=(b,{a,d=8,x=0,hz,pole,sh=[1.6,-1.8],from},prop,o)=>{const B=k=>typeof b==='function'?b(k):b,z=k=>at(k,...hz),base=k=>({...B(k),sh:[lerp(sh[0],sh[1],Math.min(1,k/.45)),0]}),S=k=>side({...base(k),U:[0,0]}),r=z=>Math.sqrt(28.8**2-(z-9)**2),dn=from||[0,-1],l=len(dn),
  reach=k=>{const q=S(k),n=r(z(0));return[q.sj[0]+dn[0]/l*n+x,q.sj[1]+dn[1]/l*n]};
  return paced(k=>{const q=S(1),w=Math.max(0,(k-.2)/.8),A=reach(Math.min(k,.2)),E=[q.s[0]-q.u[0]*a+q.f[0]*d,q.s[1]-q.u[1]*a+q.f[1]*d];return{...base(k),H:[lerp(A[0],E[0],w),lerp(A[1],E[1],w)],Hz:z(w),pole:at(w,...pole)}},prop,o)};
const RAILS=[['rod',-13,0,-13,48],['rod',13,0,13,48],['handle']];
const hangP=y=>[['bar0',0,y],['post',0,y]];
const cyc=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
const RUN=(k=1)=>[   // contact, passing, contact on the other foot, passing
 {gr:1,h:[0,48],t:8*k,L:[28*k,18*k],L2:[-22*k,-52*k],ft:10,ft2:-45,U:[-40*k,40*k],U2:[30*k,110*k]},
 {gr:1,h:[0,48],L:[4,-4],L2:[20*k,-70*k],ft:0,ft2:-30,U:[-5,70*k],U2:[-5,70*k]},
 {gr:1,gr:1,h:[0,48],L:[-22*k,-52*k],L2:[28*k,18*k],ft:-45,ft2:10,U:[30*k,110*k],U2:[-40*k,40*k]},
 {gr:1,h:[0,48],L:[20*k,-70*k],L2:[4,-4],ft:-30,ft2:0,U:[-5,70*k],U2:[-5,70*k]}];
const LOOP={loop:1,flow:1300,tiles:[0,2]};
/* front rig bases: standing, and seated facing you (thighs come towards you, so they look short) */
const FS={h:[0,48.5],K:[6,26],F:[7,3]},FC={h:[0,24],K:[9,20],F:[9,3]};
const CHAIR=[['pad',-9,18,9,18],['post',0,17]],BACKR=[['padb',0,22,0,52]];
const front=(f,p,o)=>clip(f,p,{v:'front',...o}),back=(f,p,o)=>clip(f,p,{v:'back',...o});
const swingK=(th,kx=0,ky=4)=>({h:[kx+22.9*Math.sin(th*R),ky+22.9*Math.cos(th*R)],t:th});
const kneel=(ths,kx,ky)=>ths.map(t=>swingK(t,kx,ky));

const C={
/* arms a little away from the body: the standing muscle view used beside lying lifts */
stand:clip([{...STAND,U:[4,8],z:[7,8,14,17]}]),
/* chest */
bench:lieB(FLAT,{a:7,hz:[17.5,17.5],pole:[[.22,-.73,.65],[.22,-.73,.65]]},[...FLATP,['bar']],{p2:BAR2}),
benchDb:lieB(FLAT,{a:6,d:6.5,hz:[12,20],pole:[[.22,-.73,.65],[.22,-.73,.65]]},[...FLATP,['dbe']],{p2:[PADB,['db']]}),
benchClose:lieB(FLAT,{a:9.5,hz:[10,10],pole:[[.1,-.8,.55],[.1,-.8,.55],[.42,-.72,.48]]},[...FLATP,['bar']],{p2:BAR2}),
benchSmith:lieB(FLAT,{a:5,x:4.5,hz:[17.5,17.5],pole:[[.22,-.73,.65],[.22,-.73,.65]]},[...FLATP,['bar'],['rod',-14,0,-14,74]],{p2:BAR2}),
benchIncl:lieB(INCB,{a:4.5,x:4,hz:[17.5,17.5],pole:[[.1,-.8,.6],[.1,-.8,.6]]},[...INCP,['bar']],{p2:BAR2}),
benchInclDb:lieB(INCB,{a:4,d:6.5,x:1.5,hz:[12,20],pole:[[.1,-.8,.6],[.1,-.8,.6]]},[...INCP,['dbe']],{p2:[PADB,['db']]}),
benchDecl:lieB({h:[8,33],t:-105,F:[30,22],ft:20,sh:[-1.2,-.5],c:1.4,z:[7,7]},{a:10.5,hz:[17.5,17.5],pole:[[.22,-.73,.65],[.22,-.73,.65]]},[pad([8,33],-105,0,39),['post',2,24],['post',-26,16],['roll',33,27],['rod',33,0,33,27],['bar']],{p2:BAR2}),
pressMach:paced(k=>({h:[0,24],t:-6,F:[20,3],sh:[-1.2,-.5],c:1.2,z:[9,9],H:[at(k,7,23.6),at(k,42,44)],Hz:at(k,18,15),pole:[-.5,-.35,.8]}),[...seat(-7,12,17),pad([0,24],-6,2,38),['lever',10,87,32],['handle']],{p2:[...CHAIR,...BACKR,['grips']]}),
pushup:push(28.7,12.2,16,12,[-.75,.35,.55]),
pushupDiamond:push(28.7,16,12,3.4,[-.8,.4,.45],{note:'Hands close together under the chest, thumbs and fingers touching'}),
dipsChest:paced(k=>({s:[at(k,1.2,10),at(k,78.8,65)],t:at(k,20,35),L:[at(k,5,-5),-75],ft:-75,sh:[0,at(k,0,-1)],z:[5,5],H:[0,50.5],Hz:14,pole:[-.8,.1,.6]}),[['rail',-15,15,48]],{note:'Lean forward to bias the chest',p2:RAILS}),
dipsTri:paced(k=>({s:[at(k,0,7.5),at(k,79,65.6)],t:at(k,2,15),L:[8,-80],ft:-75,sh:[0,at(k,0,-1)],z:[5,5],H:[0,50.5],Hz:12,pole:[-1,.1,.15]}),[['rail',-15,15,48]],{note:'Stay upright to bias the triceps',p2:RAILS}),
/* back */
deadlift:clip([pull(12,8,-8,{hd:-20,z:[9,7,12,12]}),pull(17,5,-9,{hd:-18,z:[8.5,7,12,12]}),pull(24,-1,-11,{hd:-15,z:[8,7,12,12]}),pull(33,-1,-6,{hd:-10,z:[8,7,12,12]}),pull(39.5,0,1,{hd:-4,z:[8,7,12,12]}),pull(44.5,0,6,{hd:0,z:[8,7,12,12]})],[['bar',11]],{seq:1,tiles:[0,2,5],p2:[['fbar',38,'plates','front']]}),
rackpull:clip([pull(44.5,0,6,{hd:0}),pull(39.5,0,1,{hd:-4}),pull(34,-1,-5,{hd:-9}),pull(28,-1,-9,{hd:-13}),pull(22.6,0,-10,{hd:-15})],[['rod',19,0,19,62],['rod',19,21,2,21],['bar']],{seq:1,tiles:[0,4],p2:[['fbar',38,'plates','front']]}),
pullup:vpull(back([{h:[0,52.7],sr:3.5,sw:.6,E:[14.5,97.1],H:[20,110],K:[5,30],F:[4,9]},{h:[0,58.05],sr:-1.5,sw:-.6,K:[5,35],F:[4,14]},{h:[0,77.5],E:[21.3,95.6],K:[5,55],F:[4,34]}],[['fbar',30,'fix',0,110]],{seq:1,tiles:[0,2],at:[0,.2,1]})),
pullupSide:vpull(clip([{s:[-.5,77.6],t:0,sh:[.5,3.5],c:-.4,L:[4,-30],ft:-55,H:[0,110]},{s:[-1,82.95],t:-2,sh:[-1,-1.5],c:.4},{s:[-8,104.5],t:-15,c:1.8}],hangP(110),{seq:1,tiles:[0,2],at:[0,.2,1]})),
/* assisted: kneeling on a pad that a weight stack pushes up. The thighs are angled so the knees stay on one vertical line, as the pad's rail makes them */
pullupAsst:vpull(back([{h:[0,52.7],sr:3.5,sw:.6,E:[14.5,97.1],H:[20,110],K:[5.5,30],F:[4.6,29]},{h:[0,58.05],sr:-1.5,sw:-.6,K:[5.5,35.3],F:[4.6,34.3]},{h:[0,77.5],E:[21.3,95.6],K:[5.5,54.8],F:[4.6,53.8]}],[['fbar',30,'fix',0,110],['kneeB']],{seq:1,tiles:[0,2],at:[0,.2,1]})),
pullupAsstSide:vpull(clip([[[-.5,77.6],0,[.5,3.5],-.4],[[-1,82.95],-2,[-1,-1.5],.4],[[-6.5,104.5],-12,[-1,-1.5],1.8]].map(([s,t,sh,c])=>{const h=[s[0]-27*Math.sin(t*R),0];return{s,t,sh,c,L:[Math.asin((.5-h[0])/TH)/R,-86],ft:-80,H:[0,110]}}),[['bar0',0,110],['rod',0,110,24,110],['post',24,114],['rod',13,8,24,8],['kneeS',24]],{seq:1,tiles:[0,2],at:[0,.2,1]})),
chinup:vpull(clip([{s:[-.5,77.6],t:0,sh:[.5,3.5],c:-.4,L:[4,-30],ft:-55,H:[0,110]},{s:[-1,82.95],t:-2,sh:[-1,-1.5],c:.4},{s:[-8.5,104.5],t:-15,c:1.8}],hangP(110),{seq:1,tiles:[0,2],at:[0,.2,1],note:'Palms facing you, hands about shoulder width'})),
chinupFront:vpull(front([{h:[0,50.6],sr:3.5,E:[9.6,96],H:[10,110],K:[5,28],F:[4,8]},{h:[0,55.95],sr:-1.5,K:[5,33],F:[4,13]},{h:[0,77.5],E:[11.5,96],K:[5,55],F:[4,35]}],[['fbar',30,'fix',0,110]],{seq:1,tiles:[0,2],at:[0,.2,1]})),
deadhang:front([{h:[0,55],sr:2.5,E:[10,99],H:[10,113],K:[7,33],F:[6,11]},{h:[0,54.8],sr:2,K:[5,32.5],F:[4,18]}],[['pad',-9,4,9,4],['fbar',30,'fix',0,113]]),
deadhangSide:clip([{s:[-.5,82],t:0,sh:[.5,2.5],H:[0,113],F:[12,11],ft:-12},{s:[-.5,81.8],sh:[.5,2],F:[-16,17],ft:-60}],[['pad',7,4,20,4],...hangP(113)]),
pulldown:vpull(back([{...FC,sr:3.5,sw:.6,E:[16,67.3],H:[21,79.7]},{sr:-1.5,sw:-.8,E:[16.5,61],H:[21,72.5]},{E:[19,36],H:[21,49]}],[...CHAIR,['fbar',28,0,'front'],['cable0',0,104]],{seq:1,tiles:[0,2],at:[0,.25,1]})),
pulldownSide:vpull(clip([{h:[2,24],t:-20,c:-.6,sh:[.8,3.5],F:[20,3],H:[3,79.7]},{c:.4,sh:[-1.6,-1.5],H:[3.4,72.5]},{c:1.8,H:[6,49]}],[...seat(-8,9,17),['roll',17,34],['cable',6,106],['bar',3]],{seq:1,tiles:[0,2],at:[0,.25,1]})),
pulldownClose:vpull(clip([{h:[2,24],t:-14,c:-.6,sh:[.8,3.5],F:[20,3],H:[5,81]},{c:.4,sh:[-1.6,-1.5],H:[5.2,73.6]},{c:1.6,H:[8,49]}],[...seat(-8,9,17),['roll',17,34],['cable',9,106],['handle']],{seq:1,tiles:[0,2],at:[0,.25,1]})),
pulldownCloseBack:vpull(back([{...FC,sr:3.5,sw:.6,E:[10,67],H:[2.5,81]},{sr:-1.5,sw:-.8,E:[10,61.5],H:[2.5,73.6]},{E:[12.5,37],H:[2.5,49]}],[...CHAIR,['cable0',0,104]],{seq:1,tiles:[0,2],at:[0,.25,1],armsFar:1})),
rowBb:rowB({gp:2.5,h:[-14.5,44.6],t:66,F:[0,3],hd:-18,z:[7,8]},{a:11,hz:[13,14],pole:[[-.8,.3,.7],[-.3,1,.75]]},[['bar']],{p2:[['fbar',38,'plates','front']]}),
rowPend:rowB({gp:2.5,h:[-16.5,41.4],t:86,F:[0,3],hd:-18,z:[7,8]},{a:6,x:-3,hz:[14,14],pole:[[-.8,.3,.7],[-.5,1,.65]]},[['bar',11]],{note:'The bar returns to the floor every rep',p2:[['fbar',38,'plates','front']]}),
rowDb:rowB({h:[-8,46.4],t:80,F:[-13,3],L2:[4,-90],ft2:178,H2:[20,23.6],Hz2:9,pole2:[-1,0,.3],hd:-10,z:[7,8]},{a:15,d:4,hz:[11,12],pole:[[-1,.2,.3],[-.6,1,.25]]},[['pad',-34,18,32,18],['post',-24,17],['post',26,17],['db']],{p2:[['padb',-7,22,-7,78],['dbB','one',0]]}),
rowT:rowB({h:[-14,42.5],t:56,F:[0,3],hd:-16,z:[10,11]},{a:12,d:9.5,hz:[4,4],pole:[[-1,.2,.5],[-.6,1,.9]]},[['tbar',-46,2]],{p2:[['tbarB']]}),
rowCable:rowB(k=>({h:[0,18],t:0,F:[43.6,13],ft:60,hd:0,z:[7,7]}),{a:14,d:9,from:[1,-.35],hz:[4,4],pole:[[-.2,-1,.3],[-.6,-.8,.35]]},[...seat(-9,12,11),['rod',49.5,3,49.5,24],['cable',70,28],['handle']],{p2:[]}),
rowChest:rowB({h:[-10,42],t:50,F:[-16,3],z:[8,9]},{a:12,d:5,hz:[11,14],pole:[[-.8,.2,.6],[-.5,1,.6]]},[pad([-10,42],50,-2,28,8),['post',9,43],['db']],{p2:[['dbB',0,0]]}),
rowMach:rowB({h:[0,24],t:4,F:[18,3],z:[9,9]},{a:8,d:7,from:[1,-.12],hz:[13,14],pole:[[-.2,-1,.6],[-.6,-.7,.6]]},[...seat(-8,8,17),pad([0,24],4,12,27,8),['lever',15,86,42],['handle']],{split:1,p2:[...CHAIR,['handleB']]}),
pulldownStraight:clip([{h:[-5,48],t:20,F:[0,3],sh:[.5,2],U:[128,134],z:[8,9,11,9]},{sh:[-.5,-1.5],c:1,U:[4,10]}],[['cable',46,102],['handle']],{p2:[['fbar',13,0,'front']]}),
backext:clip([{h:[0,44],t:130,L:[-45,-45],ft:-45,Hs:[7,-8]},{t:45}],[['pad',-7,27,9,36],['post',1,31],['roll',-39,18],['rod',-39,0,-39,18]]),
rowInv:paced(k=>{const f=a=>({...line(70,5,a,-1),ft:80,sh:[lerp(1.8,-1.8,Math.min(1,k/.45)),0]}),B=[18.5,49],r=lerp(28.2,11.2,k);let a=5,b=45;for(let i=0;i<40;i++){const m=(a+b)/2,q=side({...f(m),U:[0,0]});dist(q.sj,B)>r?a=m:b=m}return{...f(a),z:[5.5,5.5],y0:52,H:B,Hz:14,pole:[.6,-.8,.75]}},[['bar0',18.5,49],['post',18.5,49]],{p2:[['fbar',38,0,'front']]}),
/* shoulders */
ohp:paced(k=>({...STAND,z:[7,8],gp:2.5,sh:[0,at(k,0,0,2.4)],t:at(k,-3,-6,-4,0),hd:at(k,-6,-14,-6,3),H:[at(k,6.5,6.8,4.5,1),at(k,77.5,106.5)],Hz:13.5,pole:[.75,-1,.35]}),[['bar']],{p2:[['fbar',38,'plates']]}),
pushpress:(()=>{const top={...STAND,z:[7,8],gp:2.5,t:-2,hd:-6,ft:0,sh:[0,0],H:[6.5,77.5],Hz:13.5,pole:[.75,-1,.35]},low={...top,h:[-2.2,40.8],t:2},A=side(top).sj,B=side(low).sj,dip={...low,H:[6.5+B[0]-A[0],77.5+B[1]-A[1]]},pr=paced(k=>({...top,sh:[0,at(k,0,0,2.4)],t:at(k,-2,-3,-2,0),hd:at(k,-6,-14,-6,3),H:[at(k,6.5,6.8,4.5,1),at(k,77.5,106.5)]}),[]).f;
  const heel=(p,n)=>({...p,h:[p.h[0]+1.2*n,p.h[1]+5*n],F:[1.2*n,3+5*n],ft:-24*n,H:[p.H[0]+1.2*n,p.H[1]+5*n]}),mid=mix(dip,{...top,H:[6.5,77.5]},.6);   // legs first: the bar leaves the shoulders only as they straighten
  return clip([...evenly([top,dip],2),...evenly([dip,mid,heel(pr[2],.8),heel(pr[5],.5),pr[8]],7),...evenly([pr[8],pr[5],pr[2],top],7).slice(1)],[['bar']],{seq:1,tiles:[0,2,10],note:'Dip at the knees, then drive the bar up',p2:[['fbar',38,'plates']]})})(),
dbPress:paced(k=>({h:[0,24],t:-6,F:[20,3],z:[9,9],sh:[0,at(k,0,0,2)],H:[at(k,2.5,-1),at(k,56,81.4)],Hz:at(k,20,12),pole:[.45,-1,.5]}),[...seat(-7,12,17),pad([0,24],-6,2,38),['dbe']],{p2:[...CHAIR,...BACKR,['db']]}),
arnold:paced(k=>({h:[0,24],t:-6,F:[20,3],z:[9,9],sh:[0,at(k,0,0,2)],H:[at(k,9,7,3.5,1,-1),at(k,53,57.5,63.5,72,81.4)],Hz:at(k,8.5,12,17.5,16,12),pole:at(k,[1,-.9,-.05],[.8,-.95,.2],[.5,-1,.5],[.45,-1,.5],[.45,-1,.5])}),[...seat(-7,12,17),pad([0,24],-6,2,38),['dbe']],{even:1,note:'Start with palms facing you, turn them out as you press',p2:[...CHAIR,...BACKR,['db']]}),
machPress:paced(k=>({h:[0,24],t:-6,F:[20,3],z:[9,9],sh:[0,at(k,0,0,1.5)],H:[at(k,6,1),at(k,55,80.2)],Hz:at(k,17,14),pole:[.4,-1,.4]}),[...seat(-7,12,17),pad([0,24],-6,2,38),['lever',39,75],['handle']],{p2:[...CHAIR,...BACKR,['grips']]}),
latRaise:paced(k=>armTo({...STAND,t:4,z:[7,8],sh:[0,at(k,0,1)]},at(k,8,88),at(k,35,20),10),[['db']],{elbow:0,even:12,p2:[['dbe']]}),
latRaiseCable:paced(k=>{const p={...STAND,t:2,z:[7,8],sh:[0,at(k,0,.6)]},q=side({...p,U:[0,0]}),a=[.35,-.932,-.09],b=[.44,-.04,.9],w=Math.acos(dot(a,b)),d=V(a,(v,i)=>(Math.sin((1-k)*w)*v+Math.sin(k*w)*b[i])/Math.sin(w));   // the arm sweeps from across the body out to the side at one steady bend
  return{...p,H:[q.sj[0]+28.8*d[0],q.sj[1]+28.8*d[1]],Hz:9+28.8*d[2],pole:at(k,[-1,-.2,.5],[-1,.3,.3]),H2:[1,54],Hz2:12.5,pole2:[-1,0,.6]}},[['cable1',2,34],['handle1']],{elbow:0,even:14,note:'One arm at a time, the cable runs across your body',p2:[['cable1',-42,34,1],['handle1']]}),
frontRaise:paced(k=>armTo({...STAND,z:[7,8]},at(k,12,90),at(k,80,84),8),[['dbe']],{elbow:0,even:10,p2:[['db']]}),
rearFly:paced(k=>armTo({h:[-16.5,42],t:76,F:[0,3],hd:-10,z:[7,8],sh:[at(k,1,-1),0]},at(k,8,86),at(k,10,2),0,16),[['db']],{elbow:0,even:16,p2:[['dbB',0,0]]}),
rearDeck:paced(k=>armTo({h:[0,24],t:4,F:[18,3],z:[9,9],sh:[at(k,1,-1.4),0]},88,at(k,84,-4),12),[...seat(-8,8,17),pad([0,24],4,8,27,8),['deck',16,74],['handle']],{elbow:0,even:16,note:'Facing the pad',split:1,p2:[...CHAIR,['deck',0,74],['handle']]}),
facepull:paced(k=>({h:[-1,48.7],t:at(k,2,-3),F:[2,3],F2:[-7,3],z:[7,8],sh:[at(k,1.4,-1.6),0],H:[at(k,29,13,3.5),at(k,83,84,87)],Hz:at(k,4,8,17),pole:at(k,[-.3,-.3,.9],[-.3,.15,1])}),[['cable',62,98],['handle']],{even:1,p2:[['cable0',0,98],['handleB']],split:1}),
upright:paced(k=>({...STAND,t:at(k,2,0),z:[7,8],sh:[0,at(k,0,1.5)],H:[at(k,5.5,7,8),at(k,47.85,63.5)],Hz:14,pole:at(k,[-.3,0,1],[.2,.6,.9])}),[['bar',6]],{p2:[['fbar',34]]}),
shrugBb:paced(k=>({...STAND,t:3,z:[7,8],gp:2.5,sh:[0,at(k,-.6,4.6)],H:[6.4,at(k,46.9,52.1)],Hz:13,pole:[-1,0,.6]}),[['bar']],{elbow:0,p2:[['fbar',38,'plates','front']]}),
shrugDb:paced(k=>({...STAND,t:3,z:[7,8],sh:[0,at(k,-.6,4.6)],H:[2,at(k,46.2,51.4)],Hz:14,pole:[-1,0,.6]}),[['db']],{elbow:0,p2:[['dbe']]}),
/* arms */
benchDips:paced(k=>({s:[at(k,.6,3.8),at(k,52.7,44.5)],t:at(k,2,10),F:[34,3],ft:0,sh:[-.5,-1],z:[6,6],H:[-9.5,25],Hz:12,pole:[-1,.1,.1]}),[['pad',-32,20,-13,20],['post',-22,19]],{p2:[['padN',-24,20,24,20],['post',-18,19],['post',18,19]]}),
carry:clip(RUN(.55).map(q=>({...q,t:2,U:[0,3],U2:[0,3]})),[['dbn']],LOOP),
/* legs */
squatBack:squatB({shin:[5,27],y:25,pose:k=>({U:[lerp(-20,-50,k),lerp(178,145,k)],...Z([8,9,17,15],[15,9,17,15])(k)})},onBack,[['bar',9,'back']],{p2:[['fbar',38,'plates','back']]}),
squatSmith:squatB({fx:5,shin:[0,22],y:25,x:[4,4],pose:k=>({U:[lerp(-20,-50,k),lerp(178,145,k)],...Z([8,9,17,15],[15,9,17,15])(k)})},onBack,[['rod',4,0,4,100],['bar',9,'back']],{p2:[['fbar',38,'plates','back']]}),
squatFront:squatB({shin:[3,31],y:24,x:[5.6,4.2],pose:k=>({U:[76,232],...Z([8,9,10,9],[15,9,10,9])(k)})},inHand,[['bar',6.6]],{p2:[['fbar',38,'plates','front']]}),
squatGoblet:squatB({shin:[3,31],y:23,x:[13.4,9.9,7.3,6.1,7],pose:k=>({Hs:[9,-8],...Z([9,11,8,2],[17,11,8,2])(k)})},atChest,[['dbn',1]],{p2:[['dbv']],thru:1}),
legpress:clip([{h:[0,16],t:-60,F:[29.7,50.7],ft:135,Hs:[8,-22]},{F:[19.7,40.7]}],[pad([0,16],-60,-3,36),['post',-14,14],['rod',12,0,58,46],['plate']]),
hack:clip([{h:[1,49],t:-25,F:[25,10.3],ft:25,Hs:[6,3]},{h:[9,31.5]}],[['rod',-34,107,13,6],['padT'],['padSh'],['rod',10,2,36,14]],{p2:[['padH'],['padSh']]}),
legext:clip([{h:[0,28],t:-22,L:[86,-10],Hs:[2,-26]},{L:[90,84]}],[...seat(-8,16,21),pad([0,28],-22,2,34),['rollF',1]]),
rdl:hingeB({h:[-14,45.9],t:78,hd:-14},[['bar']],{p2:[['fbar',38,'plates','front']]}),
stiff:hingeB({h:[-12,47.1],t:90,hd:-12},[['box',-3,11,9.5],['bar']],{p2:[['fbar',38,'plates','front']]}),
goodmorning:clip(SPLIT.map(k=>bal({h:hipPath([4,48.7],[-18.5,44.2],k),F:[0,3],hd:-14*k,U:[lerp(-20,-30,k),lerp(178,115,k)],z:[8,8,17,15]},onBack,lerp(4.2,7,k))),[['bar',9,'back']],{seq:1,tiles:[0,4],p2:[['fbar',38,'plates','back']]}),
hipthrust:clip([{s:[-20,28],t:-58,hd:8,F:[28,3],Hs:[9,-20]},{t:-91,hd:20}],[['pad',-32,21,-16,21],['post',-24,20],['bar',9,'hip']]),
bridge:clip([{s:[-22,7],t:-91,F:[25,3],Hs:[8.5,-25.5]},{t:-112,hd:22}],[['bar',7,'hip']]),
kickCable:clip([{h:[0,48.5],t:22,L:[10,-35],ft:-20,F2:[0,3],H:[26,58]},{L:[-37,-48],ft:-20}],[['rod',28,0,28,96],['cableF',30,4]],{far:1}),
abduct:front([{...FC,E:[14,40],H:[13,27],K:[6,21],F:[6,4]},{K:[19,21],F:[18,4]}],[...CHAIR,...BACKR,['padK']]),
sumo:front(SUMO.map((p,i)=>{const o=side(p);return{h:[0,o.h[1]],tl:o.s[1]-o.h[1],K:[[22,21.5,20.5,18.5,16,13.5][i],o.P.k[1]],F:[24,3],E:[7.5,o.A.e[1]-1.3],H:[6,o.A.g[1]]}}),[['fbar',34,'plates']],{seq:1,tiles:[0,2,5]}),
sumoSide:clip(SUMO,[['bar',11]],{seq:1,tiles:[0,2,5],thru:1}),
pullthrough:clip([{h:[-14,45.4],t:66,F:[0,3],U:[-38,-38],hd:-12,z:[9.5,11,6,2.2]},{h:[0,48.8],t:0,U:[10,22],hd:0}],[['cable',-56,10],['rope']],{thru:1,p2:[['cableB',0,6]]}),
/* core */
plank:clip([{...line(-48,8,19),ft:-75,U:[0,90]}],[]),
sideplank:front([{h:[-6,20],t:-62,free:1,E:[-23,54],H:[-20,67],K:[17,17],F:[38,9],E2:[-35,12],H2:[-26,5],K2:[15,11.5],F2:[38,5]}],[]),
crunch:clip([{h:[4,7],t:-90,F:[26,3],Hs:[4,10]},{t:-58,hd:25}],[]),
crunchCable:clip([{h:[-3,27.5],t:12,F:[-22.7,5],ft:185,Hs:[8,8]},{h:[-7,26.5],t:88,hd:25}],[['cable',26,106],['rope']]),
legraise:clip([{s:[-1,79.5],t:0,L:[2,-2],ft:-30,H:[0,108]},{t:-8,L:[92,90]}],hangP(108)),
kneeraise:clip([{s:[-1,79.5],t:0,L:[2,-10],ft:-30,H:[0,108]},{t:-8,L:[112,4]}],hangP(108)),
abwheel:clip([{h:[-2,27.8],t:62,F:[-22.7,5],ft:185,H:[24,13]},{h:[14.5,22.8],t:84,H:[67,13]}],[['wheel']]),
russian:front([{h:[0,9],tl:23,K:[9,24],F:[8,5],E:[19,22],H:[16,11],E2:[4,24],H2:[13,13]},{E:[-4,24],H:[-13,13],E2:[-19,22],H2:[-16,11]}],[['disc']]),
situp:clip([{h:[4,7],t:-90,F:[26,3],Hs:[5,8]},{t:-8}],[]),
bicycle:clip([{h:[0,7],t:-62,hd:20,Hs:[4,9],L:[150,72],L2:[102,100],ft:60,ft2:20},{L:[102,100],L2:[150,72],ft:20,ft2:60}],[]),
deadbug:clip([{h:[0,7],t:-90,U:[180,180],U2:[180,180],L:[180,90],L2:[180,90],ft:80,ft2:80},{U:[262,262],L2:[97,97]},{U:[180,180],L2:[180,90]},{U2:[262,262],L:[97,97]}],[],{loop:1,tiles:[0,1],note:'Opposite arm and leg lower together'}),
pallof:front([{...FS,E:[14,62],H:[1.5,67]},{E:[8,66],H:[1.5,71]}],[['cable1',46,70],['handle1']],{note:'The cable pulls from your side, do not let it turn you'}),
woodchop:front([{h:[0,46],K:[10,25],F:[13,3],E:[19,80],H:[27,90],E2:[5,78],H2:[16,88]},{E:[2,60],H:[-9,50],E2:[-17,60],H2:[-14,47]}],[['cable1',56,104],['handle1']]),
climber:clip([{...line(-48,8,32),ft:-75,hd:-12,H:[20,3],F2:[-6,8],ft2:-60},{F:[-6,8],F2:[-48,8],ft:-60,ft2:-75}],[]),
/* cardio */
run:clip(RUN(),[['belt',0]],LOOP),
incline:clip(RUN(.6).map(q=>({...q,t:12,gs:.09})),[['belt',9]],LOOP),
bike:clip(cyc(8,k=>({h:[0,50],t:34,H:[31,60],F:[11+8*Math.sin(k*2*Math.PI),20+8*Math.cos(k*2*Math.PI)],F2:[11-8*Math.sin(k*2*Math.PI),20-8*Math.cos(k*2*Math.PI)]})),[['crank',11,16.5],['pad',-7,43,5,43],['rod',-1,42,11,16],['rod',11,16,34,58],['rod',-14,1,36,1]],{loop:1,flow:1500,tiles:[0,4]}),
row:clip([{h:[6,17],t:14,F:[38,16],ft:45,H:[41,36]},{h:[-6,17],t:12,H:[27,32]},{t:-20,H:[-3,33]}],[['rod',-26,8,60,8],['padH'],['rod',41,8,48,24],['cable',64,28],['handle']],{seq:1,lin:1,tiles:[0,2]}),
elliptical:clip(cyc(8,k=>{const s=Math.sin(k*2*Math.PI),c=Math.cos(k*2*Math.PI);return{h:[0,51],t:6,F:[13*s,9+4*c],F2:[-13*s,9-4*c],H:[20-7*s,66],H2:[20+7*s,66]}}),[['ell',30,24]],{loop:1,flow:1700,tiles:[2,6]}),
stairs:clip([{h:[0,50],t:12,F:[12,19],F2:[-3,5],H:[24,62]},{h:[1,51],F:[2,12],F2:[12,19]},{h:[0,50],F:[-3,5],F2:[12,19]},{h:[1,51],F:[12,19],F2:[2,12]}],[['stairs'],['rod',28,0,28,60]],LOOP),
rope:clip([{h:[0,56],t:0,F:[0,11],ft:-40,U:[-8,62],r:0},{h:[0,48.8],F:[0,3],ft:0,r:90},{r:180},{r:270}],[['jrope']],{...LOOP,flow:900}),
swim:clip(cyc(6,(k,i)=>({h:[-8,30],t:90,hd:-10,U:[90-k*360,90-k*360+(k>.5?50:0)],U2:[270-k*360,270-k*360+(k<.5?50:0)],L:[-90+(i%2?8:-8),-90+(i%2?2:-14)],L2:[-90+(i%2?-8:8),-90+(i%2?-14:2)],ft:-80,ft2:-80})),[['water',36]],{loop:1,flow:2200,tiles:[0,3]}),
battle:clip([{h:[-8,38],t:28,F:[0,3],H:[26,60],H2:[22,41]},{H:[22,41],H2:[26,60]}],[['brope',84]]),
burpee:clip([{...STAND,H:[21,61]},{h:[-13,34],t:98,H:[17,3.5],ft:-10,F:[0,5]},{...line(-52,8,32),ft:-75,H:[17,3]},{h:[-13,34],t:98,H:[17,3.5],ft:-10,F:[0,5]},{h:[0,44],t:12,F:[0,3],ft:0,H:[28,52]},{h:[0,58],t:0,F:[0,12],ft:-50,H:[6,112]},{h:[0,48.8],F:[0,3],ft:0,H:[27,76]}],[],{loop:1,tiles:[0,1,2,5]}),
/* full body */
clean:clip([pull(12,17,-9,{hd:-15}),pull(24,5,-8,{hd:-12}),pull(40,8,1,{hd:0}),{h:[0,50.5],F:[0,5],ft:-25,t:-2,gp:0,U:[-30,60],hd:0},{h:[-7,40],F:[0,3],ft:0,t:12,U:[76,232]},{h:[0,48.8],t:2}],[['bar']],{tiles:[0,2,3,5]}),
swing:clip([{h:[-14,42.5],t:62,F:[0,3],U:[-42,-42],hd:-12,z:[10,12,6,2]},{h:[-1,48.6],t:6,U:[17,17],hd:0},{h:[0,48.8],t:0,U:[80,82]}],[['kb']],{seq:1,tiles:[0,2],thru:1,p2:[['kb2']]}),
thruster:clip([{h:[-13,24],t:22,F:[0,3],U:[76,232]},{h:[0,48.8],t:2},{U:[172,176]}],[['bar']]),
snatch:clip([pull(12,17,-9,{hd:-15}),pull(24,5,-8,{hd:-12}),pull(40,8,1,{hd:0}),{h:[0,50.5],F:[0,5],ft:-25,t:0,gp:0,U:[-20,50],hd:0},{h:[-7,40],F:[0,3],ft:0,t:14,U:[100,205]},{h:[-13,25],t:26,U:[172,176]},{h:[0,48.8],t:2,U:[176,178]}],[['bar']],{tiles:[0,2,3,5,6],note:'Wide grip, one move from the floor to overhead'}),
tgu:clip([{h:[0,7],t:-90,U:[180,180],U2:[-91,-91],F:[25,3],F2:[45.5,5],ft2:75},{t:-42,U:[178,180],U2:[-45,-15]},{h:[0,28],t:-22,U2:[-30,40],F:[23,3],F2:[-24,6],ft2:175},{t:0,U2:[0,10],F:[21,3]},{h:[6,39],t:8,F2:[-10,14],ft2:-60},{h:[0,48.8],F:[0,3],F2:[0,3],ft2:0}],[['kb',1]],{tiles:[0,1,2,3,5]}),
sled:clip([{h:[-14,34],t:58,F:[-14,8],F2:[-46,8],ft:-20,ft2:-55,H:[34,43]},{F:[-30,6],F2:[-24,14]},{F:[-46,8],F2:[-14,8],ft:-55,ft2:-20},{F:[-24,14],F2:[-30,6]}],[['sled',36]],LOOP)
};

/* ---------- wave 3: single leg, leg curls, calves, flies, triceps, curls and forearms ---------- */
/* the hip from the planted foot F, the shin and the thigh angle (forward of straight up): evenly changing angles are an evenly working leg */
const legB=(F,n,g)=>{const K=[F[0]+SH*Math.sin(n*R),F[1]+SH*Math.cos(n*R)];return[K[0]+TH*Math.sin(g*R),K[1]+TH*Math.cos(g*R)-.05]};
const steps3=(n,P)=>[...Array(n+1)].map((_,i)=>P(i/n));
const part3=(k,a,b)=>{const q=Math.min(1,Math.max(0,(k-a)/(b-a)));return q*q*(3-2*q)};   // 0 before a, 1 after b, smooth between
/* arms that sweep like a hug: a and b are where the hand points from the shoulder, [out of the chest, up the spine, out to the side].
   bend is the elbow bend, the same all the way. The elbow is always on the open side: out to the side when the hands are together, behind them when the arms are wide. */
const hugB=(P,a,b,bend,prop,o)=>paced(k=>{const p=typeof P==='function'?P(k):P,q=side({...p,U:[0,0]}),l=Math.sqrt(UA*UA+FA*FA+2*UA*FA*Math.cos(bend*R)),A=V(a,v=>v/len(a)),B=V(b,v=>v/len(b)),w=Math.acos(dot(A,B)),
  d=V(A,(v,i)=>(Math.sin((1-k)*w)*v+Math.sin(k*w)*B[i])/Math.sin(w)),sg=A[2]>B[2]?1:-1,T=V(A,(v,i)=>sg*(Math.cos((1-k)*w)*v-Math.cos(k*w)*B[i])),W=v=>[v[0]*q.f[0]+v[1]*q.u[0],v[0]*q.f[1]+v[1]*q.u[1],v[2]],g=W(d);
  return{...p,H:[q.sj[0]+l*g[0],q.sj[1]+l*g[1]],Hz:9+l*g[2],pole:W(T),bend}},prop,{elbow:0,...o});
/* on a block the ball of the foot stays put and the ankle rises round it: f = foot angle, heel low (+) to heel high (-) */
const heelB=(toe,f)=>[toe[0]-8*Math.cos(f*R),toe[1]-8*Math.sin(f*R)];
/* knees fixed, one straight line from knee to shoulder tipping forward by a to b. Hands wait at the chest and, with floor set, reach down to catch the body at the end */
const tipB=(a,b,kx,ky,{floor,...o})=>steps3(8,k=>{const t=lerp(a,b,k),c=floor?part3(k,.6,1):0;return{...swingK(t,kx,ky),...o,U:[lerp(15-t,-80,c),lerp(145-t,25,c)]}});
/* an arm given by where the upper arm u and the forearm f point, each [forward, up, out] */
const armEW=(p,u,f)=>{const q=side({...p,U:[0,0]}),S=[...q.sj,9],n=v=>V(v,x=>x/len(v)),E=V(S,(v,i)=>v+n(u)[i]*UA),W=V(E,(v,i)=>v+n(f)[i]*FA);return{...p,H:[W[0],W[1]],Hz:W[2],pole:V(E,(v,i)=>v-(S[i]*FA+W[i]*UA)/(UA+FA))}};
/* one arm works from the shoulder, the other rests: H2, Hz2, pole2 place it */
const CURLZ=[7,8,10,11],EZP=[['ez',26]],SPL={h:[-3,48],t:12,F:[8,3],F2:[-12,5],ft2:-15,z:[7,7]};
Object.assign(C,{
/* single leg: lead = the near leg does the work, so only that leg lights up from the front */
bulgarian:clip(steps3(4,k=>({h:legB([12,3],lerp(-13,9,k),lerp(-15,-84,k)),t:lerp(8,14,k),F:[12,3],F2:[-34.2,25.3],ft2:205,lace2:1,U:[0,3],z:[7,7,12,13]})),[['pad',-52,18.6,-36.7,18.6],['post',-45,18],['dbn']],{seq:1,lead:1,tiles:[0,4],p2:[['dbe']]}),
lungeRev:clip(steps3(8,k=>{const s=part3(k,0,.5),x=-37*s;return{h:legB([0,3],lerp(0,4,k),lerp(0,-88,part3(k,.05,1)*.6+k*.4)),t:lerp(2,12,k),F:[0,3],F2:[x,3+7.4*s+5*Math.sin(Math.PI*s)],ft2:-68*s,U:[0,3],z:[7,7,12,13]}}),[['dbn'],['go',-14,-34]],{seq:1,lead:1,tiles:[0,4,8],p2:[['dbe']]}),
/* the hips keep travelling forward the whole time. One full step in world places, seen by a camera that moves along: k 0 to .5 step out and lower, .5 to 1 drive up and bring the back foot through.
   go = where the ground is, so a planted foot moves exactly with the ground marks */
lungeWalk:clip(steps3(24,k=>{const n=42,a=Math.min(1,k*2),b=Math.max(0,k*2-1),s=part3(a,0,.58),u=part3(b,.18,1),d=part3(a,.02,.9),e=part3(b,0,.95),cam=n*k,F=[n*s,3+1.8*Math.sin(Math.PI*s)],F2=[n*u,3+7.4*part3(a,.15,.7)*(1-part3(b,.5,1))+4*Math.sin(Math.PI*u)];
  const her=(x,p,u,q,v)=>(2*x**3-3*x*x+1)*p+(x**3-2*x*x+x)*u+(3*x*x-2*x**3)*q+(x**3-x*x)*v,hx=n*(k<=.5?her(a,0,1.3,.58,.3):her(b,.58,.3,1,.6)),hy=lerp(lerp(48.8,27.2,d),48.8,e);
  return{h:[hx-cam,hy],t:lerp(lerp(2,8,d),2,e),F:[F[0]-cam,F[1]],ft:16*Math.sin(Math.PI*s),F2:[F2[0]-cam,F2[1]],ft2:-68*part3(a,.15,.7)*(1-part3(b,.45,1)),go:-cam,U:[0,3],z:[7,7,12,13]}}),[['ground',21],['dbn'],['go',14,34]],{seq:1,lead:1,tiles:[0,12],p2:[['dbe']]}),
stepup:clip(steps3(12,k=>{const up=part3(k,.02,.5),on=part3(k,.42,.92);return{h:legB([18,19],lerp(12,0,k),lerp(-73,0,k)),t:lerp(12,1,k),F:[18,19],F2:[lerp(-5.5,18,on),lerp(3,28,up)-9*part3(k,.7,1)],ft2:-22*Math.sin(Math.PI*k),U:[0,3],z:[6,6,12,13]}}),[['box',8,36,16],['dbn']],{seq:1,lead:1,tiles:[0,12],p2:[['boxN',-14,14,16],['dbe']]}),
/* leg curls */
curlLying:clip([{h:[0,31],t:99,hd:-14,L:[-76,-84],ft:-86,H:[43,14]},{L:[-76,-180],ft:180}],[['pad',-15,19,1,23],['pad',1,23,29,18],['post',-9,19],['post',22,18],['rod',23,8,46,8],['rod',46,8,46,22],['cam'],['rollB',1]]),
curlSeated:clip([{h:[0,28],t:-14,L:[88,78],ft:70,Hs:[4,-24]},{L:[88,-20],ft:-10}],[...seat(-8,16,21),pad([0,28],-14,2,34),['roll',16,36],['cam'],['rollB',1]]),
nordic:clip(tipB(0,74,0,5,{F:[-22.2,10.8],ft:-97,floor:1,z:[7,7]}),[['pad',-6,1,6,1],['roll',-16,14.5]],{seq:1,tiles:[0,8],note:'Lower as slowly as you can, catch yourself with your hands'}),
ghr:clip(tipB(8,88,0,34,{F:[-22.9,36],ft:-80,z:[7,7]}),[['pad',0,26,10,28],['post',5,27],['roll',-19,42],['pad',-29.5,27,-29.5,39],['rod',-31,0,-31,42]],{seq:1,tiles:[0,8]}),
/* calves */
calfStand:clip(steps3(4,k=>{const f=lerp(18,-36,k);const a=heelB([9,9],f);return{h:[a[0]+1,a[1]+45.9],t:0,F:a,ft:f,Hs:[7,0]}}),[['box',5,19,6],['padS']],{seq:1,tiles:[0,4]}),
calfSeat:clip(steps3(4,k=>{const f=lerp(18,-34,k),p={h:[0,28],t:4,F:heelB([30,9],f),ft:f},K=side({...p,U:[0,0]}).P.k,u=[K[0]/TH,(K[1]-28)/TH];return{...p,H:[K[0]-11*u[0]-12*u[1],K[1]-11*u[1]+12*u[0]]}}),[...seat(-10,8,21),['box',26,42,6],['padT3'],['handle']],{seq:1,tiles:[0,4]}),
calfPress:clip([154,103].map(f=>({h:[0,16],t:-52,F:[32.2,48.5],ft:f,Hs:[8,-22]})),[pad([0,16],-52,-3,36),['post',-14,14],['rod',14,0,70,56],['sledN',45]]),
calfDonkey:clip(steps3(4,k=>{const f=lerp(18,-36,k),a=heelB([9,9],f),hy=a[1]+45.9,t=Math.acos((57.5-hy)/TO)/R;return{h:[a[0]-1,hy],t,hd:78-t,F:a,ft:f,H:[40.5,43]}}),[['box',5,19,6],['pad',25,37.5,44,37.5],['post',35,36],['padHip']],{seq:1,tiles:[0,4]}),
/* flies */
fly:hugB(FLAT,[.98,0,-.065],[.1,-.08,.99],25,[...FLATP,['db']],{p2:[PADB,['db',0,0]]}),
flyIncl:hugB(INCB,[.86,.48,-.065],[.1,.02,.99],25,[...INCP,['db',0,75]],{p2:[PADB,['db',0,0]]}),
crossover:hugB(SPL,[.12,-.12,.95],[.78,-.6,-.16],25,[['cable',-6,86],['handle']],{p2:[['cable',56,86],['handle']]}),
flyLow:hugB({...SPL,t:3,h:[-1,48.2]},[-.05,-.75,.7],[.9,.36,-.2],25,[['cable',-6,30],['handle']],{p2:[['cable',54,30],['handle']]}),
pecdeck:paced(k=>{const w=lerp(0,107,k)*R;return armEW({h:[0,24],t:-6,F:[20,3],z:[9,9],c:1,bend:88},[Math.sin(w),0,Math.cos(w)],[-.1*Math.sin(w),1,.1*Math.cos(w)])},[...seat(-7,12,17),pad([0,24],-6,2,38),['swing',90]],{elbow:0,p2:[...CHAIR,...BACKR,['swing',90]]}),
/* triceps */
pushdownRope:clip([{h:[-1.5,48.7],t:6,F:[0,3],U:[2,106],z:[7,8,10,3]},{U:[2,6],z:[7,8,10,11]}],[['cable',24,108],['rope']],{split:1,p2:[['rope2',0,108]]}),
pushdownBar:clip([{h:[-1.5,48.7],t:6,F:[0,3],U:[2,106],z:[7,8,10,9]},{U:[2,6]}],[['cable',24,108],['bar',4.6]],{split:1,p2:[['fbar',14,0,'front'],['cable0',0,108]]}),
skull:clip([{...FLAT,U:[186,186]},{U:[186,292]}],[...FLATP,['bar',6]]),
ohExtDb:clip([{h:[0,46.8],t:0,F:[8,3],F2:[-10,5],ft2:-20,U:[180,276],z:[7,7,10,3]},{U:[180,192]}],[['dbh']],{p2:[['dbh']]}),
ohExtCable:clip([{h:[0,46.5],t:20,F:[12,3],F2:[-14,5],ft2:-30,U:[162,278],z:[7,7,10,4]},{U:[162,174],z:[7,7,10,9]}],[['cable',-50,25],['rope',1]],{p2:[['rope2',0,25]]}),
kickback:clip([{h:[-6,45],t:68,F:[-15,5],ft:-20,F2:[9,3],ft2:0,H2:[11,30],Hz2:8,pole2:[-1,0,.4],hd:-10,z:[7,8,9.5,10],U:[-72,12]},{U:[-72,-70]}],[['dbn']],{p2:[['db','one',0]]}),
/* curls: the upper arm stays where it is, only the elbow bends */
curlBb:clip([{...STAND,gp:2.5,U:[2,14],z:CURLZ},{U:[2,142]}],[['bar']],{grip:1,p2:[['fbar',34,'plates']]}),
curlEz:clip([{...STAND,gp:2.5,U:[2,14],z:[7,8,10,9]},{U:[2,142]}],[['bar',6]],{grip:1,p2:EZP}),
curlDb:clip([{...STAND,U:[0,8],z:[7,8,10,12]},{U:[0,140]}],[['dbe']],{grip:1,p2:[['db']]}),
curlHammer:clip([{...STAND,F:[4,3],F2:[-4,3],U:[0,5],z:[7,8,10,12]},{U:[0,138]}],[['dbn']],{p2:[['dbe']],note:'Palms face each other'}),
curlCable:clip([{...STAND,gp:2.5,U:[2,14],z:CURLZ},{U:[2,142]}],[['cable',34,4],['bar',4.6]],{grip:1,p2:[['fbar',15],['cableC',0,4]]}),
curlRope:clip([{...STAND,U:[0,10],z:[7,8,10,7]},{U:[0,136]}],[['cable',34,4],['rope',1]],{p2:[['rope2',0,4]],note:'Palms face each other'}),
curlRev:clip([{...STAND,gp:2.5,U:[2,14],z:CURLZ},{U:[2,130]}],[['bar',6]],{grip:-1,p2:[['fbar',26,'plates']],note:'Palms face down'}),
curlIncl:clip([{h:[4,20],t:-43,F:[26,3],U:[0,6],z:[9,10,12,13]},{U:[0,138]}],[pad([4,20],-43,-1,37),['pad',-1,13,14,13],['post',7,12],['post',-15,26],['dbe']],{grip:1,p2:[...CHAIR,...BACKR,['db']]}),
preacher:clip([{h:[-4,25],t:16,F:[14,3],U:[45,52],gp:2.5,z:[9,9,9,9]},{U:[45,165]}],[...seat(-13,4,18),['pad',6,39.2,17,28.2],['post',15,35],['bar',6]],{grip:1,p2:[...CHAIR,['padN',-11,35,11,35],['padN',-11,30,11,30],['fbar',26,'plates']]}),
concentration:clip([{h:[0,24],t:44,F:[18,3],U:[-6,4],H2:[17,33],Hz2:15,pole2:[-.6,.3,1],z:[16,15,10,8]},{U:[-6,132]}],[...seat(-12,8,17),['dbe']],{grip:1,thru:1,p2:[...CHAIR,['db','one']]}),
spider:clip([{h:[-10,42],t:45,F:[-17,7.5],ft:-38,U:[0,8],z:[8,9,10,11],hd:-10},{U:[0,136]}],[pad([-10,42],45,-4,28,9.5),['post',9,40],['dbe']],{grip:1,p2:[['db']]}),
bayesian:clip([{h:[0,48.3],t:10,F:[-8,4],ft:-10,F2:[8,3],ft2:0,U:[-38,-28],H2:[2,47],Hz2:12.5,pole2:[-1,0,.6],z:[7,7,10,11]},{U:[-38,92]}],[['cable1',-46,6,1],['handle1']],{grip:1,behind:1,p2:[['cable1',11,5],['handle1']]}),
wrist:clip([{h:[0,24],t:36,F:[21,3],U:[-17,90],w:45,z:[9,9,9,9]},{w:135}],[...seat(-12,8,17),['bar',6]],{grip:1,note:'Palms up, only the wrists move',p2:[...CHAIR,['fbar',24,'plates']]}),
wristRev:clip([{h:[0,24],t:36,F:[21,3],U:[-17,90],w:45,z:[9,9,9,9]},{w:130}],[...seat(-12,8,17),['bar',6]],{grip:-1,note:'Palms down, only the wrists move',p2:[...CHAIR,['fbar',24,'plates']]}),
});

/* ---------- which clip and which muscles: name|clip|main|also ---------- */
const MAP=`Barbell Bench Press|bench|chest|frontdelts triceps
Incline Barbell Bench Press|benchIncl|chest frontdelts|triceps
Decline Bench Press|benchDecl|chest|triceps frontdelts
Dumbbell Bench Press|benchDb|chest|frontdelts triceps
Incline Dumbbell Press|benchInclDb|chest frontdelts|triceps
Dumbbell Fly|fly|chest|frontdelts
Incline Dumbbell Fly|flyIncl|chest|frontdelts
Cable Crossover|crossover|chest|frontdelts
Low-to-High Cable Fly|flyLow|chest|frontdelts
Pec Deck Machine|pecdeck|chest|frontdelts
Chest Press Machine|pressMach|chest|frontdelts triceps
Smith Machine Bench Press|benchSmith|chest|frontdelts triceps
Push-Up|pushup|chest|frontdelts triceps abs
Chest Dips|dipsChest|chest|triceps frontdelts
Deadlift|deadlift|glutes hamstrings lowback|quads traps upperback lats forearms
Rack Pull|rackpull|lowback glutes traps|hamstrings upperback forearms
Pull-Up|pullup|lats|upperback biceps forearms
Assisted Pull-Up|pullupAsst|lats|upperback biceps forearms
Chin-Up|chinup|lats|biceps upperback forearms
Lat Pulldown|pulldown|lats|upperback biceps
Close-Grip Lat Pulldown|pulldownClose|lats|upperback biceps
Barbell Row|rowBb|upperback lats|reardelts biceps lowback
Pendlay Row|rowPend|upperback lats|reardelts biceps lowback
Dumbbell Row|rowDb|lats upperback|reardelts biceps
T-Bar Row|rowT|upperback lats|reardelts biceps lowback
Seated Cable Row|rowCable|upperback lats|reardelts biceps
Chest-Supported Row|rowChest|upperback|lats reardelts biceps
Machine Row|rowMach|upperback lats|reardelts biceps
Straight-Arm Pulldown|pulldownStraight|lats|triceps
Back Extension|backext|lowback|glutes hamstrings
Inverted Row|rowInv|upperback lats|reardelts biceps
Overhead Press|ohp|frontdelts|sidedelts triceps
Dumbbell Shoulder Press|dbPress|frontdelts|sidedelts triceps
Arnold Press|arnold|frontdelts|sidedelts triceps
Machine Shoulder Press|machPress|frontdelts|sidedelts triceps
Push Press|pushpress|frontdelts|sidedelts triceps quads glutes
Lateral Raise|latRaise|sidedelts|frontdelts traps
Cable Lateral Raise|latRaiseCable|sidedelts|frontdelts traps
Front Raise|frontRaise|frontdelts|sidedelts chest traps
Rear Delt Fly|rearFly|reardelts|upperback
Reverse Pec Deck|rearDeck|reardelts|upperback
Face Pull|facepull|reardelts|upperback traps
Upright Row|upright|sidedelts traps|frontdelts biceps
Barbell Shrug|shrugBb|traps|upperback forearms
Dumbbell Shrug|shrugDb|traps|upperback forearms
Barbell Curl|curlBb|biceps|forearms
EZ-Bar Curl|curlEz|biceps|forearms
Dumbbell Curl|curlDb|biceps|forearms
Hammer Curl|curlHammer|biceps forearms|
Incline Dumbbell Curl|curlIncl|biceps|forearms
Preacher Curl|preacher|biceps|forearms
Concentration Curl|concentration|biceps|forearms
Cable Curl|curlCable|biceps|forearms
Spider Curl|spider|biceps|forearms
Bayesian Cable Curl|bayesian|biceps|forearms
Rope Hammer Curl|curlRope|biceps forearms|
Close-Grip Bench Press|benchClose|triceps|chest frontdelts
Triceps Pushdown (Rope)|pushdownRope|triceps|
Triceps Pushdown (Bar)|pushdownBar|triceps|
Skull Crusher|skull|triceps|
Overhead Dumbbell Extension|ohExtDb|triceps|
Overhead Cable Extension|ohExtCable|triceps|
Triceps Dips|dipsTri|triceps|chest frontdelts
Bench Dips|benchDips|triceps|chest frontdelts
Triceps Kickback|kickback|triceps|
Diamond Push-Up|pushupDiamond|triceps|chest frontdelts abs
Wrist Curl|wrist|forearms|
Reverse Wrist Curl|wristRev|forearms|
Reverse Curl|curlRev|forearms biceps|
Farmer's Carry|carry|forearms traps|abs obliques glutes calves
Dead Hang|deadhang|forearms|lats
Back Squat|squatBack|quads glutes|adductors hamstrings lowback
Front Squat|squatFront|quads|glutes adductors upperback abs
Goblet Squat|squatGoblet|quads glutes|adductors abs
Leg Press|legpress|quads|glutes adductors hamstrings
Hack Squat|hack|quads|glutes adductors
Leg Extension|legext|quads|
Bulgarian Split Squat|bulgarian|quads glutes|adductors hamstrings
Walking Lunge|lungeWalk|quads glutes|adductors hamstrings calves
Reverse Lunge|lungeRev|quads glutes|adductors hamstrings
Step-Up|stepup|quads glutes|hamstrings calves
Smith Machine Squat|squatSmith|quads|glutes adductors hamstrings
Romanian Deadlift|rdl|hamstrings glutes|lowback forearms
Stiff-Leg Deadlift|stiff|hamstrings|glutes lowback forearms
Lying Leg Curl|curlLying|hamstrings|calves
Seated Leg Curl|curlSeated|hamstrings|calves
Good Morning|goodmorning|hamstrings|glutes lowback
Nordic Curl|nordic|hamstrings|glutes calves
Glute-Ham Raise|ghr|hamstrings|glutes calves
Hip Thrust|hipthrust|glutes|hamstrings quads
Glute Bridge|bridge|glutes|hamstrings
Cable Kickback|kickCable|glutes|hamstrings
Hip Abduction Machine|abduct|abductors|glutes
Sumo Deadlift|sumo|glutes quads adductors|hamstrings lowback traps forearms
Cable Pull-Through|pullthrough|glutes|hamstrings lowback
Standing Calf Raise|calfStand|calves|
Seated Calf Raise|calfSeat|calves|
Leg Press Calf Raise|calfPress|calves|
Donkey Calf Raise|calfDonkey|calves|
Plank|plank|abs|obliques frontdelts glutes
Side Plank|sideplank|obliques|abs abductors
Crunch|crunch|abs|obliques
Cable Crunch|crunchCable|abs|obliques
Hanging Leg Raise|legraise|abs hipflexors|obliques forearms
Hanging Knee Raise|kneeraise|abs hipflexors|obliques forearms
Ab Wheel Rollout|abwheel|abs|obliques lats hipflexors
Russian Twist|russian|obliques|abs hipflexors
Sit-Up|situp|abs|hipflexors obliques
Bicycle Crunch|bicycle|abs obliques|hipflexors
Dead Bug|deadbug|abs|obliques hipflexors
Pallof Press|pallof|obliques|abs
Cable Woodchop|woodchop|obliques|abs frontdelts
Mountain Climbers|climber|abs hipflexors|obliques frontdelts quads
Treadmill Run|run|quads hamstrings calves|glutes hipflexors
Incline Walk|incline|glutes calves|hamstrings quads
Stationary Bike|bike|quads|glutes hamstrings calves
Rowing Machine|row|quads upperback lats|glutes hamstrings biceps lowback
Elliptical|elliptical|quads glutes|hamstrings calves
Stair Climber|stairs|quads glutes|hamstrings calves
Jump Rope|rope|calves|quads forearms
Swimming|swim|lats|upperback frontdelts triceps abs glutes
Battle Ropes|battle|frontdelts|forearms abs upperback
Burpees|burpee|quads chest|frontdelts triceps glutes abs calves
Power Clean|clean|glutes hamstrings quads|traps lowback frontdelts forearms calves
Kettlebell Swing|swing|glutes hamstrings|lowback abs forearms
Thruster|thruster|quads glutes frontdelts|triceps sidedelts abs
Snatch|snatch|glutes hamstrings quads|traps frontdelts upperback lowback forearms
Turkish Get-Up|tgu|frontdelts abs|obliques glutes triceps quads
Sled Push|sled|quads glutes|calves hamstrings abs`;
const EX={};MAP.split('\n').forEach(l=>{const[n,c,a,b]=l.split('|');EX[n]={clip:c,main:a.split(' '),also:b?b.split(' '):[]}});
const NAMES={chest:'Chest',frontdelts:'Front shoulders',sidedelts:'Side shoulders',reardelts:'Rear shoulders',traps:'Traps',upperback:'Upper back',lats:'Lats',lowback:'Lower back',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',abs:'Abs',obliques:'Obliques',hipflexors:'Hip flexors',quads:'Quads',adductors:'Inner thighs',abductors:'Outer hips',glutes:'Glutes',hamstrings:'Hamstrings',calves:'Calves'};
const GROUP={Chest:['chest'],Back:['lats','upperback'],Shoulders:['frontdelts','sidedelts','reardelts'],Biceps:['biceps'],Triceps:['triceps'],Forearms:['forearms'],Quads:['quads'],Hamstrings:['hamstrings'],Glutes:['glutes'],Calves:['calves'],Core:['abs','obliques']};
/* your own exercises have no drawing: light up their muscle group instead */
const infoFor=x=>EX[x.name]&&!String(x.id).startsWith('c-')?EX[x.name]:GROUP[x.group]?{clip:null,main:GROUP[x.group],also:[]}:null;

/* ---------- pose solving ---------- */
/* Two bodies on one skeleton. The female figure is the male one scaled by the measured female / male ratio of each width
   for the same height (ANSUR II: 1,986 women, 4,082 men; see docs/research/body-differences.md). Bone lengths are shared, so every
   pose, prop and bar path is too. */
const GIRTH={ua:[[0,.92],[1,.92]],fa:[[0,.92],[1,.95]],nk:[[0,.89],[1,.89]],sh:[[0,1.03],[.35,1.03],[1,1.01]],th:[[0,1.06],[1,1.05]],
  tx:[[-.12,1.1],[.05,1.1],[.32,.99],[.64,1],[.8,.97],[.95,.95],[1.1,.89]],
  toF:[[0,1],[.32,.97],[.55,1.02],[.7,1.14],[.82,1.04],[1,.92]],toB:[[-.1,1.04],[.06,1.04],[.32,.97],[.6,.97],[1,.9]]};
const girth=(k,t,out)=>{if(BODY!=='f')return 1;const g=GIRTH[k==='to'?(out>0?'toF':'toB'):k];if(t<=g[0][0])return g[0][1];
  for(let i=1;i<g.length;i++)if(t<=g[i][0])return lerp(g[i-1][1],g[i][1],(t-g[i-1][0])/(g[i][0]-g[i-1][0]));return g[g.length-1][1]};
function mix(a,b,k){
  if(k<=0)return a;if(k>=1)return b;const o={};
  for(const q in b){const y=b[q],x=a[q]===undefined&&typeof y==='number'?(q==='tl'?TO:0):a[q];
    o[q]=x===undefined?y:Array.isArray(y)?y.map((v,i)=>ANG[q]?x[i]+angd(x[i],v)*k:lerp(x[i],v,k)):q==='ft'||q==='ft2'||q==='r'?x+angd(x,y)*k:lerp(x,y,k)}
  return o;
}
function ik(a,b,l1,l2,s){   // joint between a and b; miss = how far b is out of reach
  const d=Math.max(.01,dist(a,b)),m=Math.max(0,d-l1-l2,Math.abs(l1-l2)-d),e=Math.min(l1+l2-.001,Math.max(Math.abs(l1-l2)+.001,d));
  const u=[(b[0]-a[0])/d,(b[1]-a[1])/d],x=(l1*l1-l2*l2+e*e)/(2*e),y=Math.sqrt(Math.max(0,l1*l1-x*x))*s;
  return{j:[a[0]+u[0]*x-u[1]*y,a[1]+u[1]*x+u[0]*y],e:[a[0]+u[0]*e,a[1]+u[1]*e],m};
}
function arm3(a,b,pole){   // shoulder a, wrist b, all [forward, up, out]: the elbow is on the pole's side of the line between them
  const v=V(b,(x,i)=>x-a[i]),d=Math.max(.01,len(v)),u=V(v,x=>x/d),e=Math.min(UA+FA-.001,Math.max(UA-FA+.001,d)),x=(UA*UA-FA*FA+e*e)/(2*e),y=Math.sqrt(Math.max(0,UA*UA-x*x));
  const k=dot(pole,u),q=V(pole,(n,i)=>n-k*u[i]),l=len(q)||1,E=V(a,(n,i)=>n+u[i]*x+q[i]/l*y),W=V(a,(n,i)=>n+u[i]*e),up1=V(E,(n,i)=>(n-a[i])/UA),fo=V(W,(n,i)=>(n-E[i])/FA);
  return{e:[E[0],E[1]],w:[W[0],W[1]],ez:E[2],wz:W[2],d3:up1,f3:fo,bend:Math.acos(Math.max(-1,Math.min(1,dot(up1,fo))))/R,m:Math.max(0,d-UA-FA)}}
function side(p){
  if(p.gr){   // walking and running: drop the body until the lowest foot is on the ground (gs = slope)
    const o=side({...p,gr:0}),d=Math.min(...[o.P.a,o.P.t,o.Q.a,o.Q.t].map(q=>q[1]-(p.gs||0)*q[0]))-3;return side({...p,gr:0,h:[p.h[0],p.h[1]-d]})}
  const u=up(p.t),f=fw(p.t),h=p.h&&!p.s?p.h:add(p.s,u,-TO),s=p.s||add(h,u,TO),sh=p.sh||[0,0],sj=add(add(s,f,sh[0]),u,sh[1]),o={h,s,sj,u,f,r:p.r,go:p.go,c:p.c||0,m:0};
  const arm=(H,Hs,U,Hz,pole)=>{
    if(Hz!==undefined){const S=[...sj,JOINT[BODY][0]+(p.sw||0)];let W=[...H,Hz];if(p.bend!==undefined&&H===p.H){const v=V(W,(x,i)=>x-S[i]),m=Math.sqrt(UA*UA+FA*FA+2*UA*FA*Math.cos(p.bend*R))/len(v);W=V(v,(x,i)=>S[i]+x*m)}
      const q=arm3(S,W,pole);o.m=Math.max(o.m,q.m);return q}
    if(U){const e=add(sj,dir(U[0]),UA);return{e,w:add(e,dir(U[1]),FA)}}
    const q=ik(sj,Hs?[s[0]+f[0]*Hs[0]+u[0]*Hs[1],s[1]+f[1]*Hs[0]+u[1]*Hs[1]]:H,UA,FA,p.eb||-1);o.m=Math.max(o.m,q.m);return{e:q.j,w:q.e}};
  const leg=(F,L)=>{if(L){const k=add(h,dir(L[0]),TH);return{k,a:add(k,dir(L[1]),SH)}}const q=ik(h,F,TH*(p.lk||1),SH*(p.lk||1),1);o.m=Math.max(o.m,q.m);return{k:q.j,a:q.e}};
  o.A=arm(p.H,p.Hs,p.U,p.Hz,p.pole);o.B=p.H2||p.U2?arm(p.H2,null,p.U2,p.Hz2,p.pole2):o.A;
  o.P=leg(p.F,p.L);o.Q=p.F2||p.L2?leg(p.F2,p.L2):o.P;
  for(const q of[o.A,o.B]){if(q.f3){q.g=add(q.w,q.f3,p.gp||0);q.gz=q.wz+q.f3[2]*(p.gp||0);continue}const l=dist(q.e,q.w)||1;q.g=p.gp?add(q.w,[(q.w[0]-q.e[0])/l,(q.w[1]-q.e[1])/l],p.gp):add(q.w,p.w===undefined?[0,0]:dir(p.w),p.w===undefined?0:6)}   // gp: the bar sits in the palm, not at the wrist
  const toe=(a,t)=>add(a,[Math.cos((t||0)*R),Math.sin((t||0)*R)],8);
  o.P.t=toe(o.P.a,p.ft);o.Q.lace=p.lace2;o.Q.t=toe(o.Q.a,p.ft2===undefined&&o.Q===o.P?p.ft:p.ft2);
  const hu=up(p.t+(p.hd||0));o.nk=add(s,hu,5);o.hd=add(s,hu,11.5);o.hf=fw(p.t+(p.hd||0));return o;
}
function frontal(p){
  const t=p.t||0,u=up(t),r=[u[1],-u[0]],tl=p.tl||TO,s=add(p.h,u,tl),at=(q,x,y=0)=>[q[0]+r[0]*x+u[0]*y,q[1]+r[1]*x+u[1]*y],mir=q=>p.free?q:[2*p.h[0]-q[0],q[1]];
  const sr=p.sr||0,o={h:p.h,s,u,r,tl,hd:at(s,0,11.5),nk:at(s,0,4),m:0};
  const mk=(sg,E,H,K,F)=>{const S=at(s,(JOINT[BODY][0]+(p.sw||0))*sg,sr-1),I=at(p.h,JOINT[BODY][1]*sg);
    o.m=Math.max(o.m,dist(S,E)-UA-1.5,dist(E,H)-FA-1.5,dist(I,K)-TH-1.5,dist(K,F)-SH-1.5);return{S,E,H,g:H,I,K,F}};
  o.A=mk(1,p.E,p.H,p.K,p.F);o.B=mk(-1,p.E2||mir(p.E),p.H2||mir(p.H),p.K2||mir(p.K),p.F2||mir(p.F));return o;
}
/* second angle: the same side pose seen from the front or back. Heights come from the side view, widths from z:[knee, foot, elbow, hand] */
function mate(p,view){
  const q=side(p),z=p.z||[8,8,11,11],y=a=>[0,a[1]],o={h:y(q.h),s:y(q.s),u:[0,1],r:[1,0],tl:Math.max(6,q.s[1]-q.h[1]),hd:y(q.hd),nk:y(q.nk),m:0,lean:p.t,over:view==='front'&&q.P.k[0]-q.h[0]>8};
  const wide=A=>A.f3?[A.ez,A.wz,A.gz]:[z[2],z[3],z[3]],W=JOINT[BODY][0]+(p.sw||0);
  if(view==='chest'||view==='spine'){   // square on to the chest or the back, however the body leans
    const y0=p.y0||40,on=a=>(a[0]-q.h[0])*q.u[0]+(a[1]-q.h[1])*q.u[1]+y0,Y=a=>[0,on(a)],mk=(sg,A,P)=>{const w=wide(A);return{S:[W*sg,on(q.sj)-1],E:[w[0]*sg,on(A.e)],H:[w[1]*sg,on(A.w)],g:[w[2]*sg,on(A.g)],I:[JOINT[BODY][1]*sg,y0],K:[z[0]*sg,on(P.k)],F:[z[1]*sg,on(P.a)]}};
    const k=(q.P.k[0]-q.h[0])*q.f[0]+(q.P.k[1]-q.h[1])*q.f[1];return{...o,h:[0,y0],s:Y(q.s),tl:TO,hd:Y(q.hd),nk:Y(q.nk),lean:0,over:view==='chest'&&k>8,A:mk(1,q.A,q.P),B:mk(-1,q.B,q.Q)}}
  const mk=(sg,A,P)=>({S:[W*sg,q.sj[1]-1],E:[wide(A)[0]*sg,A.e[1]],H:[wide(A)[1]*sg,A.f3?A.w[1]:A.g[1]],g:[wide(A)[2]*sg,A.g[1]],I:[JOINT[BODY][1]*sg,q.h[1]],K:[z[0]*sg,P.k[1]],F:[z[1]*sg,P.a[1]],toe:p.ft>-50?Math.min(0,P.t[1]-P.a[1]):0});   // toe: heels lifted, toes down
  const k=Math.min(1,Math.max(0,(q.A.w[1]-q.P.k[1])/((q.h[1]-q.P.k[1])||1)));o.rear=q.A.w[0]<lerp(q.P.k[0],q.h[0],k)-2;   // hands have passed behind the thighs
  o.A=mk(1,q.A,q.P);o.B=mk(-1,q.B,q.Q);o.A.pf=(q.A.e[1]-q.A.w[1])/FA;o.hidden=q.A.w[0]<q.h[0]+2;o.B.pf=q.B.f3?0:(q.B.e[1]-q.B.w[1])/FA;return o;   // pf: how squarely a palm-up hand shows its fingers to someone in front
}
/* a curve through every key pose instead of straight lines between them, so no joint changes speed with a jolt.
   Slopes are the monotone kind (Fritsch-Carlson): it never overshoots a key pose. */
function smooth(c,at,q){
  const f=c.f,n=f.length;let i=0;while(i<n-2&&q>=at[i+1])i++;
  const dx=j=>at[j+1]-at[j],k=(q-at[i])/dx(i);if(k<=0)return f[i];if(k>=1)return f[i+1];
  const run=v=>{const d=j=>(v[j+1]-v[j])/dx(j),s=j=>{if(j===0)return d(0);if(j===n-1)return d(n-2);const a=d(j-1),b=d(j);if(a*b<=0)return 0;const w=2*dx(j)+dx(j-1),z=dx(j)+2*dx(j-1);return(w+z)/(w/a+z/b)};
    const h=dx(i),k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*v[i]+(k3-2*k2+k)*h*s(i)+(3*k2-2*k3)*v[i+1]+(k3-k2)*h*s(i+1)};
  const o=mix(f[i],f[i+1],k),turn=v=>{for(let j=1;j<n;j++)v[j]=v[j-1]+angd(v[j-1],v[j]);return v};
  for(const y in f[i+1]){const v=f.map(p=>p[y]);if(v.some(x=>x===undefined))continue;
    if(v.every(x=>typeof x==='number'))o[y]=run(y==='ft'||y==='ft2'||y==='r'?turn(v):v);
    else if(v.every(x=>Array.isArray(x)&&x.length===v[0].length&&x.every(z=>typeof z==='number')))o[y]=v[0].map((_,j)=>run(ANG[y]?turn(v.map(x=>x[j])):v.map(x=>x[j])))}
  if(c.steady){   // vertical pulls: the elbow bend sets the pace. Move the body (hanging) or the bar (pulldown) to match it
    const b=run(f.map(p=>{const a=side(p);return Math.acos(Math.min(1,dist(a.sj,p.H)/(UA+FA)))})),{sj}=side(o),d=(UA+FA)*Math.cos(b),dy=sj[1]+Math.sqrt(Math.max(0,d*d-(o.H[0]-sj[0])**2))-o.H[1];
    if(o.s)o.s=[o.s[0],o.s[1]-dy];else o.H=[o.H[0],o.H[1]+dy]}
  return o;
}
function along(c,p,k){   // pose at k (0..1) of the way through key poses p, paced by c.at when the clip has it
  const at=c.at||c.f.map((_,i)=>i),q=lerp(at[p[0]],at[p[p.length-1]],k);
  if(c.seq&&c.f.length>2&&!c.lin)return smooth(c,at,q);
  for(let i=0;i<p.length-1;i++){const a=at[p[i]],b=at[p[i+1]];if((q-a)*(q-b)<=0)return mix(c.f[p[i]],c.f[p[i+1]],(q-a)/(b-a))}
  return c.f[p[p.length-1]];
}
function timeline(c,x){   // x in 0..1 over one full cycle; eased, with a short hold on every key pose
  const n=c.f.length;if(n<2)return c.f[0];
  if(c.seq){const q=1-Math.abs(1-2*(x%1)),k=Math.min(1,Math.max(0,(q-.06)/.88)),v=k*k*(3-2*k);return along(c,c.f.map((_,i)=>i),v)}
  const seg=c.loop?n:2*(n-1),v=(x%1)*seg,i=Math.floor(v),k=v-i,a=c.loop?i:i<n?i:seg-i,b=c.loop?(i+1)%n:i+1<n?i+1:seg-i-1;
  const smooth=c.flow,q=smooth?k:Math.min(1,Math.max(0,(k-.1)/.8));
  return mix(c.f[a],c.f[b],smooth?q:q*q*(3-2*q));
}
const solve=(c,p)=>c.v==='side'?side(p):frontal(p);
const period=c=>c.f.length<2?0:c.flow||(c.seq?3400:c.loop?c.f.length*1100:c.f.length===2?3000:(c.f.length-1)*1900);

/* ---------- drawing ---------- */
const COL={ink:'#141226',lt:'#5c96d8',lt2:'#4278be',dk:'#305896',dk2:'#24447c',body:'#4278be',vis:'#d9b13b',main:'#ff4d4d',also:'#ffb347',steel:'#8e96a8',steelD:'#4b5263',pad:'#4d566a',padL:'#6b7690',idle:'#39435a',rest:'#4c84c6'};
const n1=v=>Math.round(v*10)/10;
const L=(a,b,w,c,x='')=>`<path d="M${n1(a[0])} ${n1(-a[1])}L${n1(b[0])} ${n1(-b[1])}" stroke="${c}" stroke-width="${w}"${x}/>`;
const O=(p,r,c,x='')=>`<circle cx="${n1(p[0])}" cy="${n1(-p[1])}" r="${r}" fill="${c}"${x}/>`;
const chain=(pts,ws,cs)=>pts.slice(1).map((q,i)=>L(pts[i],q,ws[i]+2.4,COL.ink)).join('')+pts.slice(1).map((q,i)=>L(pts[i],q,ws[i],cs[i])).join('');
const ball=(p,r,c)=>O(p,r+1.2,COL.ink)+O(p,r,c);
/* Body parts and muscles are outlines hung on a bone: [how far along it, front edge, back edge] in rig units
   (front/back views: outer edge, inner edge). Past either end the first number still counts in standing-size units. */
const SHAPE={
 side:{th:[[-.12,3.4,-4],[.06,5,-5.4],[.3,5.7,-5.5],[.6,4.8,-4.5],[.85,3.7,-3.4],[1,3.7,-3.1],[1.1,2.6,-2.4]],sh:[[-.1,2.6,-2.5],[.03,3.5,-3.2],[.16,3.1,-4.5],[.32,2.8,-5.3],[.5,2.5,-4.3],[.72,2.1,-2.6],[.92,2,-2.2],[1.06,2,-2.2]],
  ua:[[-.2,1.8,-2],[-.08,3.6,-3.6],[.1,4.3,-4],[.28,3.5,-3.5],[.5,3.6,-3.5],[.78,2.7,-2.8],[1,2.4,-2.6],[1.1,1.6,-1.8]],fa:[[-.12,1.8,-1.9],[.03,2.6,-2.6],[.2,3.2,-2.8],[.45,2.6,-2.3],[.75,1.8,-1.7],[1.04,1.6,-1.6]],
  to:[[-.2,2.6,-3.4],[-.1,4.6,-6.8],[.03,5.2,-7.6],[.16,5.1,-6.2],[.3,4.9,-4.5],[.46,5.3,-4.5],[.62,6.3,-5.6],[.78,7.2,-6.6],[.92,6,-6.4],[1.03,3.6,-4.8],[1.12,2.6,-3.2]]},
 front:{th:[[-.12,3.6,-3],[.04,5.6,-4.4],[.3,5.8,-4.8],[.6,4.7,-4.2],[.85,3.6,-3.5],[1,3.5,-3.3],[1.1,2.4,-2.2]],sh:[[-.1,2.4,-2.3],[.03,3.4,-3.2],[.18,4.4,-3.9],[.32,4.5,-4.2],[.5,3.5,-3.4],[.75,2.1,-2.1],[.94,2,-2],[1.06,1.7,-1.7]],
  ua:[[-.2,1.8,-1.6],[-.08,3.6,-3],[.1,4.2,-3.4],[.28,3.5,-3.3],[.5,3.5,-3.4],[.78,2.6,-2.7],[1,2.4,-2.5],[1.1,1.6,-1.7]],fa:[[-.12,1.8,-1.8],[.03,2.6,-2.5],[.2,3.2,-2.8],[.45,2.6,-2.3],[.75,1.8,-1.7],[1.04,1.6,-1.6]],
  tx:[[-.2,4,-4],[-.12,8.6,-8.6],[.02,9,-9],[.16,8.2,-8.2],[.32,7.6,-7.6],[.46,8,-8],[.64,9.2,-9.2],[.8,10.4,-10.4],[.94,10,-10],[1.02,7.4,-7.4],[1.08,4,-4],[1.16,2.9,-2.9]]}};
SHAPE.back=SHAPE.front;
const MUS={
 side:{chest:['to',[.6,5.3,.8],[.7,6.4,.6],[.8,6.4,.8],[.9,5,1.8]],abs:['to',[.1,4.5,2.4],[.3,4.2,2.2],[.54,5,2.8]],obliques:['to',[.16,1.5,-1.2],[.34,1.4,-1.4],[.5,1.9,-.6]],lats:['to',[.38,-1.8,-3.6],[.52,-.7,-4.3],[.66,-.1,-5],[.75,-1.4,-5.4]],
  lowback:['to',[.14,-2.6,-5],[.24,-2.2,-4.3],[.35,-2.3,-3.8]],upperback:['to',[.79,-2,-5.9],[.86,-1.6,-5.9],[.93,-2,-5.5]],traps:['to',[.97,-1.4,-4.9],[1.05,-1,-3.7],[1.16,-1.2,-2.5]],abductors:['to',[.03,1.4,-2],[.12,1.8,-2.6],[.19,.4,-1.8]],
  glutes:['to',[-.17,-1.2,-3.8],[-.07,-.4,-6.5],[.04,-.3,-6.9],[.15,-1.8,-5.4]],hipflexors:['th',[-.04,3.6,1],[.05,4.3,1.6],[.14,4.6,3]],
  quads:['th',[.1,4.5,2.3],[.3,5.1,1.9],[.6,4.3,1.4],[.88,2.9,1.1]],hamstrings:['th',[.16,-2,-4.8],[.4,-1.9,-4.8],[.68,-1.4,-3.8],[.92,-1.2,-2.6]],adductors:['th',[.06,1.4,-1.1],[.24,1.4,-1.5],[.46,1.1,-1.4],[.7,.6,-.8]],calves:['sh',[.06,-.8,-3.2],[.18,-.4,-4.1],[.34,-.4,-4.6],[.5,-.8,-3.5],[.62,-1.1,-2.5]],
  frontdelts:['ua',[-.1,2.9,1.1],[.06,3.6,1.3],[.24,2.6,1.7]],sidedelts:['ua',[-.12,.8,-1],[.06,1,-1.2],[.26,.4,-.5]],reardelts:['ua',[-.12,-1.1,-3.1],[.07,-1.3,-3.7],[.3,-1,-3]],
  biceps:['ua',[.3,2.8,.5],[.5,3,.4],[.8,2,.4]],triceps:['ua',[.27,-.4,-2.8],[.5,-.3,-2.9],[.82,-.4,-2.1]],forearms:['fa',[.05,2,-1.9],[.2,2.6,-2.2],[.45,2,-1.7],[.66,1.3,-1.2]]},
 front:{chest:['tx',[.6,5.8,.5],[.7,8,.5],[.82,8,.5],[.91,6,.7]],abs:['tx',[.04,1.5,.4],[.2,2.9,.4],[.55,2.9,.4]],obliques:['tx',[.1,6.4,3.7],[.3,6.3,3.7],[.54,7.3,3.8]],hipflexors:['tx',[-.08,4,2],[.05,6,3]],traps:['tx',[.97,6.4,1.6],[1.04,4,1.8],[1.14,2.2,1.4]],
  lats:['tx',[.44,7.8,6.9],[.58,8.8,7.5],[.7,9.8,8.4],[.78,10,9]],
  quads:['th',[.08,4.3,-.1],[.32,4.7,-.5],[.65,3.4,-1.5],[.9,2.3,-2]],adductors:['th',[.02,-.7,-3.9],[.25,-1.1,-4.4],[.56,-1.8,-3.9]],abductors:['tx',[-.1,8,6.6],[.04,8.2,6.8],[.14,7.2,6]],calves:['sh',[.08,3,1.7],[.24,3.8,2],[.48,2.8,1.8]],
  frontdelts:['ua',[-.1,.9,-2],[.08,1.3,-2.6],[.26,.4,-1.8]],sidedelts:['ua',[-.1,2.9,1.5],[.08,3.5,1.9],[.28,2.7,1.4]],biceps:['ua',[.3,2,-2.2],[.5,2.2,-2.5],[.8,1.5,-1.7]],forearms:['fa',[.05,2,-1.9],[.2,2.6,-2.2],[.45,2,-1.7],[.66,1.3,-1.2]]},
 back:{traps:['tx',[.9,2.2,.5],[.98,6.6,.5],[1.06,3.2,.5],[1.14,2.1,.5]],upperback:['tx',[.62,1.1,.5],[.74,3,.5],[.86,6,.5],[.92,5,1.6]],lats:['tx',[.3,5.2,4.1],[.42,6.4,3.8],[.58,7.7,3],[.72,8.6,4],[.8,8.2,6.6]],lowback:['tx',[.15,3.3,.6],[.27,3.7,.6],[.42,3.1,.6],[.58,1.7,.6]],
  glutes:['tx',[-.17,5.6,1],[-.08,7.6,.5],[.03,7.6,.5],[.13,5.4,.6]],abductors:['tx',[.1,7.4,6],[.18,6.7,4],[.24,5.8,4.4]],hamstrings:['th',[.2,4.4,-1.5],[.45,4.1,-2.3],[.7,2.9,-2.8],[.9,2.1,-2.1]],adductors:['th',[.05,-1.4,-4],[.22,-2,-4.6],[.42,-2.8,-4.5],[.62,-3.3,-4.1]],calves:['sh',[.06,2.6,-2.4],[.2,3.6,-3.2],[.34,3.6,-3.4],[.52,2.3,-2.3]],
  reardelts:['ua',[-.1,.9,-2],[.08,1.3,-2.6],[.26,.4,-1.8]],sidedelts:['ua',[-.1,2.9,1.5],[.08,3.5,1.9],[.28,2.7,1.4]],triceps:['ua',[.3,2.2,-2.3],[.52,2.3,-2.4],[.82,1.5,-1.6]],forearms:['fa',[.05,2,-1.9],[.2,2.6,-2.2],[.45,2,-1.7],[.66,1.3,-1.2]]}};
const STD={th:TH,sh:SH,ua:UA,fa:FA,to:TO,tx:TO};
const curve=p=>{const n=p.length,g=i=>p[(i+n)%n];let d=`M${n1(p[0][0])} ${n1(-p[0][1])}`;for(let i=0;i<n;i++){const[a,b,c,e]=[g(i-1),g(i),g(i+1),g(i+2)];d+=`C${n1(b[0]+(c[0]-a[0])/6)} ${n1(-b[1]-(c[1]-a[1])/6)} ${n1(c[0]-(e[0]-b[0])/6)} ${n1(-c[1]+(e[1]-b[1])/6)} ${n1(c[0])} ${n1(-c[1])}`}return d+'Z'};
/* seg: {bone:[from, to], sg: which side is outward, c: upper-back arch} */
function part(k,rows,seg,min=0){   // min: a muscle on an arm that points towards you keeps this much length, so it can still be seen
  const[a,b]=seg[k],d=[b[0]-a[0],b[1]-a[1]],l0=Math.hypot(...d)||.01,e=d.map(v=>v/l0),l=Math.max(l0,min),m=k==='to'?-1:k==='tx'?-(seg.sg||1):seg.sg||1,n=[-e[1]*m,e[0]*m],arch=t=>k==='to'&&seg.c?seg.c*Math.sin(Math.PI*Math.min(1,Math.max(0,t-.1))):0;
  const at=(t,o)=>{const q=(t<0?t*STD[k]:t>1?l+(t-1)*STD[k]:t*l),w=o*girth(seg.nk?'nk':k,t,o)+arch(t);return[a[0]+e[0]*q+n[0]*w,a[1]+e[1]*q+n[1]*w]};
  return curve([...rows.map(x=>at(x[0],x[1])),...rows.slice().reverse().map(x=>at(x[0],x[2]))]);
}
/* info.lv = {muscle: 0..3} colours by how hard a muscle works right now; without it, main and also-working colours */
const HEAT=[[57,67,90],[255,238,178],[255,168,38],[255,45,45]];
const heat=l=>{const i=Math.min(2,Math.floor(l)),k=l-i;return`rgb(${HEAT[i].map((v,j)=>Math.round(lerp(v,HEAT[i+1][j],k))).join(' ')})`};
/* thru: a second, faint pass over arms and weights, so a covered muscle still shows. Where nothing covers it the colour is unchanged. */
const THRU=.55;
function muscles(v,info,seg,only,thru){   // resting muscles are a quiet shade of the body, working ones are filled and outlined
  let rest='',work='';
  for(const m in MUS[v]){const[k,...rows]=MUS[v][m];if(!seg[k]||!only.includes(k))continue;
    const d=part(k,rows,seg,k==='ua'&&seg.three?/delts/.test(m)?21:9.5:k==='th'&&seg.lead?15:0),l=info&&info.lv?info.lv[m]||0:0,c=!info?0:info.lv?l>.05&&heat(Math.max(1,l)):info.main.includes(m)?COL.main:info.also.includes(m)?COL.also:0;
    const pu=info&&info.pump?info.pump[m]||0:0;if(c&&pu>.01){   // muscle map only: a tightening muscle swells and glows, colour still means effort
      const z=`style="transform-box:fill-box;transform-origin:center;transform:scale(${(1+.16*pu).toFixed(3)},${(1+.05*pu).toFixed(3)})"`;
      work+=`<path d="${d}" ${z} fill="${c}" stroke="${c}" stroke-width="${(5*pu).toFixed(2)}" opacity=".38"/><path d="${d}" ${z} fill="${c}" stroke="${COL.ink}" stroke-width=".7"/>`;continue}
    if(c)work+=`<path d="${d}" fill="${c}" stroke="${COL.ink}" stroke-width=".7"${thru||info.lv&&l<1?` opacity="${(info.lv?Math.min(1,l):1)*(thru?THRU:1)}"`:''}/>`;if(!c||(info.lv&&l<1))rest+=`<path d="${d}" fill="${COL.rest}"/>`}
  return thru?work:rest+work;
}
const dumb=(g,a,k=1)=>{const d=dir(a),p=add(g,d,5*k),q=add(g,d,-5*k);return L(p,q,2,COL.steel)+[p,q].map(z=>{const n=[-d[1],d[0]];return L(add(z,n,3*k),add(z,n,-3*k),5.4,COL.ink)+L(add(z,n,3*k),add(z,n,-3*k),3.4,COL.steel)}).join('')};
const plate=(p,r)=>ball(p,r,COL.steelD)+O(p,r*.62,'none',` stroke="${COL.steel}" stroke-width="1"`)+O(p,1.8,COL.steel);
const padL=(a,b,w=6)=>L(a,b,w+2,COL.ink)+L(a,b,w,COL.pad)+L(a,b,w*.35,COL.padL);
const fbar=(a,b,y)=>L([-a,y],[a,y],2.4,COL.steel)+(b?[-1,1].map(q=>L([q*(a-7),y+9],[q*(a-7),y-9],6,COL.ink)+L([q*(a-7),y+9],[q*(a-7),y-9],4,COL.steelD)).join(''):'');
function props(c,o,z){   // z: 0 behind the figure, 1 in front of the body and behind the near arm
  const v=c.v,sd=v==='side',A=o.A,B=o.B,g=A.g,g2=B.g,two=q=>sd?[q(g)]:[q(g),q(g2)];let s='';
  const st=(a,b,w=2.2)=>L(a,b,w,COL.steelD),cab=(p,q)=>`${st([q[0],0],[q[0],Math.max(q[1]+4,12)],3)}${L(p,q,1,'#c3cadb')}${ball(q,2.4,COL.steel)}`;
  for(const p of c.p){const[k,a,b,d,e]=p;
    if(z===3){   // in front of the arms: the pec deck pads, on the side the forearms push
      if(k==='swing')s+=[A,B].map((q,i)=>{const x=q.E[0]*(1-.55*Math.min(1,Math.max(0,(20-Math.abs(q.E[0]))/15)));return padL([x,q.E[1]+2],[x,q.E[1]+12],3.4)}).join('');
    }else if(z===2){   // held between the legs, seen from behind
      if(k==='kb2')s+=O([0,g[1]-1],3.2,'none',` stroke="${COL.steel}" stroke-width="1.8"`)+ball([0,g[1]-(o.rear?2:7)],5,COL.steelD);
      else if(k==='cableB')s+=L([0,g[1]-3],[a,b],1,'#c3cadb')+ball([0,g[1]-3],1.8,'#c9a46a')+ball([a,b],2.4,COL.steel);
    }else if(z===0){
      if(k==='pad')s+=padL([a,b],[d,e]);
      else if(k==='padb')s+=padL([a,b],[d,e],15);
      else if(k==='post')s+=st([a,0],[a,b],3);
      else if(k==='rod')s+=st([a,b],[d,e],2.6);
      else if(k==='box')s+=`<rect x="${a}" y="${-d}" width="${b-a}" height="${d}" rx="1" fill="${COL.pad}" stroke="${COL.ink}" stroke-width="1.2"/>`;
      else if(k==='roll')s+=ball([a,b],3.4,COL.padL);
      else if(k==='ground'){for(let i=-4;i<5;i++){const x=((o.go||0)%a)+i*a;s+=L([x,-.6],[x-2.5,-3],1,COL.steelD)}}   // marks on the floor, a apart, moving with the ground
      else if(k==='go')s+=`<path d="M${a} 4.4H${b}M${b+(b>a?-3:3)} 2.2L${b} 4.4L${b+(b>a?-3:3)} 6.6" fill="none" stroke="${COL.steel}" stroke-width="1.4"/>`;   // which way you step
      else if(k==='tbarB')s+=L([0,o.h[1]-16],[0,g[1]+9],2.6,COL.steelD);
      else if(k==='handleB')s+=two(q=>ball(q,2.6,COL.steel)).join('');   // handles on the far side of the body
      else if(k==='deck')s+=st([a,0],[a,b],3)+st([a,b],[0,b],3)+two(q=>st([0,b],[q[0],b],2.6)+st([q[0],b],q,2.6)).join('');   // machine arms from a pivot over the head
      else if(k==='kneeS'){const q=o.P.k;s+=st([a,q[1]-8],[q[0]-18,q[1]-8],2.6)+padL([q[0]-19,q[1]-5.6],[q[0]+4,q[1]-5.6],4)+ball([a,q[1]-8],2.6,COL.steel)}   // knee pad on a rail: rises and falls with the knees
      else if(k==='bar0')s+=ball([a,b],2,COL.steel);
      else if(k==='cable')s+=sd?cab(g,[a,b]):cab(g,[a,b])+cab(g2,[-a,b]);
      else if(k==='cable1'&&!d)s+=cab(g,[a,b]);
      else if(k==='cable0')s+=L([(g[0]+g2[0])/2,(g[1]+g2[1])/2],[a,b],1,'#c3cadb')+ball([a,b],2.4,COL.steel);
      else if(k==='cableA')s+=L(g,[a,b],1,'#c3cadb')+ball([a,b],2.4,COL.steel);
      else if(k==='handle1'&&c.behind&&o.hidden)s+=ball(g,2.6,COL.steel);   // still behind the body
      else if(k==='cam')s+=ball(o.P.k,6.4,COL.steelD);   // the machine's pivot, level with the knee
      else if(k==='sledN'){const n=dir(180-a),v=[-n[1],n[0]],m=add(o.P.t,n,3.4);s+=st(m,add(m,n,14),4)+padL(add(m,v,15),add(m,v,-2.5),3)}   // leg press plate: stays square to its rail and moves with the balls of the feet
      else if(k==='swing')s+=[A,B].slice(0,sd?1:2).map((q,i)=>{const z=sd?o.sj[0]:(i?-9:9),x=sd?q.e[0]+3.5:q.E[0],y=sd?q.e[1]:q.E[1];return st([z,a],[x,a],2.6)+st([x,a],[x,y+12],2.6)+ball([z,a],2.2,COL.steel)+(sd?padL([x,y+1],[x,y+12],8):'')}).join('');   // pec deck: a pad for each forearm, hanging from a pivot above the shoulder
      else if(k==='rope2'&&v==='back'){const m=[0,(g[1]+g2[1])/2+(b>g[1]?7:-7)];s+=L(m,[a,b],1,'#c3cadb')+ball([a,b],2.4,COL.steel)+[g,g2].map(q=>L(m,add(q,[0,b>g[1]?-5:5]),2.4,'#c9a46a')).join('')}
      else if(k==='cableF')s+=cab(o.P.a,[a,b]);
      else if(k==='dbB')s+=(a==='one'?[g]:two(q=>q)).map(q=>dumb(q,b,1.2)).join('');   // dumbbells on the far side of the body
      else if(k==='lever')s+=(d?st([d,0],[d,b],3)+st([d,b],[a,b],3):st([a,0],[a,b],3))+st([a,b],g,2.6)+ball([a,b],2,COL.steel);
      else if(k==='tbar'){const d1=[g[0]-a,g[1]-b],l=Math.hypot(...d1),q=add(g,[d1[0]/l,d1[1]/l],9);s+=st([a,b],q,2.6)+plate(q,7)}
      else if(k==='plate'){const f=o.P,d1=[f.t[0]-f.a[0],f.t[1]-f.a[1]],n=[d1[1]/8,-d1[0]/8],m=add(f.t,n,6),v=c.v==='side'&&c.f[0].ft===135?d1.map(x=>x/8):[-.707,.707];s+=st(m,add(m,v,-26))+padL(add(m,v,8),add(m,v,-15),3)}
      else if(k==='padH')s+=`<rect x="-14" y="${n1(-o.s[1]-9)}" width="28" height="${n1(o.s[1]-o.h[1]+8)}" rx="4" fill="${COL.pad}" stroke="${COL.ink}" stroke-width="1.2"/>`;
      else if(k==='padT')s+=padL(add(add(o.h,o.f,-8),o.u,-2),add(add(o.h,o.f,-8),o.u,34));
      else if(k==='padH')s+=padL([o.h[0]-6,o.h[1]-7],[o.h[0]+6,o.h[1]-7],3.4);
      else if(k==='belt')s+=padL([-34,-2.6-a*.35],[34,-2.6+a*.35],3)+st([34,-2],[40,58])+st([40,58],[30,60],3);
      else if(k==='crank')s+=O([a,b],10,'none',` stroke="${COL.steelD}" stroke-width="2"`)+st(o.P.a,o.Q.a,2);
      else if(k==='ell')s+=[B,A].map((q,i)=>st(add(i?o.P.a:o.Q.a,[-10,-4.5]),add(i?o.P.a:o.Q.a,[14,-4.5]),3)+st(q.g,[a,b],2.4)).join('')+st([a,0],[a,b],3)+ball([a,b],3,COL.steel);
      else if(k==='stairs')s+=[[-12,2],[3,9],[18,16]].map(q=>`<rect x="${q[0]-4}" y="${-q[1]}" width="${34-q[0]}" height="${q[1]}" fill="${COL.pad}" stroke="${COL.ink}"/>`).join('');
      else if(k==='water')s+=`<path d="M-62 ${-a}q6 -4 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0" fill="none" stroke="#5ec8f2" stroke-width="1.6" opacity=".7"/>`;
      else if(k==='jrope'){const e=add([o.h[0],50],dir(o.r),51),m=[(g[0]+e[0])/2,(g[1]+e[1])/2],q=[(e[1]-g[1])*.35,(g[0]-e[0])*.35];s+=`<path d="M${n1(g[0])} ${n1(-g[1])}C${n1(m[0]+q[0])} ${n1(-m[1]-q[1])} ${n1(e[0]+q[0])} ${n1(-e[1]-q[1])} ${n1(e[0])} ${n1(-e[1])}S${n1(m[0]-q[0])} ${n1(-m[1]+q[1])} ${n1(g[0])} ${n1(-g[1])}" stroke="#c3cadb" stroke-width="1.4"/>`}
      else if(k==='brope')s+=[g2,g].map((q,i)=>{const h=(q[1]-48)*.9;return`<path d="M${n1(q[0])} ${n1(-q[1])}C${q[0]+16} ${n1(-q[1]-h)} ${q[0]+22} ${n1(-24+h)} ${q[0]+36} -14S${a-10} -3 ${a} -3" fill="none" stroke="${i?'#c9a46a':'#8a6f45'}" stroke-width="3"/>`}).join('')+ball([a,3],3,COL.steelD);
      else if(k==='sled')s+=st([a,2],[a,62],3)+padL([a-8,3],[a+30,3],4)+plate([a+16,14],9);
      else if(k==='fbar'&&d==='front')s+=fbar(a,b,g[1]);   // the bar is on the far side of the body
      else if(k==='fbar'&&d==='back'&&c.v==='front')s+=fbar(a,b,o.s[1]+1);   // bar on the back, seen from the front
      else if(k==='fbar'&&b==='fix'){const y=e||106.5;s+=L([-a,y],[a,y],3,COL.steel)+st([-a,0],[-a,y],3)+st([a,0],[a,y],3)};
    }else{
      if(k==='bar'){const r=a||9,q=b==='back'?add(add(o.s,o.f,-5),o.u,2):b==='hip'?add(o.h,o.f,9):b==='low'?add(add(o.h,o.f,-9),o.u,5):g;s+=plate(q,r)}
      else if(k==='db')s+=(a==='one'?[g]:two(q=>q)).map(q=>dumb(q,b===undefined?90:b,sd?1:1.2)).join('');
      else if(k==='dbe')s+=two(q=>plate(q,6.2)).join('');   // a dumbbell seen end on
      else if(k==='padSh')s+=c.v==='side'?padL(add(add(o.s,o.f,-5),o.u,4.5),add(add(o.s,o.f,3),o.u,4.5)):[-1,1].map(q=>padL([q*6,o.s[1]+3.5],[q*10,o.s[1]+2.5])).join('');
      else if(k==='dbv')s+=[1,0].map(e=>L([0,g[1]-5],[0,g[1]+5],2+e*2.4,e?COL.ink:COL.steel)+[-6,6].map(y=>L([-3.5,g[1]+y],[3.5,g[1]+y],4+e*2.4,e?COL.ink:COL.steelD)).join('')).join('');
      else if(k==='dbn')s+=dumb(g,(()=>{const v=[A.w[0]-A.e[0],A.w[1]-A.e[1]];return a?0:Math.atan2(v[0],-v[1])/R+90})(),1.1);
      else if(k==='kb')s+=(()=>{const v=a?[0,-1]:[g[0]-o.s[0],g[1]-o.s[1]],l=Math.hypot(...v),q=add(g,[v[0]/l,v[1]/l],7);return O(add(g,[v[0]/l,v[1]/l],2),3.4,'none',` stroke="${COL.steel}" stroke-width="1.8"`)+ball(q,5,COL.steelD)})();
      else if(k==='fbar'&&b!=='fix'&&d!=='front'&&!(d==='back'&&c.v==='front'))s+=fbar(a,b,d==='back'?o.s[1]+1:g[1]);
      else if(k==='ez')s+=[[8,3.4,COL.ink],[6,2.2,COL.steel]].map(([,w,q])=>`<path d="M${-a} ${n1(-g[1])}H-14L-6 ${n1(-g[1]-3)}L-2 ${n1(-g[1])}H2L6 ${n1(-g[1]-3)}L14 ${n1(-g[1])}H${a}" fill="none" stroke="${q}" stroke-width="${w}" stroke-linejoin="round"/>`).join('')+[-1,1].map(q=>L([q*(a-5),g[1]+6],[q*(a-5),g[1]-6],6,COL.ink)+L([q*(a-5),g[1]+6],[q*(a-5),g[1]-6],4,COL.steelD)).join('');
      else if(k==='dbh')s+=dumb(add([sd?g[0]:0,g[1]],sd?[0,-1]:[0,-1],4),0,1.1);   // one dumbbell hanging from both palms
      else if(k==='rope2'&&v!=='back'){const m=[0,(g[1]+g2[1])/2+(b>g[1]?7:-7)];s+=L(m,[a,b],1,'#c3cadb')+ball([a,b],2.4,COL.steel)+[g,g2].map(q=>L(m,add(q,[0,b>g[1]?-5:5]),2.4,'#c9a46a')).join('')}
      else if(k==='cableC')s+=L([0,g[1]],[a,b],1,'#c3cadb')+ball([a,b],2.4,COL.steel);
      else if(k==='padHip')s+=padL(add(add(o.h,o.f,-8),o.u,-2),add(add(o.h,o.f,-8),o.u,8),4)+st(add(add(o.h,o.f,-8),o.u,3),[o.h[0]-28,o.h[1]+8])+st([o.h[0]-28,0],[o.h[0]-28,o.h[1]+8],3);
      else if(k==='handle')s+=two(q=>ball(q,2.6,COL.steel)).join('');
      else if(k==='grips')s+=two(q=>L([q[0]-6,q[1]],[q[0]+6,q[1]],3.4,COL.steel)).join('');
      else if(k==='handle1'&&!(c.behind&&o.hidden))s+=ball(g,2.6,COL.steel);
      else if(k==='cable1'&&d)s+=cab(g,[a,b]);   // d: the cable crosses in front of the body
      else if(k==='rail')s+=[a+3,b-3].map(x=>st([x,0],[x,d],3)).join('')+L([a,d],[b,d],3.4,COL.steel);   // a dip bar running front to back
      else if(k==='boxN')s+=`<rect x="${a}" y="${-d}" width="${b-a}" height="${d}" rx="1" fill="${COL.pad}" stroke="${COL.ink}" stroke-width="1.2"/>`;   // a box between you and the body
      else if(k==='padN')s+=padL([a,b],[d,e]);   // a bench between you and the body
      else if(k==='rope'){const w=c.p.find(q=>q[0]==='cable'),v=a?[g[0]-w[1],g[1]-w[2]]:[1,-6],q=add(g,v,a?5/Math.hypot(...v):1);s+=L(g,q,2.4,'#c9a46a')+ball(q,1.8,'#c9a46a')}   // a: the knob points away from the pulley
      else if(k==='rollF'||k==='rollB'){const q=o.P,d1=[(q.a[0]-q.k[0])/SH,(q.a[1]-q.k[1])/SH],n=[-d1[1],d1[0]],m=add(add(q.k,d1,19),n,k==='rollF'?6.5:-6.5);s+=st(q.k,m,2)+ball(m,3.4,COL.padL)}
      else if(k==='padT3'){const u=[(o.P.k[0]-o.h[0])/TH,(o.P.k[1]-o.h[1])/TH],n=[-u[1],u[0]],at=(l,h)=>add(add(o.P.k,u,-l),n,h);s+=padL(at(4,7.8),at(13,7.8),4)+st(at(8,8),[46,24])}   // seated calf raise: the pad lies on the lower thigh and tilts with it
      else if(k==='padS')s+=padL(add(o.s,[-6,3]),add(o.s,[6,3]),4)+st(add(o.s,[6,3]),[30,o.s[1]+3])+st([30,0],[30,96],3);
      else if(k==='padK')s+=sd?padL(add(o.P.k,[-6,7]),add(o.P.k,[5,7]),4)+st(add(o.P.k,[5,7]),[46,24]):[A,B].map((q,i)=>padL(add(q.K,[i?-6:6,5]),add(q.K,[i?-6:6,-5]),4)).join('');
      else if(k==='kneeB'){const y=(A.K[1]+B.K[1])/2-6.6;s+=st([0,y],[0,y-6],4)+padL([-11,y],[11,y],5)+[A,B].map(q=>{const x=q.F[0],f=(w,c)=>L([x,y+6.4],[x,y-1],w+.8,c)+L([x,y],[x*1.08,y-7],w,c);return`<g data-foot="1">${f(7,COL.ink)+f(4.8,COL.body)+L([x*1.03,y+1.4],[x*1.07,y-5.6],2.6,COL.lt)}</g>`}).join('')}   // the same pad from behind: shins point at you, so you see the heels and soles hanging over its near edge
      else if(k==='wheel')s+=ball(add(g,[0,-4]),8,COL.steelD)+O(add(g,[0,-4]),3,COL.steel);
      else if(k==='disc')s+=ball([(g[0]+g2[0])/2,(g[1]+g2[1])/2],7,COL.steelD)+O([(g[0]+g2[0])/2,(g[1]+g2[1])/2],2.4,COL.steel);
    }}
  return s;
}
/* parts of one limb share an outline, so joints read as a body and not as separate sticks */
const limb=(ds,c)=>ds.map(d=>`<path d="${d}" fill="${COL.ink}" stroke="${COL.ink}" stroke-width="2.2" stroke-linejoin="round"/>`).join('')+ds.map(d=>`<path d="${d}" fill="${c}"/>`).join('');
/* when a joint folds, the two halves lie over each other: the front half (forearm, thigh) gets its own outline, fading in between a 110 and a 75 degree joint */
const fold=(a,j,b)=>{const u=[a[0]-j[0],a[1]-j[1]],w=[b[0]-j[0],b[1]-j[1]],q=(u[0]*w[0]+u[1]*w[1])/((Math.hypot(...u)*Math.hypot(...w))||1);return Math.min(1,Math.max(0,(q+.34)/.6))};
const over=(k,ds,c)=>k>.02?`<g data-fold="1"${k<1?` opacity="${n1(k)}"`:''}>${limb(ds,c)}</g>`:'';
const placed=(o,e,u,pts)=>curve(pts.map(([x,y])=>[o[0]+e[0]*x+u[0]*y,o[1]+e[1]*x+u[1]*y]));
const FOOT=[[-2.2,1.4],[-3.5,-1],[-2.9,-2.7],[1,-2.8],[6,-2.8],[9.2,-2.7],[9.6,-1.4],[7.4,-.2],[4,1.1],[2,2.6]];
const HEADS=[[-.6,7.2],[3.6,6.4],[5.4,3.6],[5.5,1.4],[6.5,-.6],[5.4,-1.6],[5.3,-3.6],[4,-6],[1.4,-6.1],[-1.6,-4.2],[-4.6,-3.2],[-6.2,.2],[-5.4,4.6]];
const HEADF=[[0,7.3],[3.8,6],[5.4,2.4],[5.1,-1.6],[3.2,-5.4],[0,-6.8],[-3.2,-5.4],[-5.1,-1.6],[-5.4,2.4],[-3.8,6]];
const HAIRS=[[-.6,7.4],[3.6,6.6],[4.6,4.4],[1.6,3.6],[-1.4,1.2],[-2.6,-2.6],[-4.8,-3.2],[-6.3,.2],[-5.5,4.7]];
const HAIRF=[[0,7.5],[3.9,6.2],[5.4,2.2],[3.4,3.9],[0,4.6],[-3.4,3.9],[-5.4,2.2],[-3.9,6.2]];
const FIN=[[-1.2,.5],[-.8,1.9],[1,2.7],[3.2,2.2],[3.9,.5]];   // the finger side of a fist, light as in the grip pictures
const bun=p=>ball(p,3,COL.dk);
const fist=(w,e,c)=>{const d=[w[0]-e[0],w[1]-e[1]],l=Math.hypot(...d)||1,q=d.map(v=>v/l);return placed(w,q,[-q[1],q[0]],[[-1.4,1.8],[1,2.8],[3.4,2.4],[4,0],[3.4,-2.4],[1,-2.8],[-1.4,-1.8]])};
function figure(c,pose,info,view){
  const o=view?mate(pose,view):solve(c,pose),split=view==='spine'||view==='back'&&c.split;if(view)c={...c,v:{chest:'front',spine:'back'}[view]||view,p:c.p2||[]};let s=props(c,o,0);const v=c.v,B=SHAPE[v];
  if(v==='side'){
    const fin=q=>{if(!c.grip||q.f3)return'';const a=dist(q.g,q.w)<.1?q.e:q.w,l=dist(q.g,a),d=[(q.g[0]-a[0])/l,(q.g[1]-a[1])/l];return`<path d="${placed(q.g,d,[-d[1]*c.grip,d[0]*c.grip],FIN)}" fill="#a9cdf5" stroke="${COL.ink}" stroke-width=".7"/>`};
    const arm=(q,col,mu)=>{const g={ua:[o.sj,q.e],fa:[q.e,q.w]},f=[part('fa',B.fa,g),c.palm?placed(q.w,[1,0],[0,1],[[-2,2],[-2.6,-1],[-1,-2.7],[6.2,-2.7],[7,-1.6],[3,-.4],[2,1.8]]):fist(q.g,q.g===q.w||dist(q.g,q.w)<.1?q.e:q.w),...(dist(q.g,q.w)>4?[fist(mix2(q.w,q.g,.3),q.w)]:[])];return limb([part('ua',B.ua,g),...f],col)+(mu?muscles(v,info,seg,['ua']):'')+over(fold(o.sj,q.e,q.w),f,col)+(mu?fin(q)+muscles(v,info,seg,['fa'])+(q.f3?muscles(v,info,seg,['ua'],1):''):'')};
    const leg=(q,col,mu)=>{const g={th:[o.h,q.k],sh:[q.k,q.a]},d=[q.t[0]-q.a[0],q.t[1]-q.a[1]].map(x=>x/8),k=d[0]*(q.k[1]-q.a[1])-d[1]*(q.k[0]-q.a[0])<0&&!q.lace?-1:1;return limb([placed(q.a,d,[-d[1]*k,d[0]*k],FOOT),part('sh',B.sh,g),part('th',B.th,g)],col)+(mu?muscles(v,info,seg,['sh']):'')+over(fold(o.h,q.k,q.a),[part('th',B.th,g)],col)+(mu?muscles(v,info,seg,['th']):'')};
    const seg={three:pose.Hz!==undefined,ua:[o.sj,o.A.e],fa:[o.A.e,o.A.w],th:[o.h,o.P.k],sh:[o.P.k,o.P.a],to:[o.h,o.s],sg:1,c:o.c},hu=[-o.hf[1],o.hf[0]],nk={sh:[o.hd,add(o.s,o.u,-3)],sg:-1,nk:1};
    s+=`<g transform="translate(2.4 -1)">${arm(o.B,COL.dk)+leg(o.Q,COL.dk)}</g>`;
    if(BODY==='f'){const b=add(add(o.hd,o.hf,-6),hu,4.6);s+=bun(b[1]<4.5&&c.floor!==0?add(o.hd,hu,9):b)}   // lying down, the bun sits above the head, not in the floor
    s+=limb([part('sh',[[0,2.4,-2.4],[.5,2.6,-2.8],[1,3.4,-3.8]],nk),part('to',B.to,seg),placed(o.hd,o.hf,hu,HEADS)],COL.lt)+(BODY==='f'?limb([placed(o.hd,o.hf,hu,HAIRS)],COL.dk):'');
    s+=L(add(add(o.hd,o.hf,4.3),hu,1.5),add(add(o.hd,o.hf,2),hu,1.5),1.7,COL.ink)+muscles(v,info,seg,['to']);
    const outer=c.p.some(q=>q[0]==='bar'),nearArm=arm(o.A,COL.lt,1);
    if(c.thru)s+=(outer?'':props(c,o,1))+nearArm;   // hands between the legs: the near leg covers them
    s+=leg(o.P,COL.lt,1);
    /* the seat sits over the top of the thigh */
    const seatM=info&&(info.lv?(info.lv.glutes||0)>.05:info.main.concat(info.also).includes('glutes'));if(seatM){const g=MUS.side.glutes,l=info.lv?info.lv.glutes:0;s+=`<path d="${part('to',g.slice(1),seg)}" fill="${info.lv?heat(Math.max(1,l)):info.main.includes('glutes')?COL.main:COL.also}" stroke="${COL.ink}" stroke-width=".7"${info.lv&&l<1?` opacity="${n1(l)}"`:''}/>`}
    s+=(c.thru?(outer?props(c,o,1):'')+`<g opacity=".4">${nearArm}</g>`:props(c,o,1)+nearArm)+(info?muscles(v,info,seg,['to','th'],1):'');
  }else{
    const all=info,rest=info&&{...info,lv:{},main:[],also:[]},bk=v==='back',tx=[o.h,o.s],up2=o.u,far=bk&&o.lean>25,rearArm=c.behind&&!bk&&o.hidden;let legs='';   // rearArm: the working arm is still behind the body
    const fem=BODY==='f',head=(fem&&!bk?bun(add(o.hd,up2,8)):'')+limb([placed(o.hd,o.r,up2,HEADF)],fem&&bk?COL.dk:COL.lt)+(fem?bk?bun(add(o.hd,up2,4.6)):limb([placed(o.hd,o.r,up2,HAIRF)],COL.dk):'')+(bk?'':[-2.1,2.1].map(x=>O(add(add(o.hd,o.r,x),up2,.4),1,COL.ink)).join('')),neck=limb([part('sh',[[0,2.6,-2.6],[1,3.4,-3.4]],{sh:[o.hd,add(o.s,up2,-1)],nk:1})],COL.lt);
    for(const[q,sg]of[[o.B,-1],[o.A,1]]){const g={th:[q.I,q.K],sh:[q.K,q.F],sg:-sg};g.sg=sg;g.lead=c.lead;
      const ft=bk?[[-2,1.6],[-2.6,-1.4],[-1.8,-2.9],[1.8,-2.9],[2.8,-1.4],[2,1.6]]:[[-2,1.8],[-2.6,-1.6],[-2.2,-3],[2.6,-3],[4,-1.8],[2,1.8]];
      legs+=limb([placed(q.F,[sg,0],[0,1],q.toe?ft.map(([x,y])=>[x,y<-2?y+q.toe:y]):ft),part('sh',B.sh,g),part('th',B.th,g)],COL.lt)+muscles(v,c.lead&&sg<0?rest:info,g,['sh'])+over(fold(q.I,q.K,q.F),[part('th',B.th,g)],COL.lt)+muscles(v,c.lead&&sg<0?rest:info,g,['th'])}
    const palm=q=>`<g data-fold="palm" opacity="${n1(Math.min(1,q.pf*c.grip*1.6))}"><path d="${(l=>placed(q.H,[(q.H[0]-q.E[0])/l,(q.H[1]-q.E[1])/l],[-(q.H[1]-q.E[1])/l,(q.H[0]-q.E[0])/l],[[-.2,1.9],[2.8,1.8],[3.2,0],[2.8,-1.8],[-.2,-1.9]]))(dist(q.H,q.E)||1)}" fill="#a9cdf5" stroke="${COL.ink}" stroke-width=".7"/></g>`;
    const arms=(half,only)=>[[o.B,-1],[o.A,1]].filter(x=>!only||x[1]===only).map(([q,sg])=>{const info=sg<0&&pose.Hz2!==undefined?rest:all,g={three:pose.Hz!==undefined,ua:[q.S,q.E],fa:[q.E,q.H],sg},f=[part('fa',B.fa,g),fist(q.H,q.E)];if(half)return half===1?limb(f,COL.lt)+muscles(v,info,g,['fa']):limb([part('ua',B.ua,g)],COL.lt)+muscles(v,info,g,['ua']);return limb([part('ua',B.ua,g),...f],COL.lt)+muscles(v,info,g,['ua'])+over(fold(q.S,q.E,q.H),f,COL.lt)+(c.grip&&!bk&&q.pf*c.grip>.15?palm(q):'')+muscles(v,info,g,['fa'])}).join('');
    const away=c.armsFar||bk&&(c.thru||c.far);if(split)s+=arms(1);else if(away)s+=(o.rear?'':props(c,o,2))+arms();else if(rearArm)s+=arms(0,1);   // seen from behind, pulling arms: forearms beyond the body, upper arms this side of it
    s+=(far?neck+head:'')+(o.over?'':legs)+(far?'':neck)+limb([part('tx',B.tx,{tx,sg:1})],COL.lt);
    const on=sg=>sg<0&&(pose.Hz2!==undefined||c.lead)?rest:info;   // one-arm lifts light only the working side
    for(const sg of[-1,1])s+=muscles(v,on(sg),{tx,sg},['tx']);
    s+=(o.over?legs:'')+(far?'':head)+props(c,o,1);
    if(split)s+=arms(2);else if(!away)s+=arms(0,rearArm?-1:0);else if(o.rear)s+=props(c,o,2)+fist(o.A.H,o.A.E)+fist(o.B.H,o.B.E);
    s+=props(c,o,3);if(info)for(const sg of[-1,1])s+=muscles(v,on(sg),{tx,sg},['tx'],1);
  }
  return s;
}
const boxes={};
function box(id){   // one frame that fits every key pose and the props, 4:3
  if(boxes[id])return boxes[id];const c=C[id];let x0=1e9,x1=-1e9,y1=-1e9;
  const see=(p,r=8)=>{x0=Math.min(x0,p[0]-r);x1=Math.max(x1,p[0]+r);y1=Math.max(y1,p[1]+r)};
  c.f.forEach(p=>{const o=solve(c,p);see(o.hd,9);see(o.h);[o.A,o.B].forEach(q=>see(q.g,10));if(c.v==='side')[o.P,o.Q].forEach(q=>{see(q.a);see(q.t,5);see(q.k)});else[o.A,o.B].forEach(q=>{see(q.F);see(q.K)})});
  c.p.forEach(([k,a,b,d,e])=>{if(k==='pad'||k==='rod'){see([a,b],4);see([d,e],4)}else if(/^(cable|lever|roll$|cable1|cableF|cableA|cable0|tbar)/.test(k)&&a!==undefined){see([a,b],5);if(c.v!=='side'&&k==='cable')see([-a,b],5)}else if(k==='fbar'){see([a,60],3);see([-a,60],3)}else if(k==='brope')see([a,3],5);else if(k==='sled')see([a+30,3],5);else if(k==='belt')see([40,60],4);else if(k==='padS')see([32,96],4);else if(k==='jrope')see([0,101],14);else if(b==='low')see([0,72],10)});
  let y0=-7,w=x1-x0,h=y1-y0;const W=Math.max(w,h*4/3,96),H=W*3/4,cx=(x0+x1)/2;
  return boxes[id]=[n1(cx-W/2),n1(-(y0+H)),n1(W),n1(H)];
}
const wrap=(id,inner,cls)=>{const b=box(id);return`<svg class="${cls}" viewBox="${b.join(' ')}" fill="none" stroke-linecap="round" aria-hidden="true">${C[id].floor===0?'':`<path d="M${b[0]} .6H${b[0]+b[2]}" stroke="#39404f" stroke-width="1.2"/>`}<g>${inner}</g></svg>`};
const tileIdx=c=>c.tiles||c.f.map((_,i)=>i);
const still=(id,i,info,cls='mvs')=>wrap(id,figure(C[id],C[id].f[i],info),cls);
/* list thumbnail: the pose that shows the exercise best is the second key pose, or the only one */
/* drawings with a pose a body cannot do: not shown anywhere until fixed, only their muscles are */
const HOLD=['burpee','row','bike','sled'];
const thumb=x=>{const i=infoFor(x);if(i&&HOLD.includes(i.clip))return framed('stand',C.stand.f[0],i,'front',[0,120,104],'mvt');if(!i||!i.clip)return'<span class="mvt"></span>';const t=tileIdx(C[i.clip]);return still(i.clip,t[Math.min(1,t.length-1)],i,'mvt')};

/* ---------- body map ---------- */
const HALF='M0 28L5 28L6 34Q16 37 24 40Q31 43 31 52Q34 64 36 72Q41 86 42 100Q44 106 42 112Q38 114 37 108L35 101Q30 90 28 78Q25 68 23 60Q21 74 18 82Q17 90 20 98Q23 116 20 134Q19 142 19 148Q20 162 16 178L16 184Q20 190 18 192L9 192Q8 188 9 180Q7 164 8 150Q6 138 5 126Q3 114 0 108Z';
const ell=(x,y,rx,ry,a=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${a?` transform="rotate(${a} ${x} ${y})"`:''}/>`,pth=d=>`<path d="${d}"/>`;
const FM={traps:pth('M5 31L6 35L17 38L5 39Z'),chest:pth('M1.2 42Q10 39 18 42Q21 48 19 55Q12 63 1.2 59Z'),frontdelts:pth('M18.5 41Q25 41 26 46Q26 53 21.5 55Q21 47 18.5 41Z'),sidedelts:pth('M25.5 42.5Q30 45 30 55Q28.5 57 27 55Q28 48 25.5 42.5Z'),
 biceps:ell(27.8,65,3.3,9,-12),forearms:ell(35,87,3.6,11.5,-14),abs:[63,72.5,82].map(y=>`<rect x="1.2" y="${y}" width="6.6" height="8.3" rx="2"/>`).join('')+pth('M1.2 91.5H7.6Q6 100 1.2 104Z'),obliques:pth('M9.4 63Q15 62 19 60Q18 74 15.5 82Q15 90 16.5 95L9.4 97Z'),
 hipflexors:pth('M9 99L17.5 96.5Q18.5 101 17 104L6 107Z'),abductors:pth('M18.6 98Q22 107 21.3 118Q18.6 111 18 104Z'),adductors:pth('M2 109.5L7.5 110Q10 120 8.2 134Q5 124 2 109.5Z'),quads:pth('M9 109L17.5 106Q21 120 18.6 134Q17.6 142 14.5 143Q11 143 10 136Q11.5 122 9 109Z'),calves:pth('M9.2 152Q10.6 162 10 172Q7.6 162 9.2 152Z')+pth('M18.4 152Q18.6 163 16.2 171Q16.6 160 18.4 152Z')};
const BM={traps:pth('M0.6 28.5L4.6 30L6 35L18 39L8 46L0.6 62Z'),reardelts:pth('M18.5 40.5Q26 41 26.4 47Q25 53 20 53Q15 47 18.5 40.5Z'),sidedelts:pth('M26.2 42.5Q30.4 46 30 55Q28 56.5 27 54Q28 48 26.2 42.5Z'),upperback:pth('M9.4 47L15.6 43.5Q17 50 20 54.5L12 60L1.6 64Z'),
 lats:pth('M20.4 56.5Q22 60 20 70Q18 79 15 83L4 92L1.4 80L1.4 67L12.4 62Z'),triceps:ell(28,64.5,3.6,9.5,-12),forearms:ell(35,87,3.6,11.5,-14),lowback:pth('M1.2 83.5L3 94L8.6 91Q9 97 6 99L1.2 101Z'),
 abductors:pth('M11 92L16.4 87Q17.4 93 19 97L9.6 99Z'),glutes:pth('M1.2 103Q9 98.5 18.6 99.5Q21.4 108 19 116Q11 121 1.2 113Z'),hamstrings:pth('M4.6 119.5Q12 121.5 19.6 118Q21 130 18.4 143L15 145L12.8 132L11 145L8.6 143Q6.6 131 4.6 119.5Z'),adductors:pth('M1.6 114.5L3.6 116.5L6 131Q3.4 124 1.6 114.5Z'),calves:pth('M8.8 150.5Q13.6 147.5 18.8 150.5Q20 162 16.4 170L13.6 165L11 170Q7.6 161 8.8 150.5Z')};
function body(tab,info,label){
  const inner=Object.entries(tab).map(([m,d])=>`<g fill="${info.lv?heat(info.lv[m]||0):info.main.includes(m)?COL.main:info.also.includes(m)?COL.also:COL.idle}">${d}</g>`).join('');
  const half=`<path d="${HALF}" fill="#262d3d" stroke="#4a5265" stroke-width=".8"/>${inner}`;
  return`<svg class="mvb" viewBox="-48 0 96 206" aria-hidden="true"><circle cx="0" cy="16" r="11" fill="#262d3d" stroke="#4a5265" stroke-width=".8"/>${label==='Front'?`<path d="M-4 15H4" stroke="${COL.vis}" stroke-width="5" stroke-linecap="round"/>`:''}<g>${half}</g><g transform="scale(-1 1)">${half}</g><text x="0" y="204" text-anchor="middle" font-size="9" fill="#8b93a7">${label}</text></svg>`;
}

/* ---------- panel + animation ---------- */
function panel(x){
  const i=infoFor(x);if(!i)return'';const c=i.clip&&!HOLD.includes(i.clip)&&C[i.clip],nm=l=>l.map(m=>NAMES[m]).join(', ');let s='<div class="mvp">';
  if(c){
    const t=tileIdx(c),lab=k=>t.length===1?'Hold':c.loop?`Pose ${k+1}`:k===0?'Start':k===t.length-1?'End':`Step ${k+1}`;
    s+=`<div class="mvfig" role="img" aria-label="${x.name.replace(/"/g,'')}: how the move looks">${wrap(i.clip,figure(c,c.f[0],i),'mvbig" data-mv="'+i.clip)}</div>`;
    if(t.length>1)s+=`<div class="mvtiles">${t.map((f,k)=>`<div>${still(i.clip,f,i)}<small>${lab(k)}</small></div>`).join('')}</div>`;
    if(c.note)s+=`<small>${c.note}.</small>`;
  }
  s+=`<div class="mvmus"><div class="mvmaps" role="img" aria-label="Muscle map">${body(FM,i,'Front')}${body(BM,i,'Back')}</div><div class="grow"><div class="mvk"><i style="background:${COL.main}"></i><span><small>Main muscles</small>${nm(i.main)}</span></div>${i.also.length?`<div class="mvk"><i style="background:${COL.also}"></i><span><small>Also working</small>${nm(i.also)}</span></div>`:''}${c?'':i.clip?'<small>The drawing for this one is still being fixed.</small>':'<small>Shown from the muscle group you picked. Your own exercises have no drawing.</small>'}</div></div>${c?'<small>Simple drawing. Its form has not been reviewed yet, so use it as a reminder, not a lesson.</small>':''}</div>`;
  return s;
}
let raf=0;
function play(root,x){   // animates the big figure until the panel leaves the page; tap to pause
  cancelAnimationFrame(raf);const el=root.querySelector('[data-mv]');if(!el)return;
  const id=el.dataset.mv,c=C[id],T=period(c),g=el.querySelector('g'),info=infoFor(x);if(!T)return;
  let on=!matchMedia('(prefers-reduced-motion: reduce)').matches,t=0,prev=0;
  const step=now=>{if(!el.isConnected)return;if(prev)t+=Math.min(60,now-prev);prev=now;g.innerHTML=figure(c,timeline(c,t/T),info);raf=on?requestAnimationFrame(step):0};
  el.parentNode.onclick=()=>{on=!on;prev=0;if(on)raf=requestAnimationFrame(step);else cancelAnimationFrame(raf)};
  if(on)raf=requestAnimationFrame(step);
}
/* a figure in a frame of our choosing: w and h in rig units, centred on cx, floor near the bottom */
const framed=(id,pose,info,view,[cx,w,h,y=0],cls)=>`<svg class="${cls}" viewBox="${cx-w/2} ${7-h-y} ${w} ${h}" fill="none" stroke-linecap="round" aria-hidden="true">${view==='chest'||view==='spine'?'':`<path d="M${cx-w/2} .6h${w}" stroke="#39404f" stroke-width="1.2"/>`}${figure(C[id],pose,info,view)}</svg>`;
const setBody=b=>{BODY=b==='f'?'f':'m'};
globalThis.MOVES={HOLD,setBody,mix,along,mate,heat,framed,body,C,EX,NAMES,FM,BM,infoFor,solve,timeline,panel,play,thumb,still,figure,wrap,tileIdx};
})();

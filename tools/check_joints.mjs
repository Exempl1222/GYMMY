// Joint limits and "can the body do this" checks, every clip, both bodies, all the way through the rep.
// Side clips only: a front view has no depth to measure. Run on its own for a list: node tools/check_joints.mjs
await import('../moves.js');const M=globalThis.MOVES;
export function check(){
const an=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI,w=a=>((a+540)%360)-180;
const by={};const add=(id,k,v)=>{const o=by[id]??={};if(!(k in o)||Math.abs(v)>Math.abs(o[k]))o[k]=Math.round(v*10)/10};
for(const body of['m','f']){M.setBody(body);for(const[id,c]of Object.entries(M.C)){for(let i=0;i<=80;i++){let o;const p=M.timeline(c,i/80);try{o=M.solve(c,p)}catch(e){add(id,'error',1);continue}
 if(o.m>1.5)add(id,'reach gap',o.m);
 if(c.v!=='side')continue;
 for(const[q,s]of[[o.P,'near'],[o.Q,'far']]){const th=an(o.h,q.k),sh=an(q.k,q.a),knee=w(sh-th),tor=an(o.h,o.s),hip=w(180-w(th-tor)*1);
  // facing +x: knee bends so the shin rotates backwards (heel to bum)
  if(knee<-6)add(id,'knee bends backwards',knee);if(Math.abs(knee)>150)add(id,'knee too bent',knee);
  const flex=w(tor+180-th);if(flex>140)add(id,'hip folds past 140',flex);if(flex<-28)add(id,'hip extends past 28',flex);
  if(Math.min(q.a[1],q.t[1])<-1.5)add(id,'foot under floor',Math.min(q.a[1],q.t[1]));
  const ft=w(an(q.a,q.t)-an(q.a,q.k));if(Math.abs(ft)<46)add(id,'ankle too closed',Math.abs(ft));if(Math.abs(ft)>179.5)add(id,'ankle too open',Math.abs(ft))}
 // a bar held in the hands has to pass in front of both legs
 if(c.p.some(q=>q[0]==='bar'&&!q[2])&&!/bench|skull|ohp|pushpress|squat/.test(id))for(const q of[o.P])for(const[a,b,t]of[[o.h,q.k,4.6],[q.k,q.a,3]]){const y=o.A.g[1],lo=Math.min(a[1],b[1]),hi=Math.max(a[1],b[1]);if(y>lo&&y<hi){const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),pen=x+(t>4?3.6+Math.min(1,Math.abs(y-q.k[1])/8):t)+1-o.A.g[0];if(pen>1.6)add(id,'bar inside leg by',pen)}}
 for(const[q,sg]of[[o.A,1],[o.B,-1]])if(q.d3){const g=(o.tw||0)*sg*Math.PI/180,C=Math.cos(g),S=Math.sin(g),d0=q.d3,fw=d0[0]*o.f[0]+d0[1]*o.f[1],F=fw*C-d0[2]*S,dz=d0[2]*C+fw*S,d=[d0[0]+(F-fw)*o.f[0],d0[1]+(F-fw)*o.f[1],dz],   // measured from the trunk, which may be turned
  lean=Math.max(-1,Math.min(1,d[0]*o.f[0]+d[1]*o.f[1])),up=d[0]*o.u[0]+d[1]*o.u[1],over=Math.atan2(-lean,up)*180/Math.PI;   // arms solved in three dimensions: true angles, whatever the view
  if(q.bend>152)add(id,'elbow too bent',q.bend);if(-Math.asin(lean)*180/Math.PI>65)add(id,'arm too far behind',Math.asin(lean)*180/Math.PI);if(up>.5&&Math.abs(d[2])<.7&&over>20)add(id,'arm past overhead',over);if(d[2]<-.45)add(id,'arm folds across the body',d[2]);
  const pts=[[q.e[0],q.e[1],q.ez],[...q.w,q.wz]];if(Math.min(...pts.map(p=>p[1]))<-1)add(id,'hand under floor',Math.min(...pts.map(p=>p[1])));
  // hands, elbows and a held bar stay out of the trunk and the head
  const bar=c.p.some(z=>z[0]==='bar'&&!z[2]),see=[...pts.map((p,i)=>[...p,i?2:2.4]),...(bar?[[...q.g,0,1.2]]:[])];
  for(const[x,y,z,r]of see){const a=(x-o.h[0])*o.u[0]+(y-o.h[1])*o.u[1],b0=(x-o.s[0])*o.f[0]+(y-o.s[1])*o.f[1],b=(o.sp?b0:(x-o.h[0])*o.f[0]+(y-o.h[1])*o.f[1])*C-z*S,z1=z*C+b0*S,k=o.sp?1+((x-o.s[0])*o.u[0]+(y-o.s[1])*o.u[1])/27:a/27;if(k>(o.sp?.4:0)&&k<1.02&&Math.abs(z1)<8){const deep=Math.min(b+6,(k>.55?6.6:4.8)+(o.c||0)*.8-b)+r;if(deep>2.2)add(id,'hand or bar inside the trunk by',deep)}
   const H=Math.hypot(x-o.hd[0],y-o.hd[1],z);if(H<6+r)add(id,'hand or bar inside the head by',6+r-H)}}
 for(const[q,s]of[[o.A,'near'],[o.B,'far']]){if(q.d3)continue;const ua=an(s==='far'?o.sj2:o.sj,q.e),fa=an(q.e,q.w),el=-w(fa-ua),tor=an(o.h,o.s);let f=w(tor+180-ua);if(f<-100)f+=360; // + = raised in front, elbow + = normal bend
  if(el<-8&&el>-150)add(id,'elbow bends backwards',el);if(el>158)add(id,'elbow too bent',el);if(f>195)add(id,'arm past overhead',f);if(f<-65)add(id,'arm too far behind',f);
  if(Math.min(q.w[1],q.e[1])<-1)add(id,'hand under floor',Math.min(q.w[1],q.e[1]));
  // both hands on one fixed thing: feet and hands that should not slide are checked by eye
 }}}}M.setBody('m');
for(const id in ONLY)if(by[id])for(const k in by[id])if(!ONLY[id].test(k))by[id+' (new fault)']={...by[id+' (new fault)'],[k]:by[id][k]};
return by}
// Looked at by eye and accepted, with the reason.
export const OK={goodmorning:'arms go out to the bar on the back, so the side view foreshortens the elbow',swim:'the arm circles right over, and passes close to the head',tgu:'propped on one hand, the back leg is out behind the hips to the side, which the side view flattens',snatch:'a deep start with a wide grip: the thigh and trunk close to 144 degrees, measured 134 in elite lifters'};
// ...and only these faults are accepted for them. Anything else still fails.
const ONLY={swim:/inside the head|too far behind|past overhead/,tgu:/hip extends/,snatch:/hip folds/};
// Drafts not in the guide yet: must be fixed or explained before they go in.
export const DRAFT=M.HOLD;   // the app hides these drawings
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop())){const by=check();for(const[id,o]of Object.entries(by))console.log((OK[id]?'accepted ':DRAFT.includes(id)?'draft    ':'FAIL     ')+id+': '+Object.entries(o).map(([a,v])=>a+' '+v).join(', '))}

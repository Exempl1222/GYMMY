/* How each rep plays: h = picture height, t = [ms, key poses travelled through] per phase (same order as the notes),
   v = the two angles [clip, derived view ('' = the clip's own), label, centre x]; clip 'map' = standing muscle view, front or back.
   w = picture width, 94 unless given. Views 'chest' and 'spine' look square on to the body.
   fade = phases that end standing tall, where the load on the hips and knees drops away.
   thumb = [key pose, centre x, width, height] for the small picture. */
const D=[0,1,2,3,4],U=[4,3,2,1,0];
const REP={
 'Back Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatBack','','Side',-4],['squatBack','front','Front',0]],thumb:[4,-3,80,78]},
 'Front Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatFront','','Side',-4],['squatFront','front','Front',0]],thumb:[4,-3,80,78]},
 'Goblet Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatGoblet','','Side',-4],['squatGoblet','front','Front',0]],thumb:[4,-3,80,78]},
 'Leg Press':{fam:'Squat and leg press',h:86,t:[[900,0],[1800,0,1],[700,1],[1300,1,0]],v:[['legpress','','Side',5],['map','front','Muscle map',0]],thumb:[1,4,94,78]},
 'Hack Squat':{fam:'Squat and leg press',h:114,t:[[900,0],[1800,0,1],[700,1],[1300,1,0]],v:[['hack','','Side',4],['hack','front','Front',0]],thumb:[1,6,90,84]},
 'Leg Extension':{fam:'Squat and leg press',h:92,t:[[900,0],[1200,0,1],[1000,1],[2000,1,0]],v:[['legext','','Side',13],['map','front','Muscle map',0]],thumb:[1,13,88,80]},
 'Smith Machine Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatSmith','','Side',0],['squatSmith','front','Front',0]],thumb:[4,-2,80,78]},
 'Deadlift':{fam:'Hinge and glutes',h:108,t:[[1000,0],[1000,0,1,2],[1000,2,3,4,5],[1000,5],[1800,5,4,3,2,1,0]],v:[['deadlift','','Side',0],['deadlift','back','Back',0]],thumb:[0,-2,80,78]},
 'Romanian Deadlift':{fade:3,fam:'Hinge and glutes',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['rdl','','Side',2],['rdl','back','Back',0]],thumb:[4,3,86,84]},
 'Stiff-Leg Deadlift':{fade:1,fam:'Hinge and glutes',h:108,t:[[900,4],[1300,...U],[1000,0],[2000,...D]],v:[['stiff','','Side',4],['map','back','Muscle map',0]],thumb:[4,6,86,84]},
 'Good Morning':{fade:3,fam:'Hinge and glutes',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['goodmorning','','Side',0],['goodmorning','back','Back',0]],thumb:[4,-2,86,84]},
 'Rack Pull':{fam:'Hinge and glutes',h:108,t:[[900,4],[1300,...U],[1000,0],[1800,...D]],v:[['rackpull','','Side',2],['rackpull','back','Back',0]],thumb:[4,2,86,84]},
 'Sumo Deadlift':{fam:'Hinge and glutes',h:108,t:[[900,0],[1000,0,1,2],[1100,2,3,4,5],[1800,5,4,3,2,1,0]],v:[['sumo','','Front',0],['sumoSide','','Side',0]],thumb:[0,0,88,78]},
 'Cable Pull-Through':{fam:'Hinge and glutes',h:108,t:[[900,1],[1800,1,0],[1000,0,1],[1000,1]],v:[['pullthrough','','Side',-12],['pullthrough','back','Back',0]],thumb:[0,-10,96,84]},
 'Kettlebell Swing':{fam:'Hinge and glutes',h:108,t:[[700,0],[700,0,1,2],[500,2],[900,2,1,0]],v:[['swing','','Side',8],['swing','back','Back',0]],thumb:[0,-2,86,84]},
 'Hip Thrust':{fam:'Hinge and glutes',h:74,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['hipthrust','','Side',-2],['map','back','Muscle map',0]],thumb:[1,-2,88,60]},
 'Glute Bridge':{fam:'Hinge and glutes',h:74,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['bridge','','Side',-6],['map','back','Muscle map',0]],thumb:[1,-6,90,56]},
 'Cable Kickback':{fam:'Hinge and glutes',h:108,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['kickCable','','Side',2],['kickCable','back','Back',0]],thumb:[1,2,108,108]},
 'Hip Abduction Machine':{fam:'Hinge and glutes',h:88,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['abduct','','Front',0],['map','back','Muscle map',0]],thumb:[1,0,84,84]},
 'Back Extension':{fam:'Hinge and glutes',h:92,t:[[900,1],[1900,1,0],[1300,0,1],[900,1]],v:[['backext','','Side',0],['map','back','Muscle map',0]],thumb:[1,0,92,84]},
 'Lat Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1300,...D],[1000,4],[2000,...U]],v:[['pulldown','','Back',0],['pulldownSide','','Side',4]],thumb:[4,0,100,94]},
 'Pull-Up':{fam:'Vertical pull',h:127,t:[[900,0],[1500,...D],[1000,4],[2000,...U]],v:[['pullup','','Back',0],['pullupSide','','Side',-3]],thumb:[4,0,98,125]},
 'Chin-Up':{fam:'Vertical pull',h:127,t:[[900,0],[1500,...D],[1000,4],[2000,...U]],v:[['chinup','','Side',-3],['chinupFront','','Front',0]],thumb:[4,-3,98,125]},
 'Close-Grip Lat Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1300,...D],[1000,4],[2000,...U]],v:[['pulldownClose','','Side',4],['pulldownCloseBack','','Back',0]],thumb:[4,4,104,108]},
 'Straight-Arm Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1500,0,1],[1000,1],[2000,1,0]],v:[['pulldownStraight','','Side',12],['pulldownStraight','back','Back',0]],thumb:[1,12,104,112]},
 'Dead Hang':{fam:'Vertical pull',h:120,t:[[1500,0,1],[3500,1],[1500,1,0]],v:[['deadhang','','Front',0],['deadhangSide','','Side',2]],thumb:[1,0,92,114]},
};

/* Hot spots. One fixed set of muscles per lift (the five that matter most), each at its own level in every phase,
   so nothing switches on or off because another muscle overtook it. */
function litSet(e){
  const s={};e.phases.forEach(p=>Object.entries(p.muscles).sort((a,b)=>b[1].level-a[1].level).slice(0,3).forEach(([m,v])=>{if(v.level>1)s[m]=1}));
  const sc=m=>e.phases.reduce((q,p)=>{const l=p.muscles[m]?p.muscles[m].level:0;return[Math.max(q[0],l),q[1]+l]},[0,0]);
  return Object.keys(s).map(m=>[m,...sc(m)]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).slice(0,5).map(x=>x[0])}
/* Levels at x ms into the rep. Effort rises and falls over about a second, however short the phase is.
   lock = loop one phase only. */
const FADE_MS=1100;
function hot(e,r,x,lock=-1){
  const T=r.t,n=T.length,tot=T.reduce((s,q)=>s+q[0],0),set=litSet(e),o={},N=48;let W=0;
  const raw=(i,k,m)=>{let v=e.phases[i].muscles[m];v=v?v.level:0;if(r.fade===i){const q=Math.min(1,Math.max(0,(k-.45)/.55));v+=(Math.min(v,1.3)-v)*q*q*(3-2*q)}return v};
  for(let j=0;j<N;j++){const u=(j+.5)/N*2-1,w=1+Math.cos(Math.PI*u);let y=x+u*FADE_MS/2,i=0;W+=w;
    if(lock>=0){i=lock;y=Math.min(T[i][0],Math.max(0,y))}else{y=((y%tot)+tot)%tot;while(i<n-1&&y>=T[i][0])y-=T[i++][0]}
    for(const m of set)o[m]=(o[m]||0)+w*raw(i,y/T[i][0],m)}
  for(const m of set)o[m]/=W;return o}
/* how tightened each muscle is, 0 long to 1 short, k of the way through phase i: squeezing phases tighten it, stretching phases let it out, holds keep it where it was */
const pump=(e,i,k)=>{const o={},n=e.phases.length,q=k*k*(3-2*k);
  for(const m of litSet(e)){let s=0;const out=e.phases.some(p=>p.muscles[m]&&p.muscles[m].action==='lengthening'),easing=j=>!out&&Object.values(e.phases[j].muscles).some(v=>v.action==='lengthening');   // never marked as stretching: let it out while the others do
    const go=(j,x)=>{const v=e.phases[j].muscles[m],a=v&&v.action;return a==='shortening'?s+(1-s)*x:a==='lengthening'||easing(j)?s*(1-x):s};
    for(let j=0;j<n+i;j++)s=go(j%n,1);o[m]=go(i,q)}
  return o};
/* How far along its path a phase is, k (0..1) of the way through its time. It starts and stops gently, except where the next phase
   carries on along the same path (off the floor, then past the knees): there the bar keeps moving. alone = this phase is looping by itself. */
const glide=(r,i,k,alone)=>{const T=r.t,n=T.length,sp=j=>T[j].length>2?(T[j].at(-1)-T[j][1])/T[j][0]:0,on=(a,b)=>!alone&&a>=0&&b<n&&sp(a)*sp(b)>0&&T[a].at(-1)===T[b][1];
  const v=(a,b)=>on(a,b)?Math.min(3,(sp(a)+sp(b))/2/sp(i)):0,a=v(i-1,i),b=v(i,i+1);return k*k*(3-2*k)+a*k*(1-k)*(1-k)-b*k*k*(1-k)};

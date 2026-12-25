// Can you see every muscle the guide names? Draws each phase in each view on both bodies and counts the pixels that change
// when that muscle lights up. Fails if a side view hides one, or if neither view shows it. Needs Playwright.
// node tools/check_visible.mjs [--all]   (ONLY="Lift name" checks one lift)   (--all also lists muscles that face away in a front, back or muscle view)
import{createRequire}from'module';import{readFileSync}from'fs';const{chromium}=createRequire('/')('playwright');const R=new URL('..',import.meta.url).pathname;
const b=await chromium.launch();const run=async B=>{const p=await b.newPage();await p.setContent('<canvas width=180 height=200></canvas>');for(const[f,x]of[['moves.js',''],['guide/rep.js',';window.REP=REP;window.litSet=litSet'],['guide/guide.js',';window.GUIDE=GUIDE']])await p.addScriptTag({content:readFileSync(R+f,'utf8')+x});
return p.evaluate(async([B,ONLY])=>{const M=MOVES;M.setBody(B);const x=document.querySelector('canvas').getContext('2d',{willReadFrequently:true}),out=[];let n=0;
const px=async s=>{const i=new Image;i.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-55 -112 110 124" width="180" height="200" fill="none" stroke-linecap="round">${s}</svg>`);await i.decode();x.clearRect(0,0,180,200);x.drawImage(i,0,0);return x.getImageData(0,0,180,200).data};
for(const e of GUIDE){if(ONLY&&e.name!==ONLY)continue;const r=REP[e.name];for(const[i,ph]of e.phases.entries())for(const[id,v,lab]of r.v){const c=id==='map'?M.C.stand:M.C[id],s=r.t[i].slice(1),P=k=>id==='map'?c.f[0]:s.length<2?c.f[s[0]]:M.along(c,s,k);
 const ks=s.length<2||id==='map'?[0]:[.1,.5,.9],base=[];for(const k of ks)base.push(await px(M.figure(c,P(k),{lv:{}},v||undefined)));
 for(const m of litSet(e)){const q=ph.muscles[m]||{level:0};let low=1e9;for(const[j,k]of ks.entries()){const d=await px(M.figure(c,P(k),{lv:{[m]:3}},v||undefined)),o=base[j];let n=0;for(let a=0;a<d.length;a+=4)if(d[a]-o[a]>45)n++;low=Math.min(low,n)}n++;
  if(low<15)out.push([B,e.name,ph.name,lab,m,q.level,low])}}}return[n,out]},[B,process.env.ONLY])};
const[a,f]=await Promise.all(['m','f'].map(run));await b.close();
const rows=[...a[1],...f[1]],views=n=>new Function(readFileSync(R+'guide/rep.js','utf8')+';return REP')()[n].v.map(v=>v[2]);
const side=rows.filter(r=>r[3]==='Side'),both=rows.filter(r=>views(r[1]).every(l=>rows.some(q=>q[3]===l&&q[0]===r[0]&&q[1]===r[1]&&q[2]===r[2]&&q[4]===r[4])));
const show=(t,x)=>console.log(`${t}: ${x.length}`+x.map(r=>`\n  ${r[1]}, ${r[2]}, ${r[3]}: ${r[4]} level ${r[5]} (${r[0]}, ${r[6]} px)`).join(''));
console.log(`${a[0]+f[0]} checks`);show('hidden in a side view',side);show('hidden in both views',both);if(process.argv.includes('--all'))show('faces away',rows.filter(r=>r[3]!=='Side'));
process.exit(side.length+both.length?1:0);

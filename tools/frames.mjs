// Pictures for a reviewer to look at. Needs Playwright.
// node tools/frames.mjs <out.png> [f] "Back Squat" "Deadlift"   every phase at 10%, 50% and 95%, both views (add f for the female figure)
// node tools/frames.mjs <out.png> [f] --all                     every drawing, guide or not, five steps each
import{createRequire}from'module';import{readFileSync}from'fs';const{chromium}=createRequire('/')('playwright');
const R=new URL('..',import.meta.url).pathname;let[out,...ex]=process.argv.slice(2);const body=ex[0]==='f'?(ex.shift(),'f'):'m';
if(!out||!ex.length){console.log('usage: node tools/frames.mjs out.png [f] "Exercise"... | --all');process.exit(1)}
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:300}});await p.setContent('<body style="margin:4px;background:#1b1e26;color:#fff;font:12px sans-serif">');
for(const[f,x]of[['moves.js',''],['guide/rep.js',';Object.assign(window,{REP,hot,pump,glide})'],['guide/guide.js',';window.GUIDE=GUIDE']])await p.addScriptTag({content:readFileSync(R+f,'utf8')+x});
const bad=await p.evaluate(([ex,body])=>{const M=MOVES;M.setBody(body);const row=(t,h)=>`<div>${t}</div><div style="display:flex;flex-wrap:wrap">${h}</div>`;
if(ex[0]==='--all'){document.body.innerHTML=Object.entries(M.C).map(([id,c])=>`<div style="display:inline-block;width:490px">${row(id+(M.HOLD.includes(id)?' (hidden in the app)':''),[0,1,2,3,4].map(i=>M.wrap(id,M.figure(c,M.timeline(c,i/8)),'w')).join(''))}</div>`).join('')+'<style>.w{width:95px;height:72px}</style>';return[]}
const no=ex.filter(n=>!REP[n]);document.body.innerHTML=ex.filter(n=>REP[n]).map(n=>{const r=REP[n],e=GUIDE.find(x=>x.name===n);return r.v.map(([c,v,l,x0,zm,y0])=>row(`${n}: ${l}`,r.t.map((s,i)=>[.1,.5,.95].map(k=>{
 const C=c==='map'?M.C.stand:M.C[c],q=s.slice(1),x=r.t.slice(0,i).reduce((a,z)=>a+z[0],0)+k*s[0],P=c==='map'?C.f[0]:q.length<2?C.f[q[0]]:M.along(C,q,glide(r,i,k)),lv=hot(e,r,x),lv2=r.alt?hot(e,r,x+r.t.reduce((a,z)=>a+z[0],0)/2):undefined;
 return`<div style="width:122px;font-size:10px">${e.phases[i].name} ${k*100}%${c==='map'?M.framed('stand',P,{lv,pump:pump(e,i,k)},v,[0,88,124],'fr'):M.framed(c,P,{lv,lv2},v||undefined,[x0,(r.w||94)*(zm||1),(r.h+8)*(zm||1),y0],'fr')}</div>`}).join('')).join(''))).join('')}).join('')+'<style>.fr{width:118px;height:150px}</style>';return no},[ex,body]);
if(bad.length)console.log('not in the guide:',bad.join(', '));await p.screenshot({path:out,fullPage:true});await b.close();

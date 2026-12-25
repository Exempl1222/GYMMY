// Logs cardio and assisted sets in the real app and sends suggestions to the real API code on a real SQLite database.
// node tools/check_log.mjs [folder for screenshots]   Needs Playwright and Node 22+.
import{createRequire}from'module';import{createServer}from'http';import{readFile}from'fs/promises';import{readFileSync}from'fs';import{DatabaseSync}from'node:sqlite';import{handle}from'../worker/src/handle.js';
const{chromium}=createRequire('/')('playwright'),R=new URL('..',import.meta.url).pathname,dir=process.argv[2],KEY='testkey-testkey-1',T={js:'text/javascript',html:'text/html',svg:'image/svg+xml',webmanifest:'application/json'};
const db=new DatabaseSync(':memory:');db.exec(readFileSync(R+'worker/schema.sql','utf8'));
const st=(q,a=[])=>({bind:(...b)=>st(q,b),first:async()=>db.prepare(q).get(...a)??null,all:async()=>({results:db.prepare(q).all(...a)}),run:async()=>db.prepare(q).run(...a)});
const env={GYMMY_KEYS:'tester:'+KEY,DB:{prepare:q=>st(q),batch:async l=>{for(const s of l)await s.run()}}};let down=false;
const s=createServer(async(q,a)=>{const u=q.url.split('?')[0];
  if(u.startsWith('/api')){if(down){a.writeHead(500);return a.end()}const b=[];for await(const c of q)b.push(c);const r=await handle(new Request('http://x'+u.slice(4),{method:q.method,headers:{Authorization:q.headers.authorization||''},body:b.length?Buffer.concat(b):undefined}),env);a.writeHead(r.status,Object.fromEntries(r.headers));return a.end(Buffer.from(await r.arrayBuffer()))}
  try{const d=await readFile(R+u.replace(/\/$/,'/index.html').replace(/\.\./g,''));a.writeHead(200,{'content-type':T[u.split('.').pop()]||'text/html'});a.end(d)}catch{a.writeHead(404);a.end()}}).listen(0);await new Promise(r=>s.once('listening',r));
const url=`http://localhost:${s.address().port}`,b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),bad=[];p.on('pageerror',e=>bad.push('page error: '+e.message));
const ok=(t,v)=>{if(!v)bad.push(t)},shot=n=>dir&&p.screenshot({path:`${dir}/${n}.png`}),data=()=>p.evaluate(()=>JSON.parse(localStorage['gymmy.v1'])),rows=()=>db.prepare('SELECT user,kind,text FROM suggestions ORDER BY text').all().map(r=>Object.values(r).join('|'));
const send=async t=>{await p.fill('.sug input',t);await p.press('.sug input','Enter')},toast=t=>p.waitForFunction(t=>document.querySelector('#toast').textContent.startsWith(t),t,{timeout:5000}).catch(()=>bad.push('no message: '+t));
await p.goto(url);await send('Before linking');await toast('Saved on this device. It will send once you connect');
await p.evaluate(([u,k])=>localStorage['gymmy.sync']=JSON.stringify({u,k,linked:false}),[url+'/api',KEY]);await p.reload();await p.waitForFunction(()=>localStorage['gymmy.outbox']==='[]',null,{timeout:5000}).catch(()=>bad.push('outbox not sent after linking'));
await p.click('[data-v=exercises]');await p.selectOption('.sug select','general');await send('Dark <b>mode</b>');await toast('Thanks');await shot('suggest');
down=true;await send('While down');await toast('Saved on this device. It will send when');down=false;await p.reload();await p.waitForFunction(()=>localStorage['gymmy.outbox']==='[]',null,{timeout:15000}).catch(()=>bad.push('outbox not sent after an outage'));
ok('suggestions in the database: '+rows(),rows().join()==='tester|exercise|Before linking,tester|general|Dark <b>mode</b>,tester|general|While down');
/* your own cardio exercise too */
await p.click('[data-v=exercises]');await p.click('[data-a=newEx]');await p.fill('#nn','Ski Erg');await p.selectOption('#nt','min');await p.click('#nok');
const names=['Treadmill Run','Incline Walk','Stationary Bike','Rowing Machine','Elliptical','Stair Climber','Jump Rope','Swimming','Battle Ropes','Ski Erg','Assisted Pull-Up','Pull-Up'],heads={};
const add=async()=>{await p.click('[data-a=addEx]');for(const n of names){await p.fill('#pq',n);await p.evaluate(n=>[...document.querySelectorAll('#pl .pi')].find(e=>e.querySelector('b').textContent===n).click(),n)}await p.click('#pgo')};
const card=n=>p.locator('#main .card').filter({has:p.locator('.exn b',{hasText:new RegExp('^'+n+'$')})}),fill=(n,f,v,j=0)=>card(n).locator(`input[data-f=${f}][data-j="${j}"]`).fill(v);
await p.click('[data-v=workout]');await p.click('[data-a=startEmpty]');await add();for(const n of names)heads[n]=(await card(n).locator('.sh span').allTextContents()).filter(Boolean).slice(1).join(' ');console.log(heads);
for(const[n,k,r]of[['Treadmill Run',1,'0'],['Ski Erg',1,'0'],['Battle Ropes',3,'90'],['Pull-Up',3,'90']])ok(`${n} starts with ${k} set, rest ${r}`,await card(n).locator('.tk').count()===k&&await card(n).locator('select').inputValue()===r);
for(const n of['Treadmill Run','Ski Erg','Swimming'])for(let i=0;i<2;i++)await card(n).locator('[data-a=addSet]').click();
await card('Treadmill Run').locator('.tk').first().click();ok('no rest timer after cardio',!(await data()).active.rest);await card('Treadmill Run').locator('.tk').first().click();
await fill('Treadmill Run','r','25');await fill('Treadmill Run','sp','10.5');await fill('Treadmill Run','inc','1');await fill('Assisted Pull-Up','w','20');await fill('Assisted Pull-Up','w','15',1);await fill('Ski Erg','lv','6');await fill('Swimming','m','800');
ok('a value carries down to the next set',await card('Treadmill Run').locator('input[data-f=sp][data-j="2"]').inputValue()==='10.5');
for(const n of['Treadmill Run','Assisted Pull-Up','Ski Erg','Swimming'])for(const j of[0,1])await card(n).locator('.tk').nth(j).click();
ok('lifts still start the rest timer',(await card('Assisted Pull-Up').locator('.tk').nth(2).click(),(await data()).active.rest?.total===90));await card('Assisted Pull-Up').locator('.tk').nth(2).click();await card('Treadmill Run').scrollIntoViewIfNeeded();await p.evaluate(()=>document.querySelector('#main').scrollTop=0);await shot('cardio');await card('Assisted Pull-Up').scrollIntoViewIfNeeded();await shot('assisted');
await p.setViewportSize({width:320,height:640});ok('fits 320 px',await p.evaluate(()=>{const m=document.querySelector('#main');return m.scrollWidth<=m.clientWidth&&[...document.querySelectorAll('.sr')].every(e=>e.scrollWidth<=e.clientWidth+1)}));await p.evaluate(()=>document.querySelector('#main').scrollTop=0);await shot('narrow');await p.setViewportSize({width:390,height:844});
await p.click('[data-a=finish]');const vol=await p.locator('.sheet .stat b').nth(2).textContent();ok('assistance is not counted as volume: '+vol,vol==='0');await p.click('#fok');await shot('history');
const h=(await data()).history[0].entries.find(e=>e.ex==='treadmill-run').sets[0];ok('saved: '+JSON.stringify(h),h.r===25&&h.sp===10.5&&h.inc===1);
const txt=await p.textContent('#main');for(const t of['25 min (10.5 km/h, 1% incline)','−20kg×8','(level 6)','(800 m)'])ok('history shows '+t,txt.includes(t));
await p.waitForTimeout(1500);ok('synced',db.prepare("SELECT data FROM docs WHERE id LIKE 'h_%'").all().some(r=>r.data.includes('"sp":10.5')));
await p.click('[data-v=workout]');await p.click('[data-a=startEmpty]');await add();ok('last time is filled in',await card('Treadmill Run').locator('input[data-f=sp]').first().inputValue()==='10.5'&&await card('Assisted Pull-Up').locator('input[data-f=w]').first().inputValue()==='20');
await p.click('[data-v=exercises]');const open=n=>p.evaluate(n=>[...document.querySelectorAll('#main [data-a=exOpen]')].find(e=>e.querySelector('b').textContent===n).click(),n);
await open('Assisted Pull-Up');ok('least assistance is the best',(await p.textContent('.gd details summary')).includes('Best −15kg×8'));await shot('assisted-detail');await p.click('.sheet [data-a=close]');
await open('Ski Erg');await p.selectOption('#ext','asst');ok('tracking can be changed',(await data()).custom[0].type==='asst'&&await p.isVisible('#ext'));
await b.close();s.closeAllConnections();s.close();bad.forEach(x=>console.log('FAIL '+x));if(!bad.length)console.log('all good');process.exit(bad.length?1:0);

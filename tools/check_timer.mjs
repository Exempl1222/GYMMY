// Runs the rest timer and alarm in the real app, with a pretend iPhone audio session. Needs Playwright.
// It cannot prove a real iPhone makes a noise: use Settings > Test the alarm on the phone for that.
import{createRequire}from'module';import{createServer}from'http';import{readFile}from'fs/promises';
const{chromium}=createRequire('/')('playwright'),R=new URL('..',import.meta.url).pathname,T={js:'text/javascript',html:'text/html'};
let rests=[],down=false;   // what the app told the pretend sync server
const s=createServer(async(q,a)=>{
  if(q.url.startsWith('/api')){const b=[];for await(const c of q)b.push(c);if(down){a.writeHead(500);return a.end()}
    if(q.url==='/api/rest')rests.push({at:Date.now(),...JSON.parse(Buffer.concat(b))});a.writeHead(200,{'content-type':'application/json'});return a.end(JSON.stringify({ok:true,last:0,docs:{},name:'tester',key:'BP4z'}))}
  const u=q.url.split('?')[0].replace(/\/$/,'/index.html').replace(/\.\./g,'');try{const d=await readFile(R+u);a.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});a.end(d)}catch{a.writeHead(404);a.end()}}).listen(0);
const b=await chromium.launch(),url=`http://localhost:${s.address().port}/`,bad=[],ok=(t,v)=>{console.log(v?'ok  ':'FAIL',t);if(!v)bad.push(t)};
async function app(phone){
  const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>ok('page error: '+e.message,false));
  await p.addInitScript(phone=>{
    window.V=[];window.O=[];window.L=0;window.LR=0;
    Object.defineProperty(navigator,'vibrate',{value:phone?undefined:()=>V.push(Date.now())});
    if(phone)Object.defineProperty(navigator,'audioSession',{value:{type:'auto'}});
    const st=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(t){O.push({at:Date.now(),type:navigator.audioSession?.type});return st.call(this,t)};
    const A=window.AudioContext;window.AudioContext=class extends A{constructor(){super();window.CTX=this}};
    Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{L++;await new Promise(r=>setTimeout(r,50));const e=new EventTarget();e.release=()=>{LR++;e.dispatchEvent(new Event('release'))};return e}}});
  },phone);
  await p.goto(url);await p.click('[data-a=startEmpty]');return p;
}
const click=(p,q)=>p.evaluate(q=>document.querySelector(q).click(),q);
// a 30s rest cut to 1s with the app's own buttons
const rest=async p=>{await p.evaluate(()=>{V.length=O.length=0});await click(p,'[data-a=timerPick]');await click(p,'[data-a=timerGo][data-s="30"]');await click(p,'[data-a=restAdd][data-n="-15"]');await click(p,'[data-a=restAdd][data-n="-15"]');return p.evaluate(()=>JSON.parse(localStorage['gymmy.v1']).active.rest.end)};
const set=async(p,id,on)=>{await click(p,'[data-a=settings]');await p.setChecked(id,on);await p.waitForTimeout(100);await click(p,'.sheet [data-a=close]')};
async function android(){
  const p=await app(false);await p.click('#tabs button');
  for(let i=0;i<3;i++){const end=await rest(p);await p.waitForTimeout(1300);const r=await p.evaluate(()=>({V,O}));ok(`vibrates once and beeps, ${r.V[0]-end} ms after the end`,r.V.length===1&&r.O.length===3&&r.V[0]-end<60)}
  await set(p,'#ss',false);await rest(p);await p.waitForTimeout(1300);ok('setting off: no beep and no vibrate',await p.evaluate(()=>!V.length&&!O.length));
  await click(p,'[data-a=cancelW]');await click(p,'#askok');await p.waitForTimeout(200);ok('screen lock released after the workout',await p.evaluate(()=>L===LR));
}
async function iphone(){
  const p=await app(true);await p.mouse.click(5,5);await rest(p);await p.waitForTimeout(1300);
  ok('silent switch: beeps as playback',await p.evaluate(()=>O.length===3&&O[0].type==='playback'));
  await p.waitForTimeout(1600);ok('music gets the sound back after the beep',await p.evaluate(()=>navigator.audioSession.type==='auto'));
  await set(p,'#sl',false);await rest(p);await p.waitForTimeout(1300);ok('silent-mode beep off: leaves music alone',await p.evaluate(()=>O.length===3&&O[0].type==='auto'));
  await rest(p);await p.evaluate(()=>CTX.suspend());await p.waitForTimeout(1300);ok('beeps when the phone had paused the sound',await p.evaluate(()=>O.length===3));
  await p.evaluate(()=>{const s=JSON.parse(localStorage['gymmy.v1']);s.active.rest={id:'x',end:Date.now()+2500,total:30,label:'',fired:false};window.name=JSON.stringify(s)});
  await p.addInitScript(()=>{if(window.name)localStorage['gymmy.v1']=window.name});await p.reload();await p.mouse.click(5,5);await p.waitForTimeout(3000);ok('beeps after a reload mid-rest and one tap',await p.evaluate(()=>O.length===3));
  await p.evaluate(()=>{const s=JSON.parse(window.name);s.active.rest.end=Date.now()-60000;window.name=JSON.stringify(s)});await p.reload();await p.mouse.click(5,5);await p.waitForTimeout(600);
  ok('a minute late: shows Rest over, no stale beep',await p.evaluate(()=>!O.length&&!!document.querySelector('#restbar.over')));
  await click(p,'[data-a=settings]');ok('settings say iPhone cannot vibrate',(await p.textContent('.sheet')).includes('Vibration is not available'));
  await click(p,'#st');await p.waitForTimeout(300);ok('test button beeps',await p.evaluate(()=>O.length===3));
  if(process.argv[2]){await p.locator('#st').scrollIntoViewIfNeeded();await p.screenshot({path:process.argv[2]+'/settings.png'})}
}
// locked phone: the page only tells the server; worker/test/push.test.js covers the sending
async function locked(){
  const p=await app(true);
  await p.evaluate(u=>{localStorage['gymmy.sync']=JSON.stringify({u:u+'api',k:'testkey-testkey-1',linked:true});
    Object.defineProperty(Notification,'requestPermission',{value:async()=>'granted'});
    Object.defineProperty(navigator,'serviceWorker',{value:{ready:Promise.resolve({getNotifications:async()=>[],pushManager:{getSubscription:async()=>null,subscribe:async()=>({toJSON:()=>({endpoint:'https://web.push.apple.com/x',keys:{}})})}})}});
    window.hide=h=>{Object.defineProperty(document,'hidden',{value:h,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}},url);
  await click(p,'[data-a=settings]');await click(p,'#pon');await p.waitForSelector('#ptest');if(process.argv[2]){await p.locator('#ptest').scrollIntoViewIfNeeded();await p.screenshot({path:process.argv[2]+'/push.png'})}await click(p,'.sheet [data-a=close]');
  const t=async(q,ms=400)=>{rests=[];if(q)await click(p,q);await p.waitForTimeout(ms);return rests},near=(r,ms)=>r&&Math.abs(r.wait-ms)<300;
  await click(p,'[data-a=timerPick]');let r=await t('[data-a=timerGo][data-s="30"]');ok('server told when rest starts, once',r.length===1&&near(r[0],30000));
  r=await t('[data-a=restAdd][data-n="15"]');ok('+15s moves the alert',r.length===1&&near(r[0],44500));
  r=await t('[data-a=restSkip]');ok('Skip cancels it',r.length===1&&r[0].wait===0);
  await click(p,'[data-a=timerPick]');await click(p,'[data-a=timerGo][data-s="30"]');await click(p,'[data-a=restAdd][data-n="-15"]');r=await t('[data-a=restAdd][data-n="-15"]',300);
  ok('app open near the end: page beeps, server called off',r.at(-1).wait===0);
  r=await t(null,1200);ok('and the page did beep',await p.evaluate(()=>O.length===3)&&!r.length);await click(p,'[data-a=restSkip]');
  await click(p,'[data-a=timerPick]');await click(p,'[data-a=timerGo][data-s="30"]');await p.evaluate(()=>{for(const n of[-15,-15])document.querySelector(`[data-a=restAdd][data-n="${n}"]`).click()});await p.waitForTimeout(100);
  rests=[];await p.evaluate(()=>hide(true));await p.waitForTimeout(200);ok('locked in the last second: server is back on',rests.length===1&&rests[0].wait>0);await p.evaluate(()=>hide(false));await p.waitForTimeout(1000);await click(p,'[data-a=restSkip]');
  down=true;await click(p,'[data-a=timerPick]');await t('[data-a=timerGo][data-s="30"]');ok('no signal: the bar says so',(await p.textContent('#restbar')).includes('No signal'));
  down=false;r=await t(null,3500);ok('and it tries again',r.length===1&&!(await p.textContent('#restbar')).includes('No signal'));
}
await Promise.all([android(),iphone(),locked()]);await b.close();s.close();
if(bad.length){console.error(bad.length+' failed');process.exit(1)}

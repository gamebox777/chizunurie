const P=require('puppeteer-core'),fs=require('fs');
const painted=fs.readFileSync('painted.json','utf8');const rows=JSON.parse(painted).painted;
const only=process.argv[2];
const gps=rows.filter(r=>r.mode==='gps').length,mun=new Set(rows.map(r=>r.municipality)).size;
const me='u-sample';
const session={session:{id:'s',userId:me,token:'x',expiresAt:'2027-12-31T00:00:00.000Z',createdAt:'2026-12-01T00:00:00.000Z',updatedAt:'2026-12-01T00:00:00.000Z'},user:{id:me,email:'sample@example.com',emailVerified:true,createdAt:'2026-12-01T00:00:00.000Z',updatedAt:'2026-12-01T00:00:00.000Z',isAnonymous:false,role:'user'}};
const N={ja:['あなた','さんぽ好き','みなと','北の旅人','えきめぐり','ゆず','山あるき','そら','たび猫','こむぎ','はると'],en:['You','Walker','Minato','North','Stations','Yuzu','Hiker','Sora','Tabineko','Komugi','Haru']};
function board(lang,vals,myv){const l=vals.map((v,i)=>({userId:'p'+i,name:N[lang][i+1],value:v}));l.push({userId:me,name:lang==='ja'?'ぬりえ':'Nurie',value:myv});l.sort((a,b)=>b.value-a.value);l.forEach((e,i)=>e.rank=i+1);return{top:l,me:l.find(e=>e.userId===me)}}
const pts=()=>({points:27,max:32,regenAt:Date.now()+42e4,level:23,exp:1840,expToNext:2700,totalExp:35240,playTimeSec:151200});
const f=(m,ks)=>ks.map(k=>Math.round(m*k));const K=[1.31,1.12,.93,.81,.66,.52,.43,.31,.22,.12];
const DEV={'iphone-6.3':{w:402,h:874,s:3,m:true},'ipad-13':{w:1032,h:1376,s:2,m:true}};
(async()=>{const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio','--use-angle=metal','--enable-gpu','--hide-scrollbars']});
for(const[dn,d]of Object.entries(DEV))for(const lang of['ja','en']){if(only&&!(dn+'/'+lang).startsWith(only))continue;
 const c=await b.createBrowserContext();await c.overridePermissions('https://chizunurie.unitygamebox.com',['geolocation']);const p=await c.newPage();
 await p.setViewport({width:d.w,height:d.h,deviceScaleFactor:d.s,isMobile:d.m,hasTouch:true});
 await p.setGeolocation({latitude:35.6812,longitude:139.7671,accuracy:10});
 await p.evaluateOnNewDocument(l=>{localStorage.setItem('chizunurie:lang',l);localStorage.setItem('chizunurie_last_daily_reload',String(Date.now()));localStorage.setItem('chizunurie_was_logged_in','true')},lang);
 await p.setBypassServiceWorker(true);await p.setRequestInterception(true);
 session.user.name=lang==='ja'?'ぬりえ':'Nurie';
 p.on('request',q=>{const u=new URL(q.url()),m=q.method(),J=o=>q.respond({status:200,contentType:'application/json',body:typeof o==='string'?o:JSON.stringify(o)});
  if(/googlesyndication|doubleclick|google-analytics|googletagmanager|adtrafficquality|fundingchoices/.test(u.host))return q.abort();
  if(!u.host.endsWith('chizunurie.unitygamebox.com')){return m==='GET'?q.continue():q.abort()}
  const a=u.pathname;if(!a.startsWith('/api/'))return q.continue();
  if(a==='/api/version'||a.endsWith('/settings/public'))return q.continue();
  if(a.includes('/auth/get-session'))return J(session);
  if(a.endsWith('/backend/painted')&&m==='GET')return J(painted);
  if(a.endsWith('/backend/points')&&m==='GET')return J(pts());
  if(a.endsWith('/rankings'))return J({totalUsers:11,boards:{painted:board(lang,f(rows.length,K),rows.length),gps:board(lang,f(gps,K),gps),muni:board(lang,f(mun,K),mun),level:board(lang,f(23,K),23),playtime:board(lang,f(151200,K),151200)}});
  if(a.endsWith('/user/me/ads'))return J({auto:false,reward:false,ads:{auto:false,reward:false}});
  if(a.endsWith('/user/me/settings'))return J({settings:{}});
  if(a.endsWith('/heartbeat'))return J(pts());console.log('止めた:',m,a);return J({})});
 await p.goto('https://chizunurie.unitygamebox.com/',{waitUntil:'domcontentloaded'});
 await p.waitForSelector('.maplibregl-canvas',{timeout:60000});await new Promise(r=>setTimeout(r,6000));
 const found=await p.evaluate(()=>{let e=document.querySelector('.maplibregl-map');while(e){const k=Object.keys(e).find(k=>k.startsWith('__reactFiber'));if(k){let n=e[k];while(n){let h=n.memoizedState;let i=0;while(h&&typeof h==='object'&&'next'in h&&i++<900){const v=h.memoizedState;if(v&&typeof v==='object'&&v.current&&typeof v.current.jumpTo==='function'){window.__m=v.current;return true}h=h.next}n=n.return}}e=e.parentElement}return false});
 console.log(dn,lang,'地図',found);if(!found){await p.screenshot({path:'fail.png'});continue}
 const dir=`out/${dn}/${lang}`;fs.mkdirSync(dir,{recursive:true});
 const cam=async(center,zoom)=>{await p.evaluate((c,z)=>{window.__m.jumpTo({center:c,zoom:z,bearing:0,pitch:0})},center,zoom);await p.evaluate(()=>Promise.race([new Promise(r=>window.__m.once('idle',r)),new Promise(r=>setTimeout(r,15000))]));await new Promise(r=>setTimeout(r,2500))};
 const snap=async n=>{await p.screenshot({path:`${dir}/${n}.png`});console.log(' ',n)};
 const big=dn==='ipad-13';
 await cam([139.72,35.67],big?11.2:10.5);await snap('01');
 await cam(big?[137.6,36.3]:[138.0,36.0],big?6.9:6.6);await snap('02');
 await cam([139.755,35.683],big?13.4:12.6);await snap('03');
 const click=async s=>{await p.evaluate(s=>document.querySelector(`button[aria-label="${s}"]`).click(),s);await new Promise(r=>setTimeout(r,2500))};
 await cam([139.72,35.67],big?11.2:10.5);
 await click('折りたたむ');await click('自分のデータ詳細を開く');await snap('04');
 await p.evaluate(()=>[...document.querySelectorAll('[role=dialog] button')].find(b=>/×|✕/.test(b.textContent)).click());await new Promise(r=>setTimeout(r,800));
 await click('ランキングを開く');await snap('05');
 await c.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});

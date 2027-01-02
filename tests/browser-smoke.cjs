const {chromium}=require('playwright');
const {createServer}=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../www');
const server=createServer((req,res)=>{const p=path.join(root,req.url==='/'?'index.html':req.url);if(!p.startsWith(root+'/')){res.writeHead(403);return res.end();}const ext=path.extname(p);if(!fs.existsSync(p)){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css'}[ext]||'application/octet-stream'});res.end(fs.readFileSync(p));});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:393,height:852},acceptDownloads:true});
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.route('**/*',r=>{if(r.request().url().startsWith(base))r.continue();else{external.push(r.request().url());r.abort();}});
 await page.addInitScript(()=>{let ok;Object.defineProperty(navigator,'geolocation',{value:{watchPosition(o){ok=o;window.__gps=o;return 1},clearWatch(){ok=null;window.__gps=null},getCurrentPosition(o){o({coords:{latitude:10,longitude:106,accuracy:5},timestamp:Date.now()})}}});});
 const click=async(a,id)=>page.locator('[data-action="'+a+'"]'+(id?'[data-id="'+id+'"]':'')).first().click();
 const s=async(n,v)=>page.locator('dialog [name="'+n+'"]').fill(String(v));
 const submit=async()=>page.locator('dialog button[type=submit]').click();
 const content=()=>page.locator('#content').innerText();
 // Poll in Node, not in the browser: waitForFunction serializes a predicate
 // through eval and is intentionally blocked by the app's strict CSP.
 const until=async(pred,description,timeout=10000)=>{
   const end=Date.now()+timeout;
   while(Date.now()<end){if(await pred())return;await new Promise(r=>setTimeout(r,100));}
   throw Error('Timed out: '+description+'; message='+await page.locator('#message').innerText()+'; content='+ (await content()).slice(0,900));
 };
 try{
 await page.goto(base);await page.getByText('Thêm xe của mày').waitFor();await click('add-vehicle');
 await page.locator('dialog select[name=templateKey]').selectOption('yamaha_freego_latte');await s('odo',0);await submit();
 await page.getByRole('heading',{name:'Yamaha Freego / Latte / Acruzo / Nozza'}).waitFor();
 assert.match(await content(),/0 km/);assert.match(await content(),/Chưa ghi nhận/);assert.doesNotMatch(await content(),/Nước làm mát/);
 await page.locator('[data-tab=diag]').click();await click('quick-diag','Nóng máy');assert.match(await content(),/Động cơ quá nóng \(làm mát gió\)/);
 await page.locator('textarea[name=query]').fill('xe không bị nóng máy');await page.locator('form[data-form=diag] button[type=submit]').click();assert.match(await content(),/Chưa đủ thông tin/);
 await page.locator('[data-tab=home]').click();await click('service','oil');await s('odo',100);await s('cost',125000);await s('note','<img src=x onerror=alert(1)>');await submit();assert.match(await content(),/100 km/);
 await page.locator('[data-tab=history]').click();assert.match(await content(),/125\.000 đ/);assert.equal(await page.locator('#content img').count(),0);assert.match(await content(),/<img src=x onerror=alert\(1\)>/);
 await page.locator('[data-tab=fuel]').click();await click('fuel-add');await s('odo',100);await s('liters',4);await s('cost',100000);await submit();await click('fuel-add');await s('odo',300);await s('liters',4);await s('cost',100000);await submit();assert.match(await content(),/50/);
 await page.locator('[data-tab=home]').click();await click('gps-start');await until(()=>page.evaluate(()=>typeof window.__gps==='function'),'GPS watch registered');
 await page.evaluate(()=>{let t=Date.now();window.__gps({timestamp:t,coords:{latitude:10,longitude:106,speed:10,accuracy:5}});window.__gps({timestamp:t+10000,coords:{latitude:10.001,longitude:106,speed:10,accuracy:5}})});
 assert.match(await page.locator('#gpsMetrics').innerText(),/0,11 km/,'two valid GPS samples must accumulate distance before stop');
 await click('garage');await click('add-vehicle');assert.match(await page.locator('#message').innerText(),/hành trình GPS/);await click('close');await click('gps-stop');
 await until(async()=>(await content()).includes('300,11'),'ODO committed');assert.match(await content(),/300,11/);
 await page.locator('[data-tab=more]').click();const dlPromise=page.waitForEvent('download');await click('backup');const dl=await dlPromise;const f=await dl.path();const backup=JSON.parse(fs.readFileSync(f));assert.equal(backup.schema,14);assert.equal(backup.data.vehicles[0].history.length,1);
 await page.reload();assert.match(await content(),/300,11/);
 await page.locator('#restoreFile').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});await until(async()=>(await page.locator('#message').innerText()).includes('Không phải'),'invalid backup rejected');assert.match(await content(),/300,11/);
 await page.locator('#restoreFile').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await page.getByText('Xem trước bản khôi phục').waitFor();await click('backup-confirm');await until(async()=>(await page.locator('#message').innerText()).includes('Đã khôi phục'),'backup restored');assert.match(await content(),/300,11/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'horizontal scroll');assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS: mobile browser, no network, add 0 km, FreeGo profile, diagnosis negation, history escaping, fuel 50 km/L, GPS 0.11km, trip guard, backup/restore/reload and viewport.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

// 拍牌：node 拍牌.js → 圖/<名>.jpg
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const R0=path.resolve(__dirname,'../..');
const S=http.createServer((q,r)=>{const f=path.join(R0,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream'});r.end(d)})}).listen(8331,async()=>{
const b=await chromium.launch({channel:'chromium',args:['--use-angle=d3d11']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto('http://127.0.0.1:8331/extra/mahjong/page.html');await p.waitForFunction(()=>window.make);await p.waitForTimeout(400);
const E=JSON.parse(fs.readFileSync('題目和答案.json')),only=process.argv.slice(2);let i=0;for(const e of E){i++;if(only.length&&!only.includes(e.名))continue;let 手=e.手,摸=null;if(e.類=='打'){手=e.手.slice();手.splice(手.indexOf(e.摸),1);手.push(e.摸);摸=1}
 const s=await p.evaluate(o=>shot(o),{手,摸,w:1900,h:500,seed:i*17,fov:11.6,cam:[(i%5-2)*.6,7+(i%3)*.8,24],look:[0,.62,-.3],wall:[[0,-5.2,0,18]]});fs.writeFileSync(`圖/${e.名}.jpg`,Buffer.from(s,'base64'))}
console.log('拍好',i);await b.close();S.close()});

// 拍機身標示：node 畫標示.js → img/看_<no>.jpg
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const R0=path.resolve(__dirname,'../..');
const S=http.createServer((q,r)=>{const f=path.join(R0,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream'});r.end(d)})}).listen(8341,async()=>{
const b=await chromium.launch({channel:'chromium',args:['--use-angle=d3d11']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto('http://127.0.0.1:8341/extra/power/標示.html');await p.waitForFunction(()=>window.ok);
for(const e of JSON.parse(fs.readFileSync('題目和答案.json')).看){const s=await p.evaluate(e=>go(e,1500,1200),{...e,型:'ED-'+(2100+e.no*37),銀:e.no%2==0});fs.writeFileSync(`img/看_${e.no}.jpg`,Buffer.from(s,'base64'))}
await b.close();S.close()});

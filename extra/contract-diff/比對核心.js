// 合約找不同：先把兩份切成一條一條，對好，再一個字一個字比。不連網、沒有用到 AI。
const CL=/^\s*第\s*[〇零一二三四五六七八九十百\d]+\s*條/, SG=/^\s*(甲方簽|乙方簽|簽章|簽名|立.{0,6}人|中華民國\s*[\d〇零一二三四五六七八九十]*\s*年|此致|附件|備註)/, NO=/^\s*(\d{1,3}|[一二三四五六七八九十]{1,3})\s*[.．、,，\t)）]\s*/;
const key=t=>t.normalize('NFKC').replace(/\s+/g,'').replace(/台/g,'臺').replace(/[，,]/g,',').replace(/[。.]/g,'.').replace(/[︰:：]/g,':').replace(/[；;]/g,';').toLowerCase();
const PUN=/^[\s\p{P}\p{S}]*$/u;
function units(s){   // 有「第幾條」就一條一塊，沒有就一行一塊
  const L=String(s).replace(/\r\n?/g,'\n').split('\n').map(x=>x.replace(/[ \t　]+$/,'')).filter(x=>x.trim()), c=L.filter(x=>CL.test(x)).length>=3, U=[]; let on=false;
  for(const l of L){ if(c&&on&&!CL.test(l)&&!SG.test(l)){U[U.length-1]+='\n'+l;continue} U.push(l); on=c&&CL.test(l) }
  return U.map(t=>{const m=t.match(CL)||(!c&&t.match(NO)); return {t,no:m?m[0].trim():'',body:m?t.slice(m[0].length):t}})
}
const toks=t=>t.match(/\d{1,3}(?:[,，]\d{3})+(?!\d)|\d+(?:\.\d+)?|[A-Za-z]+|\s+|./gsu)||[];
function bi(t){const k=key(t),m=new Map();for(let i=0;i<Math.max(1,k.length-1);i++){const g=k.slice(i,i+2);m.set(g,(m.get(g)||0)+1)}return [m,Math.max(1,k.length-1)]}
function sim(a,b){let n=0;for(const[g,c]of a[0])n+=Math.min(c,b[0].get(g)||0);return 2*n/(a[1]+b[1])}
function pair(A,B){   // 找出哪一條對哪一條：像的配在一起，配不到的就是整條多了、整條不見
  const x=A.map(u=>bi(u.body)),y=B.map(u=>bi(u.body)),n=A.length,m=B.length,D=Array.from({length:n+1},()=>new Float64Array(m+1)),S=(i,j)=>{const s=sim(x[i],y[j]),same=A[i].no&&key(A[i].no)===key(B[j].no);return s<(same?.25:.45)?-1:s+(same?.05:0)};
  const G=[];for(let i=n-1;i>=0;i--){G[i]=[];for(let j=m-1;j>=0;j--){const s=G[i][j]=S(i,j);D[i][j]=Math.max(D[i+1][j],D[i][j+1],s>0?s+D[i+1][j+1]:0)}}
  const P=[];let i=0,j=0;while(i<n||j<m){if(i<n&&j<m&&G[i][j]>0&&Math.abs(D[i][j]-G[i][j]-D[i+1][j+1])<1e-9){P.push([A[i++],B[j++]])}else if(i<n&&(j>=m||D[i+1][j]>=D[i][j+1]-1e-12))P.push([A[i++],null]);else P.push([null,B[j++]])}
  return P
}
function fine(a,b){   // 一塊裡面一個字一個字比。0 一樣、-1 只有原本有、1 只有新的有
  const x=toks(a),y=toks(b),kx=x.map(key),ky=y.map(key),n=x.length,m=y.length,D=Array.from({length:n+1},()=>new Uint32Array(m+1));
  const eq=(i,j)=>kx[i]===ky[j];
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=eq(i,j)?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  let O=[],i=0,j=0;const put=(k,s,r)=>{const l=O[O.length-1];if(l&&l[0]===k&&k){l[1]+=s}else if(l&&!k&&!l[0]){l[1]+=s;l[2]+=r}else O.push([k,s,r??''])};
  while(i<n||j<m){if(i<n&&j<m&&eq(i,j)){put(0,x[i],y[j]);i++;j++}else if(i<n&&(j>=m||D[i+1][j]>=D[i][j+1]))put(-1,x[i++]);else put(1,y[j++])}
  // 兩個改動中間只隔一個字，合成一個，比較好讀
  for(let k=1;k<O.length-1;k++)if(!O[k][0]&&key(O[k][1]).length<2&&O[k-1][0]&&O[k+1][0]&&!/^\s*$/.test(O[k][1])){const o=O[k];O.splice(k,1,[-1,o[1]],[1,o[2]])}
  const R=[];let d='',e='';const flush=()=>{if(d)R.push([-1,d]);if(e)R.push([1,e]);d=e=''};
  for(const o of O){if(o[0]<0)d+=o[1];else if(o[0]>0)e+=o[1];else{flush();R.push([0,o[1],o[2]])}}flush();return R
}
function tag(d,e){const T=[],s=d+e;if(/\d|[百千]分之|[一二三四五六七八九十]+[年月日天次]/.test(s)||/^[〇零一二三四五六七八九十百千萬兩]+$/.test(key(d))&&/^[〇零一二三四五六七八九十百千萬兩]+$/.test(key(e)))T.push('數字');if(s.length<8&&(/[不未非免無]/.test(d)!==/[不未非免無]/.test(e)||/得|應|可/.test(d)!==/得|應|可/.test(e)))T.push('可以／不可以');if(/[甲乙丙]/.test(s)&&s.length<=6)T.push('換人');if(!d&&key(e).length>=4)T.push('多一句');if(!e&&key(d).length>=4)T.push('少一句');return T}
function compare(a,b){
  const P=pair(units(a),units(b)),out=[];
  for(const[x,y]of P){
    if(!x){out.push({kind:'add',no:y.no,ops:[[1,y.t]],tags:['整條多出來']});continue}
    if(!y){out.push({kind:'del',no:x.no,ops:[[-1,x.t]],tags:['整條不見']});continue}
    const h=x.no||y.no?fine(x.no,y.no):[],q=fine(x.body,y.body),ops=[...h,...q],ch=q.filter(o=>o[0]),raw=ops.some(o=>o[0]?o[1].trim():o[1].replace(/\s/g,'')!==o[2].replace(/\s/g,''));
    if(!ch.length||ch.every(o=>PUN.test(o[1]))){out.push({kind:raw?'small':'same',no:x.no,ops,tags:h.some(o=>o[0])?['編號順移']:raw?['標點、臺台']:[]});continue}
    const T=new Set();for(let i=0;i<q.length;i++){if(q[i][0]===-1){const e=q[i+1]&&q[i+1][0]===1?q[++i][1]:'';tag(q[i][0]===1?q[i-1][1]:q[i][1],e).forEach(t=>T.add(t))}else if(q[i][0]===1)tag('',q[i][1]).forEach(t=>T.add(t))}
    out.push({kind:'mod',no:x.no,ops,tags:[...T]})
  }
  return {rows:out,big:out.filter(r=>!['same','small'].includes(r.kind)).length,small:out.filter(r=>r.kind==='small').length,same:out.filter(r=>r.kind==='same').length}
}
async function inflate(u){return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
async function docx(buf){   // Word 檔：自己解開來讀。追蹤修訂裡「刪除」的字不算
  const u=new Uint8Array(buf),v=new DataView(buf);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('這不是 Word 檔（.docx）');
  let p=v.getUint32(e+16,true),n=v.getUint16(e+10,true);const td=new TextDecoder();
  for(;n--;){const m=v.getUint16(p+10,true),c=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),o=v.getUint32(p+42,true),nm=td.decode(u.subarray(p+46,p+46+nl));
    if(nm==='word/document.xml'){const s=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),d=u.slice(s,s+c),x=td.decode(m?await inflate(d):d);
      const un=t=>t.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(_,k)=>String.fromCodePoint(+k)).replace(/&amp;/g,'&');
      const para=q=>(q.match(/<w:t[ >][^<]*<\/w:t>|<w:t>[^<]*<\/w:t>|<w:tab\/>|<w:br[^>]*\/>/g)||[]).map(k=>k.startsWith('<w:tab')?'\t':k.startsWith('<w:br')?'\n':un(k.replace(/<[^>]+>/g,''))).join('');
      const text=x.replace(/<w:tr[ >][\s\S]*?<\/w:tr>/g,r=>'<w:p><w:r><w:t>'+(r.match(/<w:tc[ >][\s\S]*?<\/w:tc>/g)||[]).map(c=>para(c)).join('，')+'</w:t></w:r></w:p>');
      return {text:(text.match(/<w:p[ >][\s\S]*?<\/w:p>/g)||[]).map(para).join('\n'),track:/<w:(ins|del) /.test(x)}}
    p+=46+nl+xl+cl}
  throw Error('這個 Word 檔裡面找不到文字')
}

import {lerp,clamp,mod,PI} from './util.js';
export const CH=['bx','by','bz','jy','pr','pt','pp','cx','cy','cz','hx','hy','hz','sq','lx','ly','lz','lt','lb','le','rx','ry','rz','rt','rb','re','lfx','lfy','lfz','lfp','lfr','rfx','rfy','rfz','rfp','rfr','ew','eh','br','mo','sm','tl'];
export const I={};CH.forEach((c,i)=>I[c]=i);export const N=CH.length;
const D=new Float64Array(N);D[I.lx]=D[I.rx]=.22;D[I.ly]=D[I.ry]=-.62;D[I.lz]=D[I.rz]=.22;D[I.by]=-.03;D[I.sm]=1;
export function P(...os){const a=Float64Array.from(D);for(const o of os)for(const k in o){const v=o[k];if(k==='L'){a[I.lx]=v[0];a[I.ly]=v[1];a[I.lz]=v[2]}else if(k==='R'){a[I.rx]=v[0];a[I.ry]=v[1];a[I.rz]=v[2]}else if(k==='B'){a[I.lx]=a[I.rx]=v[0];a[I.ly]=a[I.ry]=v[1];a[I.lz]=a[I.rz]=v[2]}
 else if(k==='e'){a[I.le]=a[I.re]=v}else if(k==='FW')a[I.lfx]=a[I.rfx]=v;else if(k==='add'){for(const q in v)a[I[q]]+=v[q]}else a[I[k]]=v}return a}
const SW=[['lx','rx'],['ly','ry'],['lz','rz'],['lt','rt'],['lb','rb'],['le','re'],['lfx','rfx'],['lfy','rfy'],['lfz','rfz'],['lfp','rfp'],['lfr','rfr']].map(a=>a.map(c=>I[c])),NG=['bx','pr','pt','cy','cz','hy','hz'].map(c=>I[c]);
export function mir(a){const b=Float64Array.from(a);for(const[x,y]of SW){b[x]=a[y];b[y]=a[x]}for(const k of NG)b[k]=-a[k];return b}
const FT=[[I.lfx,I.lfz,I.lfr,I.lfy],[I.rfx,I.rfz,I.rfr,I.rfy]];const isF=new Uint8Array(N);for(let i=I.lfx;i<=I.rfr;i++)isF[i]=1;
const smooth=k=>k*k*(3-2*k);
// 腳換位置時一定抬起來，不會在地上滑
export function mixFeet(o,a,b,k){for(let i=I.lfx;i<=I.rfr;i++)o[i]=lerp(a[i],b[i],smooth(k));for(const[x,z,r,y]of FT){const d=Math.hypot(a[x]-b[x],a[z]-b[z])+Math.abs(a[r]-b[r])*.25;if(d>.012)o[y]+=Math.sin(PI*k)*Math.min(.13,.05+d*.45)}}
export function blend(a,b,k){if(k<=0)return a;if(k>=1)return b;const o=new Float64Array(N),e=smooth(k);for(let i=0;i<N;i++)if(!isF[i])o[i]=lerp(a[i],b[i],e);
 const kl=clamp(k*2),kr=clamp(k*2-1);const l=new Float64Array(N),r=new Float64Array(N);mixFeet(l,a,b,kl);mixFeet(r,a,b,kr);for(let i=I.lfx;i<=I.lfr;i++)o[i]=l[i];for(let i=I.rfx;i<=I.rfr;i++)o[i]=r[i];return o}
// 拍點定格：每個關鍵姿勢剛好在拍子上到位，先往反方向縮一下（預備），到位後微微彈過頭再停住
export function key(u,ks,{rate=1,lead=.52,over=.16,anti=.5,cyc=true}={}){const n=ks.length,v=u*rate,i=Math.floor(v),f=v-i,g=j=>ks[cyc?mod(j,n):clamp(j,0,n-1)],a=g(i),b=g(i+1),c=g(i-1),o=new Float64Array(N);
 if(f<1-lead){const w=over*Math.sin(f*PI*2.3)*Math.exp(-f*4.5);for(let j=0;j<N;j++)o[j]=isF[j]?a[j]:a[j]+(a[j]-c[j])*w;return o}
 const k=(f-(1-lead))/lead,s=1.1,bk=k*k*((s+1)*k-s),e=lerp(smooth(k),bk,anti);for(let j=0;j<N;j++)if(!isF[j])o[j]=lerp(a[j],b[j],e);
 const w0=over*Math.sin((1-lead)*PI*2.3)*Math.exp(-(1-lead)*4.5)*(1-k)**2;for(let j=0;j<N;j++)if(!isF[j])o[j]+=(a[j]-c[j])*w0;mixFeet(o,a,b,k);return o}

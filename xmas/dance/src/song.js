import {clamp,lerp} from './util.js';
export class Song{constructor(j){Object.assign(this,j);const B=this.beats,D=(j.downbeats&&j.downbeats.length)?j.downbeats:B.filter((_,i)=>i%4===0);
  const near=t=>{let k=0;for(let i=1;i<B.length;i++)if(Math.abs(B[i]-t)<Math.abs(B[k]-t))k=i;return k};
  const di=[...new Set(D.map(near))].sort((a,b)=>a-b);this.c=new Array(B.length); // 每一拍的「數拍」編號：每小節固定 4 格
  const d0=di[0];for(let i=0;i<=d0;i++)this.c[i]=i-d0;
  for(let k=0;k<di.length;k++){const a=di[k],b=k+1<di.length?di[k+1]:B.length,n=k+1<di.length?b-a:4;for(let i=a;i<b;i++)this.c[i]=4*k+4*(i-a)/n}
  this.end=this.count(this.duration)}
 count(t){const B=this.beats,C=this.c,n=B.length;let a=0,b=n-1;if(t<=B[0])b=1;else if(t>=B[n-1])a=n-2;else{while(b-a>1){const m=(a+b)>>1;B[m]<=t?a=m:b=m}}return C[a]+(C[b]-C[a])*(t-B[a])/(B[b]-B[a])}
 time(c){const B=this.beats,C=this.c,n=B.length;let a=0,b=n-1;if(c<=C[0])b=1;else if(c>=C[n-1])a=n-2;else{while(b-a>1){const m=(a+b)>>1;C[m]<=c?a=m:b=m}}return B[a]+(B[b]-B[a])*(c-C[a])/(C[b]-C[a])}
 smp(arr,t){if(!arr||!arr.length)return 0;const x=clamp(t*30,0,arr.length-1.001),i=Math.floor(x);return lerp(arr[i],arr[Math.min(i+1,arr.length-1)],x-i)}
 voc(t){return clamp(this.smp(this.vocal,t)*.6+this.smp(this.vocal,t-.03)*.2+this.smp(this.vocal,t+.03)*.2)}
 en(t){return this.smp(this.energy,t)}}

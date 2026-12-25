import * as THREE from 'three';
export const TAU=Math.PI*2,PI=Math.PI;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,fract=x=>x-Math.floor(x);
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const mod=(a,n)=>((a%n)+n)%n;
export function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t}
export const FONT='"Microsoft JhengHei","Noto Sans TC","PingFang TC",sans-serif';
// 蓬鬆的毛球：把球面用幾層波推出去
const bump=(x,y,z,f,s)=>Math.sin(x*f+s)*Math.sin(y*f*1.1+s*2.1)*Math.sin(z*f*.93+s*.7)+.5*Math.sin(x*f*2.1+s*3)*Math.sin(y*f*1.9+s)*Math.sin(z*f*2.3+s*1.7);
export function fluffy(geo,amp,f,s=1){const p=geo.attributes.position,n=geo.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=amp*bump(x,y,z,f,s);p.setXYZ(i,x+n.getX(i)*k,y+n.getY(i)*k,z+n.getZ(i)*k)}geo.computeVertexNormals();return geo}

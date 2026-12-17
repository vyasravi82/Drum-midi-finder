function fft(r,m){const n=r.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j|=b;if(i<j){let t=r[i];r[i]=r[j];r[j]=t}}
for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<n;i+=l){let u=1,v=0;for(let k=i;k<i+l/2;k++){const h=k+l/2,x=r[h]*u-m[h]*v,y=r[h]*v+m[h]*u;r[h]=r[k]-x;m[h]=m[k]-y;r[k]+=x;m[k]+=y;const q=u*c-v*s;v=u*s+v*c;u=q}}}}
function analyze(x,sr){const N=sr>60000?2048:1024,H=N/4,F=Math.floor(x.length/H)+1,B=[[30,120],[120,400],[1500,5000],[7000,16000]];
 const E=B.map(()=>new Float32Array(F)),D=B.map(()=>new Float32Array(F)),prev=new Float32Array(N/2);
 for(let f=0;f<F;f++){const r=new Float64Array(N),m=new Float64Array(N);for(let i=0;i<N;i++){const p=f*H+i-N/2;r[i]=(x[p]||0)*(.5-.5*Math.cos(2*Math.PI*i/N))}fft(r,m);
  B.forEach(([lo,hi],b)=>{let e=0,d=0;for(let k=Math.max(1,Math.round(lo*N/sr));k<=Math.min(N/2-1,Math.round(hi*N/sr));k++){const a=Math.hypot(r[k],m[k]),l=Math.log1p(a);e+=a*a;d+=Math.max(0,l-prev[k]);prev[k]=l}E[b][f]=Math.sqrt(e);D[b][f]=d})}
 return{x,sr,H,E,D}}
function pick(a,b,sens,q=b===3?.4:.9){const e=a.E[b],d=a.D[b],F=e.length,W=Math.round(.2*a.sr/a.H),gap=.06*a.sr/a.H;
 const rise=i=>Math.max(...e.slice(i,i+5))-(i>2?Math.min(e[i-1],e[i-2],e[i-3]):0);
 const dmax=d.reduce((p,q)=>Math.max(p,q),1e-9),c=[];
 for(let i=0;i<F-1;i++){let s=0,n=0;for(let j=Math.max(0,i-W);j<Math.min(F,i+W);j++){s+=d[j];n++}
  if(d[i]>=Math.max(...d.slice(Math.max(0,i-3),i+4))&&d[i]>s/n*1.3+dmax*.04)c.push({i,r:rise(i)})}
 const rs=c.map(o=>o.r).sort((p,q)=>p-q),ref=rs[Math.floor(rs.length*q)]||1,th=ref*(.5-sens*.045),out=[];let last=-1e9;
 for(const o of c)if(o.r>th&&o.i-last>gap){out.push({i:o.i,r:o.r,rel:o.r/ref,v:Math.max(25,Math.min(127,Math.round(110*Math.sqrt(o.r/(rs[Math.floor(rs.length*.9)]||1)))))});last=o.i}
 return out}
function timeOf(a,i){const{x,sr,H}=a,from=Math.max(0,i*H-2*H),to=Math.min(x.length,i*H+3*H);let best=from,g=0,p=0;
 for(let s=Math.max(0,from-64);s<to;s+=64){let e=0;for(let j=s;j<s+64;j++)e+=(x[j]||0)**2;e=Math.sqrt(e);if(e-p>g){g=e-p;best=s}p=e}return best/sr}
function detectLane(a,k,sens){const at=(b,i)=>{const e=a.E[b];return Math.max(...e.slice(i,i+5))-(i>2?Math.min(e[i-1],e[i-2],e[i-3]):0)};
 const out=o=>({k,t:timeOf(a,o.i),v:o.v});
 const ref=b=>{const r=pick(a,b,6).map(o=>o.r).sort((p,q)=>p-q);return r[Math.floor(r.length*.9)]||1};
 const body=ref(1),snares=s=>pick(a,2,s).filter(o=>at(1,o.i)>body*.3&&at(1,o.i)>at(0,o.i)*.6&&at(2,o.i)>at(1,o.i)*.1);
 if(k===0)return pick(a,0,sens).filter(o=>o.r>at(2,o.i)*.5||at(0,o.i)>at(1,o.i)).map(out);
 if(k===1)return snares(sens).map(out);
 if(k===4)return pick(a,1,sens).filter(o=>o.r>at(0,o.i)*1.2&&o.r>at(2,o.i)*3).map(out);
 const sn=snares(6),hr=ref(3);
 return pick(a,3,Math.min(10,sens+2)).filter(o=>!sn.some(s=>Math.abs(s.i-o.i)<4&&o.r<hr*.3)).filter(o=>{
  const tail=t=>(a.E[3][o.i+Math.round(t*a.sr/a.H)]||0)/(o.r||1);return k===(tail(.45)>.25?5:tail(.13)>.22?3:2)}).map(out)}
if(typeof module!=='undefined')module.exports={analyze,detectLane};

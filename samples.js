const KIT=[["Deep kick","Punchy kick","808 kick"],["Tight snare","Fat snare","Clap"],["Crisp hat","Soft hat"],["Bright open hat","Dark open hat"],["Low tom","High tom"],["Crash","Ride"]];
function makeSample(name,sr){
 const P={"Deep kick":[50,.4,0,0],"Punchy kick":[65,.22,.15,2000],"808 kick":[45,.9,0,0],"Tight snare":[200,.16,.8,2500],"Fat snare":[160,.3,.6,1200],"Clap":[0,.22,1,1500],
 "Crisp hat":[0,.06,1,9000],"Soft hat":[0,.08,.6,7000],"Bright open hat":[0,.4,.8,8500],"Dark open hat":[0,.45,.8,5500],"Low tom":[100,.4,.05,1000],"High tom":[170,.3,.05,1500],"Crash":[0,1.4,.8,4500],"Ride":[520,1.1,.3,6000]}[name];
 const[f,len,nz,hp]=P,d=new Float32Array(Math.round(len*sr));let ph=0,seed=7,x1=0,y=0,y1=0,x2=0;const c=Math.exp(-2*Math.PI*(hp||1)/sr);
 for(let i=0;i<d.length;i++){const t=i/sr;seed=(seed*16807)%2147483647;const w=seed/1073741823-1;
  y=c*(y+w-x1);x1=w;y1=c*(y1+y-x2);x2=y;ph+=2*Math.PI*f*(1+1.5*Math.exp(-t*35))/sr;
  let env=Math.exp(-5*t/len);if(name==="Clap"&&t<.03)env=1-(t%.01)*80;
  d[i]=Math.max(-1,Math.min(1,((f?Math.sin(ph)*(1-nz*.5):0)+nz*y1)*env*.8*Math.min(1,(len-t)*200)))}
 return d}
if(typeof module!=='undefined')module.exports={KIT,makeSample};

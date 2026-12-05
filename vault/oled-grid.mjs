// Locate the illuminated rectangular border, then sample the physical R17x99 grid.
export function* recoverOLED(image,makeImage){
 // Opposite sampling origins also cover odd pixel offsets after sensor rotation.
 yield* sampleView(image,makeImage,false);
 yield* sampleView(image,makeImage,true);
}
function* sampleView({data,width:w,height:h},makeImage,reverse){
 const step=Math.max(1,Math.ceil(Math.max(w,h)/800)),W=Math.floor(w/step),H=Math.floor(h/step);
 const grey=i=>{if(reverse)i=w*h-1-i;return (data[i*4]+2*data[i*4+1]+data[i*4+2])/4};
 const small=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)small[y*W+x]=grey((y*step)*w+x*step);
 const regions=[];
 for(const cutoff of [167,122,206]){
 const seen=new Uint8Array(W*H),q=new Int32Array(W*H);
 for(let i=0;i<small.length;i++){if(seen[i]||small[i]<cutoff)continue;
 let end=1;seen[i]=1;q[0]=i;let extrema=[Infinity,-Infinity,-Infinity,Infinity],corn=[];
 for(let j=0;j<end;j++){let p=q[j],x=p%W,y=Math.floor(p/W);
 const a=[x+y,x-y,x+y,x-y];for(let k=0;k<4;k++)if((k===0||k===3)?a[k]<extrema[k]:a[k]>extrema[k]){extrema[k]=a[k];corn[k]=[x*step,y*step]}
 for(const n of [x?p-1:-1,x+1<W?p+1:-1,p-W,p+W])if(n>=0&&n<small.length&&!seen[n]&&small[n]>=cutoff){seen[n]=1;q[end++]=n}}
 if(end<100)continue;
 const dist=(a,b)=>Math.hypot(corn[a][0]-corn[b][0],corn[a][1]-corn[b][1]);
 if(dist(0,1)<dist(0,3))corn.push(corn.shift());
 let ww=dist(0,1),hh=dist(0,3),ratio=ww/hh;if(ratio<3.6||ratio>6.2||ww<110||dist(2,3)/ww<.75||dist(1,2)/hh<.7)continue;
 for(const [Wm,Hm] of [[103,21],[63,15]])regions.push({corn,Wm,Hm,score:Math.abs(Math.log(ratio/(Wm/Hm)))});
 }}
 regions.sort((a,b)=>a.score-b.score);
 for(const {corn,Wm,Hm} of regions.slice(0,16)){
 for(const c of [corn,[corn[2],corn[3],corn[0],corn[1]]]){
 const val=(u,v)=>{let x=(1-v)*((1-u)*c[0][0]+u*c[1][0])+v*((1-u)*c[3][0]+u*c[2][0]),y=(1-v)*((1-u)*c[0][1]+u*c[1][1])+v*((1-u)*c[3][1]+u*c[2][1]);return grey(Math.min(h-1,Math.max(0,Math.round(y)))*w+Math.min(w-1,Math.max(0,Math.round(x))))};
 // Fit the timing rails and the two finder patterns before sampling data.
 const marks=[];
 for(let y=0;y<Hm-4;y++)for(let x=0;x<Wm-4;x++){
 let dark;
 if(x<7&&y<7){const r=Math.max(Math.abs(x-3),Math.abs(y-3));dark=r===3||r<=1}
 else if(x>=Wm-9&&y>=Hm-9){const r=Math.max(Math.abs(x-(Wm-7)),Math.abs(y-(Hm-7)));dark=r!==1}
 else if((y===0||y===Hm-5)&&x>=9&&x<Wm-11){dark=x%2===0}
 else continue;
 marks.push([x+2.5,y+2.5,dark?-1:1])
 }
 const adjust=new Float32Array(8);
 function sample(x,y){let u=x/Wm,v=y/Hm;
 const mix=k=>(1-v)*((1-u)*adjust[k]+u*adjust[k+2])+v*((1-u)*adjust[k+6]+u*adjust[k+4]);
 return val(u+mix(0)/Wm,v+mix(1)/Hm)}
 function score(){let s=0;for(const [x,y,sign] of marks)s+=sign*sample(x,y);return s}
 let best=score();
 for(const delta of [.4,.22,.12])for(let i=0;i<8;i++){
 let orig=adjust[i],pick=orig;for(const d of [-delta,delta]){adjust[i]=orig+d;let t=score();if(t>best){best=t;pick=adjust[i]}}adjust[i]=pick
 }
 const grid=new Float32Array(Wm*Hm);
 for(let y=0;y<Hm;y++)for(let x=0;x<Wm;x++){let s=0;for(let j of [-.22,0,.22])for(let i of [-.22,0,.22])s+=sample(x+.5+i,y+.5+j);grid[y*Wm+x]=s/9}
 const ordered=grid.slice().sort();for(let f of [.45,.38,.52,.32,.58]){
 const cut=ordered[Math.floor(f*grid.length)],S=4,out=makeImage(Wm*S,Hm*S);
 for(let y=0;y<Hm*S;y++)for(let x=0;x<Wm*S;x++){let X=x>>2,Y=y>>2,i=(y*Wm*S+x)*4;out.data[i]=out.data[i+1]=out.data[i+2]=(X<2||Y<2||X>Wm-3||Y>Hm-3||grid[Y*Wm+X]>cut)?255:0;out.data[i+3]=255}
 yield out;
 }}}
}

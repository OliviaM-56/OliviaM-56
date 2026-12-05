import {icon,wax} from './art.mjs';
export function letterView(app,brand,btn,fromScan){
 app.innerHTML='<div class="letter-page"><header class="head">'+brand()+'<div class="head-end"><span class="micro">06 / 12 / 2026</span>'+btn('memory','Memory lane','back','glass-button')+'</div></header><div class="letter-travel"><div class="letter-pin"><div class="letter-origin"><div class="letter-base"></div><div class="letter-lid"><div></div>'+wax+'</div><div class="letter-sheet"><h1>Dear Aulin,</h1><p>Heyy, happy birthday to my one and only girlfriend heheheheheheeheh. Maaf kalau ini kerasa kurang persiapan, I swear aku udah nyiapin dari jauh hari tapi yk, UAS and others, I’m sorry. But I hope you like everything.</p><p>First of all, again, Happy birthday :O I hope this year will do you right, I’m wishing all the best for you. Akhirnya kita seumuran WKKWWK. Dasar tua (kamu).</p><p>Second, I just wanna tell you thank you for everything you’ve done. The good, the bad, doesn’t matter. I’m happy that I’m still here with you, and I appreciate all the things that you gave me. Even the smallest things. I might not be the best ever boyfriend, I still have a long way to go. For that, I’m thankful for everything, and also sorry that I can’t be the best yet. Maaf juga kalau akhir-akhir ini aku jadi jarang ada waktu buat kamu, kita jadi sering berantem, dan lain-lain. And most of all, thanks for holding on to me no matter the condition. You truly deserve the best and I’m trying to be one.</p><p>I hope you liked all the present. I know it’s not really the best gift in the world, not the most expensive. But, that’s quite the limit I can give you, maybe more than the initial budget tbh HAHAHAHA. Doa’in aku bisa sukses dan ngasih kamu rumah di KBP nnti kalau kamu ultah lagi wkwkwkwk.</p><p>That’s all, I’m gonna keep it short, soalnya lagi belajar hehe. But thank you for everything, I love you more than anything in the world. Kucing mucing wucicing</p><p class="signature">With love, Lutfi</p><button class="text-button again">'+icon('repeat',15)+'Open again</button></div><div class="letter-pocket"></div><i class="letter-address">For Aulin</i></div><button class="letter-cue" aria-label="Open the letter without scrolling">'+icon('up',18)+'<span class="touch-label">Swipe up to open</span><span class="mouse-label">Scroll to open</span></button></div></div><div class="letter-tail"></div></div>';
 const q=s=>app.querySelector(s),stage=q('.letter-pin'),travel=q('.letter-travel'),origin=q('.letter-origin'),paper=q('.letter-sheet'),pocket=q('.letter-pocket'),base=q('.letter-base'),lid=q('.letter-lid'),addr=q('.letter-address'),cue=q('.letter-cue'),again=q('.again'),tail=q('.letter-tail'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x);let H,h,dist,finalY,raf=0;
 function measure(){
 H=stage.offsetHeight;h=origin.offsetHeight;dist=travel.offsetHeight-H;finalY=Math.min(74,H*.13)-H*.52+h*.5;
 // The sheet is a single element. The sticky viewport releases exactly at the reading position.
 tail.style.height=Math.max(0,paper.offsetHeight+Math.min(74,H*.13)+90-H)+'px';draw()
 }
 function draw(){raf=0;const raw=clamp(scrollY/Math.max(1,dist)),p=reduce?(raw>.02?1:0):raw,a=ease(clamp(p/.28)),pull=ease(clamp((p-.16)/.65)),leave=ease(clamp((p-.65)/.35));let envelopeY=pull*h*.19+leave*(H*.65+h*.45);
 for(const n of [pocket,base,addr])n.style.transform='translateY('+envelopeY+'px)';
 lid.style.transform='translateY('+envelopeY+'px) rotateX('+(-168*a)+'deg)';lid.style.zIndex=a<.52?'4':'1';paper.style.transform='translateY('+(finalY*pull)+'px)';paper.style.clipPath=p>=.999?'none':'inset(0 0 '+Math.max(0,paper.offsetHeight-(h*.90-(finalY*pull)+envelopeY))+'px 0)';
 stage.style.overflow=p>=.999?'visible':'clip';for(const n of [pocket,base,addr,lid])n.style.visibility=p>=.999?'hidden':'visible';cue.style.opacity=1-clamp(p/.15);cue.style.visibility=p>.2?'hidden':'visible';again.style.visibility=p<.99?'hidden':'visible';
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
 cue.onclick=()=>scrollTo({top:dist,behavior:reduce?'instant':'smooth'});again.onclick=()=>scrollTo({top:0,behavior:reduce?'instant':'smooth'});
 const ro=new ResizeObserver(measure);ro.observe(origin);ro.observe(paper);ro.observe(stage);addEventListener('scroll',schedule,{passive:true});measure();
 let intro=[];
 if(fromScan&&!reduce){
   const seal=lid.querySelector('.wax'),r=seal.getBoundingClientRect();
   const dx=fromScan.x-r.left-r.width/2,dy=fromScan.y-r.top-r.height/2;
   intro.push(seal.animate([{opacity:0,transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale(.82)'},{offset:.22,opacity:1,transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px)'},{opacity:1,transform:'translate(-50%,-50%)'}],{duration:650,easing:'cubic-bezier(.2,.7,.25,1)'}));
   for(const el of [base,pocket,lid.firstElementChild,addr,paper,cue])intro.push(el.animate([{opacity:0},{offset:.25,opacity:0},{opacity:1}],{duration:650}));
 }
 return ()=>{intro.forEach(a=>a.cancel());ro.disconnect();removeEventListener('scroll',schedule);cancelAnimationFrame(raf)}
}

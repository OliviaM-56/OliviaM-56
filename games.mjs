import {addWeb} from './web-records.mjs';
import {icon,wax} from './art.mjs';
import {KEY,names,read,write} from './state.mjs';
const questions=[
 [
  "Our firsttttt date — where did we go?",
  [
   "Zootopia dan teknik ancaman pulang bareng",
   "Kame",
   "TWL",
   "Kucing"
  ],
  0
 ],
 [
  "If I’m James Bond, who are you?",
  [
   "Bond girl",
   "Blonde girl",
   "Kucing putih ngeselin",
   "Villain"
  ],
  2
 ],
 [
  "In non-invasive prenatal testing (NIPT), the trisomic fraction (TF) is calculated from excess reads of the target chromosome and compared with the fetal fraction (FF). If TF ≪ FF, which finding best explains the result?",
  [
   "True fetal aneuploidy: the excess chromosome reads match the fetal DNA fraction.",
   "Placental mosaicism: the abnormal chromosome signal in trophoblast-derived DNA is lower than the estimated fetal fraction.",
   "Maternal mosaicism: there is a chromosomal abnormality in the mother’s blood stem cells.",
   "Maternal white blood cell contamination: intact trophoblast cells failed to separate on the porous chip."
  ],
  1
 ]
];
const aspects=[1.0325520833333333, 1.3330324909747293, 0.765685019206146];
const patterns=[{cols:2,rows:2,tiles:[2,0,3,1]},{cols:3,rows:2,tiles:[4,3,1,5,0,2]},{cols:3,rows:3,tiles:[6,4,8,1,7,2,5,0,3]}];
export function gameView({app,shell,kicker,btn,go,win,progress,finishKey}){
 let cancel=()=>{},stopped=false;
 function page(){
 cancel();cancel=()=>{};if(stopped)return;
 const level=progress();if(level===9){go('key',true);return}
 const g=Math.floor(level/3),l=level%3;
 shell('memory','BIRTHDAY / PERMAINAN','game-page','<div class="game-title"><h1>'+names[g]+'.</h1><span class="pill">Level '+(l+1)+' / 3</span></div><section class="game-board glass" id="board"></section><div class="collection"><small class="micro">Letters collected</small><div class="chips">'+[...KEY].map((x,i)=>'<b class="'+(i<level?'got':'')+'">'+(i<level?x:'·')+'</b>').join('')+'</div><small>'+level+' / 9</small></div>','02');
 const board=app.querySelector('#board');let won=false;
 const victory=()=>{
   if(won||stopped)return;
   won=true;cancel();win(level);write('puzzleInProgress',null);
   board.inert=true;
   const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
   let timer=0,flight;
   cancel=()=>{clearTimeout(timer);flight?.cancel()};
   timer=setTimeout(()=>{
     if(stopped)return;
     board.inert=false;
     const slot=app.querySelectorAll('.chips b')[level], count=app.querySelector('.collection>small:last-child');
     board.innerHTML='<div class="reward"><div class="reward-key" aria-hidden="true">'+KEY[level]+'</div><h2 role="status">Letter '+KEY[level]+' found.</h2><button class="solid" id="next" disabled>'+(level===8?'See the Vault key':l===2?'Next game':'Go to level '+(l+2))+icon('arrow')+'</button></div>';
     const tile=board.querySelector('.reward-key'),next=board.querySelector('#next');
     const finish=()=>{
       if(stopped||!board.isConnected)return;
       tile.style.visibility='hidden';slot.textContent=KEY[level];slot.classList.add('got','landed');count.textContent=(level+1)+' / 9';
       next.disabled=false;
       if(level===8){
         const showKey=()=>finishKey([...app.querySelectorAll('.chips b')].map(e=>e.getBoundingClientRect()));
         next.onclick=showKey; timer=setTimeout(showKey,reduced?0:440);
       }else{next.onclick=page;next.focus({preventScroll:true})}
     };
     if(reduced||!tile.animate){finish();return}
     const a=tile.getBoundingClientRect(),b=slot.getBoundingClientRect();
     const dx=b.left-a.left+(b.width-a.width)/2,dy=b.top-a.top+(b.height-a.height)/2;
     flight=tile.animate([{opacity:0,transform:'scale(.85) rotate(-6deg)'},{offset:.24,opacity:1,transform:'scale(1) rotate(-3deg)'},{offset:.42,transform:'scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+b.width/a.width+')'}],{duration:540,easing:'ease-in-out',fill:'forwards'});
     flight.onfinish=finish;
   },g===1?1600:reduced?0:320);
 };
 const status=()=>board.querySelector('.game-note');
 if(g===0){const [q,answers,right]=questions[l];board.innerHTML='<div class="board-mark">'+icon('book',24)+'</div><h2>'+q+'</h2><div class="answers">'+answers.map((a,i)=>'<button data-answer="'+i+'"><small>'+String.fromCharCode(65+i)+'</small>'+a+'</button>').join('')+'</div><p class="game-note" role="status">Choose one answer.</p>';board.querySelectorAll('[data-answer]').forEach((b,i)=>b.onclick=()=>{addWeb('quiz','answers',...(i===right?['right']:[]));if(i===right){b.classList.add('correct');status().textContent='Correct.';victory()}else{b.disabled=true;status().textContent='Not quite. Try another answer.'}})}
 if(g===1){const {cols,rows,tiles}=patterns[l];let saved=read('puzzleInProgress',null);
 let a=(saved?.level===level&&Array.isArray(saved.tiles)&&saved.tiles.length===tiles.length&&tiles.every(v=>saved.tiles.includes(v)))?saved.tiles.slice():tiles.slice(),pick=-1;
 board.innerHTML='<h2>Put the photo back together.</h2><p class="note">Tap two pieces to swap them.</p><div class="puzzle-wrap"><div class="puzzle-grid" aria-label="Photo pieces" style="--cols:'+cols+';--rows:'+rows+'"></div></div><p class="game-note" role="status">Choose the first piece.</p>';
 const grid=board.querySelector('.puzzle-grid');
 grid.style.setProperty('--photo','url("./assets/puzzle-'+(l+1)+'.webp")');
 grid.style.aspectRatio=String(aspects[l]);
 if(l===2)grid.style.maxWidth='300px';
 function draw(){const wrap=board.querySelector('.puzzle-grid');wrap.innerHTML=a.map((id,i)=>'<button aria-label="Position '+(i+1)+', piece '+(id+1)+'" aria-pressed="'+(i===pick)+'" class="tile '+(i===pick?'picked':'')+'" style="background-position:'+(id%cols*100/(cols-1))+'% '+Math.floor(id/cols)*100/(rows-1)+'%"></button>').join('');
 wrap.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(pick===-1){pick=i;status().textContent='Choose the second piece.'}else if(i===pick){pick=-1;status().textContent='Selection cleared.'}else{[a[pick],a[i]]=[a[i],a[pick]];pick=-1;const solved=a.every((x,j)=>x===j);addWeb('puzzle','swaps',...(solved?['solved']:[]));if(solved){draw();board.classList.add('solved');status().textContent='Picture complete.';victory();return}write('puzzleInProgress',{level,tiles:a.slice()});status().textContent='Swapped. Choose two more pieces.'}draw();wrap.children[i]?.focus({preventScroll:true})})}
 draw()}
 if(g===2){const left=[.34,.55,.28][l],width=[.34,.28,.24][l],period=[3200,2900,2600][l],reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 board.innerHTML='<div class="board-mark">'+icon('heart',24)+'</div><h2>Catch the heart.</h2><p class="note">Tap when the heart is inside the green band.</p><div class="track"><div class="rail"><div class="target" style="left:'+left*100+'%;width:'+width*100+'%"></div><div class="marker">'+wax+'</div></div></div><button id="hit" class="solid">'+icon('heart')+'Start</button><p class="game-note" role="status">Start when you’re ready.</p>';
 const b=board.querySelector('#hit'),marker=board.querySelector('.marker');let running=false,start=0,raf=0,shown=0;const stop=()=>{running=false;cancelAnimationFrame(raf)};function step(now){if(!running)return;const t=((now-start)/(period*(reduced?1.5:1)))%1;shown=t<.5?t*2:2-t*2;marker.style.left=shown*100+'%';raf=requestAnimationFrame(step)}
 b.onclick=()=>{if(!running){start=performance.now();running=true;step(start);b.innerHTML=icon('heart')+'Tap now';status().textContent='Watch the heart.'}else{stop();const hit=shown>=left&&shown<=left+width;addWeb('seal','hits',...(hit?['right']:[]));if(hit){status().textContent='Right on target!';victory();return}b.textContent='Try again';status().textContent='So close. Try again.'}};
 function pause(){if(document.hidden&&running){stop();b.textContent='Restart';status().textContent='Game paused.'}}
 document.addEventListener('visibilitychange',pause);cancel=()=>{stop();document.removeEventListener('visibilitychange',pause)}
 }
 }
 page();return ()=>{stopped=true;cancel()}
}

import {decodeAulinPacket} from './vault/decode-aulin.mjs';
import {sample} from './state.mjs';
import {icon} from './art.mjs';
const isSample=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('')===sample;
export function mountScanner(root,signal,onResult){
 const q=s=>root.querySelector(s),v=q('video'),msg=q('#scanStatus'),cam=q('#cam'),photo=q('#photo'),input=q('#file'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
 let stream=null,w=null,active=false,epoch=0,next=0,objectUrl='',timeout=0,mode='';const live=id=>!signal.aborted&&id===epoch;
 function stop(){epoch++;clearTimeout(next);clearTimeout(timeout);active=false;if(w){w.terminate();w=null}stream?.getTracks().forEach(t=>t.stop());stream=null;v.pause();v.srcObject=null;v.hidden=true;root.classList.remove('live');if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=''}cam.innerHTML=icon('camera')+'Open camera'}
 function fail(t){stop();msg.textContent=t}
 const frame=(src,width,height)=>{const scale=Math.min(1,1920/Math.max(width,height));canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));ctx.drawImage(src,0,0,canvas.width,canvas.height);return ctx.getImageData(0,0,canvas.width,canvas.height)};
 function run(im,id){if(!live(id))return;try{
 if(!w){w=new Worker(new URL('./vault/worker.js',import.meta.url));w.onerror=()=>{if(live(id))fail('The scanner isn’t ready. Reload and try again.')}}
 w.onmessage=({data:d})=>{if(!live(id))return;clearTimeout(timeout);
 if(d.error){fail('Couldn’t read this image. Try a photo of the OLED.');return}
 if(d.bytes){try{decodeAulinPacket(d.bytes)}catch{fail('This barcode doesn’t match.');return}
 if(isSample(d.bytes)){fail(root.dataset.birthday==='true'?'That’s the sample. Scan the code in your fidget’s Vault menu.':'That’s the sample. Your stats haven’t changed. Scan the code on your fidget.');return}
 const box=q('.reticle').getBoundingClientRect();
 const center=box.width?{x:box.left+box.width/2,y:box.top+box.height/2}:{x:innerWidth/2,y:innerHeight/2};
 stop();onResult(d.bytes,center);return}
 if(mode==='live')next=setTimeout(()=>cameraFrame(id),210);else fail('No code found. Choose a sharp photo showing the whole barcode.')};
 clearTimeout(timeout);timeout=setTimeout(()=>{if(live(id))fail('Reading timed out. Try a closer photo.')},15000);w.postMessage({buffer:im.data.buffer,w:im.width,h:im.height},[im.data.buffer])
 }catch{fail('Can’t open the scanner in this browser.')}}
 function cameraFrame(id){if(!live(id))return;if(v.readyState<2||!v.videoWidth){next=setTimeout(()=>cameraFrame(id),120);return}try{run(frame(v,v.videoWidth,v.videoHeight),id)}catch{fail('Couldn’t capture a camera frame.')}}
 cam.onclick=async()=>{if(active){fail('Camera stopped.');return}stop();mode='live';active=true;const id=epoch;cam.innerHTML=icon('x')+'Stop';msg.textContent='Waiting for camera access…';try{const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});
 if(!live(id)){s.getTracks().forEach(t=>t.stop());return}stream=s;v.srcObject=s;v.hidden=false;await v.play();if(!live(id))return;root.classList.add('live');msg.textContent='Scanning automatically. Keep the whole barcode in focus.';cameraFrame(id)
 }catch(e){if(live(id))fail(e.name==='NotAllowedError'?'Allow camera access or choose an OLED photo.':'Camera unavailable. Choose an OLED photo instead.')}};
 photo.onclick=()=>input.click();input.onchange=async()=>{const f=input.files[0];input.value='';if(!f)return;stop();mode='photo';const id=epoch;msg.textContent='Reading OLED photo…';
 try{const img=new Image();objectUrl=URL.createObjectURL(f);img.src=objectUrl;await img.decode();if(live(id))run(frame(img,img.naturalWidth,img.naturalHeight),id)}catch{if(live(id))fail('Couldn’t open the photo. Try JPG or PNG.')}};
 function pause(){if(document.hidden&&active)fail('Camera paused. Tap Open camera to resume.')}
 document.addEventListener('visibilitychange',pause,{signal});window.addEventListener('pagehide',stop,{signal});signal.addEventListener('abort',stop,{once:true})
}

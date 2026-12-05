// Dedicated worker keeps camera movement and navigation responsive while decoding.
let ready;
self.onmessage=async ({data:m})=>{
 try{
 if(!ready){importScripts('./reader.js');ZXingWASM.prepareZXingModule({overrides:{locateFile:()=>new URL('./zxing_reader.wasm',self.location.href).href}});ready=Promise.all([import('./oled-grid.mjs'),import('./decode-aulin.mjs')])}
 const [{recoverOLED},{decodeAulinPacket}]=await ready;
 const frame=new ImageData(new Uint8ClampedArray(m.buffer),m.w,m.h),opts={formats:['RMQRCode'],tryHarder:true,tryInvert:true};
 async function attempt(im){for(const r of await ZXingWASM.readBarcodes(im,opts)){try{decodeAulinPacket(r.bytes);return Array.from(r.bytes)}catch{}}}
 let bytes=await attempt(frame);
 if(!bytes)for(const grid of recoverOLED(frame,(w,h)=>new ImageData(w,h))){bytes=await attempt(grid);if(bytes)break}
 self.postMessage({bytes:bytes||null})
 }catch(e){self.postMessage({error:true})}
}

/**
 * Decoder payload rMQR AulinFidget v1.
 * Masukkan ReadResult.bytes dari ZXing-WASM, BUKAN ReadResult.text.
 * Tidak memerlukan network atau library tambahan.
 */
export function crc32(bytes) {
  let crc = 0xFFFFFFFF;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; ++bit)
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
  }
  return (~crc) >>> 0;
}

export function decodeAulinPacket(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if(bytes[0]===65 && bytes[1]===70 && bytes[2]===2){
    const end=bytes.length-4;
    const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
    if(end<19 || bytes[3]!==1 || view.getUint32(end,true)!==crc32(bytes.subarray(0,end))) throw Error("Snapshot VAULT tidak valid.");
    let i=4;
    function take(bits){
      let n=0n;
      for(let shift=0;shift<bits && i<end;shift+=7){
        const b=bytes[i++];n|=BigInt(b&127)<<BigInt(shift);
        if(!(b&128)){if(n>=1n<<BigInt(bits))break;return bits===64?n:Number(n)}
      }
      throw Error("Data statistik tidak valid.");
    }
    const counter={total:0};for(const k of "AULIN"){counter[k]=take(32);counter.total+=counter[k]}
    const correct=take(32),wrong=take(32),tooEarly=take(32),last=take(32),best=take(32),sum=take(64);
    const memory={games:take(32),best:take(32)},whack={games:take(32),best:take(32)};
    if(i!==end)throw Error("Panjang data tidak sesuai.");
    return {schema:2,token:"TOKEN_MAIN_VAULT",counter,memory,whack,reaction:{correct,wrong,tooEarly,attempts:correct+wrong+tooEarly,lastMs:correct?last:null,bestMs:correct?best:null,meanMs:correct?Number(sum)/correct:null,sumMs:String(sum)}};
  }
  if (bytes.length !== 72) throw new Error("Panjang payload harus 72 byte.");
  if (bytes[0] !== 65 || bytes[1] !== 70 || bytes[2] !== 1)
    throw new Error("Bukan format AulinFidget v1.");
  if (bytes[3] !== 1) throw new Error("Payload bukan snapshot hasil unlock.");
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.getUint32(68, true) !== crc32(bytes.subarray(0, 68)))
    throw new Error("CRC payload tidak valid.");
  const token = String.fromCharCode(...bytes.subarray(4, 20));
  if (token !== "TOKEN_MAIN_VAULT") throw new Error("Token tidak dikenal.");
  const letters = ["A", "U", "L", "I", "N"];
  const counter = {};
  for (let i = 0; i < 5; ++i) counter[letters[i]] = v.getUint32(20 + i * 4, true);
  counter.total = letters.reduce((sum, letter) => sum + counter[letter], 0);
  const correct = v.getUint32(40, true);
  const wrong = v.getUint32(44, true);
  const tooEarly = v.getUint32(48, true);
  const sumMs = BigInt(v.getUint32(60, true)) | (BigInt(v.getUint32(64, true)) << 32n);
  const meanMs = correct
    ? Number(sumMs / BigInt(correct)) + Number(sumMs % BigInt(correct)) / correct
    : null;
  return {
    schema: 1,
    token,
    counter,
    reaction: {
      attempts: correct + wrong + tooEarly,
      correct, wrong, tooEarly,
      lastMs: correct ? v.getUint32(52, true) : null,
      bestMs: correct ? v.getUint32(56, true) : null,
      meanMs,
      // String agar JSON tetap presisi pada jumlah kumulatif yang sangat besar.
      sumMs: sumMs.toString(),
    },
  };
}

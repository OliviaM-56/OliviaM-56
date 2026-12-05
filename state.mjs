export const TEST=new URLSearchParams(location.search).get('preview')==='birthday';
export const BDAY=Date.parse('2026-12-06T00:00:00+07:00'),ANNIV=Date.parse('2027-02-05T00:00:00+07:00');
export const available=()=>TEST||Date.now()>=BDAY,KEY='UULLIUUAU';
const prefix='hi.aulin.v1.'+(TEST?'rehearsal.december.':'');
const memory=new Map();let blocked=false;
export function read(k,fallback){if(memory.has(k))return memory.get(k);try{const raw=localStorage.getItem(prefix+k);return raw===null?fallback:JSON.parse(raw)}catch{return fallback}}
export function write(k,v){memory.set(k,v);try{localStorage.setItem(prefix+k,JSON.stringify(v))}catch{if(!blocked){blocked=true;window.dispatchEvent(new Event('save-unavailable'))}}}
export function progress(){return Math.max(0,Math.min(9,Number(read('completed',0))||0))}
export const win=i=>{if(progress()===i&&i<9)write('completed',i+1)};
export const unlocked=()=>read('letter',false)===true;
export const unlock=()=>{if(available()&&progress()===9)write('letter',true)};
export const names=['A little quiz','Photo puzzle','Heart seal'];
export function timer(t){let s=Math.ceil(Math.max(0,t-Date.now())/1000);return [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(' : ')}
export const sample='41460101544f4b454e5f4d41494e5f5641554c540200000002000000010000000100000001000000010000000100000001000000b9000000b9000000b9000000000000000c8f79dd';

import {read,write} from './state.mjs';
const schema={quiz:{answers:0,right:0},puzzle:{swaps:0,solved:0},seal:{hits:0,right:0}};
export function webRecords(){const s=read('web-records',{}),r={};for(const k in schema){r[k]={};for(const f in schema[k])r[k][f]=Math.max(0,Number(s?.[k]?.[f])||0)}return r}
export function addWeb(game,...fields){const s=webRecords();for(const k of fields)s[game][k]++;write('web-records',s)}

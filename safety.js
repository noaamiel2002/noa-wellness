'use strict';
(function(root){
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
function sleepSpanMinutes(asleep,woke){
 const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
 if(typeof asleep!=='string'||typeof woke!=='string'||!time.test(asleep)||!time.test(woke)||asleep===woke)return null;
 const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
 return (minutes(woke)-minutes(asleep)+1440)%1440;
}
function validate(x,count=177){
 if(!record(x))throw Error('Invalid backup');
 let nodes=0;
 function walk(v,depth=0){
  if(++nodes>250000||depth>12)throw Error('Backup too complex');
  if(v===null||typeof v==='boolean')return;
  if(typeof v==='string'){if(v.length>1500000)throw Error('Value too large');return;}
  if(typeof v==='number'){if(!Number.isFinite(v))throw Error('Nonfinite number');return;}
  if(typeof v!=='object')throw Error('Unsupported data');
  for(const k of Object.keys(v)){if(['__proto__','constructor','prototype'].includes(k))throw Error('Unsafe key');walk(v[k],depth+1);}
 }
 walk(x);
 for(const [key,value] of Object.entries(x)){
  if(/^\d{4}-/.test(key)){
   if(!validDate(key)||!record(value))throw Error('Invalid date');
   if(value.cigarettes!==undefined&&(!Number.isSafeInteger(value.cigarettes)||value.cigarettes<0))throw Error('Invalid cigarette count');
   if(value.manualSleep!==undefined&&(!record(value.manualSleep)||sleepSpanMinutes(value.manualSleep.asleep,value.manualSleep.woke)===null))throw Error('Invalid manual sleep times');
   if(value.foods!==undefined){
    if(!Array.isArray(value.foods))throw Error('Invalid foods');
    for(const f of value.foods)if(!record(f)||!Number.isInteger(f.i)||f.i<0||f.i>=count)throw Error('Unknown food');
   }
  }
 }
 if(x.shopping!==undefined&&(!Array.isArray(x.shopping)||x.shopping.some(v=>typeof v!=='string')))throw Error('Invalid shopping');
 if(x.hairPhotos!==undefined){
  if(!Array.isArray(x.hairPhotos))throw Error('Invalid album');
  for(const p of x.hairPhotos)if(!record(p)||!validDate(p.date)||typeof p.src!=='string'||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.src))throw Error('Invalid photo');
 }
 return x;
}
const unique=a=>{const seen=new Set();return a.filter(v=>{const s=JSON.stringify(v);if(seen.has(s))return false;seen.add(s);return true;});};
function merge(a,b,count=177){
 validate(a,count);validate(b,count);
 const out=JSON.parse(JSON.stringify(a));
 for(const [key,value] of Object.entries(b)){
  if(!(key in out)){out[key]=value;continue;}
  if(Array.isArray(value)&&Array.isArray(out[key]))out[key]=unique([...out[key],...value]);
  else if(record(value)&&record(out[key])){
   for(const [k,v] of Object.entries(value)){
    if(!(k in out[key])||out[key][k]==='')out[key][k]=v;
    else if(Array.isArray(v)&&Array.isArray(out[key][k]))out[key][k]=unique([...out[key][k],...v]);
   }
  }
 }
 return validate(out,count);
}
root.NWSafety={validate,merge,validDate,sleepSpanMinutes};
})(globalThis);

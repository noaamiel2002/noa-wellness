'use strict';
const healthLimit=64*1024*1024;
async function readAppleExport(file){
 if(file.size>healthLimit)throw Error('Large file');
 if(/\.xml$/i.test(file.name))return file.text();
 const bytes=new Uint8Array(await file.arrayBuffer()), v=new DataView(bytes.buffer);
 if(bytes.length<22)throw Error('Invalid ZIP');
 for(let e=bytes.length-22;e>=Math.max(0,bytes.length-65557);e--){
  if(v.getUint32(e,true)!==0x06054b50||e+22+v.getUint16(e+20,true)!==bytes.length)continue;
  if(v.getUint16(e+4,true)||v.getUint16(e+6,true))throw Error('Multi-part ZIP');
  let p=v.getUint32(e+16,true);
  for(let i=0;i<v.getUint16(e+10,true);i++){
   if(p+46>e||v.getUint32(p,true)!==0x02014b50)throw Error('Invalid directory');
   const nameLen=v.getUint16(p+28,true), next=p+46+nameLen+v.getUint16(p+30,true)+v.getUint16(p+32,true);
   if(next>e)throw Error('Invalid directory length');
   const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+nameLen));
   if(/(^|\/)export\.xml$/i.test(name)){
    const flags=v.getUint16(p+8,true), method=v.getUint16(p+10,true), len=v.getUint32(p+20,true), size=v.getUint32(p+24,true), off=v.getUint32(p+42,true);
    if(flags&1||size>healthLimit||off+30>e||v.getUint32(off,true)!==0x04034b50)throw Error('Unsupported ZIP entry');
    const start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true);
    if(start+len>e)throw Error('Truncated ZIP');
    const compressed=bytes.subarray(start,start+len);
    if(method===0&&len===size)return new TextDecoder().decode(compressed);
    if(method!==8||typeof DecompressionStream!=='function')throw Error('Use XML');
    const reader=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    const decoder=new TextDecoder();let result='', count=0;
    while(true){const {value,done}=await reader.read();if(done)break;count+=value.length;if(count>size){await reader.cancel();throw Error('ZIP size');}result+=decoder.decode(value,{stream:true});}
    if(count!==size)throw Error('ZIP size');
    return result+decoder.decode();
   }
   p=next;
  }
  break;
 }
 throw Error('Missing export.xml');
}
function healthTimestamp(s){
 const value=String(s||'').match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d) ([+-]\d\d)(\d\d)$/);
 if(!value||!NWSafety.validDate(value[1])||!/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value[2]))return null;
 const time=Date.parse(value[1]+'T'+value[2]+value[3]+':'+value[4]);
 return Number.isFinite(time)?{day:value[1],time}:null;
}
const asleepValues=new Set(['HKCategoryValueSleepAnalysisAsleep','HKCategoryValueSleepAnalysisAsleepUnspecified','HKCategoryValueSleepAnalysisAsleepCore','HKCategoryValueSleepAnalysisAsleepDeep','HKCategoryValueSleepAnalysisAsleepREM']);
function summarizeAppleHealth(xml,days){
 // Apple's export includes a schema declaration. Strip it and reject entity declarations before parsing.
 if(/<!ENTITY/i.test(xml))throw Error('Unsupported XML');
 const clean=xml.replace(/<!DOCTYPE\s+HealthData\s*(?:\[[\s\S]*?\]\s*)?>/i,'');
 if(/<!DOCTYPE/i.test(clean))throw Error('Unsupported XML');
 const root=new DOMParser().parseFromString(clean,'application/xml').documentElement;
 if(root?.localName!=='HealthData'||root.querySelector('parsererror'))throw Error('Invalid Health export');
 const sources=new Map(), wanted=new Set(days);
 for(const rec of root.getElementsByTagName('Record')){
  const type=rec.getAttribute('type'), value=rec.getAttribute('value');
  const sleep=type==='HKCategoryTypeIdentifierSleepAnalysis'&&asleepValues.has(value);
  const steps=type==='HKQuantityTypeIdentifierStepCount'&&rec.getAttribute('unit')==='count';
  if(!sleep&&!steps)continue;
  const start=healthTimestamp(rec.getAttribute('startDate')),end=healthTimestamp(rec.getAttribute('endDate'));
  if(!start||!end||end.time<start.time||(end.day<days[0]&&!sleep)||end.day>days.at(-1))continue;
  if(steps&&(start.day!==end.day||value===null||!/^\d+(?:\.0+)?$/.test(value)||!Number.isSafeInteger(Number(value))||Number(value)<0))continue;
  const name=(rec.getAttribute('sourceName')||'Apple Health').slice(0,120), group=sleep?'sleep':'steps', key=JSON.stringify([group,name]);
  if(!sources.has(key))sources.set(key,{group,name,days:new Map(),sleepRows:[]});
  if(sleep){if(end.time-start.time<=86400000&&end.time>=Date.parse(days[0]+'T00:00:00Z')-172800000)sources.get(key).sleepRows.push([start.time,end.time,end.day]);continue;}
  const dates=sources.get(key).days;
  if(!dates.has(end.day))dates.set(end.day,[]);
  dates.get(end.day).push([start.time,end.time,steps?Number(value):0]);
 }
 return [...sources.values()].map(({group,name,days:byDay,sleepRows})=>{
  if(group==='sleep'){
   let session=[], latest=-Infinity, wakeDay='';
   const finish=()=>{if(session.length&&wanted.has(wakeDay))byDay.set(wakeDay,[...(byDay.get(wakeDay)||[]),...session]);};
   for(const [a,b,day] of sleepRows.sort((x,y)=>x[0]-y[0])){
    if(a>latest+7200000){finish();session=[];latest=-Infinity;}
    session.push([a,b,0]);if(b>=latest){latest=b;wakeDay=day;}
   }
   finish();
  }
  const totals={}, skipped=[];
  for(const [day,raw] of byDay){
   const rows=[...new Map(raw.map(row=>[JSON.stringify(row),row])).values()].sort((a,b)=>a[0]-b[0]);
   let until=-Infinity,total=0,overlap=false;
   for(const [a,b,n] of rows){if(group==='steps'){if(a<until)overlap=true;total+=n;}else total+=Math.max(0,b-Math.max(a,until));until=Math.max(b,until);}
   if(overlap||(group==='sleep'&&total>86400000)||!Number.isSafeInteger(total))skipped.push(day);
   else totals[day]=group==='sleep'?Math.round(total/60000):total;
  }
  return {group,name,totals,skipped};
 });
}
let healthDraft=null, healthMessage='', healthReading=false;
async function pickHealthFile(input){
 const file=input.files?.[0];if(!file||healthReading)return;
 healthDraft=null;healthReading=true;healthMessage=T('קוראת את הקובץ במכשיר…','Reading the file on this device…');render();
 try{
  const requestedDays=NWCore.range(date,30);
  const sources=summarizeAppleHealth(await readAppleExport(file),requestedDays);
  healthDraft={sources,period:[requestedDays[0],requestedDays[29]]};
  healthMessage=sources.length?'':T('לא נמצאו צעדים או שינה בטווח הזה. בחרי תאריך סיום אחר ונסי שוב.','No steps or sleep were found in this period. Choose a different end date and try again.');
 }catch{healthMessage=T('לא ניתן לקרוא את הקובץ. נסי לפתוח את ה־ZIP ב״קבצים״ ולבחור export.xml. מגבלת הקובץ היא 64MB.','Unable to read the file. Unzip it in Files and select export.xml. The file limit is 64 MB.');}
 finally{healthReading=false;render();}
}
function chosenHealthSources(){
 return ['sleep','steps'].map(kind=>$('health-'+kind)?.value).filter(v=>v!==''&&v!==undefined).map(Number).map(i=>healthDraft?.sources[i]).filter(Boolean);
}
function refreshHealthPreview(){
 const sources=chosenHealthSources();
 $('healthPreview').innerHTML=sources.map(s=>{
  const entries=Object.entries(s.totals).sort().reverse();
  const totalName=s.group==='sleep'?T('דקות שינה','min asleep'):T('צעדים','steps');
  return '<p><strong>'+esc(s.name)+'</strong> · '+entries.length+' '+T('ימים','days')+'<br>'+entries.slice(0,3).map(([d,n])=>d+' · '+n.toLocaleString()+' '+totalName).join('<br>')+(s.skipped.length?'<br>'+s.skipped.length+' '+T('ימים עם נתונים חופפים או חריגים דולגו','overlapping or out-of-range days skipped'):'')+'</p>';
 }).join('');
 $('saveHealthDraft').disabled=!sources.some(s=>Object.keys(s.totals).length);
}
function saveHealthDraft(){
 const sources=chosenHealthSources();
 if(!sources.some(s=>Object.keys(s.totals).length))return;
 db.appleHealth??={};
 for(const s of sources)for(const [day,value] of Object.entries(s.totals)){
  db.appleHealth[day]??={};
  db.appleHealth[day][s.group]={value,source:s.name};
 }
 save();healthDraft=null;healthMessage=T('הנתונים נשמרו בכרטיסי Apple Health.','Data saved in the Apple Health cards.');render();
}
function appleHealthPanel(){
 const d=db.appleHealth?.[date], sources=healthDraft?.sources||[];
 const picker=(kind,h,e)=>sources.some(s=>s.group===kind)?'<label>'+T(h,e)+'<select id="health-'+kind+'" onchange="refreshHealthPreview()"><option value="">'+T('בחרי מקור אחד','Choose one source')+'</option>'+sources.map((s,i)=>s.group===kind?'<option value="'+i+'">'+esc(s.name)+'</option>':'').join('')+'</select></label>':'';
 return '<section class="nw-feature"><h3>Apple Health</h3>'+wellnessDate()+'<div class="stats"><div><strong>'+((Number.isFinite(d?.steps?.value)?d.steps.value.toLocaleString():'—'))+'</strong><span>'+T('צעדים שיובאו','Imported steps')+'</span></div><div><strong>'+sleepTime(d?.sleep?.value)+'</strong><span>'+T('שינה שיובאה','Imported sleep')+'</span></div></div><details '+(healthDraft||healthMessage?'open':'')+'><summary>'+T('ייבוא מאפליקציית ״בריאות״','Import an Apple Health export')+'</summary><p>'+T('באייפון פתחי ״בריאות״ ← תמונת הפרופיל ← ייצוא כל נתוני הבריאות. שמרי ב״קבצים״ ובחרי כאן את ה־ZIP או export.xml.','On iPhone open Health → profile photo → Export All Health Data. Save to Files and choose the ZIP or export.xml here.')+' '+link('https://support.apple.com/guide/iphone/share-your-data-in-health-iph5ede58c3d/ios','Apple')+'</p><p class="muted">'+T('ייבוא ידני של צעדים ושינה בלבד, עד 30 יום עד התאריך שבחרת. הקובץ נקרא במכשיר. נתוני הייבוא מוצגים בנפרד מהרישום הידני. שינה מקובצת לפי יום היקיצה, לפי זמני המדידה.','Manual import of steps and sleep for up to 30 days ending on the selected date. The file is read on this device. Imported totals are separate from manual logs. Sleep is grouped by the end date of each sleep session.')+'</p><label>'+T('קובץ לייבוא','Import file')+'<input type="file" accept=".zip,.xml" onchange="pickHealthFile(this)" '+(healthReading?'disabled':'')+'></label><p role="status">'+esc(healthMessage)+'</p>'+(healthDraft?'<p dir="ltr">'+healthDraft.period.join(' → ')+'</p>'+picker('sleep','מקור השינה','Sleep source')+picker('steps','מקור הצעדים','Step source')+(sources.length?'<div id="healthPreview" aria-live="polite"></div><button id="saveHealthDraft" disabled onclick="saveHealthDraft()">'+T('שמירת הנתונים שנבחרו','Save selected data')+'</button>':''):'')+'</details></section>';
}

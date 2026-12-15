'use strict';
const NW_RELEASE='2026.12.15-wellness.2';
function downloadBackup(value,name){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([typeof value==='string'?value:JSON.stringify(value,null,2)],{type:'application/json'}));
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
backup=function(){
 if(loadError){downloadBackup(localStorage.getItem('nw-data')||'','noa-original-recovery.json');return;}
 downloadBackup({format:'NOA-Wellness',version:2,exportedAt:new Date().toISOString(),language:lang,data:db},'noa-backup-'+date+'.json');
};
restore=async function(el){
 try{
  const file=el.files?.[0];if(!file)return;if(file.size>20000000)throw Error('File too large');
  let x=JSON.parse(await file.text());
  if(x.format==='NOA-Wellness'){if(x.version!==2)throw Error('Unsupported version');x=x.data;}
  NWSafety.validate(x,foods.length);
  const mode=$('restoreMode')?.value||'merge';
  if(loadError&&(mode!=='replace'||!$('recoveryConfirmed')?.checked)){alert(T('ייצאי את הקובץ המקורי, ודאי שהוא נשמר בקבצים וסמני את האישור לפני החלפה.','Export the original, verify it is saved in Files, then tick the confirmation before replacement.'));return;}
  const count=Object.keys(x).filter(NWSafety.validDate).length;
  if(!confirm(T('הקובץ עבר בדיקת מבנה: ','File structure validated: ')+count+T(' ימי רישום. ',' journal days. ')+T(mode==='merge'?'למזג? ערכים קיימים יישמרו בהתנגשות.':'להחליף את כל הנתונים? שמרי גיבוי של המצב הנוכחי לפני האישור.',mode==='merge'?'Merge? Current values will be retained on conflicts.':'Replace all data? Save a current backup before confirming.')))return;
  const candidate=mode==='merge'?NWSafety.merge(db,x,foods.length):x;
  // Persist first: a failed restore must not change the in-memory journal.
  const raw=JSON.stringify(candidate);localStorage.setItem('nw-data',raw);durableRaw=raw;db=candidate;loadError=false;
  render();alert(T('השחזור נשמר בהצלחה','Restore saved successfully'));
 }catch{alert(T('השחזור לא בוצע. הקובץ אינו תקין, אינו נתמך או שאין די מקום.','Restore was not completed. The file is invalid, unsupported or storage is full.'));}
 finally{el.value='';}
};
function privacyPanel(){
 let size;try{size=(new Blob([localStorage.getItem('nw-data')||'']).size/1048576).toFixed(2)+' MB';}catch{size=T('לא זמין','Unavailable');}
 return '<section><h3>'+T('הנתונים והגיבויים שלך','Your data and backups')+'</h3><p>'+T('היומן והתמונות נשמרים בדפדפן במכשיר הזה. הגיבוי מכיל מידע אישי ואינו מוצפן. שמרי אותו במקום פרטי.','Journal and photos stay in this browser on this device. Backups contain personal information and are not encrypted. Store them privately.')+'</p><p>'+T('גודל נתוני היומן: ','Journal data size: ')+size+'</p><p id="storageEstimate" class="muted"></p><button onclick="requestPersistence()">'+T('בקשת שמירה מתמשכת','Request persistent storage')+'</button><p class="muted">'+T('הדפדפן עשוי לסרב. שמירה אינה מובטחת לאחר מחיקת נתוני אתר או הסרת האפליקציה. המשיכי לייצא גיבויים.','The browser may decline. Retention is not guaranteed after clearing website data or removing the app. Keep exporting backups.')+'</p><button onclick="backup()">'+T(loadError?'ייצוא המקור לשחזור':'ייצוא גיבוי',loadError?'Export original for recovery':'Export backup')+'</button><label>'+T('אופן השחזור','Restore mode')+'<select id="restoreMode"><option value="merge">'+T('מיזוג – שמירה על ערכים קיימים בהתנגשות','Merge – retain current values on conflicts')+'</option><option value="replace">'+T('החלפת כל הנתונים','Replace all data')+'</option></select></label>'+(loadError?'<label><input id="recoveryConfirmed" type="checkbox" style="width:auto"> '+T('ייצאתי את המקור ווידאתי שהקובץ נשמר בקבצים','I exported the original and verified the file is saved in Files')+'</label>':'')+'<label>'+T('קובץ גיבוי לשחזור','Backup file to restore')+'<input type="file" accept="application/json,.json" onchange="restore(this)"></label><p class="muted">'+T('גיבויים ישנים נתמכים. מיזוג מסיר רק כפילויות זהות; רישומים דומים עשויים להישאר.','Older backups are supported. Merge removes exact duplicates only; similar entries may both remain.')+'</p><small>'+NW_RELEASE+'</small></section>';
}
async function requestPersistence(){
 let granted=false;try{granted=await navigator.storage?.persist?.();}catch{}
 alert(T(granted?'הדפדפן אישר שמירה מתמשכת. המשיכי לגבות.':'לא התקבל אישור לשמירה מתמשכת. המשיכי לגבות.',granted?'Persistent storage granted. Keep backups.':'Persistent storage was not granted. Keep backups.'));
}
async function storageEstimate(){
 try{const s=await navigator.storage?.estimate?.();if(s&&$('storageEstimate'))$('storageEstimate').textContent=T('אחסון האתר משוער: ','Estimated site storage: ')+(Number(s.usage||0)/1048576).toFixed(2)+' / '+(Number(s.quota||0)/1048576).toFixed(2)+' MB';}catch{}
}
function comparisonImage(slot,i){const p=db.hairPhotos?.[i];if(p)$('hairCompare'+slot).src=p.src;}
function hairComparison(){
 const photos=db.hairPhotos||[];
 return '<section><h3>'+T('השוואת תמונות שיער','Hair photo comparison')+'</h3><p>'+T('צלמי באותו אור, מרחק, זווית ושביל. ההשוואה חזותית ואינה מדידה רפואית של צמיחה.','Use the same light, distance, angle and hair part. Comparisons are visual, not medical growth measurements.')+'</p>'+(photos.length<2?'<p>'+T('הוסיפי לפחות שתי תמונות לאלבום.','Add at least two album photos.')+'</p>':'<div class="comparison">'+[0,1].map(slot=>'<div><label>'+T(slot?'אחרי':'לפני',slot?'After':'Before')+'<select onchange="comparisonImage('+slot+',Number(this.value))">'+photos.map((p,i)=>'<option value="'+i+'" '+(i===(slot?0:photos.length-1)?'selected':'')+'>'+esc(p.date)+' · '+(i+1)+'</option>').join('')+'</select></label><img id="hairCompare'+slot+'" alt="'+T(slot?'אחרי':'לפני',slot?'After':'Before')+'" src="'+esc(photos[slot?0:photos.length-1].src)+'"></div>').join('')+'</div>')+'<h3>'+T('שגרת טיפוח בתאריך שנבחר','Care routine for selected date')+'</h3>'+field('careProducts','מוצרים וטיפולים שבהם השתמשתי','Products and treatments used')+field('careRoutine','שגרת חפיפה וטיפוח','Wash and care routine')+field('shedding','תיאור הנשירה לפי התרשמות אישית','Shedding – personal observation')+'<p>'+T('טיפול עדין והפחתת חום וטיפולים כימיים יכולים לצמצם נזק ושבירה. נשירה ממושכת מצריכה בירור הסיבה. היומן אינו קובע צורך בתוספים.','Gentle care and reducing heat and chemical treatments can limit damage and breakage. Persistent shedding needs assessment of its cause. This journal does not establish a need for supplements.')+' <a href="https://www.aad.org/public/diseases/hair-loss/treatment/tips" target="_blank" rel="noopener">AAD</a></p></section>';
}
function applePanel(){
 return '<section><h3>Apple Health / Shortcuts</h3><p>'+T('אין כאן חיבור ישיר ל־HealthKit. אפשר לייבא קובץ JSON יומי מ־Apple Shortcuts, ללא שרת. הקובץ נקרא במכשיר בלבד.','There is no direct HealthKit connection. Import a daily JSON file from Apple Shortcuts without a server. The file is read on this device only.')+'</p><ol><li>'+T('בקיצורים הוסיפי Find Health Samples וסנני צעדים לטווח יום אחד.','In Shortcuts, add Find Health Samples and filter steps to a single day.')+'</li><li>'+T('בחרי מקור אחד כדי לא לספור דגימות מהשעון ומהאייפון פעמיים. סכמי את הדגימות.','Use one source to avoid counting watch and phone samples twice. Sum the samples.')+'</li><li>'+T('צרי Dictionary עם date ו־steps והשתמשי ב־Save File לשמירת JSON.','Create a Dictionary with date and steps, then use Save File to save JSON.')+'</li><li>'+T('בחרי את הקובץ כאן. אפשר להוסיף water במ״ל ו־hours בשעות.','Choose the file here. Optional water is in ml and hours is sleep duration in hours.')+'</li></ol><pre dir="ltr">{"date":"2026-12-15","steps":6200,"water":1500,"hours":8}</pre><p>'+T('הקיצור דורש הגדרה ידנית והרשאת בריאות באייפון. הייבוא אינו סנכרון אוטומטי ואינו תומך בקובץ XML המלא של Apple Health.','The shortcut requires manual setup and Health permission on the iPhone. This import is not automatic sync and does not support the full Apple Health XML export.')+' <a href="https://support.apple.com/guide/shortcuts/intro-to-find-and-filter-actions-apd3c845e881/ios" target="_blank" rel="noopener">Apple</a></p><label>'+T('ייבוא קובץ יומי','Import daily file')+'<input type="file" accept="application/json,.json" onchange="importHealth(this)"></label></section>';
}
async function importHealth(el){
 try{
  const f=el.files?.[0];if(!f)return;if(f.size>100000)throw Error();
  const x=JSON.parse(await f.text());if(!NWSafety.validDate(x.date))throw Error();
  let values={};for(const [k,max] of [['steps',200000],['water',20000],['hours',24]])if(x[k]!==undefined){if(typeof x[k]!=='number'||!Number.isFinite(x[k])||x[k]<0||x[k]>max||(k==='steps'&&!Number.isInteger(x[k])))throw Error();values[k]=x[k];}
  if(!Object.keys(values).length)throw Error();
  if(!confirm(T('להחיל את הערכים הבאים בתאריך ','Apply these values on ')+x.date+'?\\n'+JSON.stringify(values)))return;
  const candidate=JSON.parse(JSON.stringify(db));candidate[x.date]??={};Object.assign(candidate[x.date],values);NWSafety.validate(candidate,foods.length);
  if(loadError)throw Error();
  const raw=JSON.stringify(candidate);localStorage.setItem('nw-data',raw);db=candidate;durableRaw=raw;date=x.date;render();
 }catch{alert(T('הייבוא לא בוצע. בדקי את הקובץ ואת המקום הפנוי.','Import was not completed. Check the file and available storage.'));}
 finally{el.value='';}
}
const previousRender=render;
render=function(){
 previousRender();
 if(loadError)$('app').insertAdjacentHTML('afterbegin','<section role="alert"><p>'+T('הנתונים השמורים אינם קריאים. שמירה נחסמה להגנה על המקור.','Stored data is unreadable. Saving is blocked to protect the original.')+'</p><button onclick="backup()">'+T('ייצוא המקור לשחזור','Export original for recovery')+'</button></section>');
 if(page===2)$('app').insertAdjacentHTML('beforeend',hairComparison());
 if(page===4){const old=[...$('app').querySelectorAll('section')].find(s=>s.querySelector('button[onclick="backup()"]'));if(old)old.outerHTML=privacyPanel();else $('app').insertAdjacentHTML('beforeend',privacyPanel());$('app').insertAdjacentHTML('beforeend',applePanel());storageEstimate();}
};
render();
if('serviceWorker' in navigator){
 let refreshing=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing)location.reload();});
 navigator.serviceWorker.ready.then(reg=>{
  function show(){if(!reg.waiting||$('updateBanner'))return;const banner=document.createElement('div');banner.id='updateBanner';banner.className='update-banner';banner.textContent=T('עדכון מוכן. שמרי שדות פתוחים לפני העדכון. ','Update ready. Save open fields first. ');const b=document.createElement('button');b.textContent=T('עדכון ורענון','Update and refresh');b.onclick=()=>{refreshing=true;reg.waiting?.postMessage({type:'ACTIVATE_UPDATE'});};banner.appendChild(b);document.querySelector('header').after(banner);}
  show();reg.addEventListener('updatefound',()=>{const sw=reg.installing;sw?.addEventListener('statechange',()=>{if(sw.state==='installed')show();});});
 }).catch(console.warn);
}

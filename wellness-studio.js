'use strict';
const wellnessHabits=[
 ['outdoors','זמן קצר בחוץ','A little time outdoors'],
 ['movement','הפסקת תנועה','Movement break'],
 ['winddown','הורדת הילוך בערב','Evening wind-down']
];
let calmUntil=0,calmTick=null;
function wellnessDate(){return '<label>'+T('תאריך','Date')+'<input type="date" value="'+esc(date)+'" onchange="if(NWSafety.validDate(this.value)){date=this.value;healthDraft=null;render()}"></label>';}
function sleepTime(minutes){
 if(!Number.isFinite(minutes))return '—';
 return T(Math.floor(minutes/60)+' ש׳ '+minutes%60+' דק׳',Math.floor(minutes/60)+' h '+minutes%60+' min');
}
function bedtime(wake,goal,latency){
 if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(wake)||!Number.isFinite(goal)||goal<=0||goal>24||!Number.isFinite(latency)||latency<0||latency>720)return '—';
 const [h,m]=wake.split(':').map(Number);
 const minute=((Math.round(h*60+m-goal*60-latency)%1440)+1440)%1440;
 return String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
}
function manualSleepMinutes(key){
 const entry=db[key],hours=entry?.hours;
 return hours!==undefined&&hours!==''&&Number.isFinite(Number(hours))?Math.round(Number(hours)*60):null;
}
function loggedSleepTimes(key){
 const times=db[key]?.manualSleep;
 return times&&NWSafety.sleepSpanMinutes(times.asleep,times.woke)===manualSleepMinutes(key)?times:null;
}
function manualSleepPanel(){
 const times=loggedSleepTimes(date),minutes=manualSleepMinutes(date);
 return '<section class="nw-feature"><h3>'+T('רישום שינה ידני','Manual sleep log')+'</h3><p>'+T('בחרי למעלה את התאריך שבו קמת. אם נרדמת לפני חצות, בחרי את שעת ההירדמות מהערב הקודם.','Select the date you woke up above. If you fell asleep before midnight, enter the time from the previous evening.')+'</p><form oninput="previewManualSleep(this)" onsubmit="saveManualSleep(event)"><div class="nw-grid"><label>'+T('מתי נרדמתי','When I fell asleep')+'<input name="asleep" type="time" required value="'+esc(times?.asleep??'')+'"></label><label>'+T('מתי קמתי','When I woke up')+'<input name="woke" type="time" required value="'+esc(times?.woke??'')+'"></label></div><p>'+T('משך השינה: ','Sleep duration: ')+'<output id="manualSleepPreview">'+sleepTime(minutes)+'</output></p><button>'+T('שמירת שעות השינה','Save sleep times')+'</button></form><details><summary>'+T('הזנת משך השינה בלבד','Enter duration only')+'</summary><form onsubmit="saveManualSleepDuration(event)"><label>'+T('כמה שעות ישנתי','Hours I slept')+'<input name="hours" type="number" min="0" max="24" step="any" required value="'+esc(day().hours??'')+'"></label><button>'+T('שמירת משך השינה','Save sleep duration')+'</button></form></details><p id="manualSleepStatus" role="status"></p></section>';
}
function previewManualSleep(form){
 $('manualSleepPreview').textContent=sleepTime(NWSafety.sleepSpanMinutes(form.elements.asleep.value,form.elements.woke.value));
}
function saveManualSleep(event){
 event.preventDefault();
 const {asleep,woke}=event.currentTarget.elements;
 const minutes=NWSafety.sleepSpanMinutes(asleep.value,woke.value);
 if(minutes===null){
  $('manualSleepStatus').textContent=T('בחרי שעות הירדמות וקימה שונות.','Choose different sleep and wake times.');
  return;
 }
 storeManualSleep(Math.round(minutes*100/60)/100,{asleep:asleep.value,woke:woke.value});
}
function saveManualSleepDuration(event){
 event.preventDefault();
 const input=event.currentTarget.elements.hours;
 const hours=input.valueAsNumber;
 if(!Number.isFinite(hours)||hours<0||hours>24)return;
 storeManualSleep(hours,null);
}
function storeManualSleep(hours,times){
 if(loadError)return;
 const entry=day();
 entry.hours=hours;
 if(times)entry.manualSleep=times;
 else delete entry.manualSleep;
 try{save();}catch{return;}
 render();
 $('manualSleepStatus').textContent=T('רישום השינה נשמר לתאריך '+date+'.','Sleep saved for '+date+'.');
}
function sleepPlanner(){
 const d=day(),plan=bedtime(d.wake||'07:00',Number(d.goal??8),Number(d.latency??15));
 const rows=NWCore.range(date,7).map(key=>{
  const times=loggedSleepTimes(key), imported=db.appleHealth?.[key]?.sleep?.value;
  return '<tr><th scope="row">'+key.slice(5)+'</th><td>'+sleepTime(manualSleepMinutes(key))+(times?'<br><small dir="ltr">'+esc(times.asleep)+' – '+esc(times.woke)+'</small>':'')+'</td><td>'+sleepTime(imported)+'</td></tr>';
 }).join('');
 return '<section class="nw-feature nw-sleep"><h2>'+T('מרכז שינה','Sleep center')+'</h2>'+wellnessDate()+'<div class="nw-plan"><strong dir="ltr">'+plan+'</strong><span>'+T('שעת כניסה למיטה לפי התכנון שלך','Your planned time to get into bed')+'</span></div><details '+((d.wake===undefined&&d.goal===undefined&&d.latency===undefined)?'open':'')+'><summary>'+T('תכנון הלילה','Plan tonight')+'</summary><form onsubmit="saveSleepPlan(event)"><div class="nw-grid"><label>'+T('שעת יקיצה','Wake time')+'<input name="wake" type="time" required value="'+esc(d.wake||'07:00')+'"></label><label>'+T('יעד שעות שינה','Sleep goal in hours')+'<input name="goal" type="number" min="0.25" max="24" step="any" required value="'+esc(d.goal??8)+'"></label><label>'+T('דקות עד להירדמות','Minutes to fall asleep')+'<input name="latency" type="number" min="0" max="720" step="any" required value="'+esc(d.latency??15)+'"></label></div><button>'+T('עדכון התכנון','Update plan')+'</button></form></details></section>'+manualSleepPanel()+'<section class="nw-feature"><h3>'+T('שבעת הלילות האחרונים','Last seven nights')+'</h3><div class="table-scroll"><table><thead><tr><th>'+T('תאריך','Date')+'</th><th>'+T('ידני','Manual')+'</th><th>Apple Health</th></tr></thead><tbody>'+rows+'</tbody></table></div><button onclick="go(5)">'+T('פתיחת כלי הרווחה וייבוא שינה','Open wellness tools and import sleep')+'</button></section>';
}
function saveSleepPlan(event){
 event.preventDefault();const input=event.currentTarget.elements,wake=input.wake.value,goal=Number(input.goal.value),latency=Number(input.latency.value);
 if(bedtime(wake,goal,latency)==='—')return;
 Object.assign(day(),{wake,goal,latency});save();render();
}
function toggleWellnessHabit(id,checked){
 if(!wellnessHabits.some(h=>h[0]===id))return;
 const d=day();d.wellnessHabits??={};d.wellnessHabits[id]=checked;save();render();
}
function calmStatus(){
 const target=$('calmTime');if(!target)return;
 const seconds=Math.max(0,Math.ceil((calmUntil-Date.now())/1000));
 target.textContent=calmUntil===0?'1:00':seconds===0?T('סיימת','Done'):Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 if(!seconds&&calmTick!==null){clearInterval(calmTick);calmTick=null;}
}
function startCalm(){
 calmUntil=Date.now()+60000;
 if(calmTick!==null)clearInterval(calmTick);
 calmStatus();calmTick=setInterval(()=>{if(Date.now()>=calmUntil){clearInterval(calmTick);calmTick=null;}calmStatus();},250);
}
function stopCalm(){if(calmTick!==null)clearInterval(calmTick);calmTick=null;calmUntil=0;calmStatus();}
function wellnessStudio(){
 const selected=day().wellnessHabits||{};
 return '<section class="hero nw-studio"><h2>'+T('זמן לעצמי','Time for me')+'</h2><p>'+T('הרגלים קטנים, רגע של שקט ומעקב שאפשר לקחת לרופאה.','Small habits, a quiet moment, and notes you can bring to a clinician.')+'</p></section><section class="nw-feature nw-home"><div><h3>'+T('אימוני ישבן בבית','Home glute training')+'</h3><p>'+T('תוכנית ל־8 שבועות, ספריית תרגילים ותזונה','Eight-week plan, exercise library and nutrition')+'</p></div><button onclick="go(6)">'+T('לתוכנית האימונים','Open training plan')+'</button></section><section class="nw-feature"><h3>'+T('מה עשיתי בשביל עצמי','What I did for myself')+'</h3>'+wellnessDate()+'<div class="nw-grid">'+wellnessHabits.map(([k,h,e])=>'<label class="nw-habit"><input type="checkbox" '+(selected[k]?'checked':'')+' onchange="toggleWellnessHabit(\''+k+'\',this.checked)">'+T(h,e)+'</label>').join('')+'</div></section><section class="nw-feature"><h3>'+T('דקה של שקט','One quiet minute')+'</h3><p>'+T('שבי בנוח ונשמי בקצב שנעים לך.','Sit comfortably and breathe at a pace that feels natural.')+'</p><p class="nw-plan"><strong id="calmTime" dir="ltr">1:00</strong></p><div class="row"><button onclick="startCalm()">'+T('התחלה','Start')+'</button><button onclick="stopCalm()">'+T('איפוס','Reset')+'</button></div></section><section class="nw-feature"><h3>'+T('פתקים לביקור אצל הרופאה','Notes for an appointment')+'</h3><p>'+T('מה שמת לב אליו היום? אפשר לתעד מקום, מועד או שינוי.','What did you notice today? You can record where, when or what changed.')+'</p><textarea id="wellnessNote" aria-label="'+T('פתק אישי','Personal note')+'" maxlength="2000" rows="3">'+esc(typeof day().wellnessNote==='string'?day().wellnessNote:'')+'</textarea><button onclick="saveWellnessNote()">'+T('שמירת פתק','Save note')+'</button><p id="noteStatus" role="status"></p></section>'+appleHealthPanel();
}
function saveWellnessNote(){day().wellnessNote=$('wellnessNote').value.slice(0,2000);save();$('noteStatus').textContent=T('הפתק נשמר לתאריך שנבחר.','Note saved for the selected date.');}
const studioBaseRender=render;
render=function(){
 if(page!==5)studioBaseRender();
 else{document.documentElement.lang=lang;document.documentElement.dir=T('rtl','ltr');$('lang').textContent=T('EN','עברית');$('app').innerHTML=wellnessStudio();calmStatus();}
 if(page===3)$('app').innerHTML=sleepPlanner();
 if(page===0)$('app').querySelector?.('.today-shortcuts')?.insertAdjacentHTML('afterend','<section class="nw-feature nw-home"><div><h3>'+T('זמן לעצמי','Time for me')+'</h3><p>'+T('הרגלים, דקת שקט ו־Apple Health','Habits, a quiet minute and Apple Health')+'</p></div><button onclick="go(5)">'+T('לכלים שלי','Open my tools')+'</button></section>');
};

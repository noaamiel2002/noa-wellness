'use strict';

const exerciseVideos = {
 thrust:['186VHvxyhzk','UCLA Health'], squat:['FuASNT_jRNlM','UCLA Health'],
 hinge:['Xhz84oo2SNo','UCLA Health'], split:['vPRdm2PCDUg','Bodyweight exercise demo',189,216],
 bridge:['AeZPgIGtGWg','UCLA Health'], singleBridge:['p-XVfkvtUPY','UCSF Sports Medicine'],
 lunge:['vPRdm2PCDUg','Bodyweight exercise demo',257,289], step:['wmQX_XQLnXo','Keele University'],
 bulgarian:['hbw7hdyOpq0','NASM'], kick:['EtSJ8rwm5M8','PureGym'],
 lateral:['g9FtnmsIYgI','Baptist Health'], band:['g0O6nPe0piY','Made Possible Personal Training']
};
function exerciseDemo(key){
 const [video,source,start,end]=exerciseVideos[key];
 const watch='https://www.youtube.com/watch?v='+video+(start?'&t='+start+'s':'');
 return '<div class="glute-demo"><button type="button" data-exercise="'+key+'" onclick="playExerciseDemo(this)">'+T('ניגון הדגמה','Play demo')+'</button> '+link(watch,'YouTube · '+source)+'</div>';
}
function playExerciseDemo(button){
 const key=button.dataset.exercise;
 if(!Object.hasOwn(exerciseVideos,key))return;
 const [video,,start,end]=exerciseVideos[key];
 const player=document.createElement('iframe');
 player.className='glute-player';
 player.title=T('הדגמה: ','Demo: ')+T(...gluteExercises[key].slice(0,2));
 player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
 player.allowFullscreen=true;
 player.referrerPolicy='strict-origin-when-cross-origin';
 const options=new URLSearchParams({autoplay:'1',playsinline:'1'});
 if(start)options.set('start',String(start));
 if(end)options.set('end',String(end));
 player.src='https://www.youtube-nocookie.com/embed/'+video+'?'+options;
 button.parentElement.appendChild(player);
 button.disabled=true;
}
function priorExercise(key,endDate){
 for(const d of Object.keys(db).filter(k=>NWSafety.validDate(k)&&k<endDate).sort().reverse()){
  for(const log of Object.values(db[d]?.gluteWorkouts||{}).reverse()){
   const row=Array.isArray(log?.work)&&log.work.find(x=>x?.id===key&&['sets','reps','kg'].some(k=>Number.isFinite(x[k])));
   if(row)return {d,row};
  }
 }
 return null;
}
function priorExerciseText(key){
 const previous=priorExercise(key,date);
 if(!previous)return T('אין רישום קודם לתרגיל הזה.','No earlier log for this exercise.');
 const {d,row}=previous;
 const parts=[d];
 for(const [k,h,e] of [['sets','סטים','sets'],['reps','חזרות בסט האחרון','last-set reps'],['kg','ק״ג נוספים','kg added']]){
  if(Number.isFinite(row[k]))parts.push(row[k]+' '+T(h,e));
 }
 return T('בפעם הקודמת','Last time')+' · '+parts.join(' · ');
}
function refreshPriorExercise(select){
 const key=select.value;
 if(!Object.hasOwn(gluteExercises,key))return;
 const field=select.closest('fieldset');
 field.querySelector('.prior-exercise').textContent=priorExerciseText(key);
 field.querySelector('.row-exercise-demo').innerHTML=exerciseDemo(key);
}

const sleepTags=[
 ['coffee','קפה מאוחר','Late caffeine'],['nap','תנומה','Nap'],
 ['stress','יום לחוץ','Stressful day'],['late','לילה לא שגרתי','Unusual night']
];
function morningRating(value){
 return Number.isInteger(value)&&value>=1&&value<=5?value:'—';
}
function sleepCheckIn(){
 const d=day().morningSleep||{};
 const rating=(name,h,e)=>'<label>'+T(h,e)+'<select name="'+name+'"><option value="">'+T('בחרי דירוג','Choose rating')+'</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(d[name]===n?'selected':'')+'>'+n+(n===1?T(' · נמוך',' · low'):n===5?T(' · גבוה',' · high'):'')+'</option>').join('')+'</select></label>';
 const rows=NWCore.range(date,7).reverse().filter(key=>db[key]?.morningSleep).map(key=>{
  const note=db[key].morningSleep, manual=manualSleepMinutes(key), apple=db.appleHealth?.[key]?.sleep?.value;
  const time=Number.isFinite(apple)?sleepTime(apple)+' (Apple)':manual!==null?sleepTime(manual)+' ('+T('ידני','manual')+')':'—';
  return '<tr><th scope="row">'+key.slice(5)+'</th><td>'+time+'</td><td>'+morningRating(note.quality)+'</td><td>'+morningRating(note.rested)+'</td><td>'+esc(note.awakenings??'—')+'</td><td>'+sleepTags.filter(([id])=>Array.isArray(note.tags)&&note.tags.includes(id)).map(([,h,e])=>T(h,e)).join(', ')+'</td></tr>';
 }).join('');
 return '<section class="nw-feature"><h3>'+T('איך קמתי?','How did I wake up?')+'</h3><form onsubmit="saveMorningSleep(event)"><div class="nw-grid">'+rating('quality','איכות השינה','Sleep quality')+rating('rested','כמה רעננה קמתי','How rested I felt')+'<label>'+T('יקיצות בלילה','Night awakenings')+'<input type="number" name="awakenings" min="0" max="99" step="1" value="'+esc(d.awakenings??'')+'"></label></div><div class="nw-grid">'+sleepTags.map(([id,h,e])=>'<label class="nw-habit"><input type="checkbox" name="'+id+'" '+(Array.isArray(d.tags)&&d.tags.includes(id)?'checked':'')+'>'+T(h,e)+'</label>').join('')+'</div><p><button>'+T('שמירת בדיקת הבוקר','Save morning check-in')+'</button></p></form><p id="morningSleepStatus" role="status"></p><details><summary>'+T('בדיקות הבוקר בשבוע האחרון','Morning check-ins over the past week')+'</summary>'+(rows?'<div class="table-scroll"><table><thead><tr>'+[['תאריך','Date'],['משך השינה','Sleep duration'],['איכות','Quality'],['רעננות','Rested'],['יקיצות','Awakenings'],['תגיות','Tags']].map(x=>'<th scope="col">'+T(...x)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>':'<p>'+T('רישום הבוקר הראשון יופיע כאן.','Your first check-in will appear here.')+'</p>')+'</details><p class="muted">'+link('https://drcolleencarney.com/wp-content/uploads/2013/05/CSD.pdf','Consensus Sleep Diary')+'</p></section>';
}
function saveMorningSleep(event){
 event.preventDefault();
 const fields=event.currentTarget.elements, note={};
 for(const k of ['quality','rested','awakenings']){
  if(fields[k].value==='')continue;
  const n=Number(fields[k].value), limits=k==='awakenings'?[0,99]:[1,5];
  if(!Number.isInteger(n)||n<limits[0]||n>limits[1])return;
  note[k]=n;
 }
 const tags=sleepTags.filter(([k])=>fields[k].checked).map(([k])=>k);
 if(tags.length)note.tags=tags;
 if(!Object.keys(note).length){$('morningSleepStatus').textContent=T('בחרי לפחות ערך אחד לשמירה.','Choose at least one value to save.');return;}
 day().morningSleep=note;save();render();
 $('morningSleepStatus').textContent=T('בדיקת הבוקר נשמרה.','Morning check-in saved.');
}

const mealFilters=[
 ['egg','ביצים','Eggs',/egg/i],['yogurt','יוגורט','Yogurt',/yogurt/i],
 ['tofu','טופו','Tofu',/tofu/i],['fish','דגים','Fish',/salmon|sardine|tuna/i],
 ['pulse','קטניות','Legumes',/lentil|chickpea|bean|edamame|hummus/i],
 ['cheese','גבינה','Cheese',/cheese/i]
];
// Estimates for the recipes as written, with prepared ingredients available.
const mealMinutes=[5,15,30,15,30,15,15,30,5,5,15,15,15,5,30,5,15,30,15,5,15];
function mealIdeasFor(minutes,key){
 const filter=mealFilters.find(item=>item[0]===key)?.[3];
 return mealRecipes.map((recipe,i)=>({recipe,i,minutes:mealMinutes[i]}))
  .filter(x=>x.minutes<=minutes&&(!filter||x.recipe[2].some(([ingredient])=>filter.test(ingredient))))
  .sort((a,b)=>a.minutes-b.minutes);
}
function mealIdeasPanel(){
 return '<section class="nw-feature"><h3>'+T('מה לאכול עכשיו?','What can I eat now?')+'</h3><div class="nw-grid"><label>'+T('זמן פנוי','Time available')+'<select id="mealIdeaTime" onchange="renderMealIdeas()">'+[5,15,30].map(n=>'<option value="'+n+'" '+(n===15?'selected':'')+'>'+n+' '+T('דקות','minutes')+'</option>').join('')+'</select></label><label>'+T('מה יש בבית?','What’s at home?')+'<select id="mealIdeaIngredient" onchange="renderMealIdeas()"><option value="">'+T('כל האפשרויות','Any ingredient')+'</option>'+mealFilters.map(([id,h,e])=>'<option value="'+id+'">'+T(h,e)+'</option>').join('')+'</select></label></div><p class="muted">'+T('הזמנים משוערים ומניחים שמצרכים שמסומנים כמבושלים כבר מוכנים. דפדפי במצרכים לפני הרישום.','Times are estimates and assume ingredients listed as cooked are ready. Check the ingredients before logging.')+'</p><div id="mealIdeaResults"></div></section>';
}
function renderMealIdeas(){
 const time=Number($('mealIdeaTime').value)||15, key=$('mealIdeaIngredient').value;
 const results=mealIdeasFor(time,key);
 $('mealIdeaResults').innerHTML=results.map(({recipe,i,minutes})=>{
  const total=NWCore.totals(recipeEntries(i));
  const protein=total.coverage.protein===total.count&&total.count>0?fmt(total.values.protein)+' '+T('גרם חלבון למנה','g protein per serving'):T('נתוני חלבון חלקיים','Incomplete protein data');
  return '<details><summary class="recipe-summary">'+recipePhoto(i,true)+'<span>'+esc(T(recipe[0],recipe[1]))+' · '+minutes+' '+T('דק׳','min')+' · '+protein+'</span></summary>'+recipePhoto(i)+'<ul>'+recipe[2].map(([ingredient,g])=>'<li>'+esc(T(foods[foodIndex(ingredient)][1],ingredient))+' · '+g+' g</li>').join('')+'</ul><p>'+esc(T(recipe[3],recipe[4]))+'</p><button onclick="logRecipe('+i+')">'+T('הוספת מנה ליומן','Log a serving')+'</button></details>';
 }).join('')||'<p>'+T('אין כרגע התאמה. נסי לבחור יותר זמן או מצרך אחר.','No match yet. Try a longer time or a different ingredient.')+'</p>';
}
function smokingCountText(){
 const count=db[date]?.cigarettes;
 return count===undefined?T('טרם נרשמה כמות','No count logged'):String(count);
}
function smokingWeekRows(){
 return NWCore.range(date,7).reverse().map(key=>{
  const count=db[key]?.cigarettes;
  return '<tr><th scope="row"><time datetime="'+key+'">'+key+'</time></th><td>'+(count??T('ללא רישום','Not logged'))+'</td></tr>';
 }).join('');
}
function smokingPanel(){
 return `<section class="nw-feature" aria-labelledby="smokingHeading">
 <h3 id="smokingHeading">${T('מעקב עישון','Smoking tracker')}</h3>
 <p><time datetime="${esc(date)}">${esc(date)}</time> · ${T('סיגריות שנרשמו','Cigarettes logged')}: <strong id="smokingCount" role="status">${smokingCountText()}</strong></p>
 <button type="button" onclick="addCigarette()">${T('+ סיגריה אחת','+ One cigarette')}</button>
 <details>
  <summary>${T('עדכון הכמות היומית','Edit daily count')}</summary>
  <form onsubmit="editCigaretteCount(event)">
   <label>${T('מספר סיגריות','Number of cigarettes')} <input id="smokingTotal" name="total" type="number" min="0" step="1" inputmode="numeric" required value="${db[date]?.cigarettes??''}"></label>
   <button>${T('שמירת כמות','Save count')}</button>
  </form>
 </details>
 <details>
  <summary>${T('7 ימים עד התאריך שבחרת','7 days ending on the selected date')}</summary>
  <div class="table-scroll"><table><thead><tr><th scope="col">${T('תאריך','Date')}</th><th scope="col">${T('סיגריות','Cigarettes')}</th></tr></thead><tbody id="smokingWeek">${smokingWeekRows()}</tbody></table></div>
 </details>
 </section>`;
}
function saveCigaretteCount(count){
 if(!Number.isSafeInteger(count)||count<0){
  alert(T('הזיני מספר שלם של 0 ומעלה.','Enter a whole number of zero or more.'));
  return;
 }
 const previous=db[date]??{};
 db[date]={...previous,cigarettes:count};
 try{save();}
 catch{
  if(loadError)db[date]=previous;
  return;
 }
 $('smokingCount').textContent=smokingCountText();
 $('smokingTotal').value=String(count);
 $('smokingWeek').innerHTML=smokingWeekRows();
}
function addCigarette(){
 saveCigaretteCount((db[date]?.cigarettes??0)+1);
}
function editCigaretteCount(event){
 event.preventDefault();
 saveCigaretteCount(event.currentTarget.elements.total.valueAsNumber);
}

const beforeWellnessAdditions=render;
render=function(){
 beforeWellnessAdditions();
 const app=$('app');
 if(page===0)app.querySelector('.today-shortcuts')?.insertAdjacentHTML('afterend',smokingPanel());
 if(page===3)app.insertAdjacentHTML('beforeend',sleepCheckIn());
 if(page===5||page===6){
  app.insertAdjacentHTML('beforeend',mealIdeasPanel());
  renderMealIdeas();
 }
};

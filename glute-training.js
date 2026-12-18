'use strict';
const gluteExercises = {
 thrust: ['היפ תראסט', 'Hip thrust', 'ספה יציבה צמודה לקיר ותיק מרופד', 'Stable couch against a wall and a padded backpack', 'השעני את השכמות על הספה. דחפי דרך כפות הרגליים והרימי אגן עד שהגו והירכיים בקו אחד. הורידי בשליטה. חלופה על הרצפה: גשר ישבן.', 'Rest your shoulder blades on the couch. Press through your feet and lift until your torso and thighs align. Lower with control. Floor alternative: glute bridge.'],
 squat: ['סקוואט עם תיק', 'Backpack squat', 'תיק או משקל גוף', 'Backpack or bodyweight', 'החזיקי את התיק קרוב לחזה. כופפי ברכיים וירכיים יחד ורדי לעומק שנוח לך. לחצי דרך כל כף הרגל כדי לעמוד.', 'Hold the backpack close to your chest. Bend hips and knees together to a comfortable depth. Press through your whole foot to stand.'],
 hinge: ['דדליפט רומני עם תיק', 'Backpack Romanian deadlift', 'תיק או שני בקבוקי מים', 'Backpack or two water bottles', 'כופפי מעט ברכיים, שלחי את האגן לאחור ושמרי את התיק קרוב לרגליים. עצרי לפני שהגב מתעגל וחזרי לעמידה.', 'Soften your knees and push your hips back with the load close to your legs. Stop before your back rounds, then stand tall.'],
 split: ['סקוואט מפוצל', 'Split squat', 'משקל גוף או תיק. קיר לתמיכה', 'Bodyweight or backpack. Wall for support', 'עמדי בפסיעה עם שתי רגליים על הרצפה. כופפי את שתיהן ורדי אנכית. עלי דרך הרגל הקדמית. עבדי בשני הצדדים.', 'Stand in a staggered stance with both feet on the floor. Bend both knees and lower vertically. Push through the front foot. Work both sides.'],
 bridge: ['גשר ישבן', 'Glute bridge', 'רצפה. אפשר להוסיף תיק מרופד', 'Floor. Optional padded backpack', 'שכבי עם ברכיים כפופות. הרימי אגן עד שהכתפיים, האגן והברכיים בקו אחד והורידי לאט.', 'Lie with knees bent. Lift your hips until shoulders, hips and knees align, then lower slowly.'],
 singleBridge: ['גשר על רגל אחת', 'Single-leg bridge', 'רצפה', 'Floor', 'השאירי כף רגל אחת על הרצפה והרימי את הרגל השנייה. הרימי את האגן ושמרי ששני הצדדים יישארו באותו גובה.', 'Keep one foot on the floor and lift the other. Raise your hips while keeping both sides level.'],
 lunge: ['לאנג׳ לאחור', 'Reverse lunge', 'משקל גוף או תיק', 'Bodyweight or backpack', 'צעדי לאחור, כופפי את שתי הברכיים וחזרי דרך כף הרגל הקדמית. אפשר להיעזר בקיר לשיווי משקל.', 'Step back, bend both knees and return through the front foot. Use a wall for balance if helpful.'],
 step: ['עלייה למדרגה', 'Step-up', 'מדרגה נמוכה וקבועה או מדרגות עם מעקה', 'Low fixed step or staircase with a handrail', 'הניחי את כל כף הרגל על המדרגה. עלי בעזרת הרגל שעל המדרגה והורידי בשליטה. בחרי גובה שלא מצריך תנופה.', 'Place your entire foot on the step. Rise through the lead leg and lower with control. Choose a height that requires no momentum.'],
 bulgarian: ['סקוואט בולגרי', 'Rear-foot elevated split squat', 'משטח נמוך ויציב לתמיכת הרגל האחורית', 'Low stable support for the rear foot', 'הניחי את כף הרגל האחורית על המשטח ורדי כמו בסקוואט מפוצל. אפשר להישאר עם שתי הרגליים על הרצפה עד שנוח לך.', 'Rest your rear foot on the support and lower as in a split squat. Keep both feet on the floor until you feel comfortable.'],
 kick: ['פשיטת ירך בעמידת שש', 'Quadruped hip extension', 'מזרן. גומייה לפי היכולת', 'Mat. Optional band', 'מעמידת שש הרימי ירך אחת תוך שמירה על אגן יציב. עצרי כשהירך בקו הגוף בלי לקשת את הגב.', 'From hands and knees, raise one thigh with hips level. Stop at torso height without arching your back.'],
 lateral: ['הרחקת רגל בשכיבה על הצד', 'Side-lying hip abduction', 'מזרן או רצפה', 'Mat or floor', 'שכבי על הצד עם האגן זה מעל זה. הרימי את הרגל העליונה בשליטה והורידי בלי להסתובב לאחור.', 'Lie on your side with hips stacked. Raise and lower the top leg without rolling backward.'],
 band: ['צעדי צד עם גומייה', 'Lateral band walk', 'גומייה קצרה מעל הברכיים', 'Loop band above the knees', 'כופפי מעט ברכיים וקחי צעדים קטנים הצידה. שמרי מתח בגומייה והחליפי כיוון.', 'Soften your knees and take small side steps. Keep tension in the band and reverse direction.']
};
const gluteSessions = {
 a: {name:['אימון א׳ • סקוואט והיפ תראסט','Workout A • squat and hip thrust'],rows:[['thrust',3,'8–15','bridge'],['squat',2,'8–15'],['hinge',2,'10–15']]},
 b: {name:['אימון ב׳ • עבודה על כל רגל','Workout B • single-leg focus'],rows:[['split',2,'8–12','lunge',true],['step',2,'8–12','lunge',true],['singleBridge',2,'10–15','bridge',true]]},
 quickA: {name:['אימון קצר א׳ • רצפה ומשקל גוף','Express A • floor and bodyweight'],rows:[['bridge',2,'12–20'],['squat',2,'10–20']]},
 quickB: {name:['אימון קצר ב׳ • רגל אחת בכל פעם','Express B • one leg at a time'],rows:[['split',2,'8–12','lunge',true],['singleBridge',2,'10–15','bridge',true]]}
};
let gluteWeek=1, gluteSession='a';
function gluteSets(sets,week){return week<=2?Math.min(2,sets):sets;}
function gluteProtein(weight){return Number.isFinite(weight)&&weight>0&&weight<=400?Math.round(weight*1.6):null;}
function showGluteProtein(input){
 const grams=gluteProtein(input.valueAsNumber);
 $('gluteProtein').textContent=grams===null?'':T('נקודת ייחוס יומית: כ־'+grams+' גרם חלבון','Daily reference: about '+grams+' g protein');
}
function gluteRow(row,index,saved){
 const [id,sets,reps,alt,perSide]=row, exercise=gluteExercises[id], old=saved?.work?.[index];
 return '<fieldset class="glute-row"><legend>'+T(exercise[0],exercise[1])+'</legend><p><strong>'+gluteSets(sets,gluteWeek)+' '+T('סטים','sets')+' × '+reps+' '+T('חזרות','reps')+(perSide?' '+T('לכל צד','per side'):'')+'</strong></p><p>'+T(exercise[2],exercise[3])+'</p><details><summary>'+T('איך מבצעים','How to do it')+'</summary><p>'+T(exercise[4],exercise[5])+'</p><div class="row-exercise-demo">'+exerciseDemo(old?.id===alt&&alt?alt:id)+'</div></details><p class="muted prior-exercise">'+esc(priorExerciseText(old?.id===alt&&alt?alt:id))+'</p><div class="nw-grid">'+(alt?'<label>'+T('תרגיל שביצעתי','Exercise performed')+'<select name="exercise'+index+'" onchange="refreshPriorExercise(this)">'+[id,alt].map(key=>'<option value="'+key+'" '+(old?.id===key?'selected':'')+'>'+T(gluteExercises[key][0],gluteExercises[key][1])+'</option>').join('')+'</select></label>':'')+[['sets','סטים שעשיתי','Sets completed',20],['reps','חזרות בסט האחרון','Last set reps',100],['kg','משקל נוסף בק״ג','Extra load in kg',300]].map(([key,h,e,max])=>'<label>'+T(h,e)+'<input name="'+key+index+'" type="number" min="'+(key==='kg'?0:1)+'" max="'+max+'" step="'+(key==='kg'?'any':'1')+'" value="'+(Number.isFinite(old?.[key])?old[key]:'')+'"></label>').join('')+'</div></fieldset>';
}
function saveGluteSession(event){
 event.preventDefault();const fields=event.currentTarget.elements, work=[];
 for(const [index,[id,,,alt]] of gluteSessions[gluteSession].rows.entries()){
  const entry={id:fields['exercise'+index]?.value||id};
  for(const [key,min,max] of [['sets',1,20],['reps',1,100],['kg',0,300]]){
   const raw=fields[key+index].value;if(raw==='')continue;
   const n=Number(raw);
   if(!Number.isFinite(n)||n<min||n>max||(key!=='kg'&&!Number.isInteger(n)))return;
   entry[key]=n;
  }
  if(entry.id!==id&&entry.id!==alt)return;
  work.push(entry);
 }
 day().gluteWorkouts??={};
 day().gluteWorkouts[gluteSession]={week:gluteWeek,work};
 save();render();
 $('gluteStatus').textContent=T('האימון נשמר ביומן האימונים.','Workout saved in your training log.');
}
function openGluteSession(id){
 if(!Object.hasOwn(gluteSessions,id))return;
 gluteSession=id;
 gluteWeek=day().gluteWorkouts?.[id]?.week||gluteWeek;
 render();
}
function gluteHistory(){
 const entries=Object.keys(db).filter(NWSafety.validDate).sort().reverse().flatMap(d=>Object.entries(db[d]?.gluteWorkouts||{}).map(([id,log])=>({d,id,log}))).filter(x=>Object.hasOwn(gluteSessions,x.id)).slice(0,8);
 return entries.length?entries.map(({d,id,log})=>'<details><summary>'+esc(d)+' · '+T(...gluteSessions[id].name)+'</summary>'+(Array.isArray(log?.work)?log.work:[]).filter(row=>row&&Object.hasOwn(gluteExercises,row.id)).map(row=>'<p>'+T(gluteExercises[row.id][0],gluteExercises[row.id][1])+' · '+T('סטים','sets')+' '+esc(row.sets??'—')+' · '+T('חזרות','reps')+' '+esc(row.reps??'—')+' · '+T('ק״ג נוספים','kg added')+' '+esc(row.kg??'—')+'</p>').join('')+'</details>').join(''):'<p>'+T('אימונים שתשמרי יופיעו כאן.','Saved workouts will appear here.')+'</p>';
}
function gluteNutrition(){
 return '<section class="nw-feature"><h3>'+T('מה לאכול כדי לתמוך בבניית שריר','Eating to support muscle growth')+'</h3><p>'+T('אפשר להתחיל מכ־1.6 גרם חלבון לכל ק״ג משקל גוף ביום. חשבי לפי המשקל הנוכחי שלך ופזרי את מקורות החלבון לאורך היום.','A starting reference is about 1.6 g protein per kg of body weight per day. Use your current weight and spread protein sources across the day.')+' '+link('https://pubmed.ncbi.nlm.nih.gov/28698222/','Morton et al.')+'</p><label>'+T('משקל נוכחי בק״ג (לחישוב בלבד)','Current weight in kg (calculation only)')+'<input type="number" min="1" max="400" step="any" inputmode="decimal" oninput="showGluteProtein(this)"></label><p id="gluteProtein" role="status"></p><p>'+T('הרכיבי ארוחות עם חלבון, פחמימה, ירק או פרי ושומן. אם קשה לך לאכול מספיק או שאת לא מתאוששת בין אימונים, התחילי מתוספת קטנה לארוחה, למשל לחם עם ביצה או יוגורט עם שיבולת שועל.','Build meals with a protein source, carbohydrates, produce and fat. If you struggle to eat enough or recover between sessions, start with a small addition such as egg on toast or yogurt with oats.')+' '+link('https://pubmed.ncbi.nlm.nih.gov/37914977/','Helms et al.')+'</p><ul>'+[
 ['בוקר: יוגורט טבעי עם שיבולת שועל, פרי ואגוזים','Breakfast: plain yogurt with oats, fruit and nuts'],
 ['צהריים: סלמון, אורז או קינואה וירקות','Lunch: salmon, rice or quinoa, and vegetables'],
 ['ביניים: ביצה ולחם מלא, או גבינה לבנה עם פרי','Snack: an egg with whole-grain bread, or fresh cheese and fruit'],
 ['ערב: טופו עם אורז וירקות, או סלט עדשים וביצה','Dinner: tofu with rice and vegetables, or lentil salad and egg']
 ].map(x=>'<li>'+T(...x)+'</li>').join('')+'</ul></section>';
}
function gluteScreen(){
 const saved=day().gluteWorkouts?.[gluteSession];
 return '<section class="hero nw-studio"><button onclick="go(5)">'+T('חזרה לבשבילי','Back to For me')+'</button><h2>'+T('אימוני ישבן בבית','Home glute training')+'</h2><p>'+T('תוכנית ל־8 שבועות. התחילי בשני אימונים בשבוע, למשל ראשון ורביעי.','An eight-week plan. Start with two sessions weekly, for example Sunday and Wednesday.')+'</p></section>'+
 '<section class="nw-feature"><h3>'+T('התוכנית השבועית','Weekly plan')+'</h3><ol><li>'+T('שבועות 1–2: שני סטים לתרגיל. סיימי כשאת מרגישה שיכולת לעשות עוד 2–3 חזרות בשליטה.','Weeks 1–2: two sets per exercise. Finish with about 2–3 controlled reps left.')+'</li><li>'+T('שבועות 3–4: עברי למספר הסטים שמוצג אם התאוששת היטב. השאירי יום מנוחה לפחות בין האימונים.','Weeks 3–4: use the shown set count if recovery is going well. Keep at least a day between sessions.')+'</li><li>'+T('שבועות 5–8: כשתגיעי לקצה העליון של הטווח בכל הסטים, הוסיפי מעט משקל לתיק או עברי לגרסה מאתגרת יותר, וחזרי לתחתית הטווח.','Weeks 5–8: when all sets reach the top of the rep range, add a little backpack weight or use a harder variation and return to the lower end.')+'</li></ol><p>'+T('לפני האימון עשי כמה דקות תנועה וסט קל ראשון. נוחי בערך 2 דקות בין הסטים, או יותר עד שאת מוכנה לסט הבא. ביום עמוס אפשר לבחור אימון קצר במקום האימון המלא.','Start with a few minutes of movement and an easy first set. Rest about two minutes between sets, or longer until ready. Use an express workout in place of the full session on busy days.')+' '+link('https://pubmed.ncbi.nlm.nih.gov/41843416/','ACSM')+'</p></section>'+
 '<section class="nw-feature"><h3>'+T('האימון שלי','My workout')+'</h3>'+wellnessDate()+'<div class="nw-grid"><label>'+T('אימון','Workout')+'<select onchange="openGluteSession(this.value)">'+Object.entries(gluteSessions).map(([k,v])=>'<option value="'+k+'" '+(k===gluteSession?'selected':'')+'>'+T(...v.name)+'</option>').join('')+'</select></label><label>'+T('שבוע','Week')+'<select onchange="gluteWeek=Number(this.value);render()">'+Array.from({length:8},(_,i)=>'<option '+(i+1===gluteWeek?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label></div><form onsubmit="saveGluteSession(event)">'+gluteSessions[gluteSession].rows.map((r,i)=>gluteRow(r,i,saved)).join('')+'<button>'+T('שמירת האימון','Save workout')+'</button></form><p id="gluteStatus" role="status">'+(saved?T('יש אימון שמור לבחירה הזו בתאריך הנוכחי.','A workout is saved for this selection and date.'):'')+'</p></section>'+
 '<section class="nw-feature"><h3>'+T('ספריית תרגילים וחלופות','Exercise library and alternatives')+'</h3><p>'+T('סקוואט והיפ תראסט נבדקו ישירות במחקרי גדילת שריר, לרוב עם משקולות. התיק, הגומייה וגרסאות משקל הגוף הן התאמות לבית. תרגילי הצד הם תוספת לפי רצונך.','Squats and hip thrusts have direct muscle growth research, usually with weights. Backpack, band and bodyweight versions adapt these movements for home. Side exercises are optional accessories.')+' '+link('https://pubmed.ncbi.nlm.nih.gov/37877099/','Plotkin et al.')+' '+link('https://pmc.ncbi.nlm.nih.gov/articles/PMC12018462/','Krause Neto et al.')+'</p>'+Object.entries(gluteExercises).map(([key,x])=>'<details><summary>'+T(x[0],x[1])+'</summary><p>'+T(x[2],x[3])+'</p><p>'+T(x[4],x[5])+'</p>'+exerciseDemo(key)+'</details>').join('')+'</section><section class="nw-feature"><h3>'+T('אימונים אחרונים','Recent workouts')+'</h3>'+gluteHistory()+'</section>'+gluteNutrition();
}
const beforeGluteRender=render;
render=function(){
 if(page!==6){beforeGluteRender();return;}
 document.documentElement.lang=lang;
 document.documentElement.dir=T('rtl','ltr');
 $('lang').textContent=T('EN','עברית');
 $('app').innerHTML=gluteScreen();
};

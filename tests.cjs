'use strict';
const fs=require('node:fs');
const sources=Object.fromEntries(['safety','core','catalog','food-expansion','nutrition-0','nutrition-1','nutrition-2','meals','app','improvements','upgrade','health','photos','dairy-labels','dairy','apple-health','wellness-studio','glute-training','wellness-additions','hair-guide','household-measures','plate-log','plate-vision','navigation','sw'].map(k=>[k,fs.readFileSync(k+'.js','utf8')]));
async function applicationTests(sources){

function makeApp(raw){
 const nodes=new Map(),state={quota:false,alerts:[],confirms:[],downloads:[]},storage=new Map(raw===undefined?[]:[['nw-data',raw]]);
 function node(id){if(!nodes.has(id))nodes.set(id,{value:'',checked:false,files:[],innerHTML:'',textContent:'',insertAdjacentHTML(_,s){this.innerHTML+=s;},querySelectorAll(){return [];},querySelector(){return null;},click(){state.downloads.push(this.download);},remove(){},appendChild(){}});return nodes.get(id);}
 const document={documentElement:{},getElementById:node,createElement:()=>node('created-'+nodes.size),body:{appendChild(){}}};
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if(state.quota)throw Error('QuotaExceededError');storage.set(k,v);}};
 const TestBlob=class{constructor(parts){this.size=parts.reduce((n,x)=>n+String(x).length,0);}};
 const scripts=sources.safety.replace('(globalThis)','(window)')+'\nconst NWSafety=window.NWSafety;\n'+sources.core.replace('(globalThis)','(window)')+'\nconst NWCore=window.NWCore;\n'+['catalog','food-expansion','nutrition-0','nutrition-1','nutrition-2','meals','app','improvements','upgrade','health','photos','dairy-labels','dairy','apple-health','wellness-studio','glute-training','wellness-additions','hair-guide','household-measures','plate-log','plate-vision','navigation'].map(k=>sources[k]).join('\n');
 const factory=new Function('window','document','localStorage','navigator','alert','confirm','Blob','URL','setTimeout',scripts+'\nreturn {inspect:s=>eval(s),core:NWSafety};');
 const app=factory({},document,localStorage,{},s=>state.alerts.push(s),s=>{state.confirms.push(s);return true;},TestBlob,{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},()=>{});
 return {...app,node,state,storage};
}
const results=[];
function ok(condition,label){if(!condition)throw Error(label||'Assertion failed');}
function throws(fn){let threw=false;try{fn();}catch{threw=true;}ok(threw,'Expected rejection');}
function test(name,fn){fn();results.push(name);}
function eq(a,b){ok(JSON.stringify(a)===JSON.stringify(b),JSON.stringify(a)+' !== '+JSON.stringify(b));}
const legacy={'2026-12-14':{water:'750',foods:[{i:176,qty:'one'}],mood:'טוב'},shopping:['חלב']};
const core=makeApp().core;
test('Legacy backup validation',()=>eq(core.validate(legacy),legacy));
test('Reject arrays as root',()=>throws(()=>core.validate([])));
test('Reject impossible calendar date',()=>throws(()=>core.validate({'2026-02-30':{}})));
test('Reject invalid food index',()=>throws(()=>core.validate({'2026-12-15':{foods:[{i:365}]}})));
test('Reject fractional food index',()=>throws(()=>core.validate({'2026-12-15':{foods:[{i:.5}]}})));
test('Reject remote album photos',()=>throws(()=>core.validate({hairPhotos:[{date:'2026-12-15',src:'https://example.com/photo'}]})));
test('Reject executable image format',()=>throws(()=>core.validate({hairPhotos:[{date:'2026-12-15',src:'data:image/svg+xml;base64,PHN2Zz4='}]})));
test('Accept legacy local JPEG album',()=>core.validate({hairPhotos:[{date:'2026-12-15',src:'data:image/jpeg;base64,AA=='}]}));
test('Reject prototype pollution',()=>throws(()=>core.validate(JSON.parse('{"__proto__":{"polluted":true}}'))));
test('Reject invalid shopping list',()=>throws(()=>core.validate({shopping:[{}]})));
test('Reject excessive nesting',()=>{let x={};let p=x;for(let i=0;i<15;i++)p=p.a={};throws(()=>core.validate(x));});
test('Merge retains existing daily fields',()=>eq(core.merge(legacy,{'2026-12-14':{water:'900',hours:8}})['2026-12-14'],{water:'750',foods:[{i:176,qty:'one'}],mood:'טוב',hours:8}));
test('Merge deduplicates foods and shopping',()=>{let m=core.merge(legacy,{'2026-12-14':{foods:[{i:176,qty:'one'},{i:0,qty:'100'}]},shopping:['חלב','ביצה']});eq(m.shopping,['חלב','ביצה']);eq(m['2026-12-14'].foods.length,2);});
test('Merge does not mutate original',()=>{core.merge(legacy,{'2026-12-14':{hours:8}});eq(legacy['2026-12-14'].hours,undefined);});
test('Catalog expands to 365 and preserves last legacy index',()=>{const a=makeApp();eq(a.inspect('foods.length'),365);eq(a.inspect('foods[176][2]'),'Pickled cucumber');});
test('All five pages render in Hebrew and English',()=>{const a=makeApp(JSON.stringify(legacy));for(const lang of ['he','en'])for(let i=0;i<5;i++)a.inspect('lang="'+lang+'";go('+i+')');eq(a.storage.get('nw-data'),JSON.stringify(legacy));});
test('All 365 food details omit placeholder sections and 22 topics render',()=>{const a=makeApp();for(let i=0;i<365;i++){a.inspect('food('+i+')');const html=a.node('app').innerHTML;ok(!/לא דורגה|לא נקבעה כאן המלצת מנה/.test(html),'Food '+i);}for(let i=0;i<22;i++)a.inspect('topic('+i+')');});
test('Food details show sourced measures, update the preview, and preserve specific warnings',()=>{const a=makeApp();a.inspect("food(foodIndex('Cooked white rice'))");ok(a.node('app').innerHTML.includes('מידות ושימוש במטבח'));const grams=a.inspect("householdFactors(profile(foodIndex('Cooked white rice'))).cup");ok(grams>0);a.inspect('selectFoodMeasure('+grams+')');eq(a.node('grams').value,grams);ok(a.node('nutritionPreview').innerHTML.includes('USDA'));a.inspect("food(foodIndex('Grapefruit'))");ok(a.node('app').innerHTML.includes('grapefruit-juice-and-some-drugs'));a.inspect("food(foodIndex('Canned black beans'))");ok(a.node('app').innerHTML.includes('רכיבים בולטים ותפקידם בגוף'));eq(a.inspect("householdFactors(profile(foodIndex('Egg challah'))).slice"),31);});
test('Save succeeds without changing unrelated legacy data',()=>{const a=makeApp(JSON.stringify(legacy));a.inspect("date='2026-12-14';set('water',1000)");eq(JSON.parse(a.storage.get('nw-data'))['2026-12-14'].foods,legacy['2026-12-14'].foods);});
test('Quota error rolls back memory and retains stored bytes',()=>{const a=makeApp(JSON.stringify(legacy));a.state.quota=true;throws(()=>a.inspect("date='2026-12-14';set('water',900)"));eq(a.inspect('day().water'),'750');eq(a.storage.get('nw-data'),JSON.stringify(legacy));});
test('Corrupt stored journal cannot be overwritten',()=>{const a=makeApp('{broken');throws(()=>a.inspect("set('water',500)"));eq(a.storage.get('nw-data'),'{broken');});
test('Negative water rejected',()=>{const a=makeApp(JSON.stringify(legacy));a.inspect("set('water',-1)");eq(a.storage.get('nw-data'),JSON.stringify(legacy));});
test('Sleep longer than 24 hours rejected',()=>{const a=makeApp();a.inspect("set('goal',25)");eq(a.inspect('day().goal'),undefined);});
test('Energy outside 1–10 rejected',()=>{const a=makeApp();a.inspect("set('energy',11)");eq(a.inspect('day().energy'),undefined);});
test('Photo persistence uses the same protected save path',()=>{ok(!sources.app.includes("localStorage.setItem('nw-data',JSON.stringify(db))"));ok(sources.app.includes('try{save()}catch(e){db.hairPhotos=old;throw e}'));});
test('Backup export keeps data read-only',()=>{const a=makeApp(JSON.stringify(legacy));a.inspect('backup()');eq(a.storage.get('nw-data'),JSON.stringify(legacy));eq(a.state.downloads.length,1);});
test('Service-worker syntax compiles',()=>new Function(sources.sw));
test('Outdated tab cannot overwrite another tab journal',()=>{const a=makeApp(JSON.stringify(legacy)),latest=JSON.stringify({...legacy,'2026-12-16':{steps:1234}});a.storage.set('nw-data',latest);throws(()=>a.inspect("set('water',900)"));eq(a.storage.get('nw-data'),latest);ok(a.state.alerts.some(s=>s.includes('לשונית אחרת')));});
test('Numeric profiles cover 356 foods and all 21 recipes have ingredients',()=>{const a=makeApp();eq(a.inspect('foods.filter((_,i)=>profile(i)).length'),356);eq(a.inspect('mealRecipes.length'),21);ok(a.inspect('mealRecipes.every(r=>r[2].every(([key])=>foodIndex(key)>=0&&!!profile(foodIndex(key))))'));});
test('Scaling retains missing nutrients and true zero',()=>{const a=makeApp();eq(a.inspect('NWCore.scale({kcal:41,vitaminD:0},200)'),{kcal:82,vitaminD:0});});
test('Totals distinguish partial coverage from known zero',()=>{const a=makeApp();eq(a.inspect('NWCore.totals([{nutrients:{kcal:41,vitaminD:0}},{i:2}])'),{values:{kcal:41,vitaminD:0},coverage:{kcal:1,vitaminD:1},count:2});});
test('Invalid weights and nutrient snapshots are rejected on restore',()=>{const a=makeApp();for(const f of [{i:0,grams:0},{i:0,grams:-1},{i:0,grams:100001},{i:0,nutrients:{kcal:-1}},{i:0,nutrients:[]}])throws(()=>a.core.validate({'2026-12-16':{foods:[f]}}));});
test('Week plans reject invalid recipe indices',()=>{const a=makeApp();throws(()=>a.core.validate({weekPlans:{'2026-12-13':Array.from({length:7},()=>[0,1,21])}}));});
test('Nutrient source snapshots remain unchanged after profile edits',()=>{const a=makeApp();const original=a.inspect('snapshotFood(0,200)');a.inspect("db.nutrientProfiles={Carrot:{description:'Test label',source:'Test',values:{kcal:5},userEntered:true}}");eq(original.nutrients.kcal,82);eq(a.inspect('snapshotFood(0,200).nutrients.kcal'),10);});
test('Editing a legacy food replaces it without duplicating entries',()=>{const a=makeApp(JSON.stringify(legacy));a.inspect("date='2026-12-14';editFoodEntry(0);$('grams').value=50;logFood(176)");eq(a.inspect("day().foods.length"),1);eq(a.inspect("day().foods[0].grams"),50);eq(a.inspect("day().mood"),'טוב');});
test('Date ranges handle month and year boundaries',()=>{const a=makeApp();eq(a.inspect("NWCore.range('2027-01-02',7)"),['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02']);});
function dairyInputs(a,brand,product,fat=3){a.node('dairyBrand').value=brand;a.node('dairyProduct').value=product;a.node('dairyFat').value=String(fat);a.node('grams').value='200';}
test('Every new milk, fresh cheese and yogurt choice defaults to 3 percent',()=>{const a=makeApp();for(const key of ['Milk','Fresh cheese','Yogurt']){a.inspect('food(foodIndex('+JSON.stringify(key)+'))');eq(a.inspect('dairySelection.fat'),3);eq(a.inspect('dairySelection.brand'),'');}});
test('Brand and fat selection alone never uses generic nutrient estimates',()=>{const a=makeApp();a.inspect("food(foodIndex('Milk'))");dairyInputs(a,'Test brand','Plain milk');a.inspect('logFood(selectedFood)');eq(a.inspect('day().foods[0].dairy.fat'),3);eq(a.inspect('day().foods[0].nutrients'),undefined);});
test('Separate product-label profiles scale correctly and preserve earlier entries',()=>{const a=makeApp();a.inspect("food(foodIndex('Milk'))");dairyInputs(a,'Brand A','Plain milk');a.node('profileDescription').value='Test label A';a.node('profileSource').value='Synthetic test fixture';a.node('profile_kcal').value='60';a.inspect('saveProfile();logFood(selectedFood)');eq(a.inspect('day().foods[0].nutrients.kcal'),120);a.inspect("food(foodIndex('Milk'))");dairyInputs(a,'Brand B','Plain milk',1);a.node('profileDescription').value='Test label B';a.node('profileSource').value='Synthetic test fixture';a.node('profile_kcal').value='40';a.inspect('saveProfile();logFood(selectedFood)');eq(a.inspect('Object.keys(db.dairyProfiles).length'),2);eq(a.inspect('day().foods.map(f=>f.nutrients.kcal)'),[120,80]);eq(a.inspect('day().foods.map(f=>f.dairy.brand)'),['Brand A','Brand B']);});
test('Saved product can be selected again and editing retains brand and fat',()=>{const a=makeApp();a.inspect("food(foodIndex('Yogurt'))");dairyInputs(a,'Test brand','Plain yogurt',1.5);a.node('profileDescription').value='Plain';a.node('profileSource').value='Test label';a.node('profile_protein').value='4';a.inspect('saveProfile();logFood(selectedFood);editFoodEntry(0)');eq(a.inspect('dairySelection.brand'),'Test brand');eq(a.inspect('dairySelection.fat'),1.5);eq(a.inspect('editingEntry'),0);a.inspect("food(foodIndex('Yogurt'));chooseSavedDairy(Object.keys(db.dairyProfiles)[0])");eq(a.inspect('dairySelection.fat'),1.5);});
test('Backup validation rejects malformed dairy metadata and empty product values',()=>{const a=makeApp();throws(()=>a.core.validate({'2026-12-16':{foods:[{i:20,dairy:{food:'Milk',brand:'Test',product:'Plain',fat:-1}}]}}));throws(()=>a.core.validate({dairyProfiles:{invalid:{selection:{food:'Milk',brand:'Test',product:'Plain',fat:3},description:'Test',source:'Test',values:{}}}}));});
test('Dairy profiles survive validated JSON backup and merge',()=>{const a=makeApp();a.inspect("food(foodIndex('Fresh cheese'))");dairyInputs(a,'Test','Fresh cheese');a.node('profileDescription').value='Test';a.node('profileSource').value='Test label';a.node('profile_calcium').value='100';a.inspect('saveProfile()');const parsed=JSON.parse(a.inspect('JSON.stringify(db)'));a.core.validate(parsed);eq(a.core.merge({},parsed).dairyProfiles,parsed.dairyProfiles);});
test('Built-in product pages provide automatic exact-product profiles',()=>{const a=makeApp();eq(a.inspect('dairyLabelProducts.length'),8);ok(a.inspect("dairyLabelProducts.every(p=>p.source.startsWith('https://')&&['g','ml'].includes(p.basis)&&p.selection.fat===p.values.fat)"));});
test('Strauss milk selects visible Yotvata product and previews before logging',()=>{const a=makeApp();a.inspect("showDairyFood(foodIndex('Milk'),{food:'Milk',brand:'שטראוס',fat:3,product:''})");ok(a.inspect('dairySelection.product.includes("מועשר")'));eq(a.inspect('dairyProfile().values.kcal'),60);a.node('grams').value=250;a.inspect('previewNutrition()');ok(a.node('nutritionPreview').innerHTML.includes('<td>150</td>'));ok(a.node('nutritionPreview').innerHTML.includes('ל־100 מ״ל'));eq(a.storage.get('nw-data'),undefined);});
test('Milk volume uses ml without claiming grams and survives validation',()=>{const a=makeApp();a.inspect("food(foodIndex('Milk'))");dairyInputs(a,'יטבתה','חלב מועשר בסידן ובוויטמין D 3%');a.node('grams').value=250;a.inspect('logFood(selectedFood)');eq(a.inspect('day().foods[0].amount'),250);eq(a.inspect('day().foods[0].unit'),'ml');eq(a.inspect('day().foods[0].grams'),undefined);eq(a.inspect('day().foods[0].nutrients.kcal'),150);eq(a.inspect('day().foods[0].nutritionSource.userEntered'),false);a.core.validate(JSON.parse(a.storage.get('nw-data')));});
test('Automatic yogurt and cheese show their own distinct values',()=>{const a=makeApp();a.inspect("showDairyFood(foodIndex('Yogurt'),{food:'Yogurt',brand:'דנונה',fat:3,product:''})");eq(a.inspect('dairyProfile().values.protein'),5.2);a.inspect("showDairyFood(foodIndex('Fresh cheese'),{food:'Fresh cheese',brand:'תנובה',fat:3,product:''})");eq(a.inspect('dairyProfile().values.kcal'),82);eq(a.inspect('dairyProfile().values.protein'),9.5);});
test('Unlisted variants never borrow another product profile or missing vitamins',()=>{const a=makeApp();a.inspect("showDairyFood(foodIndex('Milk'),{food:'Milk',brand:'טרה',fat:3,product:'חלב בטעם אחר'})");eq(a.inspect('dairyProfile()'),undefined);a.inspect("showDairyFood(foodIndex('Milk'),{food:'Milk',brand:'טרה',fat:3,product:''})");eq(a.inspect('dairyProfile().values.b12'),undefined);});
test('Changing a known product fat percentage selects the matching alternative',()=>{const a=makeApp();a.inspect("showDairyFood(foodIndex('Milk'),{food:'Milk',brand:'תנובה',fat:3,product:''})");const product=a.inspect('dairySelection.product');dairyInputs(a,'תנובה',product,1);a.inspect('changeDairyChoice()');eq(a.inspect('dairyProfile().values.kcal'),43);eq(a.inspect('dairyProfile().basis'),'ml');});
test('Legacy personally entered milk profile keeps its gram basis',()=>{const a=makeApp();a.inspect("db.dairyProfiles={};const s={food:'Milk',brand:'Legacy',fat:3,product:'My milk'};db.dairyProfiles[dairyId(s)]={selection:s,description:'Old',source:'Old label',values:{kcal:61},userEntered:true};showDairyFood(foodIndex('Milk'),s)");eq(a.inspect('dairyBasis()'),'g');});
test('Invalid volume or profile basis is rejected on import',()=>{const a=makeApp();throws(()=>a.core.validate({'2026-12-16':{foods:[{i:20,amount:-1,unit:'ml',dairy:{food:'Milk',brand:'Test',product:'Test',fat:3}}]}}));throws(()=>a.core.validate({dairyProfiles:{x:{basis:'liters'}}}));});
test('Sleep planner wraps to the prior evening and handles invalid time',()=>{const a=makeApp();eq(a.inspect("bedtime('07:00',8,15)"),'22:45');eq(a.inspect("bedtime('25:00',8,15)"),'—');a.inspect('go(3);go(5)');ok(a.node('app').innerHTML.includes('Apple Health'));});
test('Apple Health timestamps respect recorded UTC offsets',()=>{const a=makeApp();eq(a.inspect("healthTimestamp('2026-12-17 06:30:00 +0200')"),{day:'2026-12-17',time:Date.parse('2026-12-17T04:30:00Z')});eq(a.inspect("healthTimestamp('2026-02-30 06:30:00 +0200')"),null);});
test('Apple Health combines overlapping asleep intervals and skips overlapping step reports',()=>{const a=makeApp();const summary=a.inspect(`(()=>{
 const records=[
 ['HKCategoryTypeIdentifierSleepAnalysis','HKCategoryValueSleepAnalysisAsleepCore','22:00:00','23:00:00','Watch'],
 ['HKCategoryTypeIdentifierSleepAnalysis','HKCategoryValueSleepAnalysisAsleepDeep','22:30:00','23:30:00','Watch'],
 ['HKCategoryTypeIdentifierSleepAnalysis','HKCategoryValueSleepAnalysisInBed','21:00:00','23:59:00','Watch'],
 ['HKQuantityTypeIdentifierStepCount','100','10:00:00','10:10:00','Phone'],
 ['HKQuantityTypeIdentifierStepCount','120','10:05:00','10:15:00','Phone']
 ];
 const DOMParser=class{parseFromString(){return {documentElement:{localName:'HealthData',querySelector:()=>null,getElementsByTagName:()=>records.map(([type,value,start,end,sourceName])=>({getAttribute:key=>({type,value,startDate:'2026-12-17 '+start+' +0200',endDate:'2026-12-17 '+end+' +0200',sourceName,unit:'count'})[key]}))}}}};
 return eval('('+summarizeAppleHealth.toString()+')')('<HealthData/>',['2026-12-17']);
 })()`);eq(summary[0].totals,{'2026-12-17':90});eq(summary[1].totals,{});eq(summary[1].skipped,['2026-12-17']);});
test('Eight-week training plans refer to supported home exercises',()=>{const a=makeApp();a.inspect('go(5)');ok(a.node('app').innerHTML.includes('go(6)'));a.inspect('go(6)');ok(a.node('app').innerHTML.includes('אימוני ישבן בבית'));ok(a.inspect('Object.values(gluteSessions).every(s=>s.rows.every(([id,sets,reps,alt])=>gluteExercises[id]&&(!alt||gluteExercises[alt])&&gluteSets(sets,1)<=gluteSets(sets,8)))'));});
test('Training logs retain substitutions and reject invalid loads',()=>{const a=makeApp(JSON.stringify(legacy));const values={sets0:{value:'2'},reps0:{value:'12'},kg0:{value:'5'},exercise0:{value:'bridge'}};for(let i=1;i<3;i++)for(const k of ['sets','reps','kg'])values[k+i]={value:''};a.inspect('go(6);saveGluteSession')({preventDefault(){},currentTarget:{elements:values}});eq(a.inspect('day().gluteWorkouts.a.work[0]'),{id:'bridge',sets:2,reps:12,kg:5});const before=a.storage.get('nw-data');values.kg0.value='-1';a.inspect('saveGluteSession')({preventDefault(){},currentTarget:{elements:values}});eq(a.storage.get('nw-data'),before);});
test('Protein calculator uses current input and rejects invalid weight',()=>{const a=makeApp();eq(a.inspect('gluteProtein(50)'),80);eq(a.inspect('gluteProtein(0)'),null);});
test('Every exercise and workout has an on-demand video with a watch link',()=>{const a=makeApp();ok(a.inspect('Object.keys(gluteExercises).every(k=>exerciseVideos[k]&&exerciseDemo(k).includes("youtube.com/watch"))'));a.inspect('go(6)');ok(a.node('app').innerHTML.includes('prior-exercise'));});
test('Previous lift ignores later dates and blank exercise records',()=>{const a=makeApp(JSON.stringify({'2026-12-15':{gluteWorkouts:{a:{work:[{id:'bridge',kg:5,reps:12}]}}},'2026-12-16':{gluteWorkouts:{a:{work:[{id:'bridge'}]}}},'2026-12-18':{gluteWorkouts:{a:{work:[{id:'bridge',kg:6}]}}}}));eq(a.inspect("priorExercise('bridge','2026-12-17').row.kg"),5);});
test('Meal suggestions respect time and ingredient filters',()=>{const a=makeApp();ok(a.inspect('mealIdeasFor(5,"yogurt").length>0'));ok(a.inspect('mealIdeasFor(5,"yogurt").every(x=>x.minutes<=5&&x.recipe[2].some(([ingredient])=>/yogurt/i.test(ingredient)))'));eq(a.inspect('mealIdeasFor(5,"tofu").length'),0);});
test('Smoking tracker saves quick counts and corrections per selected date',()=>{
 const a=makeApp(JSON.stringify({'2026-12-17':{water:'750'}}));
 a.inspect("date='2026-12-17';addCigarette();addCigarette()");
 eq(a.inspect("db['2026-12-17']"),{water:'750',cigarettes:2});
 a.inspect('editCigaretteCount')({preventDefault(){},currentTarget:{elements:{total:{valueAsNumber:0}}}});
 eq(makeApp(a.storage.get('nw-data')).inspect("db['2026-12-17'].cigarettes"),0);
 a.inspect("date='2026-12-18';addCigarette()");
 const rows=a.inspect('smokingWeekRows()');
 ok(rows.includes('2026-12-17</time></th><td>0</td>'));
 ok(rows.includes('2026-12-18</time></th><td>1</td>'));
 ok(rows.includes('2026-12-16</time></th><td>ללא רישום</td>'));
});
test('Smoking tracker retains counts if saving fails and checks backup values',()=>{
 const a=makeApp(JSON.stringify({'2026-12-18':{cigarettes:4}}));
 a.state.quota=true;
 a.inspect("date='2026-12-18';addCigarette()");
 eq(a.inspect('db[date].cigarettes'),4);
 eq(a.core.merge({},JSON.parse(a.storage.get('nw-data')))['2026-12-18'].cigarettes,4);
 for(const value of [-1,1.5,'4',null])throws(()=>a.core.validate({'2026-12-18':{cigarettes:value}}));
});
test('Manual sleep saves overnight times and exact duration under the wake date',()=>{
 const dateKey='2026-12-19',a=makeApp(JSON.stringify({appleHealth:{[dateKey]:{sleep:{value:460,source:'Watch'}}}}));
 a.inspect("date='2026-12-19';go(3)");
 ok(a.node('app').innerHTML.includes('רישום שינה ידני'));
 a.inspect('saveManualSleep')({preventDefault(){},currentTarget:{elements:{asleep:{value:'23:30'},woke:{value:'07:05'}}}});
 const data=JSON.parse(a.storage.get('nw-data'));
 eq(data[dateKey],{hours:7.58,manualSleep:{asleep:'23:30',woke:'07:05'}});
 eq(data.appleHealth[dateKey].sleep.value,460);
 eq(a.inspect("manualSleepMinutes('2026-12-19')"),455);
 eq(a.inspect("NWSafety.sleepSpanMinutes('01:00','08:15')"),435);
 eq(a.inspect("NWSafety.sleepSpanMinutes('07:00','07:00')"),null);
 a.inspect('saveManualSleepDuration')({preventDefault(){},currentTarget:{elements:{hours:{valueAsNumber:6.5}}}});
 eq(a.inspect("db[date].hours"),6.5);
 eq(a.inspect("db[date].manualSleep"),undefined);
});
test('All 21 recipes use their own cached image in the recipe panel',()=>{
 const a=makeApp();
 const pictures=a.inspect("mealRecipes.map((_,i)=>recipePhoto(i))");
 eq(pictures.length,21);
 for(let i=0;i<pictures.length;i++){
  const path='recipe-photos/'+String(i+1).padStart(2,'0')+(i===20?'.png':'.jpg');
  ok(pictures[i].includes(path)&&sources.sw.includes(path));
 }
 a.inspect('go(4)');
 ok(a.node('app').innerHTML.includes('recipe-photos/21.png'));
});
test('Plate import recognizes both languages, keeps unknown amounts editable and saves once',()=>{
 const a=makeApp();
 a.inspect('go(8)');
 ok(a.node('app').innerHTML.includes('צלמי ארוחה'));
 a.inspect("plateText="+JSON.stringify('גזר | 80\nOlive oil | 5\nמשהו לא מוכר |')+";readPlatePaste()");
 eq(a.inspect('plateRows.length'),3);
 eq(a.inspect('plateRows[2].amount'),'');
 eq(a.inspect('plateEntry(plateRows[2])'),null);
 a.inspect('savePlate()');eq(a.inspect('day().foods'),undefined);
 a.inspect('removePlateRow(2);savePlate()');
 eq(a.inspect('day().foods.map(f=>f.grams)'),[80,5]);
 a.inspect('savePlate()');eq(a.inspect('day().foods.length'),2);
});
test('Plate vision builds editable rows from supported predictions and retains the draft',()=>{
 const a=makeApp();
 a.inspect('go(8)');
 ok(a.node('app').innerHTML.includes('תמונה של הצלחת'));
 ok(a.inspect('plateVisionFoods.every(([key])=>foodIndex(key)>=0)'));
 a.inspect("plateRows=[{name:'אבטיח',amount:'40',product:''}]");
 eq(a.inspect("applyPlateSuggestions([[{label:'a cooked salmon fillet',score:.9}],[{label:'a cooked salmon fillet',score:.75}],[{label:'a non-food object or empty plate',score:.99}],[{label:'hummus dip',score:.15}]])"),1);
 eq(a.inspect("plateRows[1].amount"),'');
 eq(a.inspect("plateIndex(plateRows[1].name)"),a.inspect("foodIndex('Baked salmon')"));
 eq(a.inspect("plateRows[0].amount"),'40');
});
test('Plate requires a dairy label and does not silently convert grams to milliliters',()=>{
 const a=makeApp();
 a.inspect("plateRows=[{name:'חלב',amount:'100',product:''}]");
 eq(a.inspect('plateEntry(plateRows[0])'),null);
 a.inspect("changePlateProduct(0,dairyId(plateProducts(foodIndex('Milk'))[0].selection))");
 eq(a.inspect("plateRows[0].amount"),'');
 a.inspect("changePlateAmount(0,'100')");
 eq(a.inspect("plateEntry(plateRows[0]).unit"),'ml');
});
test('Expanded foods have sourced portions, aliases and exact household calculations',()=>{
 const a=makeApp();
 eq(a.inspect("plateIndex('אורז מבושל')"),250);
 eq(a.inspect("profile(plateIndex('מיונז')).fdcId"),2710204);
 eq(a.inspect("plateEntry(parsePlate('אורז מבושל | חצי כוס')[0]).grams"),79);
 eq(a.inspect("plateEntry(parsePlate('טריאקי | 1/2 כף')[0]).grams"),8);
 ok(Math.abs(a.inspect("plateEntry(parsePlate('רוטב צילי מתוק | 1 כף')[0]).nutrients.kcal")-40)<1e-5);
 ok(Math.abs(a.inspect("plateEntry(parsePlate('מיונז | 3 כפיות')[0]).grams")-13.8)<1e-8);
 eq(a.inspect("plateEntry(parsePlate('רוטב צילי מתוק | כוס')[0])"),null);
 a.inspect("plateRows=parsePlate('אורז מבושל | 1 כוס');savePlate()");
 eq(a.inspect('day().foods[0].grams'),158);
});
test('Hair is a dedicated bilingual tab with research and existing tracking',()=>{
 const a=makeApp();
 a.inspect('go(7)');
 ok(a.node('nav').innerHTML.includes('go(7)'));
 const hebrew=a.node('app').innerHTML;
 for(const content of ['מינוקסידיל','נשירה מפושטת','רוזמרין','השוואת תמונות שיער','אלבום מעקב שיער','pubmed.ncbi.nlm.nih.gov/27225981/'])ok(hebrew.includes(content),content);
 ok(a.inspect('hairGuide.every(group=>group.topics.every(topic=>topic.sources.every(key=>hairSources[key])))'));
 a.inspect("lang='en';render()");
 ok(a.node('app').innerHTML.includes('Topical minoxidil'));
 a.inspect('go(6)');
 ok(a.node('app').innerHTML.includes('Home glute training'));
});
test('Sleep check-in preserves zero awakenings and unrelated manual sleep',()=>{const a=makeApp(JSON.stringify({'2026-12-16':{hours:8}}));a.inspect("date='2026-12-16';go(3)");const elements={quality:{value:'4'},rested:{value:'5'},awakenings:{value:'0'},coffee:{checked:true},nap:{checked:false},stress:{checked:false},late:{checked:false}};a.inspect('saveMorningSleep')({preventDefault(){},currentTarget:{elements}});eq(a.inspect('day().morningSleep'),{quality:4,rested:5,awakenings:0,tags:['coffee']});eq(a.inspect('day().hours'),8);});
const asyncTests=async()=>{
 async function restoreFile(a,obj){a.node('restoreMode').value='merge';a.node('upload').files=[{size:100,text:async()=>JSON.stringify(obj)}];await a.inspect("restore($('upload'))");}
 const a=makeApp(JSON.stringify(legacy));await restoreFile(a,{'2026-12-15':{steps:100}});eq(JSON.parse(a.storage.get('nw-data'))['2026-12-14'].water,'750');eq(a.inspect("db['2026-12-15'].steps"),100);results.push('Restore legacy backup merges');
 const b=makeApp(JSON.stringify(legacy));await restoreFile(b,{format:'NOA-Wellness',version:2,data:{'2026-12-15':{hours:8}}});eq(b.inspect("db['2026-12-15'].hours"),8);results.push('Version 2 envelope restores');
 const c=makeApp(JSON.stringify(legacy));const beforeMemory=c.inspect("JSON.stringify(db)");c.state.quota=true;await restoreFile(c,{'2026-12-15':{hours:8}});eq(c.storage.get('nw-data'),JSON.stringify(legacy));eq(c.inspect("JSON.stringify(db)"),beforeMemory);results.push('Restore quota failure changes neither memory nor storage');
 const d=makeApp(JSON.stringify(legacy));await restoreFile(d,{format:'NOA-Wellness',version:3,data:{}});eq(d.storage.get('nw-data'),JSON.stringify(legacy));results.push('Unknown backup version rejected');
 const conflict=makeApp(JSON.stringify(legacy)),latest=JSON.stringify({...legacy,'2026-12-16':{steps:99}});conflict.storage.set('nw-data',latest);await restoreFile(conflict,{'2026-12-15':{hours:8}});eq(conflict.storage.get('nw-data'),latest);results.push('Outdated restore cannot overwrite another tab journal');
 const h=makeApp(JSON.stringify(legacy));h.node('upload').files=[{size:100,text:async()=>JSON.stringify({date:'2026-12-15',steps:6200,water:1500,hours:8})}];await h.inspect("importHealth($('upload'))");eq(h.inspect("db['2026-12-15'].steps"),6200);eq(h.inspect("db['2026-12-14'].water"),'750');results.push('Health JSON imports while retaining other days');
 const bad=makeApp(JSON.stringify(legacy));bad.node('upload').files=[{size:100,text:async()=>JSON.stringify({date:'2026-12-15',steps:-1})}];await bad.inspect("importHealth($('upload'))");eq(bad.storage.get('nw-data'),JSON.stringify(legacy));results.push('Invalid health data leaves storage unchanged');
 const hc=makeApp(JSON.stringify(legacy));hc.storage.set('nw-data',latest);hc.node('upload').files=[{size:100,text:async()=>JSON.stringify({date:'2026-12-15',steps:6200})}];await hc.inspect("importHealth($('upload'))");eq(hc.storage.get('nw-data'),latest);results.push('Outdated Health import cannot overwrite another tab journal');
 return results;
};
return asyncTests();

}
async function workerTests(source){

const checks=[],ok=(x,m)=>{if(!x)throw Error(m);},handlers={},maps=new Map([['noa-v5',new Map()],['unrelated-cache',new Map()]]);
let network=0,fail=false,offline=false,claimed=0,skipped=0;
const norm=s=>typeof s==='string'?(s.startsWith('./')?'https://example.test/noa-wellness/'+s.slice(2):s):s.url;
const caches={async open(n){if(!maps.has(n))maps.set(n,new Map());const m=maps.get(n);return {async addAll(reqs){if(fail)throw Error('network');for(const r of reqs)m.set(norm(r),{body:r.url});},async match(r){return m.get(norm(r));}};},async keys(){return [...maps.keys()];},async delete(n){return maps.delete(n);}};
const self={location:{origin:'https://example.test'},registration:{scope:'https://example.test/noa-wellness/'},clients:{claim:async()=>{claimed++;}},skipWaiting:()=>{skipped++;},addEventListener:(n,fn)=>handlers[n]=fn};
const Req=class{constructor(url){this.url=norm(url);}},FakeURL=class{constructor(url){this.href=url;this.origin=url.split('/').slice(0,3).join('/');}};
new Function('self','caches','Request','URL','fetch','Response',source)(self,caches,Req,FakeURL,async()=>{network++;if(offline)throw Error('offline');return {network:true};},{error:()=>({error:true})});
async function life(n){let p;handlers[n]({waitUntil:x=>p=x});await p;}
await life('install');ok(maps.size===3,'old cache removed early');checks.push('Install retains previous cache');
offline=true;let response;handlers.fetch({request:{method:'GET',url:'https://example.test/noa-wellness/app.js',mode:'cors'},respondWith:p=>response=p});ok((await response).body.endsWith('/app.js')&&network===0,'cached JS');checks.push('App assets served with no network');
handlers.fetch({request:{method:'GET',url:'https://example.test/noa-wellness/deep',mode:'navigate'},respondWith:p=>response=p});ok((await response).body.endsWith('/index.html'),'offline navigation');checks.push('Offline navigation fallback');
let intercepted=false;handlers.fetch({request:{method:'GET',url:'https://other.test/image',mode:'cors'},respondWith:()=>intercepted=true});ok(!intercepted,'cross-origin');checks.push('Third-party requests ignored');
handlers.fetch({request:{method:'POST',url:'https://example.test/noa-wellness/',mode:'cors'},respondWith:()=>intercepted=true});ok(!intercepted,'POST');checks.push('Non-GET requests ignored');
await life('activate');ok(!maps.has('noa-v5')&&maps.has('unrelated-cache')&&claimed===1,'cleanup');checks.push('Cache cleanup stays scoped');
handlers.message({data:{type:'ACTIVATE_UPDATE'}});ok(skipped===1,'activation');checks.push('Update activated by explicit message');
maps.set('noa-v5',new Map());fail=true;let rejected=false;try{await life('install');}catch{rejected=true;}ok(rejected&&maps.has('noa-v5'),'failed install');checks.push('Failed install preserves previous cache');
return checks;

}
Promise.all([applicationTests(sources),workerTests(sources.sw)]).then(groups=>{const results=groups.flat();for(const name of results)console.log('PASS '+name);console.log(results.length+' checks passed');}).catch(e=>{console.error(e);process.exitCode=1;});


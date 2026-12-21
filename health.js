'use strict';
const roles={vitaminA:['ראייה ותפקוד חיסוני תקינים','Normal vision and immune function','VitaminA'],vitaminC:['יצירת קולגן ותפקוד חיסוני תקין','Collagen formation and immune function','VitaminC'],iron:['הובלת חמצן באמצעות המוגלובין','Oxygen transport through hemoglobin','Iron'],b12:['תפקוד עצבים ויצירת תאי דם אדומים','Nerve function and red blood cell formation','VitaminB12'],calcium:['מבנה עצמות ושיניים ותפקוד שרירים','Bone and tooth structure and muscle function','Calcium'],vitaminD:['ספיגת סידן ובריאות העצם','Calcium absorption and bone health','VitaminD'],zinc:['תפקוד חיסוני וריפוי פצעים','Immune function and wound healing','Zinc'],magnesium:['תפקוד שרירים ועצבים ומערכות אנזימים','Muscle and nerve function and enzyme systems','Magnesium'],folateDFE:['חלוקת תאים ויצירת DNA','Cell division and DNA synthesis','Folate'],choline:['מבנה ממברנות והולכה עצבית','Cell membrane structure and neurotransmission','Choline'],vitaminE:['הגנה של נוגדי חמצון בתאים','Cellular antioxidant function','VitaminE'],selenium:['תפקוד חלבוני סלניום','Selenoprotein functions','Selenium']};
const healthDomains=[['מוח, זיכרון וריכוז','Brain, memory & focus',['b12','iron','choline']],['ראייה ועיניים','Vision & eyes',['vitaminA']],['שיער ונשירה','Hair & shedding',['iron','zinc']],['עור וציפורניים','Skin & nails',['vitaminC','zinc']],['אנרגיה','Energy',['iron','b12']],['מערכת החיסון','Immune system',['vitaminA','vitaminC','zinc']],['עצמות ושיניים','Bones & teeth',['calcium','vitaminD']],['עיכול','Digestion',['fiber']],['לב וכלי דם','Heart & circulation',['fiber','ala','epa','dha']],['בריאות נשית','Women’s health',['iron','folateDFE','calcium']],['שינה','Sleep',[]],['שרירים','Muscles',['protein','magnesium']],['מצב רוח','Mood',[]],['חילוף חומרים','Metabolism',['magnesium','zinc']],['בריאות לטווח ארוך','Long-term health',['fiber']]];
function relevantKeys(i){const v=profile(i)?.values||{};return Object.keys(v).filter(k=>references[k]?v[k]>=references[k][0]*.1:k==='protein'?v[k]>=5:k==='fiber'?v[k]>=2.5:['ala','epa','dha'].includes(k)?v[k]>=.1:false);}
function selectFoodMeasure(weight){
 const grams=$('grams'),measures=$('foodMeasures');
 if(measures)measures.value='';
 grams.value=weight;
 previewNutrition();
}
function foodMeasures(i,p,basis='g'){
 if(!p)return '';
 const factors=householdFactors(p,basis);
 const key=foods[i][2];
 const cat=foodCategory(i);
 const description=p.description.toLowerCase();
 const compact=['sauces','oils','nuts','herbs'].includes(cat)||/jam|marmalade|syrup|honey/.test(key.toLowerCase());
 const order=compact?['tbsp','tsp','slice','piece','cup']:['cup','slice','piece','tbsp','tsp'];
 const units=order.filter(unit=>factors[unit]).slice(0,2);
 const choices=units.map(unit=>{
  const weight=Number(factors[unit].toFixed(3));
  const [he,en]=householdLabels[unit];
  const label=T(he,en)+' · '+fmt(weight)+' '+T(...householdLabels[basis]);
  return '<button type="button" onclick="selectFoodMeasure('+weight+')">'+label+'</button>';
 }).join('');
 let tip='';
 if(/no added fat|without added fat/.test(description))tip=T('אם הוספת שמן או חמאה בהכנה, הוסיפי אותם כרכיב נפרד בארוחה.','If you added oil or butter when cooking, log it as a separate ingredient.');
 else if(/\b(uncooked|dry|raw)\b/.test(description)&&['grains','legumes'].includes(cat))tip=T('הרשומה מתאימה לשקילה לפני הבישול. אם שקלת אחרי ההכנה, חפשי גרסה מבושלת.','This entry uses the weight before cooking. If you weighed it after preparation, look for a cooked version.');
 else if(/canned|brine/.test(description)||cat==='sauces')tip=T('אם יש לך אריזה, אפשר לשמור את הערכים של המותג שלך מהתווית.','If you have the package, you can save the values for your brand from its label.');
 else if(cat==='fruit'||cat==='fish'||cat==='vegetables')tip=T('רשמי את משקל החלק שאכלת, בלי חרצנים, קליפה או עצמות שנשארו.','Log the weight of the part you ate, leaving out any pits, skin or bones you discarded.');
 if(!choices&&!tip)return '';
 return '<div class="food-measure-guide"><h3>'+T('מידות ושימוש במטבח','Kitchen measures and logging')+'</h3>'+
  (choices?'<div class="row">'+choices+'</div><p class="muted">'+T('בחירה במידה תעדכן את הכמות ואת הערכים למטה.','Choosing a measure updates the amount and nutrition below.')+'</p>':'')+
  (tip?'<p>'+tip+'</p>':'')+'</div>';
}
function evidencePanel(i){
 const p=profile(i);
 if(!p||p.userEntered)return '';
 const keys=relevantKeys(i).filter(k=>roles[k]).sort((a,b)=>p.values[b]/references[b][0]-p.values[a]/references[a][0]).slice(0,3);
 if(!keys.length)return '';
 return '<section><h3>'+T('רכיבים בולטים ותפקידם בגוף','Notable nutrients and their roles')+'</h3>'+
  '<ul>'+keys.map(k=>{
   const [,he,en,unit]=nutrientFields.find(field=>field[0]===k);
   const [roleHe,roleEn,source]=roles[k];
   return '<li><strong>'+T(he,en)+'</strong> · '+fmt(p.values[k])+' '+unit+' '+T('ל־100 גרם','per 100 g')+'<br>'+T(roleHe,roleEn)+' '+link(ods(source),'NIH ODS')+'</li>';
  }).join('')+'</ul><p class="muted">'+link(p.source,p.fdcId?'USDA · '+p.release:p.release)+'</p></section>';
}
function foodWarnings(i){const key=foods[i][2],cat=foodCategory(i),p=profile(i),w=[];
if(cat==='fish')w.push(T('כמות ותדירות תלויות במין הדג, כספית ובמצב האישי, בפרט בהריון, תכנון הריון או הנקה. בדקי את ההנחיות לפי המין.','Amounts and frequency depend on fish species, mercury and personal circumstances, especially pregnancy, planning pregnancy or breastfeeding. Check the guidance for the species.')+' '+link('https://www.fda.gov/food/consumers/advice-about-eating-fish','FDA'));
if(['Grapefruit','Pomelo'].includes(key))w.push(T('עשוי להשפיע על תרופות מסוימות. בדקי עם רוקח לפי התרופות שלך.','May interact with some medicines. Check your specific medicines with a pharmacist.')+' '+link('https://www.fda.gov/consumers/consumer-updates/grapefruit-juice-and-some-drugs-dont-mix','FDA'));
if(['Bean sprouts','Alfalfa sprouts'].includes(key)||['fish','eggs'].includes(cat))w.push(T('מזונות נאים או לא מבושלים דיים עלולים לשאת זיהומים, במיוחד בהריון ובקבוצות סיכון. יש להקפיד על הכנה בטוחה.','Raw or undercooked foods may carry infections, particularly in pregnancy and higher-risk groups. Follow safe preparation guidance.')+' '+link('https://www.cdc.gov/food-safety/foods/pregnant-women.html','CDC'));
if(['fish','eggs','dairy','nuts','grains','legumes'].includes(cat))w.push(T('בדקי אלרגנים ותווית מוצר. הסינון אינו אישור להיעדר דגים, פירות ים, חלב, ביצים, סויה, אגוזים, שומשום או חיטה.','Check allergens and product labels. Filtering does not guarantee absence of fish, seafood, milk, eggs, soy, nuts, sesame or wheat.')+' '+link('https://www.fda.gov/food/food-labeling-nutrition/food-allergies-what-you-need-know','FDA'));
if(key==='Star fruit')w.push(T('במחלת כליות יש להימנע מקרמבולה.','People with kidney disease should avoid starfruit.')+' '+link('https://www.kidney.org/kidney-topics/why-you-should-avoid-eating-starfruit','National Kidney Foundation'));
if(key==='Fava beans')w.push(T('בחסר G6PD יש להימנע מפול בהתאם להנחיות הרפואיות.','People with G6PD deficiency should avoid fava beans according to medical advice.')+' '+link('https://medlineplus.gov/genetics/condition/glucose-6-phosphate-dehydrogenase-deficiency/','MedlinePlus'));
if(cat==='legumes'&&/mature seeds.*raw/.test(p?.description||''))w.push(T('זהו משקל חומר גלם יבש, לא הוראות אכילה. קטניות יבשות דורשות הכנה ובישול מתאימים. אין לאכול שעועית אדומה לא מבושלת.','These are dry ingredient weights, not serving instructions. Dried pulses require proper preparation and cooking. Do not eat uncooked kidney beans.')+' '+link('https://www.fda.gov/food/foodborne-pathogens/bad-bug-book-second-edition','FDA'));
return w.length?'<section><details><summary>'+T('הערות שחשוב להכיר','Safety and product notes')+'</summary>'+w.map(x=>'<p class="notice">'+x+'</p>').join('')+'</details></section>':'';}
const domainMap=[0,0,1,2,3,3,4,5,6,7,8,9,10,11,6,4,12,null,14,null,null,13];
topic=function(i){const d=domainMap[i]===null?null:healthDomains[domainMap[i]];$('app').innerHTML='<button onclick="go(0)">'+T('חזרה להיום','Back to today')+'</button><section><h2>'+T(topics[i][0],topics[i][1])+'</h2><p>'+T('הסינון מבוסס על היגיון תזונתי לפי ההרכב בלבד. תפקיד של רכיב אינו מוכיח שמזון משפר תסמין או מטפל במצב רפואי.','Filtering uses nutrition reasoning from composition only. A nutrient role does not prove that a food improves a symptom or treats a condition.')+'</p>'+(d&&d[2].length?d[2].filter(k=>roles[k]).map(k=>'<p>'+T(roles[k][0],roles[k][1])+' '+link(ods(roles[k][2]),'NIH')+'</p>').join(''):'<p>'+T('אין במאגר קשר ספציפי מבוסס למזונות בתחום הזה.','No specific evidence-based food link is defined for this topic.')+'</p>')+'</section>'+(d&&d[2].length?cards(foods.map((_,j)=>j).filter(j=>d[2].some(k=>relevantKeys(j).includes(k)))):'');refreshPhotos();};

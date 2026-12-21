'use strict';

const plateMaxRows=30;
let plateRows=[],plateText='';
const platePrompt='אני מצלמת ארוחה בשביל NOA Wellness. קרא את התמונה ואת התיאור שלי, הצע רק רכיבים שנראים בתמונה או שציינתי, וכתוב כל רכיב בשורה נפרדת בתבנית: שם מזון בעברית | כמות אכילה בגרמים. לדוגמה: אורז מלא מבושל | 120. אם הכמות לא ברורה, כתוב אומדן סביר ורק מספר, ואם אין בסיס לאומדן השאר את הכמות ריקה. אם אולי יש שמן או רוטב שלא ציינתי, שאל אותי בנפרד. במזונות כמו אורז, פסטה ודגים ציין אם הכמות מבושלת. אל תכתוב קלוריות או הסברים בתוך הרשימה. החזר את הרשימה בבלוק קוד אחד להעתקה.';
const platePromptEn='I am photographing a meal for NOA Wellness. Use my photo and description to suggest foods shown or mentioned. Return one line per ingredient in the form: food name | edible grams. Example: Cooked brown rice | 120. Estimate reasonable amounts where possible or leave the amount blank if needed. Ask separately about any oil or sauce that may be hidden. Specify cooked or raw when relevant. Do not put calories or explanations in the list. Return the list in one copyable code block.';

function plateNormalize(s){
 return s.normalize('NFKC').toLowerCase().replace(/[\u0591-\u05c7]/g,'').replace(/['"׳״’]/g,'').replace(/[\s־-]+/g,' ').trim();
}
const plateAliases={
 'אורז מלא מבושל':'Cooked brown rice','אורז חום מבושל':'Cooked brown rice','ברוקולי מבושל':'Cooked broccoli',
 'סלמון בתנור':'Baked salmon','סלמון אפוי':'Baked salmon','ביצה מבושלת':'Hard-boiled egg','ביצה קשה':'Hard-boiled egg',
 'גרגירי חומוס מבושלים':'Cooked chickpeas','גרגירי חומוס':'Cooked chickpeas','עדשים מבושלות':'Cooked lentils',
 'טונה במים':'Canned light tuna in water','יוגורט יווני טבעי':'Plain Greek yogurt','פרוסת לחם מלא':'Whole grain bread'
};
function plateIndex(name){
 const n=plateNormalize(name);
 if(!n)return -1;
 const exact=foods.findIndex(f=>plateNormalize(f[1])===n||plateNormalize(f[2])===n);
 if(exact>=0)return exact;
 const alias=Object.keys(plateAliases).find(k=>plateNormalize(k)===n);
 return alias?foodIndex(plateAliases[alias]):-1;
}
function parsePlate(text){
 if(text.length>9000)throw Error('too long');
 const rows=text.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith(String.fromCharCode(96,96,96)));
 if(!rows.length||rows.length>plateMaxRows)throw Error('row count');
 return rows.map(line=>{
  const [label,qty]=line.replace(/^(?:[-•]\s*|\d+[.)]\s+)/,'').split('|');
  const amount=qty?.trim().match(/^(\d+(?:[,.]\d+)?)\s*(?:g|grams?|גרם|גר['׳])?$/i);
  return {name:label.trim().slice(0,160),amount:amount?amount[1].replace(',','.'):'',product:''};
 });
}
function plateProducts(i){
 const key=foods[i][2];
 const matching=[...dairyLabelProducts,...Object.values(db.dairyProfiles??{})].filter(p=>p.selection?.food===key);
 return [...new Map(matching.map(p=>[dairyId(p.selection),p])).values()];
}
function plateEntry(row){
 const i=plateIndex(row.name), amount=Number(row.amount);
 if(i<0||!Number.isFinite(amount)||amount<=0||amount>100000)return null;
 if(!isDairyChoice(i))return snapshotFood(i,amount);
 const p=plateProducts(i).find(p=>dairyId(p.selection)===row.product);
 return p?snapshotDairyFood(i,amount,p.selection,p,p.basis??'g'):null;
}
function plateRowDetails(row,j){
 const i=plateIndex(row.name);
 if(i<0)return row.name?'<p class="muted">'+T('בחרי התאמה מספריית המזונות או הסירי את השורה.','Choose a match from the food library or remove the row.')+'</p>':'';
 if(!isDairyChoice(i))return profile(i)?'':'<p class="muted">'+T('אין ערכים למזון הזה. אפשר לשמור אותו בלי חישוב.','This food can be logged without nutrient values.')+'</p>';
 return '<label>'+T('תווית המוצר','Product label')+'<select onchange="changePlateProduct('+j+',this.value)"><option value="">'+T('בחרי מוצר תואם','Choose the matching product')+'</option>'+plateProducts(i).map(p=>{const key=dairyId(p.selection);return '<option value="'+esc(key)+'" '+(key===row.product?'selected':'')+'>'+esc(p.selection.brand+' · '+p.selection.product+' · '+p.selection.fat+'%')+'</option>';}).join('')+'</select></label>';
}
function plateRowMarkup(row,j){
 const i=plateIndex(row.name);
 const product=i>=0&&isDairyChoice(i)?plateProducts(i).find(p=>dairyId(p.selection)===row.product):null;
 const unit=product?.basis==='ml'?T('מ״ל','ml'):T('גרמים','Grams');
 return '<div class="plate-row"><label>'+T('מזון','Food')+'<input list="plateCatalog" value="'+esc(row.name)+'" maxlength="160" onchange="changePlateName('+j+',this.value)"></label>'
  +'<label><span id="plateUnit'+j+'">'+unit+'</span><input id="plateAmount'+j+'" type="number" min="0.1" max="100000" step="any" inputmode="decimal" value="'+esc(row.amount)+'" oninput="changePlateAmount('+j+',this.value)"></label>'
  +'<button type="button" class="text-button" onclick="removePlateRow('+j+')">'+T('הסרה','Remove')+'</button>'
  +'<div id="plateDetails'+j+'" class="plate-product">'+plateRowDetails(row,j)+'</div></div>';
}
function platePreviewMarkup(){
 const entries=plateRows.map(plateEntry), valid=entries.filter(Boolean), total=NWCore.totals(valid);
 const hasGaps=nutrientFields.slice(0,5).some(([k])=>total.coverage[k]!==valid.length);
 if(!plateRows.length)return '';
 return '<div class="stats">'+nutrientFields.slice(0,5).map(([k,h,e,u])=>'<div><strong>'+(total.coverage[k]?fmt(total.values[k]):'—')+'</strong><span>'+T(h,e)+' · '+u+'</span></div>').join('')+'</div>'
  +(valid.length!==plateRows.length?'<p class="notice">'+T('החישוב חלקי. השלימי מזון, כמות או תווית בשורות החסרות לפני השמירה.','Partial calculation. Complete the missing food, amount or product before saving.')+'</p>':hasGaps?'<p class="muted">'+T('החישוב חלקי כי חסרים ערכים תזונתיים בחלק מהרכיבים.','The total is partial because some ingredients lack nutrient data.')+'</p>':'');
}
function refreshPlatePreview(){
 const target=$('platePreview');
 if(target)target.innerHTML=platePreviewMarkup();
 const button=$('plateSave');
 if(button)button.disabled=!plateRows.length||plateRows.some(row=>!plateEntry(row));
}
function refreshPlateRows(){
 $('plateRows').innerHTML=plateRows.map(plateRowMarkup).join('');
 $('plateAdd').disabled=plateRows.length>=plateMaxRows;
 refreshPlatePreview();
}
function changePlateName(i,value){
 const row=plateRows[i],idx=plateIndex(row.name);
 if(idx>=0&&isDairyChoice(idx)&&plateProducts(idx).find(p=>dairyId(p.selection)===row.product)?.basis==='ml'){row.amount='';$('plateAmount'+i).value='';}
 row.name=value;row.product='';
 $('plateUnit'+i).textContent=T('גרמים','Grams');
 $('plateDetails'+i).innerHTML=plateRowDetails(row,i);
 refreshPlatePreview();
}
function changePlateAmount(i,value){plateRows[i].amount=value;refreshPlatePreview();}
function changePlateProduct(i,value){
 const row=plateRows[i], idx=plateIndex(row.name);
 if(idx<0||!isDairyChoice(idx))return;
 const options=plateProducts(idx), previous=options.find(p=>dairyId(p.selection)===row.product), current=options.find(p=>dairyId(p.selection)===value);
 if((previous?.basis??'g')!==(current?.basis??'g')){row.amount='';$('plateAmount'+i).value='';}
 row.product=value;
 $('plateUnit'+i).textContent=current?.basis==='ml'?T('מ״ל','ml'):T('גרמים','Grams');
 refreshPlatePreview();
}
function addPlateRow(){
 if(plateRows.length>=plateMaxRows)return;
 plateRows.push({name:'',amount:'',product:''});
 refreshPlateRows();
 $('plateRows').lastElementChild?.querySelector('input')?.focus();
}
function removePlateRow(i){plateRows.splice(i,1);refreshPlateRows();}
function readPlatePaste(){
 const status=$('plateStatus');
 try{
  const rows=parsePlate(plateText);
  if(plateRows.length&&!confirm(T('להחליף את הטיוטה הקיימת ברשימה שהדבקת?','Replace the current draft with the pasted list?')))return;
  plateRows=rows;status.textContent='';refreshPlateRows();
 }catch{status.textContent=T('הדביקי רשימה של 1–30 מרכיבים, אחד בכל שורה.','Paste 1–30 ingredients, one per line.');}
}
async function copyPlatePrompt(){
 const prompt=T(platePrompt,platePromptEn);
 try{
  await navigator.clipboard.writeText(prompt);
  $('plateCopyStatus').textContent=T('הבקשה הועתקה. הדביקי אותה בצ׳אט וצרפי את התמונה.','Prompt copied. Paste it into the chat and attach your photo.');
 }catch{
  $('platePromptDetails').open=true;
  $('platePromptText').select();
  $('plateCopyStatus').textContent=T('הבקשה מסומנת להעתקה.','The prompt is selected for copying.');
 }
}
function savePlate(){
 const entries=plateRows.map(plateEntry);
 if(!entries.length||entries.some(x=>!x))return;
 if(!confirm(T('להוסיף את הרכיבים ליומן בתאריך ','Add these ingredients to your journal on ')+date+'?'))return;
 try{(day().foods??=[]).push(...entries);save();}catch{return;}
 plateRows=[];plateText='';resetPlateVision();go(2);
}
function platePanel(){
 return '<button onclick="go(0)">'+T('חזרה להיום','Back to Today')+'</button>'
  +'<section class="hero"><h2>'+T('צלמי ארוחה','Photo meal log')+'</h2><p>'+T('צלמי את הצלחת וקבלי הצעות למרכיבים. תקני את הרשימה ותראי את הערכים לפני השמירה.','Take a photo to get ingredient suggestions. Edit the list and review the nutrients before saving.')+'</p></section>'
  +plateVisionPanel()
  +'<section class="nw-feature"><details><summary>'+T('אפשרויות נוספות לזיהוי','More ways to identify foods')+'</summary><div class="row plate-handoff"><button type="button" onclick="copyPlatePrompt()">'+T('העתקת בקשה לצ׳אט','Copy prompt')+'</button>'
  +'<a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">'+T('פתיחת ChatGPT','Open ChatGPT')+'</a></div><p id="plateCopyStatus" role="status"></p>'
  +'<p>'+T('הדביקי את הבקשה בצ׳אט, צרפי תמונה וכתבי מה את כבר יודעת על המנה. העתיקי את רשימת המרכיבים שתקבלי.','Paste the prompt in ChatGPT, attach a photo and describe what you know about the dish. Copy the ingredient list from the reply.')+'</p>'
  +'<details id="platePromptDetails"><summary>'+T('הבקשה לצ׳אט','Prompt to copy')+'</summary><textarea id="platePromptText" readonly rows="4">'+esc(T(platePrompt,platePromptEn))+'</textarea></details></details></section>'
  +'<section class="nw-feature"><h3>'+T('מרכיבים וכמויות','Ingredients and amounts')+'</h3><label>'+T('רשימת מרכיבים להדבקה','Ingredient list to paste')+'<textarea id="platePaste" rows="3" maxlength="9000" oninput="plateText=this.value" placeholder="'+T('גזר | 80','Carrot | 80')+'">'+esc(plateText)+'</textarea></label>'
  +'<div class="row"><button onclick="readPlatePaste()">'+T('טעינת הרשימה','Load list')+'</button><button id="plateAdd" onclick="addPlateRow()">'+T('הוספת מרכיב','Add ingredient')+'</button></div><p id="plateStatus" role="status"></p>'
  +'<datalist id="plateCatalog">'+foods.map(f=>'<option value="'+esc(T(f[1],f[2]))+'"></option>').join('')+'</datalist><div id="plateRows">'+plateRows.map(plateRowMarkup).join('')+'</div></section>'
  +'<section class="nw-feature"><h3>'+T('אומדן תזונתי','Nutrition estimate')+'</h3><p>'+T('תאריך רישום: ','Log date: ')+esc(date)+'</p><p class="muted">'+T('בדקי את סוג המזון ואת הכמויות. הוסיפי גם שמן או רוטב לפי מה שהיה בפועל.','Check the foods and amounts. Add any oil or sauce you actually used.')+'</p><div id="platePreview">'+platePreviewMarkup()+'</div>'
  +'<button id="plateSave" class="primary" onclick="savePlate()" '+(!plateRows.length||plateRows.some(row=>!plateEntry(row))?'disabled':'')+'>'+T('הוספת הארוחה ליומן','Add meal to journal')+'</button></section>';
}

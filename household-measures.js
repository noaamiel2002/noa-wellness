'use strict';

const householdLabels={
 g:['גרם','g'],ml:['מ״ל','ml'],cup:['כוס','cup'],tbsp:['כף','tbsp'],tsp:['כפית','tsp'],
 slice:['פרוסה','slice'],piece:['יחידה','piece'],packet:['שקית','packet']
};
const householdUnits={
 'גרם':'g','גרמים':'g','גר':'g',g:'g',gram:'g',grams:'g',
 'מל':'ml',ml:'ml','כוס':'cup','כוסות':'cup',cup:'cup',cups:'cup',
 'כף':'tbsp','כפות':'tbsp',tbsp:'tbsp',tablespoon:'tbsp',tablespoons:'tbsp',
 'כפית':'tsp','כפיות':'tsp',tsp:'tsp',teaspoon:'tsp',teaspoons:'tsp',
 'פרוסה':'slice','פרוסות':'slice',slice:'slice',slices:'slice',
 'יחידה':'piece','יחידות':'piece','חתיכה':'piece','חתיכות':'piece',piece:'piece',pieces:'piece',
 'שקית':'packet','שקיות':'packet',packet:'packet',packets:'packet'
};
function parseHouseholdAmount(value){
 const text=String(value??'').trim().replaceAll('½',' 1/2').replaceAll('¼',' 1/4').replaceAll('¾',' 3/4').trim();
 const words={'חצי':.5,'רבע':.25,'שליש':1/3};
 const match=text.match(/^(\d+(?:[.,]\d+)?(?: +\d+\/\d+)?|\d+\/\d+|חצי|רבע|שליש)\s*([\p{L}״׳'"]*)$/u);
 if(!match)return {amount:'',unit:'g'};
 const raw=match[1],unitKey=match[2].toLowerCase().replace(/['"״׳]/g,'');
 if(unitKey&&!Object.hasOwn(householdUnits,unitKey))return {amount:'',unit:'g'};
 const amount=Object.hasOwn(words,raw)?words[raw]:raw.split(/ +/).reduce((total,part)=>{
  const [a,b='1']=part.replace(',','.').split('/');
  return total+Number(a)/Number(b);
 },0);
 return {amount:Number.isFinite(amount)&&amount>0?String(amount):'',unit:unitKey?householdUnits[unitKey]:'g'};
}
function householdFactors(p,basis='g'){
 if(basis==='ml')return {ml:1,cup:240,tbsp:15,tsp:5};
 const factors={g:1};
 for(const portion of p?.portions??[]){
  const match=portion.label.toLowerCase().match(/^(\d+(?:\.\d+)?(?: \d+\/\d+)?|\d+\/\d+) +(cup|tbsp|tsp|tablespoon|teaspoon|slice|piece|packet)s?\b/i);
  if(!match||/dry|uncooked|yields|melted/.test(portion.label.toLowerCase()))continue;
  const {amount,unit}=parseHouseholdAmount(match[0]);
  if(amount&&Number.isFinite(portion.grams)&&portion.grams>0&&factors[unit]===undefined)factors[unit]=portion.grams/Number(amount);
 }
 if(!factors.tbsp&&factors.cup)factors.tbsp=factors.cup/16;
 if(!factors.tsp&&factors.tbsp)factors.tsp=factors.tbsp/3;
 return factors;
}

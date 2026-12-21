const plateVisionFoods=[
 ['Baked salmon','a cooked salmon fillet'],['Sardines','sardines'],['Canned light tuna in water','flaked tuna'],
 ['Hard-boiled egg','a boiled egg'],['Cooked brown rice','cooked brown rice'],['Cooked white rice','cooked white rice'],['Cooked quinoa','cooked quinoa'],
 ['Cooked whole wheat pasta','whole wheat pasta'],['Baked potato','baked potato'],['Baked sweet potato','roasted sweet potato'],
 ['Cooked broccoli','cooked broccoli'],['Cooked carrot','cooked carrots'],['Cooked spinach','cooked spinach'],
 ['Tomato','tomatoes'],['Cucumber','sliced cucumber'],['Avocado','avocado flesh'],['Lettuce','fresh lettuce'],
 ['Red pepper','red bell pepper'],['Green beans','green beans'],['Cauliflower','cauliflower'],
 ['Cooked chickpeas','whole chickpeas'],['Hummus spread','hummus dip'],['Cooked lentils','cooked lentils'],
 ['Cooked black beans','cooked black beans'],['Cooked edamame','edamame beans'],['Firm tofu','tofu cubes'],
 ['Whole grain bread','whole grain bread'],['Sourdough bread','sourdough bread'],['Plain Greek yogurt','plain thick Greek yogurt'],
 ['Oatmeal cooked in water','oatmeal porridge'],['Mushrooms','mushrooms'],['Olives','whole olives'],
 ['Apple','apple slices'],['Banana','banana slices'],['Strawberries','fresh strawberries'],['Blueberries','blueberries'],
 ['Walnuts','walnut halves'],['Almonds','whole almonds'],['Pineapple','pineapple pieces'],['Grapes','grapes'],
 ['Mango','sliced mango'],['Watermelon','watermelon chunks'],['Cottage cheese','cottage cheese']
];
const plateOtherImages=['an unidentified mixed meal','food or drink not among the other options','a non-food object or empty plate'];
let platePhotoUrl='',plateVisionWorker,plateVisionState='',plateVisionId=0,plateVisionTimer;

function rankPlateSuggestions(results){
 const labels=new Map(plateVisionFoods.map(([food,label])=>[label,food]));
 const unique=new Map();
 for(const list of results){
  if(!Array.isArray(list))continue;
  const top=list[0];
  if(!top||!labels.has(top.label)||!Number.isFinite(top.score)||top.score<0.19||top.score<(list[1]?.score??0)*1.15)continue;
  const key=labels.get(top.label);
  unique.set(key,Math.max(unique.get(key)??0,top.score));
 }
 return [...unique].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([key])=>key);
}
function applyPlateSuggestions(results){
 const found=rankPlateSuggestions(results);
 const known=new Set(plateRows.map(row=>plateIndex(row.name)));
 let added=0;
 for(const key of found){
  const i=foodIndex(key);
  if(i<0||known.has(i)||plateRows.length>=plateMaxRows)continue;
  plateRows.push({name:T(foods[i][1],foods[i][2]),amount:'',product:''});
  known.add(i);added++;
 }
 return added;
}
function plateVisionMessage(){
 switch(plateVisionState){
  case 'loading':return T('טוענת את מודל הזיהוי. בפעם הראשונה זה עשוי לקחת קצת זמן.','Loading the recognition model. The first scan can take a moment.');
  case 'scanning':return T('מחפשת מזונות בתמונה…','Looking for foods in the photo…');
  case 'done':return T('הוספתי הצעות לרשימה. השאירי רק מה שהיה בצלחת והזיני כמויות.','Suggestions were added. Keep what was on your plate and enter the amounts.');
  case 'empty':return T('אין התאמות חדשות מהתמונה. אפשר להוסיף מרכיבים ידנית.','No new matches from this photo. You can add ingredients manually.');
  case 'badFile':return T('בחרי תמונה תקינה עד 30 מגה־בייט. אם היא לא נפתחת, נסי לצלם מחדש.','Choose a valid image up to 30 MB. If it will not open, try taking a new photo.');
  case 'failed':return T('הזיהוי לא הושלם. אפשר לנסות שוב, או להוסיף מרכיבים ידנית.','The scan did not finish. Try again or add ingredients manually.');
  default:return '';
 }
}
function updatePlateVision(state){
 plateVisionState=state;
 const status=$('plateVisionStatus');
 if(status)status.textContent=plateVisionMessage();
}
function resetPlateVision(){
 plateVisionId++;
 clearTimeout(plateVisionTimer);
 if(platePhotoUrl)URL.revokeObjectURL(platePhotoUrl);
 platePhotoUrl='';plateVisionState='';
}
function platePixelViews(image){
 const sw=image.naturalWidth,sh=image.naturalHeight,size=224;
 const view=document.createElement('canvas');
 view.width=view.height=size;
 const ctx=view.getContext('2d',{willReadFrequently:true});
 if(!ctx||!sw||!sh)throw Error('Cannot read image');
 const views=[[0,0,1,1],[0,0,.63,.63],[.37,0,.63,.63],[0,.37,.63,.63],[.37,.37,.63,.63]];
 return views.map(([x,y,w,h])=>{
  const width=sw*w,height=sh*h,ratio=Math.min(size/width,size/height);
  const dw=width*ratio,dh=height*ratio;
  ctx.fillStyle='#e8e5df';ctx.fillRect(0,0,size,size);
  ctx.drawImage(image,sw*x,sh*y,width,height,(size-dw)/2,(size-dh)/2,dw,dh);
  return {pixels:ctx.getImageData(0,0,size,size).data.buffer,width:size,height:size};
 });
}
function ensurePlateWorker(){
 if(plateVisionWorker)return plateVisionWorker;
 const worker=new Worker('plate-vision-worker.js',{type:'module'});
 worker.onmessage=({data})=>{
  if(data.id!==plateVisionId)return;
  if(data.state==='done'){
   clearTimeout(plateVisionTimer);
   const added=applyPlateSuggestions(Array.isArray(data.results)?data.results:[]);
   if(page===8)refreshPlateRows();
   updatePlateVision(added?'done':'empty');
  }else{
   if(data.state==='failed')clearTimeout(plateVisionTimer);
   updatePlateVision(data.state);
  }
 };
 worker.onerror=()=>{
  if(plateVisionWorker!==worker)return;
  worker.terminate();plateVisionWorker=null;clearTimeout(plateVisionTimer);
  if(platePhotoUrl)updatePlateVision('failed');
 };
 plateVisionWorker=worker;
 return worker;
}
async function scanPlatePhoto(input){
 const file=input.files?.[0];
 input.value='';
 if(!file)return;
 if(file.size>30*1024*1024){resetPlateVision();const preview=$('platePhotoPreview');if(preview)preview.hidden=true;updatePlateVision('badFile');return;}
 const id=++plateVisionId;
 clearTimeout(plateVisionTimer);
 if(platePhotoUrl)URL.revokeObjectURL(platePhotoUrl);
 platePhotoUrl=URL.createObjectURL(file);
 const preview=$('platePhotoPreview');
 if(preview){preview.src=platePhotoUrl;preview.hidden=false;}
 updatePlateVision('scanning');
 let views;
 try{
  const img=new Image();
  img.src=platePhotoUrl;await img.decode();
  if(id!==plateVisionId)return;
  views=platePixelViews(img);
 }catch{
  if(id===plateVisionId)updatePlateVision('badFile');
  return;
 }
 try{
  const worker=ensurePlateWorker();
  worker.postMessage({id,views,labels:[...plateVisionFoods.map(([,l])=>l),...plateOtherImages]},views.map(v=>v.pixels));
  plateVisionTimer=setTimeout(()=>{
   if(id!==plateVisionId)return;
   plateVisionId++;
   worker.terminate();plateVisionWorker=null;updatePlateVision('failed');
  },120000);
 }catch{if(id===plateVisionId)updatePlateVision('failed');}
}
function plateVisionPanel(){
 return '<section class="nw-feature plate-vision"><h3>'+T('צלמי או בחרי תמונה','Take or choose a photo')+'</h3>'
  +'<label>'+T('תמונה של הצלחת','Photo of your plate')+'<input type="file" accept="image/*" onchange="scanPlatePhoto(this)"></label>'
  +'<img id="platePhotoPreview" alt="'+T('תמונת הצלחת שבחרת','Selected plate photo')+'" '+(platePhotoUrl?'src="'+esc(platePhotoUrl)+'"':'hidden')+'>'
  +'<p id="plateVisionStatus" role="status">'+plateVisionMessage()+'</p>'
  +'<p class="muted">'+T('התמונה מעובדת במכשיר. הזיהוי מציע מזונות נפוצים ומשאיר את הכמויות למילוי.','The photo is processed on this device. The scanner suggests common foods and leaves amounts for you to fill in.')+'</p>'
  +'<a class="muted" href="https://huggingface.co/onnx-community/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX" target="_blank" rel="noopener noreferrer">TinyCLIP</a></section>';
}

'use strict';
const fs=require('node:fs');
const sources={safety:fs.readFileSync('safety.js','utf8'),app:fs.readFileSync('app.js','utf8'),improvements:fs.readFileSync('improvements.js','utf8'),sw:fs.readFileSync('sw.js','utf8')};
async function applicationTests(sources){

function makeApp(raw){
 const nodes=new Map(),state={quota:false,alerts:[],confirms:[],downloads:[]},storage=new Map(raw===undefined?[]:[['nw-data',raw]]);
 function node(id){if(!nodes.has(id))nodes.set(id,{value:'',checked:false,files:[],innerHTML:'',textContent:'',insertAdjacentHTML(_,s){this.innerHTML+=s;},querySelectorAll(){return [];},querySelector(){return null;},click(){state.downloads.push(this.download);},remove(){},appendChild(){}});return nodes.get(id);}
 const document={documentElement:{},getElementById:node,createElement:()=>node('created-'+nodes.size),body:{appendChild(){}}};
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if(state.quota)throw Error('QuotaExceededError');storage.set(k,v);}};
 const TestBlob=class{constructor(parts){this.size=parts.reduce((n,x)=>n+String(x).length,0);}};
 const factory=new Function('window','document','localStorage','navigator','alert','confirm','Blob','URL','setTimeout',sources.safety.replace('(globalThis)','(window)')+'\nconst NWSafety=window.NWSafety;\n'+sources.app+'\n'+sources.improvements+'\nreturn {inspect:s=>eval(s),core:NWSafety};');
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
test('Reject invalid food index',()=>throws(()=>core.validate({'2026-12-15':{foods:[{i:177}]}})));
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
test('All legacy indices preserved',()=>{const a=makeApp();eq(a.inspect('foods.length'),177);eq(a.inspect('foods[176][2]'),'Pickled cucumber');});
test('All five pages render in Hebrew and English',()=>{const a=makeApp(JSON.stringify(legacy));for(const lang of ['he','en'])for(let i=0;i<5;i++)a.inspect('lang="'+lang+'";go('+i+')');eq(a.storage.get('nw-data'),JSON.stringify(legacy));});
test('All food details and topics render',()=>{const a=makeApp();for(let i=0;i<177;i++)a.inspect('food('+i+')');for(let i=0;i<22;i++)a.inspect('topic('+i+')');});
test('Save succeeds without changing unrelated legacy data',()=>{const a=makeApp(JSON.stringify(legacy));a.inspect("date='2026-12-14';set('water',1000)");eq(JSON.parse(a.storage.get('nw-data'))['2026-12-14'].foods,legacy['2026-12-14'].foods);});
test('Quota error rolls back memory and retains stored bytes',()=>{const a=makeApp(JSON.stringify(legacy));a.state.quota=true;throws(()=>a.inspect("date='2026-12-14';set('water',900)"));eq(a.inspect('day().water'),'750');eq(a.storage.get('nw-data'),JSON.stringify(legacy));});
test('Corrupt stored journal cannot be overwritten',()=>{const a=makeApp('{broken');throws(()=>a.inspect("set('water',500)"));eq(a.storage.get('nw-data'),'{broken');});
test('Negative water rejected',()=>{const a=makeApp(JSON.stringify(legacy));a.inspect("set('water',-1)");eq(a.storage.get('nw-data'),JSON.stringify(legacy));});
test('Sleep longer than 24 hours rejected',()=>{const a=makeApp();a.inspect("set('goal',25)");eq(a.inspect('day().goal'),undefined);});
test('Energy outside 1–10 rejected',()=>{const a=makeApp();a.inspect("set('energy',11)");eq(a.inspect('day().energy'),undefined);});
test('Photo persistence uses the same protected save path',()=>{ok(!sources.app.includes("localStorage.setItem('nw-data',JSON.stringify(db))"));ok(sources.app.includes('try{save()}catch(e){db.hairPhotos=old;throw e}'));});
test('Backup export keeps data read-only',()=>{const a=makeApp(JSON.stringify(legacy));a.inspect('backup()');eq(a.storage.get('nw-data'),JSON.stringify(legacy));eq(a.state.downloads.length,1);});
test('Service-worker syntax compiles',()=>new Function(sources.sw));
const asyncTests=async()=>{
 async function restoreFile(a,obj){a.node('restoreMode').value='merge';a.node('upload').files=[{size:100,text:async()=>JSON.stringify(obj)}];await a.inspect("restore($('upload'))");}
 const a=makeApp(JSON.stringify(legacy));await restoreFile(a,{'2026-12-15':{steps:100}});eq(JSON.parse(a.storage.get('nw-data'))['2026-12-14'].water,'750');eq(a.inspect("db['2026-12-15'].steps"),100);results.push('Restore legacy backup merges');
 const b=makeApp(JSON.stringify(legacy));await restoreFile(b,{format:'NOA-Wellness',version:2,data:{'2026-12-15':{hours:8}}});eq(b.inspect("db['2026-12-15'].hours"),8);results.push('Version 2 envelope restores');
 const c=makeApp(JSON.stringify(legacy));const beforeMemory=c.inspect("JSON.stringify(db)");c.state.quota=true;await restoreFile(c,{'2026-12-15':{hours:8}});eq(c.storage.get('nw-data'),JSON.stringify(legacy));eq(c.inspect("JSON.stringify(db)"),beforeMemory);results.push('Restore quota failure changes neither memory nor storage');
 const d=makeApp(JSON.stringify(legacy));await restoreFile(d,{format:'NOA-Wellness',version:3,data:{}});eq(d.storage.get('nw-data'),JSON.stringify(legacy));results.push('Unknown backup version rejected');
 const h=makeApp(JSON.stringify(legacy));h.node('upload').files=[{size:100,text:async()=>JSON.stringify({date:'2026-12-15',steps:6200,water:1500,hours:8})}];await h.inspect("importHealth($('upload'))");eq(h.inspect("db['2026-12-15'].steps"),6200);eq(h.inspect("db['2026-12-14'].water"),'750');results.push('Health JSON imports while retaining other days');
 const bad=makeApp(JSON.stringify(legacy));bad.node('upload').files=[{size:100,text:async()=>JSON.stringify({date:'2026-12-15',steps:-1})}];await bad.inspect("importHealth($('upload'))");eq(bad.storage.get('nw-data'),JSON.stringify(legacy));results.push('Invalid health data leaves storage unchanged');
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

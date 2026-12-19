'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const upgrade=fs.readFileSync('upgrade.js','utf8'),photos=fs.readFileSync('photos.js','utf8');
test('plant filter keeps plant drinks and yogurt and excludes animal foods',()=>{
 const foods=[['??','','Fortified soy milk'],['??','','Soy yogurt'],['??','','Oat drink'],['??','','Unsweetened almond drink'],['??','','Milk'],['??','','Yogurt'],['??','','Cottage cheese'],['??','','Egg'],['??','','Salmon'],['??','','Tofu']];
 const fn=upgrade.slice(upgrade.indexOf('function isPlantFood('),upgrade.indexOf('function photoMarkup('));
 const check=vm.runInNewContext(fn+';isPlantFood',{foods,foodCategory:i=>i===7?'eggs':i===8?'fish':'dairy'});
 foods.forEach((_,i)=>assert.equal(check(i),i<4||i===9,foods[i][2]));
});
test('photo queue skips detached slots, uses three workers, and drains after completion',async()=>{
 const head=photos.slice(0,photos.indexOf("// Each photo is reviewed against the food name. Fields are image, author, license, license URL and source page.")),started=[],finish=[];
 const c=vm.createContext({Map,Promise,loadPhoto:s=>{started.push(s.id);return new Promise(r=>finish.push(r));}});vm.runInContext(head+';this.enqueue=queuePhoto;',c);
 c.enqueue({id:'detached',isConnected:false});
 for(let i=0;i<5;i++)c.enqueue({id:i,isConnected:true});
 assert.deepEqual(started,[0,1,2]);finish.shift()();await new Promise(r=>setImmediate(r));assert.deepEqual(started,[0,1,2,3]);
 while(finish.length){finish.shift()();await new Promise(r=>setImmediate(r));}
 assert.deepEqual(started,[0,1,2,3,4]);
});
test('disabled photo setting is rechecked after a pending request',()=>{
 assert.match(photos,/if\(!p\|\|!slot.isConnected\|\|db.wellnessSettings\?\.photos===false\)return/);
});
test('egg uses a photograph of chicken eggs and other items need an explicit match',()=>{
 const start=photos.indexOf('const curatedFoodPhotos='),end=photos.indexOf('async function loadPhoto(');
 const context={foods:[['','','Egg'],['','','Unreviewed item']]};
 const getPhoto=vm.runInNewContext(photos.slice(start,end)+';publicPhoto',context);
 assert.match(getPhoto(0).page,/6-Pack-Chicken-Eggs\.jpg$/i);
 assert.equal(getPhoto(0).author,'Evan-Amos');
 assert.equal(getPhoto(1),null);
 assert.equal(getPhoto(-1),null);
 assert.doesNotMatch(photos,/generator:|gsrsearch/);
});

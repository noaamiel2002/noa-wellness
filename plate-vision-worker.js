import { env, pipeline, RawImage } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;

const model='onnx-community/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX';
let modelPromise;
self.onmessage=async ({data})=>{
 const {id,views,labels}=data;
 const send=(state,extra={})=>self.postMessage({id,state,...extra});
 try{
  if(!modelPromise){
   send('loading');
   modelPromise=pipeline('zero-shot-image-classification',model,{
    device:'wasm',dtype:'q8',revision:'9463a9c508a344c837ffefe9d724f3827bf2dc79'
   }).catch(error=>{modelPromise=null;throw error;});
  }
  const classifier=await modelPromise;
  send('scanning');
  const images=views.map(({pixels,width,height})=>new RawImage(new Uint8ClampedArray(pixels),width,height,4));
  const options={hypothesis_template:'a photograph of {}'};
  let results;
  try{results=await classifier(images,labels,options);}
  catch{
   results=[];
   for(const image of images)results.push(await classifier(image,labels,options));
  }
  send('done',{results});
 }catch{
  send('failed');
 }
};

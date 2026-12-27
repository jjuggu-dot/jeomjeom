// 일꾼(Web Worker): 사람 윤곽과 얼굴을 화면과 따로 찾음. 그래서 찾는 동안에도 화면과 손가락 반응이 멈추지 않음
self.window=self;importScripts('face.js'+location.search,'mask.js'+location.search);
const cascade=pico.unpack_cascade(Int8Array.from(atob(FACE_DATA),c=>c.charCodeAt(0)));
const pen=()=>new OffscreenCanvas(2,2).getContext('2d',{willReadFrequently:true}),fx=pen(),mx=pen(),fit=(x,w,h)=>{if(x.canvas.width!==w||x.canvas.height!==h){x.canvas.width=w;x.canvas.height=h}};
let seg=null;
postMessage({hi:1});
onmessage=({data:q})=>{
  if(q.load)return load(q.load);
  const{id,bm,w,h,snap}=q,r={id,q:[],m:null,seg:!!seg},t=performance.now();
  try{
    const e=Math.round(w*.12);fit(fx,w+e*2,h+e*2);fx.fillStyle='#777';fx.fillRect(0,0,w+e*2,h+e*2);fx.drawImage(bm,e,e);   // 둘레에 여백을 둬서 화면 끝에 걸친 얼굴도 찾음
    r.q=spotFaces(pico,cascade,fx.getImageData(0,0,w+e*2,h+e*2).data,w,h,e,snap);
    if(seg){const a=w>h?256:Math.round(256*w/h),b=w>h?Math.round(256*h/w):256;fit(mx,a,b);mx.drawImage(bm,0,0,a,b);
      const s=seg.segment(mx.canvas),P=s.confidenceMasks[0].getAsFloat32Array().slice();s.close();r.m=outline(P,mx.getImageData(0,0,a,b).data,a,b);r.w=a;r.h=b}
  }catch(e){r.bad=(r.err=String(e),1)}
  bm.close();r.ms=performance.now()-t;postMessage(r,r.m?[r.m.buffer]:[]);
};
async function load([MP,model]){
  try{const V=await import(MP+'/vision_bundle.mjs'),fs=await V.FilesetResolver.forVisionTasks(MP+'/wasm');
    seg=await V.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});
    const t=mx;fit(t,256,256);seg.segment(t.canvas).close();postMessage({ready:1})
  }catch(e){postMessage({fail:String(e)})}
}

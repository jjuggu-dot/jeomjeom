// 일꾼(Web Worker): 한 점을 받아 그 자리에 있는 사물 하나의 윤곽을 땀. 점이 없으면 얼굴, 화면 가운데 순서로 짐작함
self.window=self;importScripts('face.js'+location.search,'mask.js'+location.search);
const cascade=pico.unpack_cascade(Int8Array.from(atob(FACE_DATA),c=>c.charCodeAt(0))),pen=()=>new OffscreenCanvas(2,2).getContext('2d',{willReadFrequently:true}),x=pen(),fx=pen(),fit=(x,w,h)=>{if(x.canvas.width!==w||x.canvas.height!==h){x.canvas.width=w;x.canvas.height=h}};
let seg=null;
// 윤곽과 함께 화면을 덮은 정도(c), 테두리에 닿은 정도(b)를 잼. 배경을 잡으면 테두리를 많이 덮음
function cut(w,h,p){const r=seg.segment(x.canvas,{keypoint:{x:p[0],y:p[1]}}),a=r.confidenceMasks[0].getAsFloat32Array(),o=new Uint8Array(a.length);let c=0,b=0,cx=0,cy=0;
  for(let y=0,i=0;y<h;y++)for(let u=0;u<w;u++,i++){const v=a[i];o[i]=v*255;if(v>.5){c++;cx+=u;cy+=y;if(!u||!y||u===w-1||y===h-1)b++}}r.close();return{o,c:c/a.length,b:b/(2*(w+h)),x:c?cx/c/w:p[0],y:c?cy/c/h:p[1]}}
function auto(w,h){const s=208/w,a=208,b=Math.round(h*s),e=25;fit(fx,a+e*2,b+e*2);fx.fillStyle='#777';fx.fillRect(0,0,a+e*2,b+e*2);fx.drawImage(x.canvas,e,e,a,b);
  const f=spotFaces(pico,cascade,fx.getImageData(0,0,a+e*2,b+e*2).data,a,b,e,false).filter(f=>f.v>30).sort((p,q)=>q.s-p.s)[0],T=[...(f?[[f.x,f.y]]:[]),[.5,.47],[.5,.64],[.36,.5],[.64,.5],[.5,.3]];let best=null;
  for(const p of T){const r=cut(w,h,p);if(r.c>.012&&r.c<.72&&r.b<.4)return r;if(r.c>.012&&(!best||r.b<best.b))best=r}return best}
// 사물에서 떨어져 나온 작은 조각은 지움. 가장 큰 덩어리의 8%보다 작으면 사물의 일부로 보지 않음
function tidy(o,w,h){const at=new Int32Array(o.length),n=[0],st=[];for(let s=0;s<o.length;s++){if(o[s]<70||at[s])continue;const k=n.length;let c=0;st.push(s);at[s]=k;while(st.length){const i=st.pop(),x=i%w;c++;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<o.length&&!at[j]&&o[j]>=70){at[j]=k;st.push(j)}}n.push(c)}
  const m=Math.max(...n)*.08;for(let i=0;i<o.length;i++)if(at[i]&&n[at[i]]<m)o[i]=0}
// 무게중심에서 가장 가까운 사물 안쪽 점. 고리 모양이면 가운데가 비어 있을 수 있음
function inside(r,w,h){tidy(r.o,w,h);let m=1e9,X=r.x,Y=r.y;for(let y=2;y<h;y+=4)for(let u=2;u<w;u+=4)if(r.o[y*w+u]>190){const d=(u/w-r.x)**2+(y/h-r.y)**2;if(d<m){m=d;X=u/w;Y=y/h}}r.px=X;r.py=Y;return r}
postMessage({hi:1});
onmessage=async({data:q})=>{
  if(q.load){const[MP,model]=q.load;try{const V=await import(MP+'/vision_bundle.mjs'),fs=await V.FilesetResolver.forVisionTasks(MP+'/wasm');seg=await V.InteractiveSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:model,delegate:'CPU'},outputConfidenceMasks:true,outputCategoryMask:false});postMessage({ready:1})}catch(e){postMessage({fail:String(e)})}return}
  const{id,bm,w,h,pt}=q,t=performance.now();let r=null,err;try{fit(x,w,h);x.drawImage(bm,0,0);r=pt?cut(w,h,pt):auto(w,h);if(pt&&!q.sure&&r&&(r.c<.004||r.b>.6))r=auto(w,h);if(r)inside(r,w,h)}catch(e){err=String(e)}
  bm.close();postMessage({id,r,w,h,err,ms:performance.now()-t},r?[r.o.buffer]:[])};

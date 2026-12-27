// 설정값과 모든 효과. 원본 프레임을 받아 캔버스에 결과를 그림
const VER=new URL(document.currentScript.src).search;   // index.html의 ?v= 숫자. 일꾼 파일도 같은 숫자로 받아 새 파일과 옛 파일이 섞이지 않게 함
const $=i=>document.getElementById(i), mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
// a = 글자 칸의 가로/세로 비율
const SETS={basic:{n:'기본',c:' .:-=+*#%@',a:.6},fine:{n:'촘촘',c:" .'`^,:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",a:.6},han:{n:'한글',c:'　ㆍㅡㄱㄴㅅㅇㄷㅁㄹㅂㅎ를뷁쀍',a:1},num:{n:'숫자',c:' 1732546098',a:.6},code:{n:'코드',c:' .;/(){}<>=+*&$#',a:.6},own:{n:'직접 쓰기',c:'',a:.6}};
// 픽셀 모드의 무늬
const PATS={check:{n:'픽셀'},bayer:{n:'레트로'}};
// 색 묶음: 레트로 / 무드 / 원본. k는 포인트 색
const COLS={auto:{n:'달빛',b:'#10152e',i:'#e4ecff',k:'#ffb3cf'},mono:{n:'흑백',b:'#0d0d0d',i:'#f6f6f6'},night:{n:'밤하늘',b:'#222a3d',i:'#eef2e1'},mint:{n:'민트',b:'#07181f',i:'#dff7d0'},
  cherry:{n:'체리',b:'#4a0a1c',i:'#fff1ea',k:'#c8b8e8'},cobalt:{n:'코발트',b:'#1a35c9',i:'#f2f4ff',k:'#9fc3ff'},rain:{n:'비 오는 밤',b:'#2b2833',i:'#ffc0b0',p:['#2b2833','#333d5a','#467a98','#f07f92','#ffc0b0'],g:1.35,k:'#f07f92'},color:{n:'컬러',b:'#000000',i:'#ffffff'}};
const FACES={glow:{n:'밤빛'},soft:{n:'뽀얀'}};
let S={kind:'px',land:'px',face:'glow',colF:'auto',ev:0,hue:0,timer:0,ratio:'full',pat:'check',star:true,set:'basic',col:'night',det:80,con:115,pen:125,own:'사랑해',mode:'photo',grid:false,level:false,wide:false};
try{Object.assign(S,JSON.parse(localStorage.getItem('ascii-cam')||'{}'))}catch{}
S.hue=0;if(!PATS[S.pat])S.pat='check';if(!FACES[S.face])S.face='glow';if(!COLS[S.colF]||S.colF==='cherry'||S.colF==='cobalt')S.colF='auto';if(!COLS[S.col]||S.col==='auto')S.col='night';
if(!SETS[S.set])S.set='basic'; if(!COLS[S.col])S.col='night';
const keep=()=>{try{localStorage.setItem('ascii-cam',JSON.stringify(S))}catch{}};

// 노출과 색조
const ev=()=>Math.pow(2,S.ev/55);
let colKey='',colVal=null;
function shift(h,H,abs){const[R,G,B]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(R,G,B),m=Math.min(R,G,B),l=(M+m)/2,d=M-m;let s=d?d/(1-Math.abs(2*l-1)):0,u=d?(M===R?((G-B)/d+6)%6:M===G?(B-R)/d+2:(R-G)/d+4)*60:0;
  u=abs?H:(u+H)%360;if(abs)s=Math.max(s,.62);const L=abs?Math.min(.9,Math.max(.09,l)):l,a=s*Math.min(L,1-L),f=n=>{const k=(n+u/30)%12;return Math.round(255*(L-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)}
function colNow(){const id=S.kind==='fc'?S.colF:S.col,k=id+S.hue;if(k!==colKey){const c=COLS[id];colKey=k;colVal={...c,id,...(S.hue&&id!=='color'?{b:shift(c.b,S.hue,!c.p),i:shift(c.i,S.hue,!c.p),p:c.p?.map(v=>shift(v,S.hue))}:{})}}return colVal}
// 화면 비율과 확대에 맞춰 가운데를 잘라 씀. 확대는 실시간 카메라에만
let AR=0,ZOOM=1;
function crop(s,ar){const w=s.videoWidth||s.naturalWidth||s.width,h=s.videoHeight||s.naturalHeight||s.height;const r=!ar||Math.abs(w/h/ar-1)<.02?[0,0,w,h]:w/h>ar?[(w-h*ar)/2,0,h*ar,h]:[0,(h-w/ar)/2,w,w/ar];if(s!==cam||ZOOM===1)return r;const[x,y,a,b]=r;return[x+a*(1-1/ZOOM)/2,y+b*(1-1/ZOOM)/2,a/ZOOM,b/ZOOM]}
// ---------- 변환 엔진 ----------
const FONT='Menlo,"SF Mono",Consolas,"DejaVu Sans Mono","Apple SD Gothic Neo","Noto Sans CJK KR",monospace';
const atlases=new Map();
const wide=s=>/[^\u0000-\u024f\u2500-\u259f]/.test(s);
function atlas(cw,ch,set,col){
  const key=[cw,ch,set.c,col.b,col.i].join('|'); if(atlases.has(key))return atlases.get(key);
  const cs=[...new Set(set.c)], c=mk(cw,ch*cs.length), x=c.getContext('2d',{willReadFrequently:true});
  const paint=(b,i)=>{x.fillStyle=b;x.fillRect(0,0,cw,c.height);x.fillStyle=i;x.textAlign='center';x.textBaseline='middle';
    x.font=(set.a===1?'700 '+cw*.98:'600 '+cw/.6)+'px '+FONT;
    cs.forEach((g,k)=>{x.save();x.beginPath();x.rect(0,k*ch,cw,ch);x.clip();
      const t='░▒▓█'.indexOf(g); if(t>=0){x.globalAlpha=(t+1)/4;x.fillRect(0,k*ch,cw,ch)}else x.fillText(g,cw/2,k*ch+ch*.52);x.restore()});
    return x.getImageData(0,0,cw,c.height).data};
  const m=paint('#000','#fff'), n=cw*ch*4;                       // 글자마다 잉크 양을 재서 밝기 순서로 정렬
  const cov=cs.map((g,k)=>{let s=0;for(let p=k*n;p<(k+1)*n;p+=4)s+=m[p];return s});
  const top=Math.max(...cov)||1, low=Math.min(...cov), px=new Uint32Array(paint(col.b,col.i).slice().buffer), lut=new Uint8Array(256);
  for(let v=0;v<256;v++){let best=0,d=9;cs.forEach((g,k)=>{const e=Math.abs((cov[k]-low)/(top-low||1)-v/255);if(e<d){d=e;best=k}});lut[v]=best}
  const r={cs,px,lut}; if(atlases.size>24)atlases.clear(); atlases.set(key,r); return r;
}
const big=mk(2,2),mid=mk(2,2),sm=mk(2,2),bx=big.getContext('2d'),mdx=mid.getContext('2d'),sx=sm.getContext('2d',{willReadFrequently:true});
let lo=0,hi=255,buf=null;
function activeSet(){const s=SETS[S.set]; if(S.set!=='own')return s;
  const t=[...S.own].filter(g=>g.trim()).join('')||'@', w=wide(t); return {c:(w?'　':' ')+t,a:w?1:.6}}
// 크기가 같으면 지난 프레임의 메모리를 다시 씀. 매번 새로 만들면 아이폰이 치우느라 화면이 끊김
const pool={},keepBuf=(k,C,w,h)=>{let b=pool[k];if(!b||b.w!==w||b.h!==h){b=pool[k]=new C(w*h);b.w=w;b.h=h}return b};
const integ=(L,w,h,k='I')=>{const I=keepBuf(k,Uint32Array,w+1,h+1);for(let y=0,i=0;y<h;y++){let s=0;for(let x=0;x<w;x++,i++){s+=L[i];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+s}}return I};
// 주변보다 밝은지 어두운지를 강조해서, 밋밋하거나 역광인 사진도 형태가 살아나게 함
function local(L,w,h,k){
  const I=integ(L,w,h),R=Math.max(3,w>>3),W=w+1,o=new Uint8ClampedArray(L.length);
  for(let y=0,i=0;y<h;y++){const a=Math.max(0,y-R),b=Math.min(h,y+R+1);for(let x=0;x<w;x++,i++){const c=Math.max(0,x-R),d=Math.min(w,x+R+1),m=(I[b*W+d]-I[a*W+d]-I[b*W+c]+I[a*W+c])/((b-a)*(d-c));o[i]=L[i]+(L[i]-m)*k+(128-m)*k*.35}}
  return o;
}
// 자잘한 질감은 뭉개고 윤곽은 남김 (구와하라 필터)
function flat(L,w,h){
  const P=w+4,H=h+4,A=new Uint8Array(P*H),o=new Uint8Array(L.length),n=P*H,m=new Uint16Array(n),e=new Uint32Array(n);
  for(let y=0,i=0;y<H;y++){const r=Math.min(h-1,Math.max(0,y-2))*w;for(let x=0;x<P;x++)A[i++]=L[r+Math.min(w-1,Math.max(0,x-2))]}
  const c1=new Uint16Array(P),c2=new Uint32Array(P);             // 3x3 칸의 합과 흩어진 정도를 한 번만 계산해 네 방향에서 나눠 씀
  for(let y=0;y<H-2;y++){const r=y*P;
    for(let x=0;x<P;x++){const a=A[r+x],b=A[r+P+x],c=A[r+2*P+x];c1[x]=a+b+c;c2[x]=a*a+b*b+c*c}
    for(let x=0;x<P-2;x++){const t=c1[x]+c1[x+1]+c1[x+2];m[r+x]=t;e[r+x]=9*(c2[x]+c2[x+1]+c2[x+2])-t*t}}
  for(let y=0,i=0;y<h;y++)for(let x=0,k=y*P;x<w;x++,i++,k++){
    let q=k;if(e[k+2]<e[q])q=k+2;if(e[k+2*P]<e[q])q=k+2*P;if(e[k+2*P+2]<e[q])q=k+2*P+2;o[i]=m[q]/9}
  return o;
}
function levels(L,snap){
  const N=L.length,hist=new Uint32Array(256);for(let i=0;i<N;i++)hist[L[i]]++;
  let a=0,b=255,s=0; while(a<255&&(s+=hist[a])<N*.015)a++; s=0; while(b>0&&(s+=hist[b])<N*.015)b--;
  if(b-a<50){const m=(a+b)/2;a=m-25;b=m+25}
  const k=snap?1:.15; lo+=(a-lo)*k; hi+=(b-hi)*k;                // 자동 노출, 영상에서는 천천히 따라감
}
const lumOf=c=>parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5,7),16)*.11, u32=c=>(0xff000000|parseInt(c.slice(5,7),16)<<16|parseInt(c.slice(3,5),16)<<8|parseInt(c.slice(1,3),16))>>>0;
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],DOT=[12,5,6,13,4,0,1,7,11,3,2,8,15,10,9,14],LINE=[.12,.62,.37,.87];
function sample(src,cols,rows,mir){
  if(src.w){                                                     // 녹화 때 미리 담아둔 프레임
    if(sm.width!==cols||sm.height!==rows){sm.width=cols;sm.height=rows}
    const im=new ImageData(cols,rows),q=src.q,N=cols*rows;if(!src.rgb)return{im,L:q};
    const L=new Uint8Array(N),d=im.data;for(let i=0,p=0,k=0;i<N;i++,p+=4,k+=3){d[p]=q[k];d[p+1]=q[k+1];d[p+2]=q[k+2];d[p+3]=255;L[i]=(q[k]*77+q[k+1]*150+q[k+2]*29)>>8}
    return{im,L};
  }
  if(big.width!==cols*3||big.height!==rows*3){big.width=cols*3;big.height=rows*3}
  if(sm.width!==cols||sm.height!==rows){sm.width=cols;sm.height=rows}
  bx.setTransform(mir?-1:1,0,0,1,mir?big.width:0,0);bx.fillStyle='#fff';bx.fillRect(0,0,big.width,big.height);
  if(src.draw)src.draw(bx,0,0,big.width,big.height);else bx.drawImage(src,...crop(src,AR),0,0,big.width,big.height);
  if(mid.width!==cols||mid.height!==rows){mid.width=cols;mid.height=rows}mdx.drawImage(big,0,0,cols,rows);sx.drawImage(mid,0,0);   // 큰 그림은 그래픽 칩에 두고 작게 줄인 것만 읽어 옴
  const im=sx.getImageData(0,0,cols,rows),d=im.data,L=new Uint8Array(cols*rows);
  for(let i=0,p=0;i<L.length;i++,p+=4)L[i]=(d[p]*77+d[p+1]*150+d[p+2]*29)>>8;
  if(S.hue&&colNow().id==='color'){const u=rgbOf(shift('#808080',S.hue,1)).map(v=>.62+v/255*.76);for(let p=0;p<d.length;p+=4){d[p]*=u[0];d[p+1]*=u[1];d[p+2]*=u[2]}}
  return{im,L};
}
// 칸 수 계산: [가로 칸, 세로 칸, 칸 너비, 칸 높이]
// 별은 무늬가 완전히 비어 있는 넓은 곳에만 뜸 (busy가 0인 칸). 별도 그 효과의 재료(픽셀, 글자)로 그림
function stars(busy,w,h,put,ok,st=11){
  const I=integ(busy,w,h,'S'),W=w+1,ox=Math.round(SKY.x*w),oy=Math.round(SKY.y*w);
  for(let gy=Math.floor(-oy/st)-1;gy<(h-oy)/st;gy++)for(let gx=Math.floor(-ox/st)-1;gx<(w-ox)/st;gx++){const q=Math.imul(gx*73856093^gy*19349663,2654435761)>>>0;if(q%5>2)continue;
    const x=gx*st+(q>>>4)%st+ox,y=gy*st+(q>>>9)%st+oy,t=(q>>>14)%9,R=t<1?6:t<3?4:3;if(x<R||y<R||x+R>=w||y+R>=h||y>h*.75)continue;
    if(I[(y+R+1)*W+x+R+1]-I[(y-R)*W+x+R+1]-I[(y+R+1)*W+x-R]+I[(y-R)*W+x-R]||ok&&!ok(x,y))continue;
    put(x,y,t<1?2:t<3?1:0)}
}
// 머리카락 찾기: 그 사람의 피부색과 배경색을 각각 재서, 얼굴 위쪽에 붙어 있으면서 둘 다 아닌 곳을 머리카락으로 봄
function findHair(d,w,h,O){
  const s=Math.max(1,Math.round(w/96)),W=Math.floor(w/s),H=Math.floor(h/s),m=new Uint8Array(W*H),at=i=>((Math.floor(i/W)*s+(s>>1))*w+(i%W)*s+(s>>1))*4,df=(p,c)=>Math.abs(d[p]-c[0])+Math.abs(d[p+1]-c[1])+Math.abs(d[p+2]-c[2]);
  const avg=a=>{const c=[0,0,0];for(const p of a){c[0]+=d[p];c[1]+=d[p+1];c[2]+=d[p+2]}return c.map(v=>v/a.length)};
  for(const o of O){const one=[o],near=[],far=[],face=[];
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const X=x*s,Y=y*s;if(Y>o.y+o.b*.6)continue;const e=dist(one,X,Y);if(e<.55)face.push(at(i));else if(e>1&&e<1.45&&Y<o.y+o.b*.1)near.push(i);else if(e>2&&e<3.3&&dist(O,X,Y)>1.8)far.push(at(i))}
    if(face.length<4||far.length<12)continue;
    const sk=avg(face),bg=avg(far);let dev=0;for(const p of far)dev+=df(p,bg);dev/=far.length;const cut=Math.max(85,dev*2.4),lim=(sk[0]+sk[1]+sk[2])*1.03,hairy=p=>d[p]+d[p+1]+d[p+2]<lim&&df(p,bg)>cut&&df(p,sk)>115,q=near.filter(i=>hairy(at(i)));if(q.length<near.length*.12)continue;
    const tone=avg(q.map(at));for(const i of q)m[i]=1;
    for(let n=0;n<q.length;n++){const i=q[n],x=i%W;for(const j of[x?i-1:-1,x<W-1?i+1:-1,i-W,i+W]){if(j<0||j>=m.length||m[j])continue;const X=(j%W)*s,Y=Math.floor(j/W)*s,e=dist(one,X,Y),p=at(j);
      if(e<.98||personAt(X/w,Y/h)<.4||Math.abs(X-o.x)>o.a*2.1||!hairy(p)||(Y<o.y+o.b*.4?e>1.95:Y>o.y+o.b*2.3||df(p,tone)>120))continue;m[j]=1;q.push(j)}}}
  // 2는 가장자리가 아닌 안쪽 머리카락
  for(let i=0;i<m.length;i++)if(m[i]&&m[i-1]&&m[i+1]&&m[i-W]&&m[i+W])m[i]=2;
  return(x,y,deep)=>{const i=Math.floor(y/s)*W+Math.floor(x/s);return x>=0&&y>=0&&x<w&&y<h&&m[i]>(deep?1:0)};
}
let beat=0;
// 인물 반짝이: 머리카락의 윤기 나는 곳, 그리고 다른 효과와 똑같이 어두운 곳. 머리카락 것은 얼굴 기준 자리라 고개를 움직이면 따라감
function starsPerson(T,raw,w,h,O,hair,dark,light,snap){
  const s=w>250?2:1,W=Math.floor(w/s),H=Math.floor(h/s),D=new Uint8Array(W*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const j=y*s*w+x*s;D[i]=T[j]>.2&&raw[j]>44||hair(x*s,y*s)?1:0}
  const blk=(f,x,y)=>{if(x<0||y<0||x>=W||y>=H)return;for(let b=0;b<s;b++)for(let a=0;a<s;a++)f((y*s+b)*w+x*s+a)},draw=(x,y,k)=>{const n=k+1;for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++)if(Math.abs(a)+Math.abs(b)<=n)blk(dark,x+a,y+b);const on=(a,b)=>blk(light,x+a,y+b);on(0,0);for(let i=1;i<=(k===2?3:k);i++){on(i,0);on(-i,0);on(0,i);on(0,-i)}if(k===2){on(1,1);on(-1,1);on(1,-1);on(-1,-1)}};
  stars(D,W,H,draw,(x,y)=>!faces.length||dist(O,x*s,y*s)>1.12);
  beat+=snap?0:1;for(const o of O){const g=Math.max(5,o.a/s*.25);for(let v=-13;v<15;v++)for(let u=-11;u<11;u++){const q=Math.imul(u*73856093^v*19349663^977,2654435761)>>>0;if(q%10>5)continue;
      let x=Math.round(o.x/s+(u+(q>>>5)%10/10)*g),y=Math.round(o.y/s+(v+(q>>>9)%10/10)*g),bx=-1,by=0,bt=-1;
      for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const X=x+a,Y=y+b;if(X<4||Y<4||X>=W-4||Y>=H-4||!hair(X*s,Y*s,1))continue;const t=T[Y*s*w+X*s];if(t>bt){bt=t;bx=X;by=Y}}
      if(bx<0||dist(O,bx*s,by*s)<1.04)continue;const c=(q>>>14)%12,ph=snap?0:((q>>>18)%44+beat)%44;if(ph>30)continue;let k=c<2?2:c<6?1:0;if(!snap&&(ph<5||ph>25))k=Math.max(0,k-1);draw(bx,by,k)}}
}
const starPix=(w,on)=>(x,y,k)=>{const p=(a,b)=>on((y+b)*w+x+a);p(0,0);for(let i=1;i<=(k===2?3:k);i++){p(i,0);p(-i,0);p(0,i);p(0,-i)}if(k===2){p(1,1);p(-1,1);p(1,-1);p(-1,-1)}};
// 카메라가 움직인 만큼 별도 같이 움직이게 함. 가로, 세로 밝기 모양을 기준 장면과 맞춰 봄
const SKY={x:0,y:0,kx:0,ky:0,c:null,r:null};
function sky(L,w,h,snap){
  if(snap){SKY.c=null;return}
  const c=new Float32Array(w),r=new Float32Array(h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){c[x]+=L[i]/h;r[y]+=L[i]/w}
  const key=()=>{SKY.c=c;SKY.r=r;SKY.kx=SKY.x;SKY.ky=SKY.y};if(!SKY.c||SKY.c.length!==w||SKY.r.length!==h)return key();
  const M=Math.round(w*.09),fit=(a,b)=>{const n=a.length,e=[];let k=0;for(let d=-M;d<=M;d++){let m=0,s=0,l=Math.max(0,d),z=Math.min(n,n+d);for(let i=l;i<z;i++)m+=b[i]-a[i-d];m/=z-l;for(let i=l;i<z;i++)s+=Math.abs(b[i]-a[i-d]-m);e.push(s/(z-l));if(e.at(-1)<e[k])k=e.length-1}return e[k]<e[M]*.82?k-M:0};
  const dx=fit(SKY.c,c),dy=fit(SKY.r,r);SKY.x=SKY.kx+dx/w;SKY.y=SKY.ky+dy/w;if(Math.abs(dx)>M*.5||Math.abs(dy)>M*.5||(dx||dy)&&++SKY.n>20){SKY.n=0;key()}
}
SKY.n=0;
function braille(lv,w,h,m){
  return()=>{let t='';const bit=[[0,3],[1,4],[2,5],[6,7]];for(let y=0;y<h;y+=4){for(let X=0;X<w;X+=2){let c=0;for(let j=0;j<4&&y+j<h;j++)for(let k=0;k<2;k++)if(lv[(y+j)*w+X+k]>=m)c|=1<<bit[j][k];t+=String.fromCharCode(0x2800+c)}t+='\n'}return t};
}
function grid(sw,sh,area){
  const ar=sw/sh;if(S.kind==='lk'){const w=Math.max(20,Math.round(Math.sqrt(area*ar)/6)*2);return[w,Math.max(20,Math.round(w/ar/2)*2),3,3]}if(S.kind==='fc'&&S.face==='glow'){const q=Math.sqrt(area*ar);let w=Math.round(S.det*4*(ar>1?1.25:1)/4)*4;const z=Math.max(1,Math.round(q/w));return[w,Math.max(4,Math.round(w/ar/4)*4),z,z]}
  if(S.kind!=='tx'){let w=Math.round(S.det*(S.kind==='fc'?2.4:S.col==='color'?3.4:2)*(ar>1?1.25:1));w+=w%2;let h=Math.max(2,Math.round(w/ar));h+=h%2;const z=Math.max(2,Math.round(Math.sqrt(area*ar)/w));return[w,h,z,z]}
  const a=activeSet().a;let c=Math.round(S.det*(a===1?.62:1)*(ar>1?1.25:1));c+=c%2;const cw=Math.max(4,Math.round(Math.sqrt(area*ar)/c)),ch=Math.round(cw/a);let r=Math.max(2,Math.round(cw*c/ar/ch));r+=r%2;return[c,r,cw,ch];
}
// 카메라 색감을 지키는 컬러. 색 비율은 원본 그대로 두고 밝기만 바꿈
const natural=(raw,N)=>{const V=new Float32Array(N),e=ev(),c=(S.con-15)/100;for(let i=0;i<N;i++){const t=(raw[i]/255*e-.5)*c+.5;V[i]=t<0?0:t>1?1:t}return V};
const blend=(a,b,k)=>'#'+rgbOf(a).map((v,i)=>Math.round(v+(rgbOf(b)[i]-v)*k).toString(16).padStart(2,'0')).join('');
const keepHue=(d,p,L,to)=>{const m=Math.max(d[p],d[p+1],d[p+2],1),k=Math.min(to*255/Math.max(L,6),255/m);d[p]*=k;d[p+1]*=k;d[p+2]*=k};
// 어두운 곳의 회색 윤곽선. 밝기 차이를 칸마다 따로 보면 선이 뜬금없이 끊기므로, 뚜렷한 곳에서 시작해 흐린 곳까지 선을 따라가고(1), 그래도 남은 틈은 선이 가던 쪽으로 더듬어 다른 선이나 밝은 면에 닿을 때만 이음(2). 어디에도 이어지지 않는 부스러기만 버림(3). 나뭇잎이나 전구처럼 자잘한 것이 빽빽한 곳(k)은 선으로 이으면 미로처럼 보이므로, 뭉갠 밝기로 큰 윤곽만 긋고 반짝이는 자리는 점으로 찍음
function trace(V,lv,soft,w,h,snap){
  const N=w*h,M=keepBuf('tM',Float32Array,w,h).fill(0),T=keepBuf('tT',Uint8Array,w,h).fill(0),q=keepBuf('tQ',Int32Array,w,h),had=pool.tO?.w===w&&pool.tO.h===h&&!snap,old=keepBuf('tO',Uint8Array,w,h),D=[1,w+1,w,w-1],A=[1,w+1,w,w-1,-1,-w-1,-w,1-w],G=keepBuf('tG',Uint8Array,w,h),E=keepBuf('tE',Uint8Array,w,h).fill(0),V0=V,U=keepBuf('tU',Uint8Array,w,h);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){U[i]=V[i]*255;if(x<w-1&&y<h-1&&V[i]<.4)E[i]=Math.max(Math.abs(V[i]-V[i+1]),Math.abs(V[i]-V[i+w]))>.1?1:0}
  // 둘레의 밝기 변화가 한 방향이면 선, 제각각이면 점이나 나뭇잎(lone). 점이 드문드문해도 고리 모양 선이 생기지 않게 함
  const X=keepBuf('tX',Float32Array,w,h).fill(0),Y=keepBuf('tY',Float32Array,w,h).fill(0),Z=keepBuf('tZ',Float32Array,w,h).fill(1000);for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++){const a=V[i+1]-V[i-1],b=V[i+w]-V[i-w];if(V[i]<.42){X[i]=a*a*1000;Y[i]=b*b*1000;Z[i]=1000+a*b*1000}}
  const r2=Math.max(6,Math.round(w/12)),jx=box(X,w,h,r2,'tjx'),jy=box(Y,w,h,r2,'tjy'),jz=box(Z,w,h,r2,'tjz'),C=box(E,w,h,Math.max(4,Math.round(w/22)),'tC'),B=box(U,w,h,Math.max(2,Math.round(w/70)),'tB');V=keepBuf('tV',Float32Array,w,h);for(let i=0;i<N;i++){const a=jx[i],b=jy[i],z=jz[i]-1000,one=Math.hypot(a-b,2*z)/(a+b+.01),lone=smooth(.02,.07,C[i])*(1-smooth(.14,.26,one)),k=C[i]=Math.max(smooth(.13,.27,C[i]),lone);V[i]=V0[i]*(1-k)+B[i]/255*k}
  for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++){const a=V[i-w-1],b=V[i-w+1],c=V[i+w-1],d=V[i+w+1],gx=(b+2*V[i+1]+d-a-2*V[i-1]-c)/4,gy=(c+2*V[i+w]+d-a-2*V[i-w]-b)/4;M[i]=Math.hypot(gx,gy);G[i]=Math.round(Math.atan2(gy,gx)/Math.PI*4+8)&3}
  // T: 1 흐린 선 후보, 2 선
  let m=0;const dark=i=>V[i]<.42&&!lv[i];
  for(let y=2;y<h-2;y++)for(let x=2,i=y*w+2;x<w-2;x++,i++){const g=M[i],e=D[G[i]];if(g<.034+.03*C[i]||!dark(i)||g<M[i-e]||g<=M[i+e]||lv[i-e]||lv[i+e]||V[i-e]>.42||V[i+e]>.42)continue;if(g>(had&&old[i]?.075:.105)+.055*C[i]){T[i]=2;q[m++]=i}else T[i]=1}
  for(let n=0;n<m;n++)for(const e of A){const j=q[n]+e;if(T[j]===1){T[j]=2;q[m++]=j}}
  const lone=m,R=Math.max(8,Math.round(w/14)),path=[];
  for(let n=0;n<lone;n++){const i=q[n];let c=0,k=0;for(let a=0;a<8;a++)if(T[i+A[a]]===2){c++;k=a}if(c!==1)continue;
    let p=i,d=(k+4)&7,ok=false;path.length=0;
    for(let s=0;s<R;s++){let b=-1,g=-1,nd=d;for(const t of[0,1,7,2,6]){const a=(d+t)&7,j=p+A[a],x=j%w,y=(j-x)/w;if(x<2||y<2||x>w-3||y>h-3)continue;if(s&&(T[j]===2&&!path.includes(j)&&j!==i||lv[j])){ok=true;break}const v=M[j]*(t===0?1.25:t===1||t===7?1:.6);if(v>g&&V[j]<.5){g=v;b=j;nd=a}}
      if(ok||b<0||g<.012)break;path.push(b);p=b;d=nd}
    if(ok)for(const j of path)if(T[j]!==2&&m<N){T[j]=2;q[m++]=j}}
  const seen=keepBuf('tS',Uint8Array,w,h).fill(0),st=[];
  for(let s=0;s<N;s++){if(T[s]!==2||seen[s])continue;st.length=0;st.push(s);seen[s]=1;let touch=0;for(let n=0;n<st.length;n++)for(const e of A){const j=st[n]+e;if(lv[j])touch++;if(T[j]===2&&!seen[j]){seen[j]=1;st.push(j)}}
    if(st.length<(touch?4:7))for(const j of st)T[j]=0}
  for(let i=0;i<N;i++){old[i]=T[i]===2?1:0;if(old[i]&&!lv[i]){lv[i]=1;soft[i]=2}}
  for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++){const v=V0[i];if(C[i]<.5||lv[i]||v-B[i]/255<.09)continue;let top=true;for(const e of A)if(V0[i+e]>v||lv[i+e]){top=false;break}if(top)lv[i]=soft[i]=1}}
function renderPx(cv,src,sw,sh,mir,area,snap){
  const col=colNow(),pat=S.pat,rgb=colNow().id==='color',[w,h,z]=grid(sw,sh,area),{im,L:raw}=sample(src,w,h,mir),d=im.data,o=new Uint32Array(d.buffer),N=w*h;
  const base=pat==='check'?flat(raw,w,h):raw,L=local(base,w,h,.55);levels(L,snap);
  const pal=(col.p||[col.b,col.i].sort((a,b)=>lumOf(a)-lumOf(b))).map(u32),n=pal.length-1,con=S.con/100,ex=ev(),V=new Float32Array(N),lv=new Uint8Array(N);
  for(let i=0;i<N;i++){const t=(Math.max(0,(L[i]-lo)/(hi-lo))*ex-.5)*con+.5;V[i]=Math.pow(t<0?0:t>1?1:t,col.g||1)}
  const thr=(x,y)=>pat==='bayer'?(B4[(y&3)*4+(x&3)]+.5)/16:pat==='dot'?(DOT[(y&3)*4+(x&3)]+.5)/16:pat==='line'?LINE[x&3]:0;
  const pick=(v,m,x,y)=>{v*=m;const b=Math.floor(v),f=v-b;if(b>=m)return m;return b+(pat==='check'?(f<(rgb?.27:.4)?0:f>(rgb?.73:.6)?1:(x+y)&1):f>thr(x,y)?1:0)};
  if(rgb){const C=natural(pat==='check'?base:raw,N);for(let i=0;i<N;i++)V[i]=C[i];
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const q=pick(V[i],5,x,y)/5;keepHue(d,i*4,raw[i],q);lv[i]=q>.5?1:0}
  }else if(pat==='diff'){                                        // 앳킨슨 오차 확산
    const E=V.slice();for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const k=Math.min(n,Math.max(0,Math.round(E[i]*n))),e=(E[i]-k/n)/8;lv[i]=k;
      if(x+1<w){E[i+1]+=e;if(y+1<h)E[i+w+1]+=e}if(x+2<w)E[i+2]+=e;if(y+1<h){E[i+w]+=e;if(x)E[i+w-1]+=e}if(y+2<h)E[i+2*w]+=e}
  }else for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)lv[i]=pick(V[i],n,x,y);
  const two=pat==='check'&&!rgb&&n===1,soft=keepBuf("soft",Uint8Array,w,h).fill(0);
  if(pat==='check'&&!rgb&&n===1)for(let y=0;y<h-1;y++)for(let x=0,i=y*w;x<w-1;x++,i++){   // 같은 색으로 뭉친 곳에는 윤곽선을 그림
    const a=V[i],g=Math.max(Math.abs(a-V[i+1]),Math.abs(a-V[i+w]));if(g>.13&&a>.6&&V[i+1]>.6&&V[i+w]>.6)lv[i]=0}
  // 어두운 곳의 윤곽선과 외톨이 점은 한 톤 낮춰 피사체 뒤로 물림
  if(two)for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++)if(lv[i]&&lv[i-1]+lv[i+1]+lv[i-w]+lv[i+w]+lv[i-w-1]+lv[i-w+1]+lv[i+w-1]+lv[i+w+1]<3)soft[i]=1;
  if(two)trace(V,lv,soft,w,h,snap);
  if(S.star){sky(raw,w,h,snap);const D=new Uint8Array(N);for(let i=0;i<N;i++)D[i]=rgb?(V[i]>.12?1:0):pat==='bayer'?(V[i]>.13?1:0):lv[i]?1:0;
    const on=starPix(w,i=>{if(rgb){d[i*4]=d[i*4+1]=d[i*4+2]=255}else{lv[i]=n;soft[i]=0}});
    stars(D,w,h,(x,y,k)=>{if(rgb||pat==='bayer')for(let b=-k-1;b<=k+1;b++)for(let a=-k-1;a<=k+1;a++){const j=(y+b)*w+x+a;lv[j]=0;if(rgb)d[j*4]=d[j*4+1]=d[j*4+2]=8}on(x,y,k)})}
  // 이어진 윤곽선(soft 2)은 외톨이 점보다 밝게
  if(two){const[lo2,hi2]=[col.b,col.i],mid=u32(blend(lo2,hi2,.42)),line=u32(blend(lo2,hi2,.66));for(let i=0;i<N;i++)o[i]=lv[i]&&soft[i]?soft[i]>1?line:mid:pal[lv[i]]}else if(!rgb)for(let i=0;i<N;i++)o[i]=pal[lv[i]];
  sx.putImageData(im,0,0);if(cv.width!==w*z||cv.height!==h*z){cv.width=w*z;cv.height=h*z}
  const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(sm,0,0,w*z,h*z);
  return braille(lv,w,h,rgb?1:(n+1)/2);
}
// ---------- 인물용: 피부는 맑게, 눈코입과 머리카락은 또렷하게 ----------
function box(L,w,h,R,k){const I=integ(L,w,h),W=w+1,o=keepBuf(k,Float32Array,w,h);
  for(let y=0,i=0;y<h;y++){const a=Math.max(0,y-R),b=Math.min(h,y+R+1);for(let x=0;x<w;x++,i++){const c=Math.max(0,x-R),d=Math.min(w,x+R+1);o[i]=(I[b*W+d]-I[a*W+d]-I[b*W+c]+I[a*W+c])/((b-a)*(d-c))}}return o}
const B8=(()=>{const m=(x,y,n)=>n<2?0:4*m(x%(n/2),y%(n/2),n/2)+[[0,2],[3,1]][y>=n/2?1:0][x>=n/2?1:0],o=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)o.push((m(x,y,8)+.5)/64);return o})();
// v(0~1)가 밝은 점이면 true
const FACE={
  soft:(v,x,y)=>v>B8[(y&7)*8+(x&7)]*.86+.05};
let fg=1;
function renderFc(cv,src,sw,sh,mir,area,snap){
  const col=colNow(),st=S.face,rgb=colNow().id==='color',[w,h,z]=grid(sw,sh,area),{im,L:raw}=sample(src,w,h,mir),d=im.data,o=new Uint32Array(d.buffer),N=w*h,pal=(col.p||[col.b,col.i].sort((a,b)=>lumOf(a)-lumOf(b))).map(u32),n=pal.length-1;
  const O=ovals(people(src,mir,snap)[1],w,h),hair=S.star?(faces.length?findHair(d,w,h,O):()=>false):null;
  const f=flat(raw,w,h),b1=box(raw,w,h,1,'b1'),b4=box(raw,w,h,Math.max(3,Math.round(w/60)),'b2'),T=new Uint8Array(N),hist=new Uint32Array(256),skin=new Uint8Array(N);let cnt=0;
  for(let i=0,p=0;i<N;i++,p+=4){T[i]=(f[i]+b1[i])/2;const R=d[p],G=d[p+1],B=d[p+2],cb=128-.169*R-.331*G+.5*B,cr=128+.5*R-.419*G-.081*B;if(cr>134&&cr<176&&cb>76&&cb<128&&raw[i]>40){skin[i]=1;hist[T[i]]++;cnt++}}
  const E=local(T,w,h,.16);levels(E,snap);
  const span=Math.max(50,hi-lo);let g=1;                          // 피부 밝기에 노출을 맞춤
  if(cnt>N*.03){let m=0,s=0;while(m<255&&(s+=hist[m])<cnt*.5)m++;const v=Math.min(.95,Math.max(.08,(m-lo)/span));g=Math.min(1.2,Math.max(.5,Math.log(st==='soft'?.74:.7)/Math.log(v)))}
  fg+=(g-fg)*(snap?1:.15);
  const con=S.con/115,V=new Float32Array(N),lv=new Uint8Array(N),ln=new Int8Array(N),k=st==='soft'?1.5:1;
  for(let i=0;i<N;i++){let t=(E[i]-lo)/span;t=Math.min(1,Math.pow(t<0?0:t>1?1:t,fg)*ev());t=(t-.5)*con+.5;V[i]=Math.pow(t<0?0:t>1?1:t,n>1?col.g||1:1);
    const D=(b1[i]-b4[i])/Math.max(28,b4[i]*.6+span*.15);if(D<-(skin[i]?.17:.23)*k)ln[i]=-1;else if(D>.3*k&&V[i]<.34)ln[i]=1}
  const bit=FACE[st]||FACE.soft;
  if(rgb){const C=natural(raw,N);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const t=Math.min(1,Math.pow(C[i],.82))*5,b=Math.min(4,Math.floor(t)),q=(b+(bit(t-b,x,y)?1:0))/5;keepHue(d,i*4,raw[i],q);lv[i]=q>.5?1:0}}
  else for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const t=V[i]*n,b=Math.min(n-1,Math.floor(t));lv[i]=ln[i]<0?0:ln[i]>0?Math.min(n,b+1):b+(bit(t-b,x,y)?1:0)}
  if(S.star){sky(raw,w,h,snap);const f=v=>i=>{if(rgb){d[i*4]=d[i*4+1]=d[i*4+2]=v?255:14}else lv[i]=v?n:0};starsPerson(rgb?natural(raw,N):V,raw,w,h,O,hair,f(0),f(1),snap)}
  if(!rgb)for(let i=0;i<N;i++)o[i]=pal[lv[i]];
  sx.putImageData(im,0,0);if(cv.width!==w*z||cv.height!==h*z){cv.width=w*z;cv.height=h*z}
  const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(sm,0,0,w*z,h*z);
  return braille(lv,w,h,rgb?1:(n+1)/2);
}
// ---------- 사람 윤곽 찾기 ----------
// MediaPipe가 화면에서 사람인 곳을 모두 찾아 줌(몇 명이든). 사진은 기기 밖으로 나가지 않음. 처음 인물 효과를 쓸 때 한 번 내려받음
const MP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0',MPM='https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
let seg=null,segJob=null,segMs=20,segN=0,mask=null;
const getSeg=()=>segJob??=(async()=>{const V=await import(MP+'/vision_bundle.mjs'),fs=await V.FilesetResolver.forVisionTasks(MP+'/wasm');
  seg=await V.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:MPM,delegate:'CPU'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});
  if(needSeg()&&src.k==='image'&&!src.pile&&!work)develop()})().catch(e=>{console.warn(e);setTimeout(()=>segJob=null,15000)});   // 사진을 먼저 보여 줬으면 윤곽을 넣어 다시 그림
const sgc=mk(2,2),sgx=sgc.getContext('2d',{willReadFrequently:true});
function findPerson(src,mir,snap){
  if(faceFix)return null;if(!seg){getSeg();return mask=null}
  const w=AR>1?256:Math.round(256*AR),h=AR>1?Math.round(256/AR):256,same=mask&&mask.w===w&&mask.h===h;if(!snap&&!conv&&same&&segN++%Math.min(3,Math.ceil(segMs/8)))return mask;   // 느린 기기에서는 몇 장마다 한 번
  if(sgc.width!==w||sgc.height!==h){sgc.width=w;sgc.height=h}place(sgx,src,w,h,mir);
  try{const t=performance.now(),r=seg.segment(sgc),P=r.confidenceMasks[0].getAsFloat32Array().slice();r.close();
    const m=outline(P,sgx.getImageData(0,0,w,h).data,w,h);if(!m)return mask=null;                 // 사람이 없는 장면은 화면 전체를 고르게
    if(same&&!snap)for(let i=0;i<m.length;i++)m[i]=mask.m[i]+(m[i]-mask.m[i])*.65;mask={w,h,m};segMs+=(performance.now()-t-segMs)*.2;
  }catch(e){console.warn(e);mask=null}
  return mask;
}
const personAt=(x,y)=>mask?mask.m[Math.min(mask.h-1,Math.max(0,Math.floor(y*mask.h)))*mask.w+Math.min(mask.w-1,Math.max(0,Math.floor(x*mask.w)))]:1;
// 칸마다 사람인 정도(0~1)
function personGrid(w,h){if(!mask)return null;const{w:mw,h:mh,m}=mask,o=keepBuf('P',Float32Array,w,h),X=new Int32Array(w),K=new Float32Array(w);
  for(let x=0;x<w;x++){const u=Math.min(mw-1.001,Math.max(0,(x+.5)*mw/w-.5));X[x]=u|0;K[x]=u-X[x]}
  for(let y=0,i=0;y<h;y++){const v=Math.min(mh-1.001,Math.max(0,(y+.5)*mh/h-.5)),a=v|0,f=v-a,r=a*mw;for(let x=0;x<w;x++,i++){const k=r+X[x],g=K[x],p=m[k],q=m[k+mw];if(p===q&&p===m[k+1]&&p===m[k+mw+1]){o[i]=p;continue}
    o[i]=(p*(1-g)+m[k+1]*g)*(1-f)+(q*(1-g)+m[k+mw+1]*g)*f}}return o}
// 사람 윤곽에서 바깥으로 얼마나 떨어졌는지. 사람 안쪽은 0
function away(P,w,W,H){const D=new Float32Array(W*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)D[i]=P[(y*4+2)*w+x*4+2]>.5?0:1e4;
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){let d=D[i];if(x)d=Math.min(d,D[i-1]+4);if(y){d=Math.min(d,D[i-W]+4);if(x)d=Math.min(d,D[i-W-1]+5.6);if(x<W-1)d=Math.min(d,D[i-W+1]+5.6)}D[i]=d}
  for(let y=H-1,i=W*H-1;y>=0;y--)for(let x=W-1;x>=0;x--,i--){let d=D[i];if(x<W-1)d=Math.min(d,D[i+1]+4);if(y<H-1){d=Math.min(d,D[i+W]+4);if(x<W-1)d=Math.min(d,D[i+W+1]+5.6);if(x)d=Math.min(d,D[i+W-1]+5.6)}D[i]=d}return D}
// ---------- 인물용: 사람은 곱게, 윤곽 바깥은 멀어질수록 서서히 어둡게. 윤곽에서는 안팎의 색과 밝기가 같음 ----------
let classify=null,faces=[],nth=0,faceFix=null;
try{if(window.pico&&window.FACE_DATA)classify=pico.unpack_cascade(Int8Array.from(atob(window.FACE_DATA),c=>c.charCodeAt(0)))}catch(e){console.warn(e)}
const fdc=mk(2,2),fdx=fdc.getContext('2d',{willReadFrequently:true});
// 얼굴 위치를 화면 너비, 높이에 대한 비율로 돌려줌. 영상에서는 세 장마다 찾고 천천히 따라감
function findFaces(src,mir,snap){
  if(faceFix)return faceFix;
  if(classify&&(snap||!faces.length||nth++%3===0)){
    const w=snap?(AR>1?360:280):AR>1?288:208,h=Math.round(w/AR),e=Math.round(w*.12),fw=w+e*2,fh=h+e*2;if(fdc.width!==fw||fdc.height!==fh){fdc.width=fw;fdc.height=fh}   // 둘레에 여백을 둬서 화면 끝에 걸친 얼굴도 찾음
    fdx.fillStyle='#777';fdx.fillRect(0,0,fw,fh);place(fdx,src,w,h,mir,e);track(spotFaces(pico,classify,fdx.getImageData(0,0,fw,fh).data,w,h,e,snap),snap);
  }
  return someFaces();
}
const FQ=30,someFaces=()=>faces.length?faces:[{x:.5,y:.44,s:AR>1?.32:.55,none:true}];
// 새로 찾은 얼굴을 지난 얼굴과 이어 붙임
function track(all,snap){const q=all.filter(f=>f.v>(snap?FQ:FQ*.4)*(mask?.55:1)).slice(0,8).filter(f=>personAt(f.x,f.y)>.3);if(snap)return faces=q;
  const old=[...faces],now=q.map(f=>{const k=old.findIndex(o=>Math.hypot(o.x-f.x,(o.y-f.y)/AR)<f.s*.6);if(k<0)return f;const o=old.splice(k,1)[0];return{x:o.x+(f.x-o.x)*.4,y:o.y+(f.y-o.y)*.4,s:o.s+(f.s-o.s)*.3,m:0}});
  faces=now.concat(old.filter(o=>++o.m<6&&personAt(o.x,o.y)>.3))}   // 여러 명 중 한 명만 잠깐 놓쳐도 그 사람은 남겨 둠
// ---------- 사람 찾기를 일꾼(person.js)에게 맡김 ----------
// 실시간 화면은 맡겨 두고 가장 최근 결과로 그림. 움직이면 1초에 10번쯤, 가만히 있으면(still) 5번쯤만 찾아 발열을 줄임. 사진과 영상 변환은 prep으로 그 장면의 결과를 기다린 뒤 그림. 일꾼을 못 쓰면 위의 방식으로 화면에서 바로 찾음
let brain=null,hired=null,brainSeg=false,segDone=null,anx=null,asked=0,pend=false,askT=0,still=0,seenOf=null,seenT=0,seenAll=false,brainMs=0,hiredOk=false;
const waits=new Map(),segWait=new Promise(r=>segDone=r),redo=()=>{if(needSeg()&&!src.pile&&src.k==='image'&&!work&&!busy)develop()};
function hire(){return hired??=new Promise(done=>{
  const quit=()=>{if(brain===false)return;brain?.terminate();brain=hiredOk=false;pend=false;for(const f of waits.values())f(null);waits.clear();segDone();done(false);redo()};
  try{if(!window.OffscreenCanvas?.prototype.transferToImageBitmap)throw 0;anx=new OffscreenCanvas(2,2).getContext('2d');brain=new Worker('js/person.js'+VER)}catch{return void queueMicrotask(quit)}
  const late=setTimeout(quit,8000);brain.onerror=e=>{console.warn(e.message);quit()};
  brain.onmessage=({data:r})=>{if(r.hi){clearTimeout(late);hiredOk=true;brain.postMessage({load:[MP,MPM]});return done(true)}if(r.fail){console.warn(r.fail);return quit()}if(r.ready){brainSeg=true;segDone();return redo()}
    const f=waits.get(r.id);waits.delete(r.id);if(r.err)console.warn(r.err);f?.(r)}})}
const ask=(w,h,snap)=>new Promise(f=>{const bm=anx.canvas.transferToImageBitmap(),id=++asked;waits.set(id,f);brain.postMessage({id,bm,w,h,snap},[bm])});
const askSize=(ar,snap)=>{const w=snap?(ar>1?360:280):ar>1?288:208,h=Math.round(w/ar);if(anx.canvas.width!==w||anx.canvas.height!==h){anx.canvas.width=w;anx.canvas.height=h}return[w,h]};
function learn(r,fresh,k=.65){const m=r.m;if(m&&!fresh&&mask&&mask.w===r.w&&mask.h===r.h){let s=0;for(let i=0;i<m.length;i++){const d=m[i]-mask.m[i];s+=Math.abs(d);m[i]=mask.m[i]+d*k}still=s/m.length<.006?still+1:0}else still=m||mask?0:still+1;mask=m&&{w:r.w,h:r.h,m};track(r.q,fresh);seenOf=src;seenT=performance.now();brainMs+=(r.ms-brainMs)*.2}
function people(s,mir,snap){
  if(faceFix)return[null,faceFix];hire();if(brain===false)return[findPerson(s,mir,snap),findFaces(s,mir,snap)];
  if(!snap&&!conv){const now=performance.now();if(seenOf!==src||now-seenT>1500){mask=null;faces=[]}
    if(hiredOk&&!pend&&!waits.size&&now-askT>(still>3?200:90)){pend=true;askT=now;const who=src,fresh=!mask,[w,h]=askSize(AR);anx.drawImage(big,0,0,w,h);ask(w,h,false).then(r=>{pend=false;if(r&&src===who&&!conv)learn(r,fresh,.8)})}}
  return[mask,someFaces()]}
// 사진 한 장이나 변환할 프레임의 사람을 미리 찾아 둠
async function prep(el,w,h,fresh){if(S.kind==='lk'&&(SUBS[S.look]||needObj()||PLAIN.includes(S.look)))return needObj()?prepObj(el,w,h,fresh):undefined;if(!await hire()||!hiredOk||src.k==='image'&&seenOf===src&&seenAll)return;
  const[a,b]=askSize(w/h,src.k==='image');place(anx,el,a,b,false);const who=src,r=await ask(a,b,src.k==='image');if(!r||src!==who)return;AR=w/h;learn(r,fresh);seenAll=r.seg}
// 얼굴 타원까지의 거리: 1이면 얼굴 가장자리
const ovals=(F,W,H)=>F.map(f=>({x:f.x*W,y:f.y*H+f.s*W*.08,a:f.s*W*.48,b:f.s*W*.63})),dist=(O,x,y)=>{let m=99;for(const o of O){const u=(x-o.x)/o.a,v=(y-o.y)/o.b,d=u*u+v*v;if(d<m)m=d}return Math.sqrt(m<9801?m:99)};
// 얼굴이 가장 예쁘게 보이는 밝기로 맞춘 명암(0~1)
function faceTone(L,w,h,O,aim,snap,P){
  levels(L,snap);const span=Math.max(50,hi-lo),hs=new Uint32Array(256),con=S.con/100,e=ev(),T=keepBuf('T',Float32Array,w,h);let c=0;
  const sk=w>200?3:1;for(let y=0;y<h;y+=sk)for(let x=0;x<w;x+=sk)if(faces.length||faceFix||!P?dist(O,x,y)<.75:P[y*w+x]>.5){hs[L[y*w+x]]++;c++}
  let g=.85;if(c){let m=0,s=0;while(m<255&&(s+=hs[m])<c*.6)m++;g=Math.min(1.25,Math.max(.38,Math.log(aim)/Math.log(Math.min(.95,Math.max(.06,(m-lo)/span)))))}
  fg+=(g-fg)*(snap?1:.12);const lut=new Float32Array(256);for(let v=0;v<256;v++){const t=Math.pow(Math.min(1,Math.max(0,(v-lo)/span)),fg)*e;lut[v]=Math.min(1,Math.max(0,(t-.5)*con+.5))}
  for(let i=0;i<T.length;i++)T[i]=lut[L[i]];return T;
}
const tint=(c,on)=>S.hue&&on?shift(c,S.hue,1):c;
function renderGlow(cv,src,sw,sh,mir,area,snap){
  const col=colNow(),rgb=col.id==='color',auto=col.id==='auto',[w,h,z]=grid(sw,sh,area),{im,L:raw}=sample(src,w,h,mir),[person,F]=people(src,mir,snap),d=im.data,o=new Uint32Array(d.buffer),N=w*h,O=ovals(F,w,h),P=person&&personGrid(w,h);
  const hair=S.star?(faces.length?findHair(d,w,h,O):()=>false):null;
  const L=box(raw,w,h,1,'b1'),U=keepBuf('U',Uint8Array,w,h);for(let i=0;i<N;i++)U[i]=L[i]*.45+raw[i]*.55;const T=faceTone(U,w,h,O,.84,snap,P);for(let i=0;i<N;i++)U[i]=T[i]*255;const B=box(U,w,h,Math.round(w/16),'b2');
  const [dk,lt]=[col.b,col.i].sort((a,b)=>lumOf(a)-lumOf(b)),ink=rgbOf(auto?tint('#10152e',1):rgb?'#10131f':dk),ice=rgbOf(auto?tint('#e4ecff',1):lt),ro=rgbOf(col.k||lt),I=(255<<24|ink[2]<<16|ink[1]<<8|ink[0])>>>0,lv=new Uint8Array(N);
  const W4=w>>2,H4=h>>2,A=P&&away(P,w,W4,H4),far=O.reduce((m,o)=>m+o.a,0)/O.length*1.15;
  const lit=(255<<24|ice[2]<<16|ice[1]<<8|ice[0])>>>0,dim=new Float32Array(W4*H4),hue=new Uint32Array(W4*H4);   // 네 칸씩 묶은 어둡기와 빛 색
  if(A)for(let c=0;c<A.length;c++){const q=A[c]/far,k=smooth(.3,3.6,q)*.4,m=j=>Math.round(ice[j]+(ro[j]-ice[j])*k);dim[c]=.36*smooth(0,3.4,q);hue[c]=(255<<24|m(2)<<16|m(1)<<8|m(0))>>>0}
  for(let y=0,i=0;y<h;y++)for(let x=0,r=(y>>2)*W4,b=(y&7)*8;x<w;x++,i++){
    const out=P&&P[i]<.5,c=r+(x>>2);
    if(!(T[i]*1.02+B[i]/255*.16-.12-(out?dim[c]:0)>B8[b+(x&7)])){o[i]=I;continue}
    lv[i]=1;if(rgb)keepHue(d,i*4,raw[i],Math.min(1,raw[i]/255*1.25+.06));else o[i]=out?hue[c]:lit;
  }
  if(S.star){sky(raw,w,h,snap);const C=(255<<24|ice[2]<<16|ice[1]<<8|ice[0])>>>0;starsPerson(T,raw,w,h,O,hair,i=>{lv[i]=0;o[i]=I},i=>{lv[i]=1;o[i]=C},snap)}
  sx.putImageData(im,0,0);if(cv.width!==w*z||cv.height!==h*z){cv.width=w*z;cv.height=h*z}
  const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(sm,0,0,w*z,h*z);
  if(A){if(glc.width!==W4||glc.height!==H4){glc.width=W4;glc.height=H4}const g=glc.getContext('2d'),m=g.createImageData(W4,H4),k=m.data;for(let i=0,p=0;i<A.length;i++,p+=4){k[p]=ice[0];k[p+1]=ice[1];k[p+2]=ice[2];k[p+3]=26*(1-smooth(0,1.6,A[i]/far))}
    g.putImageData(m,0,0);x.imageSmoothingEnabled=true;x.globalCompositeOperation='screen';x.drawImage(glc,0,0,w*z,h*z);x.globalCompositeOperation='source-over'}   // 사람 윤곽을 따라 번지는 은은한 빛
  return braille(lv,w,h,1);
}
const glc=mk(2,2);
// 글자 효과의 인물용: 기본, 촘촘, 한글, 숫자, 코드는 얼굴이 보이면 저절로 얼굴 밝기를 맞추고 글자를 잘게, 배경은 어둡게 함
const folk=()=>S.kind==='tx'&&S.set!=='own',isIm=()=>S.kind==='fc'||S.kind==='lk'||folk(),needSeg=()=>S.kind==='fc'||folk()||S.kind==='lk'&&S.look!=='cut'&&!PLAIN.includes(S.look)&&!SUBS[S.look];   // 색이 있는 그림이 필요한 효과, 사람 윤곽까지 필요한 효과
function render(...a){AR=a[2]/a[3];return(pileOn()?renderPile:S.kind==='lk'?renderLook:S.kind==='px'?renderPx:S.kind==='fc'?(S.face==='glow'?renderGlow:renderFc):renderTx)(...a)}
// 얼굴을 찾았을 때만 켜고, 잠깐 놓쳐도 바로 꺼지지 않게 함. k는 서서히 바뀌는 세기, m은 마지막 윤곽
let CAST={k:0};const fine=()=>lim(Math.max(...faces.map(f=>f.s))*2.1,.55,.8);   // 얼굴이 작을수록 글자를 더 잘게. 사람을 처음 찾았을 때 한 번 정해 크기가 출렁이지 않게 함
function cast(s,mir,snap){
  if(!folk()||faceFix||src.k==='demo'||s.q)return null;people(s,mir,snap);const ok=!!mask&&faces.some(f=>!f.none);if(snap)return(CAST=ok?{k:1,m:mask,of:src,miss:0,n:9,z:fine()}:{k:0}).m?CAST:null;
  if(CAST.of!==src)CAST={k:0,of:src,n:0,miss:0};const c=CAST;if(ok){c.n++;c.miss=0}else{c.miss++;if(!c.m)c.n=0}
  if(mask&&(c.m||c.n>3)){if(!c.m)c.z=fine();c.m=mask}if(!c.m)return null;c.k=lim(c.k+(c.miss>(mask?45:18)?-.08:.12));if(!c.k){c.m=null;c.n=0;return null}return c}
function renderTx(cv,src,sw,sh,mir,area,snap){
  const set=activeSet(),col=colNow();let[cols,rows,cw,ch]=grid(sw,sh,area);
  const W=cw*cols,H=ch*rows,who=cast(src,mir,snap);if(who){cw=Math.max(4,Math.round(cw*who.z));ch=Math.round(cw/set.a);cols=Math.floor(W/cw);rows=Math.floor(H/ch)}   // 그림 크기는 그대로 두어야 영상 도중에 사람이 나와도 됨
  const mx=W-cols*cw>>1,my=H-rows*ch>>1,A=atlas(cw,ch,set,col);
  const inks=[[0,.42],[0,.62],[0,.85],[0,1],[.12,1],[.24,1]].map(([p,q])=>atlas(cw,ch,set,{...col,b:blend(col.b,col.i,p),i:blend(col.b,col.i,q)}).px);
  const {im,L:raw}=sample(src,cols,rows,mir),d=im.data,N=cols*rows,L=local(raw,cols,rows,.45);levels(L,snap);
  const light=parseInt(col.b.slice(1,3),16)>128, con=S.con/100, map=new Uint8ClampedArray(256);
  for(let v=0;v<256;v++){let t=(Math.max(0,(v-lo)/(hi-lo))*ev()-.5)*con+.5; map[v]=255*(light?1-t:t)}
  let M=null,P=null;if(who){const mk0=mask;mask=who.m;P=personGrid(cols,rows);const O=ovals(faces,cols,rows),F=keepBuf('fL',Uint8Array,cols,rows),Q=keepBuf('fP',Uint8Array,cols,rows);const S1=box(raw,cols,rows,Math.max(2,Math.round(cols/36)),'fB');for(let i=0;i<N;i++){F[i]=lim(raw[i]+(raw[i]-S1[i])*1.1,0,255);Q[i]=P[i]*255}
    const T=faceTone(F,cols,rows,O,.64,snap,P),near=box(Q,cols,rows,Math.max(3,Math.round(cols/9)),'fN');mask=mk0;M=keepBuf('fM',Uint8Array,cols,rows);
    for(let i=0;i<N;i++){const p=P[i],v=T[i]*(p+(1-p)*(.12+.5*near[i]/255));M[i]=map[L[i]]*(1-who.k)+(light?1-v:v)*255*who.k}}
  const tone=i=>M?M[i]:map[L[i]];
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const x=cv.getContext('2d'); if(!buf||buf.width!==W||buf.height!==H)buf=x.createImageData(W,H);
  const o=new Uint32Array(buf.data.buffer),org=my*W+mx,{px,lut}=A,cell=cw*ch,idx=new Uint8Array(N);
  if(who)o.fill(u32(col.b));
  for(let r=0,i=0;r<rows;r++)for(let c=0;c<cols;c++,i++){
    const t=tone(i),hot=t<160||r<1||r>rows-2||c<1||c>cols-2?0:(tone(i-1)>150)+(tone(i+1)>150)+(tone(i-cols)>150)+(tone(i+cols)>150),px=inks[t<60?0:t<110?1:t<160?2:hot<3?3:t<210?4:5];let q=(idx[i]=lut[t])*cell,p=org+r*ch*W+c*cw;
    for(let y=0;y<ch;y++,p+=W-cw)for(let z=0;z<cw;z++)o[p++]=px[q++];
  }
  const extra=new Map();
  if(S.star){sky(raw,cols,rows,snap);const sp=lut[0],K=atlas(cw,ch,{c:' ·+*|-',a:set.a},col),G=[...' ·+*|-'];
    const at=(c,r,g)=>{const k=K.cs.indexOf(g)*cell;extra.set(r*cols+c,g);if(col.id==='color'){const p=(r*cols+c)*4;d[p]=d[p+1]=d[p+2]=255}for(let y=0;y<ch;y++)o.set(K.px.subarray(k+y*cw,k+(y+1)*cw),org+(r*ch+y)*W+c*cw)};
    stars(idx.map(v=>v===sp?0:1),cols,rows,(c,r,k)=>{at(c,r,k===2?'*':k?'+':'·');if(k===2){at(c-1,r,'-');at(c+1,r,'-');at(c,r-1,'|');at(c,r+1,'|')}},P?(c,r)=>P[r*cols+c]<.2:null,9)}
  x.putImageData(buf,0,0);
  if(colNow().id==='color'){
    for(let p=0;p<d.length;p+=4){const m=Math.max(d[p],d[p+1],d[p+2],1),g=(95+m*.63)/m;d[p]*=g;d[p+1]*=g;d[p+2]*=g}
    sx.putImageData(im,0,0); x.globalCompositeOperation='multiply';x.imageSmoothingEnabled=false;x.drawImage(sm,mx,my,cols*cw,rows*ch);x.globalCompositeOperation='source-over';
  }
  return ()=>{let t='';for(let r=0,i=0;r<rows;r++){let l='';for(let c=0;c<cols;c++,i++)l+=extra.get(i)||A.cs[idx[i]];t+=l.trimEnd()+'\n'}return t};
}

const place=(x,src,W,H,mir,e=0)=>{const[a,b,c,d]=crop(src,W/H);x.setTransform(mir?-1:1,0,0,1,mir?W+e:e,e);x.drawImage(src,a,b,c,d,0,0,W,H);x.setTransform(1,0,0,1,0,0)};
const rgbOf=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));

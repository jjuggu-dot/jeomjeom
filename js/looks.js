// 사진 느낌을 살리는 효과(엑스레이, 조각, 청사진)와 겹쳐 찍기
const LOOKS={xray:{n:'엑스레이'},cut:{n:'조각'},cyan:{n:'청사진'}};
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,mixN=(a,b,k)=>a+(b-a)*k,two=v=>String(v).padStart(2,'0'),newSeed=()=>1+Math.floor(Math.random()*99999);
// 필름 알갱이
const NO=(()=>{const r=rnd(3),o=new Float32Array(65536);for(let i=0;i<65536;i++)o[i]=r()-.5;return o})(),noAt=(x,y)=>NO[x+Math.imul(y,7919)&65535];
const film=mk(256,256);{const x=film.getContext('2d'),m=x.createImageData(256,256);for(let i=0;i<65536;i++){m.data.fill((NO[i]+.5)*255,i*4,i*4+3);m.data[i*4+3]=26}x.putImageData(m,0,0)}
const grain=(x,W,H)=>{x.globalCompositeOperation='overlay';x.fillStyle=x.createPattern(film,'repeat');x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'};
const mono=(x,s)=>{x.font=`500 ${s}px Menlo,Consolas,"DejaVu Sans Mono",monospace`;x.textBaseline='middle'};
// 노출과 대비를 색이 있는 그림에도 적용
function tune(c){const x=c.getContext('2d'),W=c.width,H=c.height,e=S.ev/100,k=(S.con-115)/105;x.setTransform(1,0,0,1,0,0);
  if(e){x.globalCompositeOperation=e>0?'color-dodge':'multiply';const v=Math.round(e>0?e*150:255*(1+e*.8));x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(0,0,W,H)}
  if(k>0){x.globalCompositeOperation='overlay';x.globalAlpha=k*.8;x.drawImage(c,0,0)}else if(k<0){x.globalCompositeOperation='source-over';x.globalAlpha=-k*.8;x.fillStyle='#808080';x.fillRect(0,0,W,H)}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'}
// ---------- 눈에 띄는 곳 찾기 ----------
// 화면을 가로 96칸으로 줄여, 윤곽이 뚜렷하거나 색이 튀거나 움직이는 칸에 점수를 줌
const GW=96;let LK={seed:7,t:0};
function scout(d,w,h,fresh){
  const gw=Math.min(GW,w),gh=Math.max(8,Math.round(gw*h/w)),N=gw*gh,L=new Float32Array(N),C=new Uint8Array(N*3),s=new Float32Array(N);let mr=0,mg=0,mb=0;
  for(let y=0,i=0;y<gh;y++)for(let x=0;x<gw;x++,i++){let r=0,g=0,b=0;for(let v=0;v<2;v++)for(let u=0;u<2;u++){const p=(Math.min(h-1,(y+.25+v*.5)*h/gh|0)*w+Math.min(w-1,(x+.25+u*.5)*w/gw|0))*4;r+=d[p];g+=d[p+1];b+=d[p+2]}
    C[i*3]=r/=4;C[i*3+1]=g/=4;C[i*3+2]=b/=4;L[i]=r*.3+g*.59+b*.11;mr+=r/N;mg+=g/N;mb+=b/N}
  const old=!fresh&&LK.L&&LK.L.length===N?LK.L:null;
  for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;s[i]=Math.abs(L[i+1]-L[i-1])+Math.abs(L[i+gw]-L[i-gw])+(Math.abs(C[i*3]-mr)+Math.abs(C[i*3+1]-mg)+Math.abs(C[i*3+2]-mb))*.3+(old?Math.max(0,Math.abs(L[i]-old[i])-6)*2.5:0)}
  LK.old=old;LK.L=L;LK.C=C;LK.s=s;LK.gw=gw;LK.gh=gh}
const cell=(u,v)=>Math.floor(lim(v,0,.999)*LK.gh)*LK.gw+Math.floor(lim(u,0,.999)*LK.gw);
const hexAt=(u,v)=>{const i=cell(u,v)*3;return'#'+[0,1,2].map(j=>LK.C[i+j].toString(16).padStart(2,'0')).join('')};
// 무작위로 몇 곳을 짚어 보고 가장 눈에 띄는 곳을 고름. 이미 상자가 있는 곳은 피함
function spot(r,others,n=16){let b=null,m=-1;for(let i=0;i<n;i++){const u=.05+r()*.9,v=.05+r()*.9;let q=LK.s[cell(u,v)]+r()*8;for(const o of others)if(Math.hypot(o.u-u,(o.v-v)/AR)<.09)q*=.3;if(q>m){m=q;b=[u,v]}}return b}
// 상자가 붙어 있던 무늬가 어디로 갔는지 지난 장면과 비교해 따라감
function follow(b){const A=LK.old,B=LK.L,w=LK.gw,h=LK.gh;if(!A)return;const x=Math.floor(b.u*w),y=Math.floor(b.v*h),R=3,P=2;if(x<R+P||y<R+P||x>=w-R-P||y>=h-R-P)return;let m=1e9,bx=0,by=0,zero=0;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){let e=0;for(let q=-P;q<=P;q++)for(let p=-P;p<=P;p++)e+=Math.abs(A[(y+q)*w+x+p]-B[(y+j+q)*w+x+i+p]);if(!i&&!j)zero=e;if(e<m){m=e;bx=i;by=j}}
  if(m<zero*.8){b.u=lim(b.u+bx/w,.04,.96);b.v=lim(b.v+by/h,.04,.96)}}
// 가장 볼 만한 네모 자리. 얼굴이 있으면 얼굴을 먼저
const seenFaces=()=>faceFix?[]:faces;
function best(w,h){const{gw,gh,s}=LK,a=Math.round(w*gw),b=Math.round(h*gh),I=new Float64Array((gw+1)*(gh+1));for(let y=0;y<gh;y++){let t=0;for(let x=0;x<gw;x++){t+=s[y*gw+x]*(1.15-Math.hypot(x/gw-.5,(y/gh-.47)*.9));I[(y+1)*(gw+1)+x+1]=I[y*(gw+1)+x+1]+t}}
  const f=seenFaces()[0];if(f)return[lim(f.x-w/2,.03,.97-w),lim(f.y-h/2,.03,.97-h),w,h];
  let m=-1,o=[.5-w/2,.4-h/2,w,h];for(let y=Math.ceil(gh*.05);y+b<gh*.95;y+=2)for(let x=Math.ceil(gw*.04);x+a<gw*.96;x+=2){const q=I[(y+b)*(gw+1)+x+a]-I[y*(gw+1)+x+a]-I[(y+b)*(gw+1)+x]+I[y*(gw+1)+x];if(q>m){m=q;o=[x/gw,y/gh,w,h]}}return o}
// ---------- 효과 공통 ----------
let lkT=0;
function renderLook(cv,src0,sw,sh,mir,area,snap){
  const[w,h]=grid(sw,sh,area),W=w*3,H=h*3,{im,L:raw}=sample(src0,w,h,mir),d=im.data,still=snap&&src.k!=='video'&&!faceFix,frz=still&&held&&LK.src===held,fresh=snap&&!frz||!frz&&(LK.src!==src||LK.look!==S.look);
  const now=performance.now(),dt=conv?1/30:lim((now-lkT)/1000,0,.2);lkT=now;if(!frz){LK.t+=dt;LK.src=src;LK.look=S.look}
  const[P]=people(src0,mir,snap);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.imageSmoothingEnabled=true;x.lineJoin='miter';
  const plain=S.look==='cyan'&&S.cyan==='print';if(!plain)scout(d,w,h,fresh||frz);if(fresh)LK.r=rnd(LK.seed);
  const a={x,im,d,raw,w,h,W,H,U:faceFix?.42:W/720,sw,sh,snap,frz,fresh,P};if(!plain&&(S.ev||S.con!==115))tune(big);
  (S.look==='glass'?glass:SUBS[S.look]&&!plain?fx:S.look==='xray'?ray:S.look==='cut'?shards:cyan)(a);if((snap||conv)&&!faceFix&&S.look!=='glass'&&S.look!=='glitch')grain(x,W,H);return()=>''}
// ---------- 엑스레이 ----------
// 화면은 투명한 뼈대로. 작은 상자들은 윤곽과 움직이는 곳에 붙어 따라다니다가 순간순간 다른 곳으로 튐. 글자는 그 자리의 실제 좌표(원본 픽셀)와 색 코드
const rayLut=(()=>{const o=new Uint32Array(256);for(let i=0;i<256;i++){const v=i/255,u=v<.5?v*2:v*2-1,c=v<.5?[24,23,25,104,122,144]:[104,122,144,236,244,250],m=j=>Math.round(mixN(c[j],c[j+3],u));o[i]=(255<<24|m(2)<<16|m(1)<<8|m(0))>>>0}return o})();
function edgeInvert(raw,w,h,fresh,hold){let s=0,k=0;for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4)if(x<w*.1||x>w*.9||y<h*.08){s+=raw[y*w+x];k++}s/=k*255;return LK.inv=fresh?s>.43:hold?LK.inv:LK.inv?s>.37:s>.49}
function ray({x,im,d,raw,w,h,W,H,U,sw,sh,fresh,frz,P}){
  const G=P&&personGrid(w,h);                                   // 사람은 네거티브로 뒤집으면 무서워 보여서 밝은 쪽 그대로 비침
  const inv=edgeInvert(raw,w,h,fresh,frz),bl=box(raw,w,h,Math.round(w/14),'b2'),o=new Uint32Array(d.buffer),e=ev(),c=S.con/115;
  for(let y=0,i=0;y<h;y++)for(let q=0;q<w;q++,i++){const l=raw[i]/255,gx=(raw[q<w-1?i+1:i]-raw[q?i-1:i])/255,gy=(raw[y<h-1?i+w:i]-raw[y?i-w:i])/255,t=G&&inv?mixN((1-l)*.6,l,smooth(.4,.95,G[i])):inv?1-l:l,g=Math.sqrt(gx*gx+gy*gy)*1.9;
    const v=((t*t*.52+Math.abs(l-bl[i]/255)*.75+(g>.65?.65:g)-.03)*e-.35)*c+.35;o[i]=rayLut[v<=0?0:v>=1?255:v*255|0]}
  sx.putImageData(im,0,0);x.drawImage(sm,0,0,W,H);
  const r=LK.r,t=LK.t,slow=calm?3:1,n=faceFix?4:Math.round(5+(S.det-30)/150*24);if(fresh){LK.b=[];LK.win=[{},{}]}
  if(!frz){
    LK.win.forEach((q,i)=>{if(q.end>t)return follow(q);const F=seenFaces(),f=F.length&&r()<(i?.25:.7)?F[Math.floor(r()*F.length)]:null,p=f?[f.x,f.y]:spot(r,LK.win.filter(o=>o!==q&&o.w),i?10:26);q.pu=q.u;q.pv=q.v;q.w=i?.13+r()*.12:f?lim(f.s*1.25,.24,.6):.28+r()*.2;q.k=.8+r()*.65;[q.u,q.v]=p;q.at=t;q.end=t+(i?.5+r()*.9:1.1+r()*1.5)*slow});
    while(LK.b.length<n)LK.b.push({end:t-1});LK.b.length=n;
    for(const b of LK.b){if(b.end>t){follow(b);continue}b.pu=b.u;b.pv=b.v;[b.u,b.v]=spot(r,LK.b.filter(o=>o!==b&&o.w));b.w=.028+r()*r()*.13;b.k=.5+r()*1.3;const z=r();b.type=z<.14?1:z<.3?2:z<.4?3:0;b.tag=r()<.55?1+Math.floor(r()*3):0;b.at=t;b.end=t+(.18+r()*r()*1.5)*slow}
  }
  const line='rgba(238,243,246,.9)',rect=b=>{const a=b.w*W,c=a*b.k;return[Math.round(lim(b.u*W-a/2,3,W-a-3)),Math.round(lim(b.v*H-c/2,3,H-c-3)),Math.round(a),Math.round(c)]},hop=b=>b.pu!=null&&t-b.at<.09&&!fresh;
  const say2=(s,a,b,al='left')=>{x.textAlign=al;x.lineWidth=4*U;x.strokeStyle='rgba(18,18,22,.7)';x.strokeText(s,a,b);x.fillStyle='#f4f6f6';x.fillText(s,a,b)};
  // 원래 색이 보이는 창. 자리를 옮기는 순간에는 가로로 어긋나게 잘림
  const wins=LK.win.map(rect);wins.forEach(([a,b,c,e],i)=>{const q=LK.win[i];if(hop(q)){const m=5;for(let j=0;j<m;j++){const y=Math.round(b+e*j/m),k=Math.round(e/m),s=Math.round(noAt(j*31,Math.round(q.at*997))*c*.5);x.drawImage(big,a,y,c,k,a+s,y,c,k)}}else x.drawImage(big,a,b,c,e,a,b,c,e)});
  const R=LK.b.map(rect);x.lineWidth=Math.max(1,1.2*U);x.strokeStyle='rgba(238,243,246,.62)';x.beginPath();LK.b.forEach((b,i)=>{const[a,c,e,f]=R[i],p=[a+(i&1?e:0),c+(i&2?f:0)];i?x.lineTo(...p):x.moveTo(...p)});x.stroke();
  LK.b.forEach((b,i)=>{let[a,c,e,f]=R[i];if(hop(b)){a+=Math.round(noAt(i*17,Math.round(b.at*997))*40*U);x.strokeStyle='rgba(255,217,138,.9)';const q=b.w*W;x.strokeRect(b.pu*W-q/2,b.pv*H-q*b.k/2,q,q*b.k)}
    if(b.type===1)x.drawImage(big,a,c,e,f,a,c,e,f);else if(b.type===3)x.drawImage(big,a+e*.3,c+f*.3,e*.4,f*.4,a,c,e,f);else if(b.type===2){x.fillStyle=i&1?'rgba(150,92,140,.42)':'rgba(70,160,170,.4)';x.fillRect(a,c,e,f)}
    x.strokeStyle=line;x.lineWidth=Math.max(1,1.4*U);x.strokeRect(a,c,e,f);const m=5*U,X=a+e/2,Y=c+f/2;x.beginPath();x.moveTo(X-m,Y);x.lineTo(X+m,Y);x.moveTo(X,Y-m);x.lineTo(X,Y+m);x.stroke()});
  x.lineWidth=2*U;x.strokeStyle=line;wins.forEach(q=>x.strokeRect(...q));if(faceFix)return;
  mono(x,15*U);const pos=(u,v)=>`x${Math.round(u*sw)} y${Math.round(v*sh)}`;
  LK.b.forEach((b,i)=>{if(!b.tag)return;const[a,c,e,f]=R[i],s=b.tag===1?hexAt(b.u,b.v):b.tag===2?pos(b.u,b.v):`${Math.round(b.w*sw)}×${Math.round(b.w*b.k*W/H*sh)}`,l=x.measureText(s).width,rt=a+e+8*U+l<W-8;say2(s,rt?a+e+7*U:a-7*U,c+f/2,rt?'left':'right')});
  wins.forEach(([a,b,c,e],i)=>{const q=LK.win[i];say2(hexAt(q.u,q.v),a+9*U,b+16*U);say2(pos(q.u,q.v),i?a+9*U:a+c-9*U,i?b+e+14*U:b+e-15*U,i?'left':'right')})}
// ---------- 조각 ----------
function shards({x,w,h,W,H,U,d,raw,fresh,frz}){
  x.fillStyle='#050506';x.fillRect(0,0,W,H);const r=rnd(LK.seed*31+5),B=frz?LK.c:best(.36,Math.min(.4,.36*.95*W/H*1.15)),A=LK.c=fresh||frz||!LK.c?B:LK.c.map((v,i)=>mixN(v,B[i],.08)),cx=A[0]+A[2]/2,cy=A[1]+A[3]/2,R=[],s=r()<.5?-1:1;
  const add=(u,v,a,b,k=1,dx=0,dy=0)=>R.push([lim(u,.03,.97-a),lim(v,.03,.97-b),a,b,k,dx,dy]);
  add(cx-s*.3-.2,cy-.05+r()*.05,.3+r()*.1,.26+r()*.06,1.15,-.02*s,.01);add(cx+s*.26-.22,cy-.34+r()*.04,.42+r()*.12,.15+r()*.05,1,0,.02);add(cx-s*.16-.1,cy-.3+r()*.05,.2,.24,1.1,.02*s,0);add(cx+s*.3-.1,cy-.02+r()*.06,.18,.2,1.25,-.03*s,0);add(cx-.06+s*.04,cy+.12,.2,.24,1.3,.02*s,-.03);add(cx-.24+r()*.1,cy+.36,.48,.1);
  for(let i=Math.round((S.det-80)/20);i>0;i--)add(cx+(r()-.5)*.9-.08,cy+(r()-.5)*.95-.06,.1+r()*.14,.07+r()*.13,1+r()*.5,(r()-.5)*.05,(r()-.5)*.05);if(S.det<70)R.splice(1,S.det<50?3:1);add(A[0],A[1],A[2]*.9,A[3]*.95);
  // 창 사이는 밝기를 따라 점으로 이어 줌
  const st=Math.round(20*U),nx=Math.floor(W/st),ny=Math.floor(H/st);let av=0;for(let i=0;i<raw.length;i+=7)av+=raw[i];av/=raw.length/7;x.fillStyle='#f2f4f5';
  for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const l=raw[Math.floor((j+.5)/ny*h)*w+Math.floor((i+.5)/nx*w)],f=1.25-Math.hypot((i/nx-cx)*1.25,j/ny-cy)*2.1;if(f<=0||Math.abs(l-av)/70*f+f*.18<(Math.imul(i*7349^j*9151^LK.seed,2654435761)>>>0)/4294967296)continue;const z=Math.max(1,Math.round((l>av?5:3)*U));x.fillRect(i*st+st*.4,j*st+st*.4,z,z)}
  for(const[u,v,a0,b0,k,dx,dy]of R){const a=Math.round(u*W),b=Math.round(v*H),e=Math.round(a0*W),f=Math.round(b0*H),sw=e/k,sh=f/k,X=lim(a+e/2-dx*W/k-sw/2,0,W-sw),Y=lim(b+f/2-dy*H/k-sh/2,0,H-sh);x.drawImage(big,X,Y,sw,sh,a,b,e,f);
    x.strokeStyle='rgba(240,243,245,.85)';x.lineWidth=Math.max(1,1.5*U);x.strokeRect(a,b,e,f);const z=4*U;for(const[m,o]of[[a,b],[a+e,b],[a,b+f],[a+e,b+f]]){x.fillStyle='#050506';x.fillRect(m-z,o-z,z*2,z*2);x.strokeRect(m-z,o-z,z*2,z*2)}}}
// ---------- 청사진 (시아노타입) ----------
// 바탕은 깊은 파랑, 그 위의 것은 하얗게 비침. 사람은 네거티브로 뒤집지 않고 배경만 파랗게 가라앉힘
const cyLut=(()=>{const s=[[0,20,44,106],[.3,38,74,144],[.62,120,155,200],[1,240,242,236]],o=new Uint32Array(256);for(let i=0,k=0;i<256;i++){const v=i/255;while(v>s[k+1][0])k++;const u=(v-s[k][0])/(s[k+1][0]-s[k][0]),m=j=>Math.round(mixN(s[k][j],s[k+1][j],u));o[i]=(255<<24|m(3)<<16|m(2)<<8|m(1))>>>0}return o})();
let paperK='',paperC=null;
function paper(W,H){const k=W+'|'+H+'|'+LK.seed;if(k===paperK)return paperC;paperK=k;const c=paperC=mk(W,H),x=c.getContext('2d'),r=rnd(LK.seed+77),M=W*.045,st=Math.max(2,W/420);x.fillStyle='#f3efe3';x.fillRect(0,0,W,H);
  const side=(n,rough)=>{const o=[];let a=0;for(let i=0;i<=n;i++){a=a*.94+(r()-.5)*M*.07;o.push(a+(r()-.5)*st*rough+(r()<.02*rough?-r()*M*.3:0))}return o},nx=Math.ceil((W-2*M)/st),ny=Math.ceil((H-2*M)/st),T=side(nx,1.1),B=side(nx,.7),L=side(ny,1.2),R=side(ny,.8);
  x.globalCompositeOperation='destination-out';x.beginPath();for(let i=0;i<=nx;i++)x.lineTo(M+i*(W-2*M)/nx,M+T[i]);for(let i=0;i<=ny;i++)x.lineTo(W-M-R[i],M+i*(H-2*M)/ny);for(let i=nx;i>=0;i--)x.lineTo(M+i*(W-2*M)/nx,H-M-B[i]);for(let i=ny;i>=0;i--)x.lineTo(M+L[i],M+i*(H-2*M)/ny);x.fill();x.globalCompositeOperation='source-over';return c}
function cyan({x,im,d,raw,w,h,W,H,fresh,frz,P}){
  const N=w*h,L=box(raw,w,h,1,'b1'),m=box(raw,w,h,Math.round(w/12),'b2'),inv=edgeInvert(raw,w,h,fresh,frz),G=P&&personGrid(w,h);levels(raw,fresh||frz);
  let b=[0,0,0],k=0;for(let y=0;y<h;y+=5)for(let q=0;q<w;q+=5)if(q<w*.09||q>w*.91||y<h*.1){const p=(y*w+q)*4;b[0]+=d[p];b[1]+=d[p+1];b[2]+=d[p+2];k++}b=b.map(v=>v/k);if(!fresh&&!frz&&LK.bg)b=b.map((v,i)=>mixN(LK.bg[i],v,.1));LK.bg=b;
  const span=Math.max(50,hi-lo),o=new Uint32Array(d.buffer),e=ev(),c=S.con/115,tx=.25+S.det/80*.45;
  for(let y=0,i=0,p=0;y<h;y++)for(let q=0;q<w;q++,i++,p+=4){const l=lim((L[i]-lo)/span),t=inv?1-l:l,far=(Math.abs(d[p]-b[0])+Math.abs(d[p+1]-b[1])+Math.abs(d[p+2]-b[2]))/330,tex=(raw[i]-m[i])/255*(inv?-1:1)*tx;
    let v=smooth(.24,.86,t*.62+(far>1?1:far)*.55)+tex*.55;if(G){const g=smooth(.5,.97,G[i]),f=smooth(.08,.9,l)*.94+.06+(raw[i]-m[i])/255*tx*.6;v=v*.38*(1-g)+f*g}
    v=(v*e-.45)*c+.45+noAt(q,y)*.075;o[i]=cyLut[v<=0?0:v>=1?255:v*255|0]}
  sx.putImageData(im,0,0);x.drawImage(sm,0,0,W,H);x.drawImage(paper(W,H),0,0)}

// ---------- 겹쳐 찍기: 찍을 때마다 다른 칸에 다른 인쇄로 쌓임 ----------
const PILE={shots:[],seed:newSeed(),base:null,key:'',max:12},pileOn=()=>!!src.pile||S.mode==='pile'&&src.k==='live'&&!faceFix;
const PLAN=[[[.05,.27,.52,.27],[.32,.04,.31,.47],[.6,.44,.33,.3],[.05,.52,.29,.24],[.05,.72,.75,.24],[.6,.1,.35,.27],[.3,.5,.34,.26]],[[.3,.18,.65,.3],[.05,.05,.4,.3],[.08,.42,.4,.32],[.55,.4,.38,.36],[.3,.7,.65,.25],[.05,.68,.3,.22],[.62,.05,.32,.2]],[[.05,.05,.6,.28],[.48,.2,.46,.34],[.05,.38,.38,.36],[.36,.5,.36,.26],[.1,.72,.55,.23],[.62,.6,.33,.34],[.05,.28,.3,.18]]];
const INK=['film','paper','spot','film','navy','paper','spot'],ink=i=>INK[(i+PILE.seed)%7];
const slot=i=>{const r=rnd(PILE.seed*97+i*13),p=PLAN[PILE.seed%3],s=i<7?p[i].slice():[0,0,.25+r()*.25,.18+r()*.2];if(i>=7){s[0]=.05+r()*(.9-s[2]);s[1]=.05+r()*(.9-s[3])}if(PILE.seed>>2&1)s[0]=1-s[0]-s[2];return s};
// 칸 하나를 인쇄한 느낌으로. 빨강만 남기는 인쇄는 색이 칸 밖으로 조금 번짐
function print(put,s,k,W,H,z=1){
  const a=Math.round(s[2]*W*z),b=Math.round(s[3]*H*z),m=Math.round(W*z*.078),w=a+2*m,h=b+2*m,c=mk(w,h),x=c.getContext('2d',{willReadFrequently:true});put(x,w,h);const im=x.getImageData(0,0,w,h),d=im.data,hs=new Uint32Array(256);let n=0,q=0,l0=0,h0=255,md=0;
  for(let p=0;p<d.length;p+=16){hs[(d[p]*77+d[p+1]*150+d[p+2]*29)>>8]++;n++}while((q+=hs[l0])<n*.03&&l0<200)l0++;q=0;while((q+=hs[h0])<n*.03&&h0>l0+40)h0--;q=0;while((q+=hs[md])<n*.42&&md<254)md++;md=(md-l0)/(h0-l0);
  const hue=p=>{const R=d[p],g=d[p+1],B=d[p+2],M=Math.max(R,g,B),n=M-Math.min(R,g,B);return n?((M===R?(g-B)/n+6:M===g?(B-R)/n+2:(R-g)/n+4)%6)*2:0},sat=p=>{const M=Math.max(d[p],d[p+1],d[p+2]);return M<40?0:(M-Math.min(d[p],d[p+1],d[p+2]))/M};
  let top=0,flood=false;if(k==='spot'){const f=new Float64Array(12);for(let p=0;p<d.length;p+=16){const v=sat(p);if(v>.4)f[hue(p)|0]+=v*v}top=f.indexOf(Math.max(...f))+.5;let c=0,t=0;for(let y=m;y<h-m;y+=4)for(let u=m;u<w-m;u+=4){const p=(y*w+u)*4,e=Math.abs(hue(p)-top);t++;if(sat(p)>.42&&Math.min(e,12-e)<1.3)c++}flood=c>t*.38}
  for(let y=0,p=0;y<h;y++)for(let u=0;u<w;u++,p+=4){const inn=u>=m&&y>=m&&u<m+a&&y<m+b;if(!inn&&(k!=='spot'||flood)){d[p+3]=0;continue}
    const l=lim(((d[p]*77+d[p+1]*150+d[p+2]*29)/256-l0)/(h0-l0)),g=noAt(u,y);let o=inn?255:0;
    if(k==='film'){for(let j=0;j<3;j++)d[p+j]=lim((d[p+j]-l0)/(h0-l0)*1.06)*236+12+g*46}
    else if(k==='paper'){const v=l+g*.5<md*.72,e=g*16;d[p]=v?34:226+e;d[p+1]=v?33:223+e;d[p+2]=v?32:205+e}
    else if(k==='navy'){const v=lim(l+g*.28);d[p]=mixN(14,150,v);d[p+1]=mixN(17,166,v);d[p+2]=mixN(28,192,v)}
    else{let e=Math.abs(hue(p)-top);e=Math.min(e,12-e);if(sat(p)>.42&&e<1.3&&l>.16){const v=.62+l*.5+g*.2;d[p]=238*v;d[p+1]=72*v;d[p+2]=40*v;if(!inn&&Math.max(m-u,u-m-a,m-y,y-m-b,0)/m<.75+g*.5)o=255}else{const v=lim(l*l*.85+g*.3);d[p]=mixN(18,196,v);d[p+1]=mixN(17,188,v);d[p+2]=mixN(18,158,v)}}
    d[p+3]=o}
  x.putImageData(im,0,0);return{c,m:m/z,z}}
const shotPut=f=>(x,w,h)=>{const k=Math.max(w/f.width,h/f.height),a=w/k,b=h/k;x.drawImage(f,(f.width-a)/2,(f.height-b)/2,a,b,0,0,w,h)};
const stick=(x,s,p,W,H)=>x.drawImage(p.c,Math.round(s[0]*W-p.m),Math.round(s[1]*H-p.m),p.c.width/p.z,p.c.height/p.z);
function renderPile(cv,src0,sw,sh,mir,area,snap){
  const ar=sw/sh,W=Math.round(Math.sqrt(area*ar)/2)*2,H=Math.round(W/ar/2)*2,U=W/720,n=PILE.shots.length,done=!!src.pile;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.imageSmoothingEnabled=true;
  const lay=b=>{b.fillStyle='#121113';b.fillRect(0,0,W,H);PILE.shots.forEach((s,i)=>stick(b,slot(i),print(shotPut(s.f),slot(i),ink(i),W,H),W,H))};
  if(done)lay(x);else{const k=[W,H,PILE.seed,n,PILE.shots.at(-1)?.at].join();if(k!==PILE.key){PILE.key=k;PILE.base=PILE.base?.width===W&&PILE.base.height===H?PILE.base:mk(W,H);lay(PILE.base.getContext('2d'))}   // 이미 쌓은 사진은 한 번만 그려 둠
    x.drawImage(PILE.base,0,0);if(n<PILE.max){const s=slot(n);stick(x,s,print((c,w,h)=>place(c,src0,w,h,mir),s,ink(n),W,H,.6),W,H)}}
  // 도면 같은 선은 칸이 있는 자리를 따라 그음. 숫자는 몇 번째인지와 찍은 시각
  const L='rgba(240,240,232,.8)',m=done?n:Math.min(PILE.max,n+1);
  for(let i=0;i<m;i++){const s=slot(i),a=s[0]*W,b=s[1]*H,w=s[2]*W,h=s[3]*H,q=rnd(PILE.seed+i*7),dark=ink(i)==='paper';x.lineWidth=1.5*U;x.strokeStyle=L;if(i%2===0)x.strokeRect(a,b,w,h);else{x.beginPath();x.moveTo(a+w,b-24*U);x.lineTo(a+w,b+h+24*U);x.stroke()}
    x.setLineDash([9*U,5*U]);x.strokeStyle='rgba(240,240,232,.42)';x.beginPath();if(i%2){x.moveTo(0,b);x.lineTo(W,b)}else{x.moveTo(a,0);x.lineTo(a,H)}x.stroke();x.setLineDash([]);
    if(i%3===1){x.strokeStyle=L;x.beginPath();x.arc(a+w,b+h*.7,Math.min(w,h)*(.8+q()*.4),-Math.PI/2,0);x.stroke()}if(dark){x.strokeStyle='rgba(24,23,24,.8)';x.strokeRect(a+w*.22,b+h*.28,w*.55,h*.5)}
    const D=PILE.shots[i]?.at||new Date;mono(x,14*U);x.textAlign='left';x.fillStyle=dark?'#201f20':'#f0f0e8';x.fillText(`${i+1}  ${two(D.getHours())}:${two(D.getMinutes())}`,a+10*U,b+h-14*U)}
  if(!done&&n<PILE.max){const s=slot(n);x.strokeStyle='#ffd98a';x.lineWidth=4*U;x.strokeRect(s[0]*W+2*U,s[1]*H+2*U,s[2]*W-4*U,s[3]*H-4*U)}
  if(snap)grain(x,W,H);return()=>''}
// 사진 한 장을 더미에 올림
function pilePush(el,w,h,mir,cropped){if(PILE.shots.length>=PILE.max)return say(`${PILE.max}장까지 쌓을 수 있어요`,2500);const k=Math.min(1,Math.sqrt(1.2e6/(w*h))),c=mk(Math.round(w*k),Math.round(h*k)),x=c.getContext('2d');if(cropped)place(x,el,c.width,c.height,mir);else x.drawImage(el,0,0,c.width,c.height);PILE.shots.push({f:c,at:new Date})}
function pileSnap(){const[e,w,h]=size();if(!w)return;$('flash').classList.add('on');setTimeout(()=>$('flash').classList.remove('on'),60);pilePush(e,w,h,src.mir,true);ui()}
function pileDone(){if(!PILE.shots.length)return;const live=src.k==='live',[,w,h]=live?size():[0,...(sc=>sc>1?[1440,1080]:[1080,1440])($('scr').clientWidth/$('scr').clientHeight)];if(live){held=src;nap()}else drop();src={k:'image',pile:true,el:PILE.shots[0].f,w,h};develop()}
function pileShuffle(){let s=PILE.seed;while(slot(0).join()===(PILE.was??slot(0).join())&&s===PILE.seed||PILE.seed%21===s%21)PILE.seed=newSeed();PILE.was=slot(0).join();if(src.pile)develop();else ui()}
function pileUndo(){PILE.shots.pop();ui()}
async function pileFiles(fs){for(const f of fs){if(f.type.startsWith('video'))continue;const u=URL.createObjectURL(f),i=new Image();try{i.src=u;await i.decode();pilePush(i,i.naturalWidth,i.naturalHeight)}catch{say('이 파일은 열 수 없어요',4000)}URL.revokeObjectURL(u)}if(src.k!=='live')pileDone();else ui()}

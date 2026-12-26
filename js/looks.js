// 사진 느낌을 살리는 효과(추적, 조각, 청사진)와 콜라주
const LOOKS={xray:{n:'추적'},cut:{n:'조각'},cyan:{n:'청사진'}};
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
  const[P]=SUBS[S.look]||S.look==='cut'?[null]:people(src0,mir,snap);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.imageSmoothingEnabled=true;x.lineJoin='miter';
  scout(d,w,h,fresh||frz);if(fresh)LK.r=rnd(LK.seed);
  const a={x,im,d,raw,w,h,W,H,U:faceFix?.42:W/720,sw,sh,snap,frz,fresh,P};if(S.ev||S.con!==115)tune(big);
  (SUBS[S.look]?fx:S.look==='xray'?ray:S.look==='cut'?shards:cyan)(a);if((snap||conv)&&!faceFix&&!SUBS[S.look])grain(x,W,H);return()=>''}
// ---------- 추적 ----------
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
// 새까만 바탕에 사물을 오려 두고, 그 위를 칸으로 나눠 칸마다 다르게 인쇄함(원래 색, 크림색 흑백, 남색). 칸 속 풍경은 제자리라 사물이 칸을 건너 그대로 이어짐. 구석에는 확대 창, 가장자리에는 렌즈 방울, 사이는 가는 선
const cutC=mk(2,2),cutM=mk(2,2);
function cutout(q,W,H){if(!q.who||q.o.length<64)return null;fitC(cutM,q.w,q.h);const mx=cutM.getContext('2d'),im=mx.createImageData(q.w,q.h);let n=0;for(let i=0;i<q.o.length;i++){const a=smooth(.3,.7,q.o[i]/255)*255;im.data[i*4+3]=a;n+=a}if(n<q.o.length*255*.01)return null;mx.putImageData(im,0,0);
  const x=fitC(cutC,W,H);x.globalCompositeOperation='copy';x.drawImage(big,0,0,W,H);x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(cutM,q.dx*W,q.dy*H,W,H);x.globalCompositeOperation='source-over';return cutC}
function shards({x,w,h,W,H,U,raw,fresh,frz,snap}){
  const q=target(fresh,frz,snap),r=rnd(LK.seed*31+5),ok=!q.none&&q!==NONE,ax=ok?lim(q.x+q.dx,.34,.66):.5,ay=ok?lim(q.y+q.dy,.33,.62):.47;LK.c=fresh||frz||!LK.c?(frz&&LK.c||[ax,ay]):[mixN(LK.c[0],ax,.08),mixN(LK.c[1],ay,.08)];
  const[cx,cy]=LK.c,s=r()<.5?-1:1,v=r()<.5?-1:1,cut=cutout(q,W,H);x.fillStyle='#0b0b0d';x.fillRect(0,0,W,H);x.globalAlpha=cut?.13:.26;x.drawImage(big,0,0,W,H);x.globalAlpha=1;if(cut)x.drawImage(cut,0,0);
  const line='rgba(240,241,238,.82)',thin='rgba(240,241,238,.42)',lw=k=>x.lineWidth=Math.max(1,k*U),M=.035;
  // 가로로 뻗는 가는 선. 길이는 그 높이의 밝기에서 옴
  lw(1.1);x.strokeStyle=thin;x.fillStyle=line;const n=Math.round(7+r()*4),y0=cy+(v>0?-.3:.02);for(let i=0;i<n;i++){const y=(y0+i*.03)*H;if(y<H*M||y>H*(1-M))continue;const l=raw[Math.floor(lim(y/H,0,.999)*h)*w+Math.floor(lim(cx-s*.2,0,.999)*w)]/255,a=(cx-s*(.1+r()*.08))*W,b=(cx-s*(.3+l*.16+r()*.05))*W;x.beginPath();x.moveTo(a,Math.round(y));x.lineTo(b,Math.round(y));x.stroke();x.beginPath();x.arc(b,Math.round(y),2.6*U,0,7);x.fill()}
  // 제자리 칸들
  const P=[],add=(u0,v0,u1,v1,k)=>{let a=cx+s*u0,b=cx+s*u1,c=cy+v*v0,d=cy+v*v1;if(a>b)[a,b]=[b,a];if(c>d)[c,d]=[d,c];a=Math.round(lim(a,M,1-M)*W);b=Math.round(lim(b,M,1-M)*W);c=Math.round(lim(c,M,1-M)*H);d=Math.round(lim(d,M,1-M)*H);if(b-a>W*.05&&d-c>H*.03)P.push([a,c,b-a,d-c,k])},j=()=>(r()-.5)*.04;
  const g=.02+j(),t=.03+j(),det=S.det;
  add(-.31+j(),-.27+j(),g,t,'navy');add(g,-.33+j(),.27+j(),-.05+j(),'warm');add(-.2+j(),t,g,.29+j(),'warm');add(g,-.05,.35+j(),.21+j(),'col');
  if(det>=50){add(g,.21,.2+j(),.35+j(),'navy')}if(det>95)add(-.38,.12+j(),-.2,.24+j(),'col');if(det>130)add(.27,-.24+j(),.4,-.05,'navy');
  const tone=(a,b,e,f,k)=>{x.drawImage(big,a,b,e,f,a,b,e,f);if(k==='col')return;const p=(m,c)=>{x.globalCompositeOperation=m;x.fillStyle=c;x.fillRect(a,b,e,f)};p('saturation','#808080');x.globalCompositeOperation='overlay';x.globalAlpha=k==='navy'?.75:.4;x.drawImage(x.canvas,a,b,e,f,a,b,e,f);x.globalAlpha=1;if(k==='navy'){p('multiply','#93a8d6');p('screen','#0e1c4e')}else{p('multiply','#ecdfca');p('screen','#17120f')}x.globalCompositeOperation='source-over'};
  for(const p of P)tone(...p);
  // 칸 가장자리에서 밝기를 따라 흩어지는 짧은 획
  const st=Math.max(4,Math.round(11*U));for(const[a,b,e,f,k]of P){if(k==='warm')continue;for(let y=b+st;y<b+f-st;y+=st)for(let q=a+st;q<a+e-st;q+=st){const G=(Math.imul(Math.floor(q/st/5)*7349^Math.floor(y/st/3)*9151^LK.seed,2654435761)>>>0)/4294967296,z=(Math.imul(Math.floor(q/st)*3571^Math.floor(y/st)*5113^LK.seed,2654435761)>>>0)/4294967296,l=raw[Math.floor(y/H*h)*w+Math.floor(q/W*w)];if(G>.26||z>.72||l>150)continue;x.fillStyle=`rgba(244,245,240,${.5+l/400})`;x.fillRect(q,y,(l>70?6:2.4)*U,Math.max(1,1.8*U))}}
  lw(1.3);x.strokeStyle=line;for(const[a,b,e,f,k]of P)if(k==='col'||k==='navy')x.strokeRect(a+.5,b+.5,e,f);
  // 확대 창 둘. 사물의 한 부분과 눈에 띄는 다른 한 곳
  const Z=[],pop=(u,vv,a0,b0,tx,ty,z,k)=>{const a=Math.round(lim(u,M,1-M-a0)*W),b=Math.round(lim(vv,M,1-M-b0)*H),e=Math.round(a0*W),f=Math.round(b0*H),sw=e/z,sh=f/z;x.drawImage(big,lim(tx*W-sw/2,0,W-sw),lim(ty*H-sh/2,0,H-sh),sw,sh,a,b,e,f);lw(1.6);x.strokeStyle=line;x.strokeRect(a+.5,b+.5,e,f);Z.push([a,b,e,f,tx*W,ty*H])};
  if(!LK.d||fresh)LK.d=spot(rnd(LK.seed+5),[{u:cx,v:cy}],24);
  pop(s>0?M:1-M-.22,v>0?M:1-M-.19,.22,.19,cx,cy,1.9);if(det>=50)pop(s>0?1-M-.26:M,v>0?1-M-.17:M,.26,.17,LK.d[0],LK.d[1],1.7);
  // 모서리 표시와 잇는 선
  const K=[P[0],P[1],P[3]].filter(Boolean).map(([a,b,e,f],i)=>[i===1===s>0?a+e:a,v>0===i<2?b:b+f]),bx=(X,Y,z)=>{x.strokeRect(X-z,Y-z,z*2,z*2);x.beginPath();x.moveTo(X-z,Y-z);x.lineTo(X+z,Y+z);x.moveTo(X+z,Y-z);x.lineTo(X-z,Y+z);x.stroke()};
  lw(1.1);x.strokeStyle=thin;x.beginPath();Z.forEach(([a,b,e,f],i)=>{const o=K[i*2%K.length];x.moveTo(a+(o[0]>a+e/2?e:0),b+(o[1]>b+f/2?f:0));x.lineTo(...o)});x.moveTo(...K[0]);x.lineTo(...K[1]);x.lineTo(...K.at(-1));x.stroke();x.strokeStyle=line;K.forEach(([a,b],i)=>bx(a,b,(i?9:13)*U));
  x.setLineDash([8*U,7*U]);x.strokeStyle='rgba(240,241,238,.6)';x.beginPath();x.arc(cx*W+s*.16*W,cy*H-v*.2*H,.2*W,s>0?-2.4:-.2,s>0?.9:3.2);x.stroke();x.setLineDash([]);
  // 렌즈 방울: 안쪽일수록 크게, 가장자리는 뒤집혀 비침
  const drop=(X,Y,R0)=>{X=lim(X,R0+4,W-R0-4);Y=lim(Y,R0+4,H-R0-4);x.save();for(let i=0;i<14;i++){const k=1-i/14,R1=R0*k,z=k>.86?-2.6+(1-k)*4:1+1.1*(1-k*k);x.beginPath();x.arc(X,Y,R1,0,7);x.clip();x.translate(X,Y);x.scale(z,z);const c=R1/Math.abs(z)*1.02,a=lim(X-c,0,W-2),b=lim(Y-c,0,H-2),e=Math.min(c*2,W-a),f=Math.min(c*2,H-b);x.drawImage(big,a,b,e,f,a-X,b-Y,e,f);x.setTransform(1,0,0,1,0,0)}
    x.restore();const l=x.createRadialGradient(X-R0*.35,Y-R0*.45,0,X,Y,R0);l.addColorStop(0,'rgba(255,255,255,.2)');l.addColorStop(.45,'rgba(255,255,255,0)');l.addColorStop(.84,'rgba(8,8,12,.05)');l.addColorStop(1,'rgba(8,8,12,.5)');x.fillStyle=l;x.beginPath();x.arc(X,Y,R0,0,7);x.fill();lw(1.2);x.strokeStyle='rgba(255,255,255,.55)';x.stroke()};
  drop((cx+s*(.24+j()))*W,(cy-v*(.05+j()))*H,(.082+r()*.025)*W);drop((cx-s*(.19+j()))*W,(cy+v*(.2+j()))*H,(.056+r()*.02)*W);if(det>95)drop((cx-s*.05)*W,(cy-v*.3)*H,.036*W)}
// ---------- 청사진 ----------
// 그리는 것은 fx.js의 cyan 셰이더. 여기서는 사진의 밝기 범위, 바탕색, 뒤집을지, 사람 윤곽을 잼. 사람은 네거티브로 뒤집지 않음
let cyG=null;
function cyan(a){
  const{d,raw,w,h,fresh,frz,P}=a,inv=edgeInvert(raw,w,h,fresh,frz),G=P&&personGrid(w,h);levels(raw,fresh||frz);
  let b=[0,0,0],k=0;for(let y=0;y<h;y+=5)for(let q=0;q<w;q+=5)if(q<w*.09||q>w*.91||y<h*.1){const p=(y*w+q)*4;b[0]+=d[p];b[1]+=d[p+1];b[2]+=d[p+2];k++}b=b.map(v=>v/k);if(!fresh&&!frz&&LK.bg)b=b.map((v,i)=>mixN(LK.bg[i],v,.1));LK.bg=b;
  if(G){if(cyG?.length!==w*h)cyG=new Uint8Array(w*h);for(let i=0;i<w*h;i++)cyG[i]=G[i]*255}
  const l=lo/255,u=Math.max(l+.2,hi/255);fx({...a,cy:{...(G?{o:cyG,w,h}:NONE),who:1,on:+!!G,th:inv?1:0,x:l,y:u,dx:0,dy:0,bg:b.map(v=>v/255)}})}

// ---------- 콜라주(코드 이름은 pile): 찍을 때마다 다른 칸에 다른 효과로 쌓임 ----------
const PILE={shots:[],seed:newSeed(),base:null,key:'',max:12},pileOn=()=>!PILE.in&&!!src.pile||!PILE.in&&S.mode==='pile'&&src.k==='live'&&!faceFix;
const PLAN=[[[.05,.27,.52,.27],[.32,.04,.31,.47],[.6,.44,.33,.3],[.05,.52,.29,.24],[.05,.72,.75,.24],[.6,.1,.35,.27],[.3,.5,.34,.26]],[[.3,.18,.65,.3],[.05,.05,.4,.3],[.08,.42,.4,.32],[.55,.4,.38,.36],[.3,.7,.65,.25],[.05,.68,.3,.22],[.62,.05,.32,.2]],[[.05,.05,.6,.28],[.48,.2,.46,.34],[.05,.38,.38,.36],[.36,.5,.36,.26],[.1,.72,.55,.23],[.62,.6,.33,.34],[.05,.28,.3,.18]]];
// 칸마다 걸 효과. 인쇄 네 가지와 만든 효과 전부를 한 번씩 섞어서 돌림. 종류와 색도 무작위. 순서는 seed로 정해지므로 섞기 버튼을 누르면 모두 바뀜
let bag={seed:-1,o:[]};const PRINTS=['film','paper','spot','navy'],pickOf=(r,a)=>a[Math.floor(r()*a.length)];
function pileFx(i){if(bag.seed!==PILE.seed){const r=rnd(PILE.seed*57+3),o=[...PRINTS.map(k=>({print:k})),...Object.keys(PATS).map(k=>({kind:'px',pat:k,det:52})),...Object.keys(SETS).map(k=>({kind:'tx',set:k,det:k==='fine'?70:44})),...Object.keys(FACES).map(k=>({kind:'fc',face:k,det:60})),...Object.keys(LOOKS).map(k=>({kind:'lk',look:k,det:80}))];
    for(let n=o.length-1;n>0;n--){const m=Math.floor(r()*(n+1));[o[n],o[m]]=[o[m],o[n]]}const mix=a=>{for(let n=a.length-1;n>0;n--){const m=Math.floor(r()*(n+1));[a[n],a[m]]=[a[m],a[n]]}return a},A=mix(Object.keys(COLS).filter(k=>k!=='auto')),B=mix(Object.keys(COLS).filter(k=>k!=='cherry'&&k!=='cobalt'));let na=0,nb=0;for(const e of o){if(e.kind==='px'||e.kind==='tx')e.col=A[na++%A.length];if(e.kind==='fc')e.colF=B[nb++%B.length];if(SUBS[e.look])e[e.look]=pickOf(r,Object.keys(SUBS[e.look]))}bag={seed:PILE.seed,o}}return bag.o[i%bag.o.length]}
const ink=i=>pileFx(i).print;
// 잠깐 다른 효과의 설정으로 바꿔 그리고 되돌림. 기다리는 일(await) 없이 한 번에 끝나야 함
function asFx(e,L,f){const o=S,l=LK,a=lo,z=hi,ar=AR,q=fg;S={...S,...e,ev:0,con:115,hue:0,star:true};LK=L;PILE.in=true;try{return f()}finally{S=o;LK=l;lo=a;hi=z;AR=ar;fg=q;PILE.in=false}}
const slotPx=(s,ar,area)=>{const W=Math.sqrt(area*ar);return[Math.max(24,Math.round(s[2]*W)),Math.max(24,Math.round(s[3]*W/ar)),W]};
// 찍은 사진에 그 칸의 효과를 크게 걸어 둠. 사람이나 사물이 필요한 효과는 먼저 찾고 나서 그림
async function pileMake(s,i,ar){const q=slot(i),e=pileFx(i),[w,h,W]=slotPx(q,ar,3e6);if(e.print)return print(shotPut(s.f),q,e.print,Math.round(W),Math.round(W/ar));
  const c=mk(w,h);shotPut(s.f)(c.getContext('2d'),w,h);const me={k:'image',el:c,w,h},obj=asFx(e,LK,()=>needObj()),per=e.kind==='fc'||e.look==='xray'||e.look==='cyan';let a=null,p=null;
  if(obj&&await obHire())a=await obAsk(c,w/h,null,false,(x,A,B)=>x.drawImage(c,0,0,A,B));
  if(per&&await hire()&&hiredOk){await Promise.race([segWait,new Promise(f=>setTimeout(f,12000))]);if(hiredOk){const[A,B]=askSize(w/h,true);anx.drawImage(c,0,0,A,B);p=await ask(A,B,true)}}
  const out=mk(2,2),K=[src,OBJ,ob,mask,faces,seenOf,seenT,still];src=me;if(a?.r)obKeep(a,me,null,false);else if(obj)ob=false;mask=null;faces=[];
  try{asFx(e,{seed:s.seed,t:0},()=>{AR=w/h;if(p)learn(p,true);render(out,c,w,h,false,w*h,true)})}finally{[src,OBJ,ob,mask,faces,seenOf,seenT,still]=K}
  return{c:out,m:0}}
let pileJob=null;const pileKey=(i,ar)=>[PILE.seed,i,ar.toFixed(2)].join();
function pileReady(ar){const go=async()=>{for(let i=0;i<PILE.shots.length;i++){const s=PILE.shots[i],k=pileKey(i,ar);if(s.key===k)continue;try{const p=await pileMake(s,i,ar);if(pileKey(i,ar)!==k)return go();s.p=p}catch(e){console.warn(e);s.p??=print(shotPut(s.f),slot(i),'film',900,Math.round(900/ar))}s.key=k;PILE.key='';await new Promise(f=>setTimeout(f))}};return pileJob=(pileJob||Promise.resolve()).then(go)}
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
  x.putImageData(im,0,0);return{c,m:.078}}
const shotPut=f=>(x,w,h)=>{const k=Math.max(w/f.width,h/f.height),a=w/k,b=h/k;x.drawImage(f,(f.width-a)/2,(f.height-b)/2,a,b,0,0,w,h)};
const stick=(x,s,p,W,H)=>x.drawImage(p.c,Math.round((s[0]-p.m)*W),Math.round(s[1]*H-p.m*W),Math.round((s[2]+2*p.m)*W),Math.round(s[3]*H+2*p.m*W));
// 지금 찍을 칸의 미리보기. 카메라 화면을 칸 모양으로 잘라 그 칸의 효과를 실시간으로 검
const nextIn=mk(2,2),nextOut=mk(2,2);let nextLK={},nextK='';
function pileNext(src0,mir,n,W,H){const s=slot(n),e=pileFx(n);if(e.print)return print((c,w,h)=>place(c,src0,w,h,mir),s,e.print,W,H,.6);
  const w=Math.max(24,Math.round(s[2]*W)),h=Math.max(24,Math.round(s[3]*H)),k=PILE.seed+'|'+n;if(k!==nextK){nextK=k;nextLK={seed:newSeed(),t:0}}const x=fitC(nextIn,w,h);x.setTransform(1,0,0,1,0,0);place(x,src0,w,h,mir);
  asFx(e,nextLK,()=>{AR=w/h;render(nextOut,nextIn,w,h,false,w*h,false)});return{c:nextOut,m:0}}
function renderPile(cv,src0,sw,sh,mir,area,snap){
  const ar=sw/sh,W=Math.round(Math.sqrt(area*ar)/2)*2,H=Math.round(W/ar/2)*2,U=W/720,n=PILE.shots.length,done=!!src.pile;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.imageSmoothingEnabled=true;
  const lay=b=>{b.fillStyle='#121113';b.fillRect(0,0,W,H);PILE.shots.forEach((s,i)=>s.p&&stick(b,slot(i),s.p,W,H));if(!done&&PILE.shots.some((s,i)=>s.key!==pileKey(i,ar))&&PILE.ask!==PILE.seed+'|'+n+'|'+ar){PILE.ask=PILE.seed+'|'+n+'|'+ar;pileReady(ar)}};
  if(done)lay(x);else{const k=[W,H,PILE.seed,n,PILE.shots.at(-1)?.at].join();if(k!==PILE.key){PILE.key=k;PILE.base=PILE.base?.width===W&&PILE.base.height===H?PILE.base:mk(W,H);lay(PILE.base.getContext('2d'))}   // 이미 쌓은 사진은 한 번만 그려 둠
    x.drawImage(PILE.base,0,0);if(n<PILE.max){const s=slot(n);stick(x,s,PILE.next=pileNext(src0,mir,n,W,H),W,H)}}
  // 도면 같은 선은 칸이 있는 자리를 따라 그음. 숫자는 몇 번째인지와 찍은 시각
  const L='rgba(240,240,232,.8)',m=done?n:Math.min(PILE.max,n+1);
  for(let i=0;i<m;i++){const s=slot(i),a=s[0]*W,b=s[1]*H,w=s[2]*W,h=s[3]*H,q=rnd(PILE.seed+i*7),dark=ink(i)==='paper';x.lineWidth=1.5*U;x.strokeStyle=L;if(i%2===0)x.strokeRect(a,b,w,h);else{x.beginPath();x.moveTo(a+w,b-24*U);x.lineTo(a+w,b+h+24*U);x.stroke()}
    x.setLineDash([9*U,5*U]);x.strokeStyle='rgba(240,240,232,.42)';x.beginPath();if(i%2){x.moveTo(0,b);x.lineTo(W,b)}else{x.moveTo(a,0);x.lineTo(a,H)}x.stroke();x.setLineDash([]);
    if(i%3===1){x.strokeStyle=L;x.beginPath();x.arc(a+w,b+h*.7,Math.min(w,h)*(.8+q()*.4),-Math.PI/2,0);x.stroke()}if(dark){x.strokeStyle='rgba(24,23,24,.8)';x.strokeRect(a+w*.22,b+h*.28,w*.55,h*.5)}
    const D=PILE.shots[i]?.at||new Date;mono(x,14*U);x.textAlign='left';if(!dark){x.lineWidth=3*U;x.strokeStyle='rgba(14,14,18,.6)';x.strokeText(`${i+1}  ${two(D.getHours())}:${two(D.getMinutes())}`,a+10*U,b+h-14*U)}x.fillStyle=dark?'#201f20':'#f0f0e8';x.fillText(`${i+1}  ${two(D.getHours())}:${two(D.getMinutes())}`,a+10*U,b+h-14*U)}
  if(!done&&n<PILE.max){const s=slot(n);x.strokeStyle='#ffd98a';x.lineWidth=4*U;x.strokeRect(s[0]*W+2*U,s[1]*H+2*U,s[2]*W-4*U,s[3]*H-4*U)}
  if(snap)grain(x,W,H);return()=>''}
// 사진 한 장을 더미에 올림
function pilePush(el,w,h,mir,cropped){if(PILE.shots.length>=PILE.max)return say(`${PILE.max}장까지 쌓을 수 있어요`,2500);const k=Math.min(1,Math.sqrt(1.2e6/(w*h))),c=mk(Math.round(w*k),Math.round(h*k)),x=c.getContext('2d');if(cropped)place(x,el,c.width,c.height,mir);else x.drawImage(el,0,0,c.width,c.height);const p=cropped&&PILE.next,o=p&&mk(p.c.width,p.c.height);if(o)o.getContext('2d').drawImage(p.c,0,0);PILE.shots.push({f:c,at:new Date,seed:nextK===PILE.seed+'|'+PILE.shots.length&&nextLK.seed||newSeed(),p:o&&{c:o,m:p.m}})}
function pileSnap(){const[e,w,h]=size();if(!w)return;$('flash').classList.add('on');setTimeout(()=>$('flash').classList.remove('on'),60);pilePush(e,w,h,src.mir,true);ui()}
function pileDone(){if(!PILE.shots.length)return;const live=src.k==='live',[,w,h]=live?size():[0,...(sc=>sc>1?[1440,1080]:[1080,1440])($('scr').clientWidth/$('scr').clientHeight)];if(live){held=src;nap()}else drop();src={k:'image',pile:true,el:PILE.shots[0].f,w,h};develop()}
function pileShuffle(){let s=PILE.seed;while(slot(0).join()===(PILE.was??slot(0).join())&&s===PILE.seed||PILE.seed%21===s%21)PILE.seed=newSeed();PILE.was=slot(0).join();if(src.pile)develop();else ui()}
function pileUndo(){PILE.shots.pop();ui()}
async function pileFiles(fs){for(const f of fs){if(f.type.startsWith('video'))continue;const u=URL.createObjectURL(f),i=new Image();try{i.src=u;await i.decode();pilePush(i,i.naturalWidth,i.naturalHeight)}catch{say('이 파일은 열 수 없어요',4000)}URL.revokeObjectURL(u)}if(src.k!=='live')pileDone();else ui()}

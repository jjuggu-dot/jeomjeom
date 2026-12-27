// 사진 느낌을 살리는 효과(추적, 조각, 청사진)와 콜라주
const LOOKS={xray:{n:'추적'},cut:{n:'조각'},cyan:{n:'청사진'},pencil:{n:'색연필'}},PLAIN=['cyan','pencil'];   // PLAIN은 사람 윤곽 없이 셰이더 하나로 그리고 입자를 가장 곱게 고정한 것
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
// 사람이 있으면 큰 창이 얼굴을 먼저 봄
const seenFaces=()=>faceFix?[]:faces;
// ---------- 효과 공통 ----------
let lkT=0;
function renderLook(cv,src0,sw,sh,mir,area,snap){
  const[w,h]=grid(sw,sh,area),W=w*3,H=h*3,{im,L:raw}=sample(src0,w,h,mir),d=im.data,still=snap&&src.k!=='video'&&!faceFix,frz=still&&held&&LK.src===held,fresh=snap&&!frz||!frz&&(LK.src!==src||LK.look!==S.look);
  const now=performance.now(),dt=conv?1/30:lim((now-lkT)/1000,0,.2);lkT=now;if(!frz){LK.t+=dt;LK.src=src;LK.look=S.look}
  if(S.look==='xray')people(src0,mir,snap);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.imageSmoothingEnabled=true;x.lineJoin='miter';
  scout(d,w,h,fresh||frz);if(fresh)LK.r=rnd(LK.seed);
  const a={x,im,d,raw,w,h,W,H,U:faceFix?.42:W/720,sw,sh,snap,frz,fresh};if(S.ev||S.con!==115)tune(big);
  (SUBS[S.look]?fx:S.look==='xray'?ray:S.look==='cut'?shards:cyan)(a);if((snap||conv)&&!faceFix&&!SUBS[S.look]&&!PLAIN.includes(S.look))grain(x,W,H);return()=>''}
// ---------- 추적 ----------
// 사진은 원래 색 그대로. 큰 창 하나와 작은 상자들이 눈에 띄는 곳에 붙어 따라다니다가 순간순간 다른 곳으로 튀고, 서로 가는 선으로 이어짐
// 상자마다 하는 일이 다름: 크게 보기, 옆자리 풍경을 끌어오기, 옅은 색, 가위표, 빈 상자. 글자는 그 자리의 실제 좌표(원본 픽셀)와 색 코드
const BOXES=[[1,1],[4,3],[3,4],[3,2],[1,1],[2,1]];
function ray({x,raw,w,h,W,H,U,sw,sh,fresh,frz}){
  x.drawImage(big,0,0,W,H);let av=0;for(let i=0;i<raw.length;i+=11)av+=raw[i];av/=raw.length/11*255;const dark=LK.ink=fresh||LK.ink==null?av>.56:LK.ink?av>.5:av>.62;   // 밝은 사진에는 짙은 자줏빛 선, 어두운 사진에는 흰 선
  const line=dark?'rgba(84,14,42,.92)':'rgba(246,247,242,.94)',thin=dark?'rgba(84,14,42,.6)':'rgba(246,247,242,.62)',halo=dark?'rgba(255,250,248,.62)':'rgba(16,16,20,.62)';
  const r=LK.r,t=LK.t,slow=calm?3:1,n=Math.round(5+(S.det-30)/150*13),K=Math.min(W,H);if(fresh){LK.b=[];LK.win=[{}]}
  const go=(b,p)=>{b.pu=b.x;b.pv=b.y;b.u=b.x=p[0];b.v=b.y=p[1];b.at=t},glide=b=>{follow(b);b.x+=(b.u-b.x)*.35;b.y+=(b.v-b.y)*.35};
  if(!frz){
    const q=LK.win[0];if(q.end>t)glide(q);else{const F=seenFaces(),f=F.length&&r()<.75?F[Math.floor(r()*F.length)]:null;go(q,f?[f.x,f.y]:spot(r,[],26));[q.a,q.b]=[[4,5],[1,1],[5,4],[3,4]][Math.floor(r()*4)];q.w=f?lim(f.s*1.3,.3,.52):.32+r()*.1;q.end=t+(2+r()*2)*slow}
    while(LK.b.length<n)LK.b.push({end:t-1});LK.b.length=n;
    for(const b of LK.b){if(b.end>t){glide(b);continue}go(b,spot(r,LK.b.filter(o=>o!==b&&o.w),22));[b.a,b.b]=BOXES[Math.floor(r()*BOXES.length)];b.w=.1+r()*r()*.1;const z=r();b.type=z<.2?1:z<.42?2:z<.6?3:z<.76?4:0;b.tint=r()<.5;b.tag=r()<.68?1+Math.floor(r()*3):0;b.end=t+(.5+r()*r()*2.6)*slow}
  }
  // 넓이가 비슷하도록 비율을 나눔
  const rect=b=>{const z=b.w*K,k=Math.sqrt(b.a/b.b),a=Math.round(z*k),c=Math.round(z/k);return[Math.round(lim(b.x*W-a/2,4,W-a-4)),Math.round(lim(b.y*H-c/2,4,H-c-4)),a,c]},hop=b=>b.pu!=null&&t-b.at<.1&&!fresh;
  const zoom=([a,b,c,e],z,dx=0,dy=0)=>{const p=c/z,q=e/z;x.drawImage(big,lim(a+c/2-p/2+dx,0,W-p),lim(b+e/2-q/2+dy,0,H-q),p,q,a,b,c,e)};
  const jump=([a,b,c,e],s0)=>{for(let j=0;j<5;j++){const y=Math.round(e*j/5),k=Math.ceil(e/5),s=Math.round(noAt(j*31,s0)*c*.6);x.drawImage(big,lim(a+s,0,W-c),b+y,c,k,a,b+y,c,k)}};
  const win=rect(LK.win[0]),B=LK.b.map(rect);if(hop(LK.win[0]))jump(win,Math.round(LK.win[0].at*997));else zoom(win,1.35);
  LK.b.forEach((b,i)=>{const q=B[i];if(hop(b))jump(q,Math.round(b.at*997));else if(b.type===1)zoom(q,1.9);else if(b.type===3)zoom(q,1,(i&1?1:-1)*q[2]*.7,q[3]*.25);else if(b.type===2){x.fillStyle=b.tint?'rgba(62,128,138,.4)':'rgba(122,62,96,.42)';x.fillRect(...q)}});
  // 가까운 상자끼리 가장 가까운 모서리를 이음
  const all=[win,...B],cs=([a,b,c,e])=>[[a,b],[a+c,b],[a,b+e],[a+c,b+e]],node=[];x.lineWidth=Math.max(1,1.2*U);x.strokeStyle=thin;x.beginPath();
  for(let i=1;i<all.length;i++){const near=all.slice(0,i).map((o,j)=>[Math.hypot(o[0]+o[2]/2-all[i][0]-all[i][2]/2,o[1]+o[3]/2-all[i][1]-all[i][3]/2),j]).sort((a,b)=>a[0]-b[0]);
    for(const[,j]of near.slice(0,i%3===0?2:1)){let m=1e9,p,q;for(const a of cs(all[i]))for(const b of cs(all[j])){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<m){m=d;p=a;q=b}}if(m<4*U||m>K*.55)continue;x.moveTo(...p);x.lineTo(...q);node.push(p,q)}}x.stroke();
  x.strokeStyle=line;x.lineWidth=Math.max(1,1.5*U);LK.b.forEach((b,i)=>{const[a,c,e,f]=B[i];x.strokeRect(a+.5,c+.5,e,f);if(b.type===4){x.save();x.lineWidth=Math.max(1,U);x.strokeStyle=thin;x.beginPath();x.moveTo(a,c);x.lineTo(a+e,c+f);x.moveTo(a+e,c);x.lineTo(a,c+f);x.stroke();x.restore()}});
  x.lineWidth=Math.max(1,2*U);x.strokeRect(win[0]+.5,win[1]+.5,win[2],win[3]);
  x.lineWidth=Math.max(1,1.3*U);node.forEach(([a,b],i)=>{x.beginPath();x.arc(a,b,3.4*U,0,7);x.fillStyle=i%3?(dark?'#fbf3f2':'#17171b'):line;x.fill();x.stroke()});
  mono(x,15*U);x.lineJoin='round';const say2=(s,a,b)=>{x.textAlign='left';const l=x.measureText(s).width;a=lim(a,6,W-l-6);if(!free([a-4*U,b,l+8*U]))return;x.lineWidth=3.5*U;x.strokeStyle=halo;x.strokeText(s,a,b);x.fillStyle=dark?'#4a0c26':'#f8f8f4';x.fillText(s,a,b)},used=[],free=q=>!used.some(o=>q[0]<o[0]+o[2]&&o[0]<q[0]+q[2]&&Math.abs(q[1]-o[1])<17*U)&&used.push(q),pos=b=>`x${Math.round(b.x*sw)} y${Math.round(b.y*sh)}`;
  const q=LK.win[0];say2(hexAt(q.x,q.y),win[0]+11*U,win[1]+18*U);say2(pos(q),win[0]+win[2]-x.measureText(pos(q)).width-11*U,win[1]+win[3]-17*U);
  LK.b.forEach((b,i)=>{if(!b.tag)return;const[a,c,e,f]=B[i];say2(b.tag===1?hexAt(b.x,b.y):b.tag===2?pos(b):`${Math.round(e/W*sw)}×${Math.round(f/H*sh)}`,a+(i&1?8*U:e*.45),i%3?c+f/2:c+f+14*U)});x.lineJoin='miter'}
// ---------- 조각 ----------
// 새까만 바탕에 사물을 오려 두고, 그 위를 칸으로 나눠 칸마다 다르게 인쇄함(원래 색, 크림색 흑백, 남색). 칸 속 풍경은 제자리라 사물이 칸을 건너 그대로 이어짐. 구석에는 확대 창, 사이는 가는 선. 칸과 창은 모두 같은 정사각 모눈(짧은 변을 여섯으로 나눔)에 맞춰 2:3, 3:4, 1:1 같은 비율만 나옴
const cutC=mk(2,2),cutM=mk(2,2);
function cutout(q,W,H){if(!q.who||q.o.length<64)return null;fitC(cutM,q.w,q.h);const mx=cutM.getContext('2d'),im=mx.createImageData(q.w,q.h);let n=0;for(let i=0;i<q.o.length;i++){const a=smooth(.3,.7,q.o[i]/255)*255;im.data[i*4+3]=a;n+=a}if(n<q.o.length*255*.01)return null;mx.putImageData(im,0,0);
  const x=fitC(cutC,W,H);x.globalCompositeOperation='copy';x.drawImage(big,0,0,W,H);x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(cutM,q.dx*W,q.dy*H,W,H);x.globalCompositeOperation='source-over';return cutC}
// 모눈 한 칸을 1로 본 칸 배치. 가운데(0,0)는 사물 자리. 왼쪽 위와 오른쪽 아래, 그리고 인쇄
const CUTS=[[[-2,-3,1,1,'warm'],[1,-2,3,1,'navy'],[-1,1,2,3,'col']],[[-3,-2,0,1,'navy'],[0,-3,2,0,'warm'],[0,0,3,2,'col'],[-2,1,0,3,'warm']],[[-2,-3,2,0,'warm'],[0,0,3,3,'navy'],[-2,0,0,3,'col']],[[-3,-3,0,1,'navy'],[0,-2,3,0,'warm'],[0,0,2,3,'col']]];
function shards({x,w,h,W,H,U,raw,fresh,frz,snap}){
  const q=target(fresh,frz,snap),r=rnd(LK.seed*31+5),ok=!q.none&&q!==NONE,ax=ok?lim(q.x+q.dx,.34,.66):.5,ay=ok?lim(q.y+q.dy,.33,.62):.47;LK.c=fresh||frz||!LK.c?(frz&&LK.c||[ax,ay]):[mixN(LK.c[0],ax,.08),mixN(LK.c[1],ay,.08)];
  const[cx,cy]=LK.c,s=r()<.5?-1:1,v=r()<.5?-1:1,cut=cutout(q,W,H);x.fillStyle='#0b0b0d';x.fillRect(0,0,W,H);x.globalAlpha=cut?.13:.26;x.drawImage(big,0,0,W,H);x.globalAlpha=1;if(cut)x.drawImage(cut,0,0);
  const line='rgba(240,241,238,.82)',thin='rgba(240,241,238,.42)',lw=k=>x.lineWidth=Math.max(1,k*U),M=.035;
  // 가로로 뻗는 가는 선. 길이는 그 높이의 밝기에서 옴
  lw(1.1);x.strokeStyle=thin;x.fillStyle=line;const n=Math.round(7+r()*4),y0=cy+(v>0?-.3:.02);for(let i=0;i<n;i++){const y=(y0+i*.03)*H;if(y<H*M||y>H*(1-M))continue;const l=raw[Math.floor(lim(y/H,0,.999)*h)*w+Math.floor(lim(cx-s*.2,0,.999)*w)]/255,a=(cx-s*(.1+r()*.08))*W,b=(cx-s*(.3+l*.16+r()*.05))*W;x.beginPath();x.moveTo(a,Math.round(y));x.lineTo(b,Math.round(y));x.stroke();x.beginPath();x.arc(b,Math.round(y),2.6*U,0,7);x.fill()}
  // 제자리 칸들
  const m0=Math.min(W,H)*M,cu=(Math.min(W,H)-2*m0)/6,nx=Math.floor((W-2*m0)/cu+.01),ny=Math.floor((H-2*m0)/cu+.01),ox=(W-nx*cu)/2,oy=(H-ny*cu)/2,X=u=>Math.round(ox+u*cu),Yy=u=>Math.round(oy+u*cu),det=S.det;
  const T=CUTS[Math.floor(r()*CUTS.length)].map(([a,b,c,d,k])=>[Math.min(a*s,c*s),Math.min(b*v,d*v),Math.max(a*s,c*s),Math.max(b*v,d*v),k]).slice(0,det<50?2:9);
  const fit=(o,p,n,i)=>{const lo0=Math.min(...T.map(q=>q[i])),hi0=Math.max(...T.map(q=>q[i+2])),z=LK.g&&!fresh&&Math.abs(LK.g[i]-p)<.75?LK.g[i]:Math.round(p);return lim(z,-lo0,Math.max(-lo0,n-hi0))},gx=fit(0,(cx*W-ox)/cu,nx,0),gy=fit(0,(cy*H-oy)/cu,ny,1);LK.g=[gx,gy];
  const cells=T.map(([a,b,c,d,k])=>[Math.max(0,gx+a),Math.max(0,gy+b),Math.min(nx,gx+c),Math.min(ny,gy+d),k]),P=cells.filter(q=>q[2]-q[0]>1&&q[3]-q[1]>1).map(([a,b,c,d,k])=>[X(a),Yy(b),X(c)-X(a),Yy(d)-Yy(b),k]);
  const tone=(a,b,e,f,k)=>{x.drawImage(big,a,b,e,f,a,b,e,f);if(k==='col')return;const p=(m,c)=>{x.globalCompositeOperation=m;x.fillStyle=c;x.fillRect(a,b,e,f)};p('saturation','#808080');x.globalCompositeOperation='overlay';x.globalAlpha=k==='navy'?.75:.4;x.drawImage(x.canvas,a,b,e,f,a,b,e,f);x.globalAlpha=1;if(k==='navy'){p('multiply','#a7b9e2');p('screen','#0e1c4e')}else{p('multiply','#ecdfca');p('screen','#17120f')}x.globalCompositeOperation='source-over'};
  for(const p of P)tone(...p);
  // 칸 가장자리에서 밝기를 따라 흩어지는 짧은 획
  const st=Math.max(4,Math.round(11*U));for(const[a,b,e,f,k]of P){if(k==='warm')continue;for(let y=b+st;y<b+f-st;y+=st)for(let q=a+st;q<a+e-st;q+=st){const G=(Math.imul(Math.floor(q/st/5)*7349^Math.floor(y/st/3)*9151^LK.seed,2654435761)>>>0)/4294967296,z=(Math.imul(Math.floor(q/st)*3571^Math.floor(y/st)*5113^LK.seed,2654435761)>>>0)/4294967296,l=raw[Math.floor(y/H*h)*w+Math.floor(q/W*w)];if(G>.26||z>.72||l>150)continue;x.fillStyle=`rgba(244,245,240,${.5+l/400})`;x.fillRect(q,y,(l>70?6:2.4)*U,Math.max(1,1.8*U))}}
  lw(1.3);x.strokeStyle=line;for(const[a,b,e,f,k]of P)if(k==='col'||k==='navy')x.strokeRect(a+.5,b+.5,e,f);
  // 확대 창. 사물의 한 부분과 눈에 띄는 다른 한 곳. 네 구석 가운데 칸을 가장 덜 가리는 자리에 둠
  const Z=[],busy0=cells.map(q=>q.slice(0,4)),lap=(a,b,c,d)=>busy0.reduce((n,q)=>n+Math.max(0,Math.min(c,q[2])-Math.max(a,q[0]))*Math.max(0,Math.min(d,q[3])-Math.max(b,q[1])),0);
  if(!LK.d||fresh)LK.d=spot(rnd(LK.seed+5),[{u:cx,v:cy}],24);
  const pop=(a0,b0,tx,ty,z)=>{let o=null,l=1e9;for(const[a,b]of[[0,0],[nx-a0,0],[0,ny-b0],[nx-a0,ny-b0]]){const n=lap(a,b,a+a0,b+b0);if(n<l){l=n;o=[a,b]}}if(l>a0*b0*.5)return;busy0.push([o[0],o[1],o[0]+a0,o[1]+b0]);const a=X(o[0]),b=Yy(o[1]),e=X(o[0]+a0)-a,f=Yy(o[1]+b0)-b,sw=e/z,sh=f/z;x.drawImage(big,lim(tx*W-sw/2,0,W-sw),lim(ty*H-sh/2,0,H-sh),sw,sh,a,b,e,f);lw(1.6);x.strokeStyle=line;x.strokeRect(a+.5,b+.5,e,f);Z.push([a,b,e,f])};
  if(det>=50)pop(2,3,cx,cy,1.8);if(det>=70)pop(r()<.5?3:2,2,LK.d[0],LK.d[1],1.7);
  // 모서리 표시와 잇는 선
  const K=[P[0],P[1],P[2]].filter(Boolean).map(([a,b,e,f],i)=>[i===1===s>0?a+e:a,v>0===i<2?b:b+f]),bx=(X,Y,z)=>{x.strokeRect(X-z,Y-z,z*2,z*2);x.beginPath();x.moveTo(X-z,Y-z);x.lineTo(X+z,Y+z);x.moveTo(X+z,Y-z);x.lineTo(X-z,Y+z);x.stroke()};
  lw(1.1);x.strokeStyle=thin;x.beginPath();Z.forEach(([a,b,e,f],i)=>{const o=K[i*2%K.length];x.moveTo(a+(o[0]>a+e/2?e:0),b+(o[1]>b+f/2?f:0));x.lineTo(...o)});x.moveTo(...K[0]);x.lineTo(...K[1]);x.lineTo(...K.at(-1));x.stroke();x.strokeStyle=line;K.forEach(([a,b],i)=>bx(a,b,(i?9:13)*U));
  x.setLineDash([8*U,7*U]);x.strokeStyle='rgba(240,241,238,.6)';x.beginPath();x.arc(cx*W+s*.16*W,cy*H-v*.2*H,.2*W,s>0?-2.4:-.2,s>0?.9:3.2);x.stroke();x.setLineDash([]);}
// ---------- 청사진 ----------
// 그리는 것은 fx.js의 cyan, pencil 셰이더. 여기서는 사진의 어두운 끝과 밝은 끝을 재고, 청사진은 하얗게 남길 사물을, 색연필은 세기를 넘김
const MESS=.3;
function cyan(a){levels(a.raw,a.fresh||a.frz);const l=lo/255,lv=[l,Math.max(l+.25,hi/255)];if(S.look==='pencil')return fx({...a,cy:{...NONE,lv,K:lim((S.pen-30)/150)}});
  const last=PILE.in?null:src.blue||blueOn()||BLUE.bake?BLUE.shots.at(-1):null,r=last?a.W/a.H/(last.c.width/last.c.height):1,old={old:last?.c,sf:r>1?[r,1]:[1,1/r]};if(src.blue)return fx({...a,cy:{...NONE,...old,lv,K:0}});
  const q=target(a.fresh,a.frz,a.snap),ok=q!==NONE&&!q.none&&(q.hand||BLUE.bake||!(q.mess>MESS))?1:0;LK.on=a.snap||conv&&LK.on==null?ok:lim((LK.on||0)+(ok?.12:-.12));
  fx({...a,cy:{...q,...old,lv,K:LK.on,bare:blueOn()?.4:1,k:BLUE.bake?'plate':'cyan'}})}
// 겹쳐 찍기: 카메라에서 셔터를 누를 때마다 사물이 같은 종이에 하나씩 더해짐. shots의 c는 그때까지 겹친 판(plate), f는 찍은 사진
const BLUE={shots:[],max:8,busy:false,bake:false},isBlue=()=>S.kind==='lk'&&S.look==='cyan'&&S.mode==='photo',blueOn=()=>isBlue()&&src.k==='live'&&!PILE.in&&!faceFix,
  BLUETIP='사물을 찍으면 파란 종이에 하얗게 남아요. 다른 사물을 또 찍으면 그 위에 겹쳐져요';
async function blueAdd(f,pt,hand){const w=f.width,h=f.height;if(!await obHire()&&ob!==false)return false;const a=ob?await obAsk(f,w/h,pt,hand):null;if(ob&&!a?.r)return false;
  const c=mk(2,2),me={k:'image',el:f,w,h},K=[src,OBJ,LK,lo,hi,AR];src=me;OBJ=null;LK={seed:newSeed(),t:0};if(a)obKeep(a,me,null,hand);BLUE.bake=true;
  try{render(c,f,w,h,false,1.6e6,true)}finally{BLUE.bake=false;[src,OBJ,LK,lo,hi,AR]=K}BLUE.shots.push({c,f});return true}
async function blueSnap(){if(BLUE.busy)return;if(BLUE.shots.length>=BLUE.max)return say(`${BLUE.max}개까지 겹칠 수 있어요. 체크를 누르면 완성돼요`,3500);
  const[e,w,h]=size();if(!w)return;$('flash').classList.add('on');setTimeout(()=>$('flash').classList.remove('on'),60);const k=Math.min(1,Math.sqrt(2e6/(w*h))),c=mk(Math.round(w*k),Math.round(h*k));place(c.getContext('2d'),e,c.width,c.height,src.mir);
  const o=OBJ?.src===src&&!OBJ.none?OBJ:null;BLUE.busy=true;let ok=false;try{ok=await blueAdd(c,o&&[o.px+o.dx,o.py+o.dy],!!o?.hand)}catch(e){console.warn(e)}BLUE.busy=false;
  if(!ok)say('사물을 찾지 못했어요. 찍을 사물을 톡 누르고 다시 찍어 보세요',3500);else if(BLUE.shots.length===1)say('하나 찍혔어요. 다른 사물을 비추고 또 찍으면 겹쳐져요. 다 찍었으면 체크를 누르세요',6000);ui()}
function blueDone(){const l=BLUE.shots.at(-1);if(!l||BLUE.busy)return;if(src.k==='live'){held=src;nap()}else drop();src={k:'image',blue:true,el:l.f,w:l.c.width,h:l.c.height};develop()}
// 앨범 사진도 같은 종이에 겹침. 카메라로 찍던 중이면 그 위에, 아니면 고른 사진들로 바로 완성
async function blueFiles(fs){if(BLUE.busy)return;BLUE.busy=true;let miss=0;say('사물을 겹치고 있어요',20000);
  for(const f of fs){if(!f.type.startsWith('image')||BLUE.shots.length>=BLUE.max)continue;const u=URL.createObjectURL(f),i=new Image();
    try{i.src=u;await i.decode();const l=BLUE.shots.at(-1)?.c,[,vw,vh]=src.k==='live'?size():[],ar=l?l.width/l.height:vw?vw/vh:i.naturalWidth/i.naturalHeight,W=Math.round(Math.sqrt(1.6e6*ar)),c=mk(W,Math.round(W/ar));shotPut(i)(c.getContext('2d'),c.width,c.height);if(!await blueAdd(c,null,false))miss++}catch(e){console.warn(e);miss++}URL.revokeObjectURL(u)}
  BLUE.busy=false;say(miss?`사진 ${miss}장에서는 사물을 찾지 못했어요`:'',4000);if(src.k!=='live'&&BLUE.shots.length)blueDone();else ui()}

// ---------- 콜라주(코드 이름은 pile): 찍을 때마다 다른 칸에 다른 효과로 쌓임 ----------
const PILE={shots:[],seed:newSeed(),base:null,key:'',max:12},pileOn=()=>!PILE.in&&!!src.pile||!PILE.in&&S.mode==='pile'&&src.k==='live'&&!faceFix;
// 칸 크기는 짧은 변을 여섯으로 나눈 정사각 모눈에 맞춰 4:5, 3:4, 1:1 같은 비율로만. 앞의 다섯 장은 큼직하게, 자리는 먼저 놓인 칸을 덜 가리는 곳으로
let lot={k:''};function slot(i){const ar=PILE.ar||.75,k=PILE.seed+'|'+ar.toFixed(2);if(lot.k!==k){const r=rnd(PILE.seed*97+11),mix=a=>{for(let n=a.length-1;n>0;n--){const m=Math.floor(r()*(n+1));[a[n],a[m]]=[a[m],a[n]]}return a},H=1/ar,z=Math.min(1,H),m=z*.04,u=(z-2*m)/6,C=Math.floor((1-2*m)/u+.01),R=Math.floor((H-2*m)/u+.01),ox=(1-C*u)/2,oy=(H-R*u)/2,cov=new Float32Array(C*R),o=[];
    for(const[a,b]of[...mix([[4,5],[3,4],[4,3],[3,4],[3,3]]),...mix([[4,3],[3,4],[3,3],[4,5],[3,4],[3,2],[2,3]])]){let l=1e9,p=null;for(let y=0;y<=R-b;y++)for(let q=0;q<=C-a;q++){let n=0;for(let j=0;j<b;j++)for(let i=0;i<a;i++)n+=cov[(y+j)*C+q+i]**2;n=n/(a*b)+r()*.22;if(n<l){l=n;p=[q,y]}}if(!p)p=[0,0];for(let j=0;j<b;j++)for(let i=0;i<a;i++)if(p[1]+j<R&&p[0]+i<C)cov[(p[1]+j)*C+p[0]+i]++;o.push([ox+p[0]*u,(oy+p[1]*u)/H,a*u,b*u/H])}lot={k,o}}return lot.o[i%lot.o.length]}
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
  const c=mk(w,h);shotPut(s.f)(c.getContext('2d'),w,h);const me={k:'image',el:c,w,h},obj=asFx(e,LK,()=>needObj()),per=e.kind==='fc'||e.look==='xray'||asFx(e,LK,folk);let a=null,p=null;
  if(obj&&await obHire())a=await obAsk(c,w/h,null,false,(x,A,B)=>x.drawImage(c,0,0,A,B));
  if(per&&await hire()&&hiredOk){await Promise.race([segWait,new Promise(f=>setTimeout(f,12000))]);if(hiredOk){const[A,B]=askSize(w/h,true);anx.drawImage(c,0,0,A,B);p=await ask(A,B,true)}}
  const out=mk(2,2),K=[src,OBJ,ob,mask,faces,seenOf,seenT,still,CAST];src=me;if(a?.r)obKeep(a,me,null,false);else if(obj)ob=false;mask=null;faces=[];
  try{asFx(e,{seed:s.seed,t:0},()=>{AR=w/h;if(p)learn(p,true);render(out,c,w,h,false,w*h,true)})}finally{[src,OBJ,ob,mask,faces,seenOf,seenT,still,CAST]=K}
  return{c:out,m:0}}
let pileJob=null;const pileKey=(i,ar)=>[PILE.seed,i,ar.toFixed(2)].join();
function pileReady(ar){const go=async()=>{PILE.ar=ar;for(let i=0;i<PILE.shots.length;i++){const s=PILE.shots[i],k=pileKey(i,ar);if(s.key===k)continue;try{const p=await pileMake(s,i,ar);if(pileKey(i,ar)!==k)return go();s.p=p}catch(e){console.warn(e);s.p??=print(shotPut(s.f),slot(i),'film',900,Math.round(900/ar))}s.key=k;PILE.key='';await new Promise(f=>setTimeout(f))}};return pileJob=(pileJob||Promise.resolve()).then(go)}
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
  const ar=PILE.ar=sw/sh,W=Math.round(Math.sqrt(area*ar)/2)*2,H=Math.round(W/ar/2)*2,U=W/720,n=PILE.shots.length,done=!!src.pile;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.imageSmoothingEnabled=true;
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
function pileShuffle(){const s=slot(0).join();for(let n=0;n<20&&(n===0||slot(0).join()===s);n++)PILE.seed=newSeed();if(src.pile)develop();else ui()}
function pileUndo(){PILE.shots.pop();ui()}
async function pileFiles(fs){for(const f of fs){if(f.type.startsWith('video'))continue;const u=URL.createObjectURL(f),i=new Image();try{i.src=u;await i.decode();pilePush(i,i.naturalWidth,i.naturalHeight)}catch{say('이 파일은 열 수 없어요',4000)}URL.revokeObjectURL(u)}if(src.k!=='live')pileDone();else ui()}

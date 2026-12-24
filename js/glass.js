// 유리 효과: 무늬 유리 너머로 보는 느낌. 그래픽 칩(WebGL)으로 그려서 큰 화면도 가볍게 처리
const GLASS={frost:{n:'서리'},flower:{n:'꽃무늬'},tile:{n:'타일'},wave:{n:'물결'}};
LOOKS.glass={n:'유리'};if(!GLASS[S.glass])S.glass='frost';if(!LOOKS[S.look])S.look='xray';
// ---------- 유리 표면 ----------
// 512×512 무늬를 이어 붙여 씀. 빨강과 초록은 빛이 휘는 방향, 파랑은 표면의 밝고 어두움(가운데가 보통)
const GN=512,glassMaps={};
function glassMap(k){
  if(glassMaps[k])return glassMaps[k];const N=GN,o=new Uint8Array(N*N*4),H=new Float32Array(N*N),r=rnd(k.length*131+5),R=new Float32Array(4096);for(let i=0;i<4096;i++)R[i]=r();
  const fade=t=>t*t*(3-2*t),noise=(x,y,px,py,s)=>{const a=Math.floor(x),b=Math.floor(y),u=fade(x-a),v=fade(y-b),g=(i,j)=>R[((i%px+px)%px*73+(j%py+py)%py*179+s*911)&4095];return mixN(mixN(g(a,b),g(a+1,b),u),mixN(g(a,b+1),g(a+1,b+1),u),v)};
  const put=(i,x,y,l)=>{o[i*4]=lim(x*.5+.5)*255;o[i*4+1]=lim(y*.5+.5)*255;o[i*4+2]=lim(l*.5+.5)*255;o[i*4+3]=255};
  const ridge=(d,w)=>Math.exp(-d*d/(w*w));
  if(k==='frost')for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const u=x/N,v=y/N,w=noise(u*8,v*8,8,8,1)*1.1,a=noise(u*22+w,v*34+w,22,34,2),b=noise(u*46+w,v*62,46,62,3);H[i]=(1-Math.abs(a*2-1))*.8+a*.7+b*.42}
  else if(k==='flower')for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    // 가운데에는 네잎 메달, 네 귀퉁이에는 작은 꽃
    const u=x/N-.5,v=y/N-.5,q=Math.min(...[[.19,0],[-.19,0],[0,.19],[0,-.19]].map(([a,b])=>Math.hypot(u-a,v-b)))-.285;let h=ridge(q,.013)*1.1+ridge(q+.045,.01)*.8;
    if(q<-.055){const pe=(a,b)=>Math.max(0,1-Math.hypot(a/.115,b/.034)),A=Math.abs(u),B=Math.abs(v),petal=Math.max(pe(A-.2,B),pe(B-.2,A)),stem=Math.max(ridge(A,.009)*(B<.25?1:0),ridge(B,.009)*(A<.25?1:0)),curl=ridge(Math.hypot(A-.115,B-.115)-.055,.012)*(A+B<.3?1:0),core=Math.max(0,1-Math.hypot(u,v)/.04);
      const s=22,g=Math.floor(v*s*1.15),dx=(u*s+(g&1)*.5)%1,dy=v*s*1.15-g,peb=Math.max(0,1-Math.hypot((dx+1)%1-.5,dy-.5)*2.1);h+=Math.sqrt(petal)*1.3+stem*.45+curl*.9+core*1.3;if(petal+curl+core<.1)h+=Math.sqrt(peb)*.6}
    else if(q>.02){const a=.5-Math.abs(u),b=.5-Math.abs(v),d=Math.hypot(a,b),t=Math.atan2(b,a),c=Math.abs(Math.cos(t*4)),m=.075+.085*c;h+=d<m&&d>.03?Math.sqrt(1-d/m)*1.25*(.35+c*.65)+.25:0;h+=ridge(d,.024)*1.2;if(d>m+.01)h+=Math.sin(v*N*.42)*.1}
    H[i]=h+noise(u*30+15,v*30+15,30,30,4)*.12}
  else{const C=8,s=N/C;for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){                 // 8×8칸. 칸마다 볼록해서 그 안의 그림이 뭉쳐 보임
    const a=Math.floor(x/s),b=Math.floor(y/s),u=(x/s-a)*2-1,v=(y/s-b)*2-1,n1=R[a*37+b*101&4095]-.5,n2=R[a*59+b*17+7&4095]-.5,w=noise(x/N*40,y/N*40,40,40,5)-.5,w2=noise(x/N*34+9,y/N*34,34,34,6)-.5,e=Math.max(Math.abs(u),Math.abs(v)),edge=lim((e-.86)/.14);
    const bow=Math.pow(Math.abs(u),5)*Math.sign(u),bov=Math.pow(Math.abs(v),5)*Math.sign(v);put(i,-u*.4+n1*.24+w*.22-bow*.3,-v*.4+n2*.24+w2*.22-bov*.3,(w+w2)*.28*(1-edge)+(e>.95?-.75:edge*(v<-.8||u<-.8?.75:-.4))+n1*.12)}}
  if(k!=='tile'){let m=0;const G=(i,j)=>H[(j+N)%N*N+(i+N)%N];for(let i=0;i<N*N;i+=5)m+=Math.abs(H[i]-H[(i+1)%(N*N)]);m=m*5/(N*N)*3.4;
    for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const a=(G(x+1,y)-G(x-1,y))/2/m,b=(G(x,y+1)-G(x,y-1))/2/m;{const z=k==='flower'?1.7:1;put(i,a*z,b*z,-(a*.55+b*.85)*z)}}}
  return glassMaps[k]=o}
// ---------- 그리기 ----------
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D img,soft,map,near;uniform vec2 size,sst;uniform float T,amp,kind,seed;
const vec3 Y=vec3(.3,.59,.11);
vec3 blurAt(vec2 u){vec2 d=sst;vec3 c=texture2D(soft,u).rgb*2.;c+=texture2D(soft,u+vec2(d.x,0.)).rgb+texture2D(soft,u-vec2(d.x,0.)).rgb+texture2D(soft,u+vec2(0.,d.y)).rgb+texture2D(soft,u-vec2(0.,d.y)).rgb;c+=(texture2D(soft,u+d).rgb+texture2D(soft,u-d).rgb+texture2D(soft,u+vec2(d.x,-d.y)).rgb+texture2D(soft,u+vec2(-d.x,d.y)).rgb)*.5;return c/8.;}
void main(){vec3 c;float L=0.;
 if(kind>2.5){float x=v.x*size.x,y=v.y*size.y,w=T*3.4*sin(y/T*.17+seed)+T*2.2*sin(y/T*.075+seed*2.+x/T*.03),s=(x+w)/T,i=floor(s),f=s-i;
  if(mod(i,2.)<.5){c=texture2D(img,clamp(v+vec2((f-.5)*-.3*T/size.x,0.),.002,.998)).rgb;}
  else{vec2 u=clamp(v+vec2(amp/size.x,amp*.35/size.y),.002,.998);c=mix(blurAt(u),texture2D(img,u).rgb,.45);c=mix(vec3(dot(c,Y)),c,.6)*.82+.1;}
  L=(smoothstep(.0,.16,f)-1.)*.75+smoothstep(.84,1.,f)*.4;c*=1.+L*.55;
 }else{vec4 m=texture2D(map,(v*size+seed*37.)/T);vec2 o=(m.rg-.502)*2.*amp/size;L=(m.b-.502)*2.;float n=texture2D(near,v+o*.6).r,k;
  if(kind<.5)k=smoothstep(.45,.85,n+L*.15)*.85;else if(kind<1.5)k=smoothstep(.4,.9,n)*.55;else k=.8;
  if(kind<.5)o*=1.-k*.72;vec2 u=clamp(v+o,.002,.998);c=mix(blurAt(u),texture2D(img,u).rgb,k);float g=dot(c,Y),q=kind<.5?1.-k*.6:1.;
  c*=1.+L*(kind<.5?.2:kind<1.5?.62:.5)*q;float h=max(L,0.);c+=(kind<.5?pow(h,4.)*1.5:h*h)*(.05+g*.42)*q*(kind>1.5?.6:1.);if(kind<.5)c*=1.-pow(max(-L,0.),3.)*.5*q;}
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
let GL=null;
function glassGL(){if(GL&&!GL.g.isContextLost())return GL;const c=mk(2,2),g=c.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});if(!g)return null;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  const u={};for(const n of['img','soft','map','near','size','sst','T','amp','kind','seed'])u[n]=g.getUniformLocation(p,n);
  ['img','soft','map','near','mid'].forEach((n,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());const w=i===2?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,i===2?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(u[n])g.uniform1i(u[n],i)});
  return GL={c,g,u,p,a,map:''}}
const softA=mk(2,2),softB=mk(2,2),fitC=(c,w,h)=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h}return c.getContext('2d')};
// 배경색: 화면 둘레의 가운데값. 주인공이 가장자리에 걸쳐도 덜 흔들림
function edgeTone(){const{gw,gh,C}=LK,a=[[],[],[]];for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)if(x<gw*.08||x>gw*.92||y<gh*.08){const i=(y*gw+x)*3;for(let j=0;j<3;j++)a[j].push(C[i+j])}return a.map(v=>Uint8Array.from(v).sort()[v.length>>1])}
// 유리에 가까이 붙은 것은 또렷하게. 사람이 있으면 사람 윤곽을, 없으면 배경과 색이 다른 곳을 가깝다고 봄
function nearMap(fresh,frz,both){
  const{gw,gh,C}=LK,N=gw*gh,o=keepBuf('nr',Uint8Array,gw,gh);
  if(mask&&!faceFix&&!both)for(let y=0,i=0;y<gh;y++)for(let x=0;x<gw;x++,i++)o[i]=personAt((x+.5)/gw,(y+.5)/gh)*225;
  else{const b=edgeTone();
    for(let i=0;i<N;i++)o[i]=lim((Math.abs(C[i*3]-b[0])+Math.abs(C[i*3+1]-b[1])+Math.abs(C[i*3+2]-b[2]))/330)*255;
    if(both&&mask&&!faceFix)for(let y=0,i=0;y<gh;y++)for(let x=0;x<gw;x++,i++)o[i]=Math.max(o[i],personAt((x+.5)/gw,(y+.5)/gh)*255)}
  const s=box(o,gw,gh,2,'nb'),old=!fresh&&!frz&&LK.near?.length===N*4?LK.near:null,t=old||new Uint8Array(N*4);for(let i=0;i<N;i++){const v=old?old[i*4]+(s[i]-old[i*4])*.35:s[i];t[i*4]=v;t[i*4+3]=255}return LK.near=t}
function glass({x,W,H,U,fresh,frz}){
  const k=S.glass,G=glassGL();if(!G)return x.drawImage(big,0,0,W,H);const{c,g,u}=G,f=S.det/80;g.useProgram(G.p);if(c.width!==W||c.height!==H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
  const w=Math.max(8,Math.round(W/8)),h=Math.max(8,Math.round(H/8)),w2=w>>1,h2=h>>1,a=fitC(softA,w,h),b=fitC(softB,w2,h2);a.drawImage(sm,0,0,w,h);if(S.ev||S.con!==115)a.drawImage(big,0,0,w,h);b.drawImage(softA,0,0,w2,h2);
  const up=(i,el)=>{g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,el)};up(0,big);up(1,softB);
  if(k!=='wave'){if(G.map!==k){G.map=k;g.activeTexture(g.TEXTURE2);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,GN,GN,0,g.RGBA,g.UNSIGNED_BYTE,glassMap(k));g.generateMipmap(g.TEXTURE_2D)}
    g.activeTexture(g.TEXTURE3);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,LK.gw,LK.gh,0,g.RGBA,g.UNSIGNED_BYTE,nearMap(fresh,frz))}
  // T: 무늬 하나의 크기, amp: 빛이 휘는 정도 (모두 픽셀)
  const t=faceFix?2.2:1,T={frost:330,flower:205,tile:8*46,wave:13}[k]*U/f*t,amp={frost:40,flower:40,tile:46*.5,wave:70}[k]*U/(k==='wave'?1:Math.sqrt(f)*(k==='tile'?Math.sqrt(f):1))*t;
  g.uniform2f(u.size,W,H);g.uniform2f(u.sst,1/w2,1/h2);g.uniform1f(u.T,T);g.uniform1f(u.amp,amp);g.uniform1f(u.kind,Object.keys(GLASS).indexOf(k));g.uniform1f(u.seed,k==='tile'||k==='flower'?0:LK.seed%97/7);g.drawArrays(g.TRIANGLES,0,3);x.drawImage(c,0,0)}

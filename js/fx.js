// 유리, 글리치, 블러. 종류마다 작은 셰이더 하나씩 WebGL로 그림
const GLITCH={break:{n:'깨짐'},text:{n:'글자'},scatter:{n:'흩어짐'},scan:{n:'스캔'},tiles:{n:'바둑판'}},BLUR={dream:{n:'꿈결'},wind:{n:'바람'},flow:{n:'흐름'}};
LOOKS.glitch={n:'글리치'};LOOKS.blur={n:'블러'};if(!LOOKS[S.look])S.look='xray';
// 종류를 고를 수 있는 효과들. S.glass, S.glitch, S.blur에 고른 종류가 들어감
const SUBS={glass:GLASS,glitch:GLITCH,blur:BLUR};for(const k in SUBS)if(!SUBS[k][S[k]])S[k]=Object.keys(SUBS[k])[0];
// 사물 하나를 찾아서 거기에만 거는 종류
const ONE=['break','text','scatter','dream','wind','flow','frost'],needObj=()=>S.kind==='lk'&&!!SUBS[S.look]&&ONE.includes(S[S.look]);
// ---------- 셰이더 ----------
// C 기본 칸 크기(픽셀), U 화면 720픽셀 기준의 1픽셀, Z 무늬 배율, tk 뚝뚝 끊기며 바뀌는 시간, t 이어지는 시간, ctr 사물의 가운데, off 윤곽을 딴 뒤 사물이 움직인 만큼
const FXH=`precision highp float;varying vec2 v;uniform sampler2D img,soft,near,mid,abc;uniform vec2 size,sst,ctr,off;uniform vec3 bgc;uniform float U,Z,C,seed,tk,t,th,who;
const vec3 Y=vec3(.3,.59,.11);
float h1(vec2 p){p=fract(p*vec2(.1031,.1137)+seed*.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
vec2 k01(vec2 u){return clamp(u,.002,.998);}
vec3 I(vec2 u){return texture2D(img,k01(u)).rgb;}vec3 M(vec2 u){return texture2D(mid,k01(u)).rgb;}
vec3 B(vec2 u){u=k01(u);vec2 d=sst;return(texture2D(soft,u).rgb*2.+texture2D(soft,u+d).rgb+texture2D(soft,u-d).rgb+texture2D(soft,u+vec2(d.x,-d.y)).rgb+texture2D(soft,u+vec2(-d.x,d.y)).rgb)/6.;}
// 사물인 정도(0~1). 화면 밖은 사물이 아님
float sub(vec2 u){vec2 q=u-off;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;float n=texture2D(near,q).r;if(who<.5)n=n*.55+dot(abs(texture2D(mid,k01(u)).rgb-bgc),vec3(1.))*.35;return smoothstep(th-.09,th+.09,n);}
// 유리를 지나며 꺾인 빛. o만큼 꺾이고 r만큼 초점이 흐려지며, 많이 꺾일수록 색이 아주 조금 갈라짐(픽셀)
vec3 Rf(vec2 o,float r){vec3 s=vec3(0.);vec2 a=v+o*1.035/size,b=v+o/size,e=v+o*.965/size;for(int i=0;i<7;i++){float f=float(i),k=f*2.4;vec2 d=vec2(cos(k),sin(k))*sqrt(f/6.)*r/size;s+=vec3(I(a+d).r,I(b+d).g,I(e+d).b);}return s/7.;}
void main(){vec2 p=v*size;vec3 c;
`;
const FXS={
// 뿌연 유리. 유리에 가까운 사물은 비쳐 보이고 뒤는 멀어질수록 뿌옇게 퍼짐. 무늬를 덧칠하지 않음
frost:`
 float on=0.;for(int i=0;i<12;i++){float f=float(i)+.5,a=f*2.4;on+=sub(v+vec2(cos(a),sin(a))*sqrt(f/12.)*30.*Z/size);}on=smoothstep(.12,.95,on/12.);
 float R=mix(58.,5.,on)*Z,j=h1(floor(p/max(1.,1.3*U))+.5)*6.283;c=vec3(0.);
 for(int i=0;i<20;i++){float f=float(i)+.5,a=f*2.4+j,r=sqrt(f/20.)*R;c+=mix(M(v+vec2(cos(a),sin(a))*r/size),I(v+vec2(cos(a),sin(a))*r/size),on);}c/=20.;
 c=mix(c,vec3(dot(c,Y)),.12*(1.-on));c=mix(c,vec3(.86,.9,.94),.13*(1.-on)+.03);`,
// 꽃무늬: 가운데에서 사방으로 뻗게 깎은 별 모양 유리. 깎인 면마다 다른 쪽 풍경이 비침. 별 사이의 작은 육각 점은 맑음
flower:`
 float s=132.*Z,D=1e3;vec2 g=vec2(p.x/s,p.y/(s*.866))+vec2(.18,.3),m=vec2(0.),id=vec2(0.);
 for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){float r=floor(g.y)+float(b),sh=mod(r,2.)*.5;vec2 i=vec2(floor(g.x-sh)+float(a),r),q=(g-vec2(i.x+sh+.5,i.y+.5))*vec2(1.,.866);float l=length(q);if(l<D){D=l;m=q;id=i;}}
 float a=atan(m.y,m.x),n=16.,w=6.2832/n,k=floor(a/w),f=a/w-k-.5,side=f<0.?-1.:1.,am=(k+.5)*w,tip=.5-.17*abs(f)*2.;
 vec2 rd=vec2(cos(am),sin(am)),tg=vec2(-rd.y,rd.x),t2;float jit=h1(id*7.+k)-.5;
 if(D<tip)t2=tg*side*(.62+.3*jit)+rd*(mod(k,2.)<.5?.34:-.12);else t2=-rd*(.75+.4*jit)+tg*side*.18;
 float dt=1e3;for(int j=0;j<6;j++){float z=float(j)*1.0472+.5236;vec2 q=abs(m-vec2(cos(z),sin(z))*.5774);dt=min(dt,max(q.x*.866+q.y*.5,q.y));}
 vec2 o=t2*s*.54;vec3 nr=mix(Rf(o,2.*U),M(v+o/size),.35),fr=B(v+t2*vec2(260.,300.)*U/size),bs=B(v);
 c=nr*clamp(1.+(dot(fr,Y)-dot(bs,Y))/(dot(bs,Y)+.12)*.55,.6,1.75)+(fr-bs)*.12;c*=1.+.1*dot(t2,vec2(-.5,-.8));
 float e=min(abs(f)*w*D,min(abs(.5-abs(f))*w*D,abs(D-tip)*.8))*s;c=mix(c,max(c,B(v)*1.15),(1.-smoothstep(0.,1.6*U,e))*.35*smoothstep(.04,.12,D));
 float h=1.-smoothstep(.085,.095,dt);c=mix(c,Rf(vec2(0.),1.),h);`,
// 타일: 촘촘한 네모 유리 블록. 가운데는 맑고, 두꺼운 테두리가 옆 풍경을 끌어와 반짝임. 칸이 작아질수록 물결이 섞인 망입 유리에 가까워짐
tile:`
 float s=66.*Z,fine=1.-smoothstep(26.*U,58.*U,s);vec2 q=p/s;q+=(vec2(vn(q*1.4+2.),vn(q*1.4+7.))-.5)*mix(.035,.12,fine);vec2 i=floor(q),n=(q-i-.5)*2.,r=vec2(h1(i),h1(i+9.))-.5,an=abs(n),sg=sign(n);
 float bw=.27+.06*r.x+.05*(vn(q*2.3+4.)-.5),mx=max(an.x,an.y);vec2 d=an.x>an.y?vec2(sg.x,0.):vec2(0.,sg.y);float x=clamp((mx-1.+bw)/bw,0.,1.),mt=smoothstep(.0,.1,abs(an.x-an.y));
 vec2 o=n*s*.2+r*s*mix(1.15,1.,fine);vec3 ctr_=mix(Rf(o,1.5*U),M(v+o/size),.35+.3*fine);
 float far=x<.5?mix(-1.5,.2,x*2.):mix(.5,2.4,x*2.-1.);vec2 eo=d*s*(far+r.y*.8)+n*s*.25*(1.-abs(d));vec3 ed=mix(I(v+eo/size),M(v+eo/size),.65),bs=B(v),fr=B(v+(d*150.+r*160.)*U/size);
 float lb=dot(bs,Y),lf=dot(fr,Y);ed=ed*.55+mix(bs,fr,.5)*.45;ed*=clamp(1.+(lf-lb)*.9,.75,1.35);
 vec3 a_=M(v+(d*s*2.2+r*s)/size),b_=M(v-(d*s*2.2)/size),hi=dot(a_,Y)>dot(b_,Y)?a_:b_;hi=mix(hi,vec3(dot(hi,Y)),.35)*1.1+.05;
 float hs=h1(i+d*3.+5.),l1=exp(-pow((x-.1)/.1,2.)),l2=exp(-pow((x-.8)/.12,2.));ed=mix(ed,hi,l1*(.25+.5*hs)+l2*(.2+.35*h1(i+d*5.+1.)));ed*=1.-.22*exp(-pow((x-.42)/.13,2.))*(1.-.6*hs);
 c=mix(ctr_,ed,smoothstep(.0,.05,x)*mix(.75,1.,mt));c=mix(c,(M(v)+B(v))*.5,.05+.22*fine);`,
// 매끄러운 물결 유리
wave:`
 float T=168.*Z,w=sin(p.y/T*.62+seed)*T*.55+sin(p.y/T*.27+seed*2.)*T*.7,h=6.2832*(p.x+w)/T,k=cos(h);vec2 n=normalize(vec2(1.,(cos(p.y/T*.62+seed)*.34+cos(p.y/T*.27+seed*2.)*.19)));
 vec2 o=n*sin(h)*T*.118;c=(I(v+o/size)*2.+I(v+(o+n*1.5*Z)/size)+I(v+(o-n*1.5*Z)/size))*.25;c*=.97+.07*k;c+=B(v)*.1*smoothstep(.2,1.,k);`,
// 세로 띠: 가느다란 골이 촘촘한 유리. 뒤는 부드럽게 퍼지고, 골마다 좁게 눌린 풍경이 되풀이돼 불빛이 줄지어 보임
strip:`
 float w=21.*Z,s=p.x/w,i=floor(s),f=(s-i-.5)*2.,ox=f*w*(1.7+1.5*f*f)+(h1(vec2(i,3.))-.5)*w*.35;c=vec3(0.);float W=0.;
 for(int j=0;j<14;j++){float g=float(j)+.5,k=g*2.4,r=sqrt(g/14.);vec2 u=v+vec2(ox+cos(k)*r*w*.95,sin(k)*r*9.*Z)/size;vec3 q=M(u);float z=.3+dot(q,Y)*1.2;c+=q*z;W+=z;}c/=W;
 vec3 bs=B(v),fr=B(v+vec2(-f*150.*U,0.)/size);c+=(fr-bs)*.3;c*=1.+.075*(-f)*(1.-f*f)*2.-.13*smoothstep(.72,1.,abs(f));c+=bs*.1*exp(-pow((f+.55)/.16,2.));`,
// 사물 둘레가 사진의 색으로 깨져 나감
break:`
 float on=sub(v);c=I(v);
 for(int j=0;j<5;j++){float f=float(j);vec2 g=(j==0?vec2(4.6,2.1):j==1?vec2(2.5,1.):j==2?vec2(1.4,.5):j==3?vec2(3.2,.2):vec2(.8,.3))*C;float T=floor(tk*.5+f*.7),s=h1(vec2(floor(p.y/g.y),f*7.+T*.37));vec2 q=vec2(p.x/g.x+s,p.y/g.y),i=floor(q),m=vec2((i.x+.5-s)*g.x,(i.y+.5)*g.y)/size;
  float a=h1(i+vec2(f*17.+T*3.1,f*5.)),b=h1(i+vec2(f*9.+T*1.7,31.)),e=h1(i+vec2(3.+f,T*2.3+11.)),sg=ctr.x>m.x?1.:-1.,hx=-1.,hy=-1.,dx=0.,dy=0.;
  for(int k=0;k<7;k++){float d=float(k)*.045;if(hx<0.&&sub(vec2(m.x+sg*d,m.y))>.5){hx=m.x+sg*d;dx=d;}if(hy<0.&&sub(vec2(m.x,m.y-d*.6))>.5){hy=m.y-d*.6;dy=d;}}
  bool side=hx>=0.&&(hy<0.||dx<=dy);float D=side?dx:dy;if((hx<0.&&hy<0.)||D<.01){continue;}
  if(a>.95*exp(-D*7.5))continue;
  if(on>.5)continue;
  if(b<.36)c=side?I(vec2(hx+sg*(.012+.05*e),v.y)):I(vec2(v.x,hy-.012-.04*e));
  else if(b<.58)c=M(side?vec2(hx+sg*(.02+.16*e),m.y):vec2(m.x,hy-.02-.1*e));
  else if(b<.78)c=I(v+(side?vec2(sg*(dx+.06+.05*e),0.):vec2(0.,-dy*.6-.05-.04*e)));
  else{float l=floor((side?p.x:p.x)/(5.*U));vec2 z=ctr+(vec2(h1(vec2(l,i.y)),h1(vec2(l,i.y+3.)))-.5)*vec2(.5,.4);c=sub(z)>.5?M(z):M(vec2(h1(vec2(l,5.)),h1(vec2(l,8.))));}
  c=mix(vec3(dot(c,Y)),c,1.22);}`,
// 사물을 통째로 글자로 덮음. 배경은 사진 그대로
text:`
 vec2 g=vec2(C*.31,C*.52);float r=floor(p.y/g.y),jp=h1(vec2(r,floor(tk*.5))),sh=jp>.9?floor((h1(vec2(r,tk))-.5)*9.):0.;vec2 i=vec2(floor(p.x/g.x),r),f=vec2(fract(p.x/g.x),fract(p.y/g.y)),z=(vec2(i.x-sh,r)+.5)*g/size;
 float on=step(.5,sub(z)),n=max(sub(v),on);vec3 o=M(z);c=mix(I(v),B(v)*.24+vec3(.02,.02,.03),n);
 float l=dot(o,Y),k=clamp(floor((.2+.8*smoothstep(.03,.85,l))*52.+(h1(i+floor(tk*.5+h1(i+6.)*7.)*3.)-.5)*20.),6.,63.),a=texture2D(abc,vec2((mod(k,16.)+f.x)/16.,(floor(k/16.)+f.y)/4.)).r;
 vec3 q=o/max(max(o.r,max(o.g,o.b)),.12);c=mix(c,mix(vec3(1.,1.,.96),q,.5)*(.8+.25*smoothstep(0.,.6,l)),a*on);`,
// 사물의 한쪽 가장자리가 네모 조각이 되어 날아감. 빠져나간 자리는 옆 배경으로 메움
scatter:`
 float s=C*.62;vec2 i=floor(p/s),dir=normalize(vec2(mod(seed,2.)<1.?1.:-1.,-.38));c=I(v);float T=floor(tk*.4),me=sub((i+.5)*s/size),dep=99.;vec2 out_=v;
 for(int j=1;j<9;j++){if(dep>50.&&sub(((i+.5)+dir*float(j))*s/size)<.3){dep=float(j);out_=((i+.5)+dir*(float(j)+1.2))*s/size;}}
 if(me>.5&&dep<50.&&h1(i+T)<.95*exp(-(dep-1.)*.42)){vec3 b=M(vec2(out_.x,v.y));c=sub(vec2(out_.x,v.y))<.3?b:M(out_);c=mix(c,h1(i+31.)<.3?M((i+.5)*s/size)*(.85+.3*h1(i+2.)):c,1.);}
 float hit=0.;if(me<.5)c=mix(c,M(v+dir*C*.5/size),sub(v));
 for(int j=0;j<12;j++){float f=float(j);if(hit>.5||me>.5)continue;vec2 q=i-floor(dir*(f*1.1+1.)+.5);q.y+=floor((h1(i+f*3.)-.5)*(f*.55+1.));vec2 z=(q+.5)*s/size;if(sub(z)>.5&&sub(z+dir*s*4./size)<.5&&h1(i*1.7+vec2(f*13.,T))<.42*exp(-f*.17)){c=M(z)*(.86+.28*h1(i+9.));hit=1.;}}`,
// 가운데 한 군데만 스캐너에서 밀린 것처럼
scan:`
 float Y0=.5,H=.17,y=(v.y-Y0)/H,g=1.-smoothstep(.62,1.,abs(y));if(g<=0.){c=I(v);}else{float k=v.y*size.y/C,j=vn(vec2(k*.95,t*.7)),jj=vn(vec2(k*3.,7.));
 float yy=mix(v.y,Y0+H*(.42*sin(y*5.2+seed)+.12*y),g*.72),dx=g*((j-.5)*C*3.4+(jj-.5)*C*.35)/size.x,e=g*7.*U/size.x;vec2 u=vec2(v.x+dx,yy);c=vec3(I(u+vec2(e,0.)).r,I(u).g,I(u-vec2(e,e*.4)).b);}`,
// 네모로 오려 자리를 바꿈. 선은 없음
tiles:`
 float s=C*2.7;vec2 q=p/s,i=floor(q),f=q-i,o=vec2(0.);float T=floor(tk*.1+h1(i+3.)*5.);if(h1(i+vec2(T,1.))<.46)o=floor((vec2(h1(i+11.+T),h1(i+23.+T))-.5)*vec2(4.99,4.99)+.5);
 vec2 m=(i+o+f)*s/size;if(m.x<0.||m.x>1.)m.x=(i.x-o.x+f.x)*s/size.x;if(m.y<0.||m.y>1.)m.y=(i.y-o.y+f.y)*s/size.y;c=I(m);`,
// 사물이 부드럽게 빛남
dream:`
 float on=sub(v);vec3 s=vec3(0.),z=s;float w=0.,W=0.;for(int i=0;i<28;i++){float f=float(i)+.5,a=f*2.4,r=sqrt(f/28.);vec2 d=vec2(cos(a),sin(a))*r/size;float k=sub(v+d*C*2.1)*(1.2-r);z+=M(v+d*C*2.1)*k;W+=k;if(i<14){vec2 u=v+d*C*.75;float q=sub(u);s+=M(u)*q;w+=q;}}
 s/=max(w,.01);z/=28.;c=I(v);vec3 o=mix(c,s,.62);o=1.-(1.-o)*(1.-s*s*.22);o=mix(vec3(dot(o,Y)),o,1.1);c=mix(c,o,on);c=1.-(1.-c)*(1.-z*(1.35-1.05*on));`,
// 사물이 바람에 쓸리듯 한쪽으로 번짐
wind:`
 float on=sub(v),a=(mod(seed,2.)<1.?-.5:3.64)+(vn(p/(C*8.)+t*.12)-.5)*1.1,L=C*5.4*(.6+.8*vn(p/(C*2.4)+9.));vec2 d=vec2(cos(a),sin(a)),nn=vec2(-d.y,d.x);vec3 s=vec3(0.);float w=0.,W=0.;
 for(int i=0;i<30;i++){float f=float(i)/29.,k=1.-f*.86;vec2 u=v-(d*L*(f-.08)+nn*L*f*f*.3)/size;float q=sub(u)*k;s+=M(u)*q;w+=q;W+=k;}
 float A=smoothstep(0.,.62,w/W);s/=max(w,.01);c=I(v);c=mix(c,s,A*mix(1.,.62,on));`,
// 사물의 색이 옆으로 길게 흘러나감
flow:`
 float dr=mod(seed,2.)<1.?1.:-1.,on=sub(v),ac=0.,d0=1.;vec3 s=vec3(0.);
 float jt=h1(p+.5);for(int i=0;i<56;i++){float f=(float(i)+jt)/56.,x=f*f*.75+f*.15;vec2 u=v+vec2(dr*x,(sin(x*6.+v.y*7.+t*.5+seed)*.6+sin(v.y*15.+seed)*.25)*C*.6/size.y*smoothstep(0.,.3,x));if(u.x<0.||u.x>1.)break;float k=sub(u)*(1.-ac)*.16;if(k>.025&&d0>.99)d0=x;s+=M(u)*k;ac+=k;}
 vec3 z=s/max(ac,.001);z=mix(z,z*(.88+.3*cos(6.283*(v.y*2.2+vec3(0.,.33,.62)))),.3);float A=smoothstep(.05,.7,ac)*(1.-smoothstep(.25,.9,d0));
 float in_=sub(v-vec2(dr*C*2.2/size.x,0.));c=mix(I(v),z,A*mix(1.,(1.-in_)*.85,on));`};
const fxP={};let fxG=null;
function fxProg(G,k){if(fxG!==G){fxG=G;for(const i in fxP)delete fxP[i]}if(fxP[k])return fxP[k];const{g}=G,p=g.createProgram();
  for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FXH+FXS[k]+'\n gl_FragColor=vec4(clamp(c,0.,1.),1.);}']]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(k+' '+g.getShaderInfoLog(o));g.attachShader(p,o)}
  g.bindAttribLocation(p,G.a,'p');g.linkProgram(p);g.useProgram(p);const u={};for(const n of['img','soft','near','mid','size','sst','ctr','off','bgc','U','Z','C','seed','tk','t','th','who'])u[n]=g.getUniformLocation(p,n);
  g.uniform1i(u.img,0);g.uniform1i(u.soft,1);g.uniform1i(u.near,3);g.uniform1i(u.mid,4);if(k==='text'){g.uniform1i(g.getUniformLocation(p,'abc'),5);abcTex(g)}return fxP[k]={p,u}}
// 글자 그림표: 잉크가 적은 글자부터 16×4칸
function abcTex(g){const cs=[..." .`'-,:_;~\"!^|\\/i()<>+=*?1l[]{}rjtfcvxzsJLYunoeaCTU7IXZkhqpdbO0QmwM#&%8B$W@"],n=cs.length,W=32,H=64,c=mk(W,H*n),x=c.getContext('2d',{willReadFrequently:true}),set=(x,g,a,b)=>{x.save();x.translate(a+W/2,b+H/2);x.scale(1,1.12);x.fillText(g,0,2);x.restore()};x.font='600 50px '+FONT;x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
  const ink=cs.map((q,i)=>{set(x,q,0,i*H);const d=x.getImageData(0,i*H,W,H).data;let s=0;for(let p=3;p<d.length;p+=4)s+=d[p];return[s,q]}).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),t=mk(512,256),z=t.getContext('2d');z.fillStyle='#000';z.fillRect(0,0,512,256);z.font=x.font;z.fillStyle='#fff';z.textAlign='center';z.textBaseline='middle';for(let i=0;i<64;i++)set(z,ink[Math.round(i*(n-1)/63)],i%16*W,(i>>4)*H);
  g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)}
// ---------- 사물 하나의 윤곽 ----------
// object.js 일꾼이 화면의 한 점에 있는 사물을 땀. 처음 쓸 때 한 번 내려받고, 사진은 기기 밖으로 나가지 않음. 실시간은 1초에 서너 번만 찾고 그 사이에는 움직인 만큼(off) 윤곽을 옮김
const OP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21',OPM='https://storage.googleapis.com/mediapipe-models/interactive_segmenter/magic_touch/float32/1/magic_touch.tflite';
let ob=null,obJob=null,obMs=150,obBusy=false,obT=0,obId=0,obPen=null,obN=0,OBJ=null,recPt=null;const obWait=new Map();
function obHire(){return obJob??=new Promise(done=>{const quit=e=>{if(ob===false)return;console.warn(e);ob?.terminate();ob=false;clearTimeout(late);for(const f of obWait.values())f(null);obWait.clear();obBusy=false;done(false);obJob=Promise.resolve(false);if(src.k==='live')say('사물을 찾는 기능을 받지 못해 짐작으로 그려요',4000)},late=setTimeout(()=>quit('object timeout'),40000);
  try{if(!window.OffscreenCanvas?.prototype.transferToImageBitmap)throw'no offscreen';obPen=new OffscreenCanvas(2,2).getContext('2d');ob=new Worker('js/object.js')}catch(e){return quit(e)}
  if(src.k==='live')say('사물을 찾는 기능을 받고 있어요. 처음 한 번만 받아요',8000);ob.onerror=e=>quit(e.message);
  ob.onmessage=({data:r})=>{if(r.hi)return ob.postMessage({load:[OP,OPM]});if(r.fail)return quit(r.fail);if(r.ready){clearTimeout(late);if(src.k==='live'&&needObj())say('바꾸고 싶은 사물을 톡 누르면 그 사물로 바뀌어요',4500);return done(true)}const f=obWait.get(r.id);obWait.delete(r.id);if(r.err)console.warn(r.err);f?.(r)}})}
function obAsk(el,ar,pt,sure,put){const w=ar>1?512:Math.max(8,Math.round(512*ar)),h=ar>1?Math.max(8,Math.round(512/ar)):512;if(obPen.canvas.width!==w||obPen.canvas.height!==h){obPen.canvas.width=w;obPen.canvas.height=h}put?put(obPen,w,h):obPen.drawImage(el,0,0,w,h);
  const bm=obPen.canvas.transferToImageBitmap(),id=++obId;return new Promise(f=>{obWait.set(id,f);ob.postMessage({id,bm,w,h,pt,sure},[bm])})}
function obKeep(a,who,L,hand){if(!a)return;obMs+=(a.ms-obMs)*.3;const r=a.r;OBJ=r?{src:who,o:r.o,w:a.w,h:a.h,x:r.x,y:r.y,px:r.px,py:r.py,c:r.c,L,dx:0,dy:0,hand}:{src:who,o:new Uint8Array(4),w:2,h:2,x:.5,y:.5,none:true,L:null,dx:0,dy:0}}
// 다음에 찍어 볼 점. 저절로 고른 사물이 화면 끝으로 가면 다시 고름
const obNext=()=>{const o=OBJ;if(!o||o.src!==src||o.none)return null;const x=o.px+o.dx,y=o.py+o.dy;return x<.02||y<.02||x>.98||y>.98||!o.hand&&Math.hypot(o.x+o.dx-.5,(o.y+o.dy-.5)*.8)>.36?null:[x,y]};
function obLive(){obHire();if(!ob||obBusy||obPick)return;const now=performance.now();if(now-obT<Math.max(280,obMs*1.3))return;obBusy=true;obT=now;const who=src,L=LK.L,ar=AR,pt=obNext(),hand=!!pt&&OBJ.hand,x0=obTap;
  obHire().then(ok=>ok&&src===who&&!conv?obAsk(big,ar,pt,hand):null).then(a=>{obBusy=false;if(a&&src===who&&!conv&&x0===obTap)obKeep(a,who,L,hand&&a.r&&a.r.c>.002)})}
// 사진 한 장이나 변환할 프레임의 사물을 미리 찾음. 영상은 다섯 장마다 찾고 그 사이에는 따라감
async function prepObj(el,w,h,fresh){const still=src.k==='image';if(still&&OBJ?.src===src)return;if(!await obHire())return;if(conv&&!fresh&&OBJ?.src===src&&++obN%5)return;
  const who=src,o=OBJ,pt=o?.src===src?obNext():held&&still&&o?.src===held&&!o.none?[o.px+o.dx,o.py+o.dy]:held&&!still?recPt:null,hand=!!pt&&!!(o?.hand);
  const a=await obAsk(el,w/h,pt,hand,(x,W,H)=>place(x,el,W,H,false));if(src===who)obKeep(a,who,null,hand)}
// 화면을 톡 누르면 그 자리의 사물로 바꿈
let obTap=0,obPick=0;   // 고르는 동안에는 저절로 찾기를 멈춰서, 먼저 있던 사물이 덮어쓰지 않게 함
async function pickAt(u,v){if(!needObj()||!await obHire())return;obTap++;obPick++;const who=src,[e,w,h]=size(),live=src.k!=='image',a=await obAsk(live?big:e,w/h,[u,v],true,live?null:(x,W,H)=>place(x,e,W,H,false)).finally(()=>obPick--);
  if(src!==who)return;if(!a?.r||a.r.c<.002)return say('여기서는 사물을 찾지 못했어요',1800);obKeep(a,who,live?LK.L:null,true);if(!live)develop();else say('이 사물로 바꿨어요',1200)}
// 윤곽을 딴 장면과 지금 장면을 견줘 사물이 얼마나 움직였는지 잼
function drift(o){const{gw,gh,L}=LK;if(o.none)return;if(!o.L||o.L.length!==L.length){o.L=L;o.pt=null}if(o.L===L)return;
  if(!o.pt){o.pt=[];const all=[];for(let y=1;y<gh-1;y+=1)for(let x=1;x<gw-1;x+=1)if(o.o[Math.floor((y+.5)/gh*o.h)*o.w+Math.floor((x+.5)/gw*o.w)]>128)all.push([x,y]);const s=Math.max(1,Math.floor(all.length/160));for(let i=0;i<all.length;i+=s)o.pt.push(all[i])}
  const A=o.L,P=o.pt,bx=Math.round(o.dx*gw),by=Math.round(o.dy*gh),err=(a,b)=>{let e=0,n=0;for(const[x,y]of P){const X=x+a,Y=y+b;if(X<0||Y<0||X>=gw||Y>=gh)continue;e+=Math.abs(A[y*gw+x]-L[Y*gw+X]);n++}return n<P.length*.4?1e9:e/n};
  let m=1e9,X=bx,Y=by;for(let b=-5;b<=5;b++)for(let a=-5;a<=5;a++){const e=err(bx+a,by+b)+(Math.abs(a)+Math.abs(b))*.05;if(e<m){m=e;X=bx+a;Y=by+b}}
  const fine=(l,r)=>{const d=l+r-2*m;return d>0?lim((l-r)/(2*d),-.5,.5):0};o.dx=(X+fine(err(X-1,Y),err(X+1,Y)))/gw;o.dy=(Y+fine(err(X,Y-1),err(X,Y+1)))/gh}
// 일꾼을 못 쓸 때와 효과 타일 그림: 배경과 색이 다른 곳을 사물로 짐작함
function guess(fresh,frz){const{gw,gh}=LK,b=edgeTone(),n=nearMap(fresh,frz);let q=0,cx=0,cy=0,s=0;for(let i=0;i<gw*gh;i++)q+=n[i*4];const th=lim(q/(gw*gh*255)*.95,.13,.5);for(let y=0,i=0;y<gh;y++)for(let x=0;x<gw;x++,i++){const v=Math.max(0,n[i*4]/255-th);cx+=x/gw*v;cy+=y/gh*v;s+=v}
  return{o:n,w:gw,h:gh,who:0,th,x:s?cx/s:.5,y:s?cy/s:.5,dx:0,dy:0,bg:b.map(v=>v/255)}}
const NONE={o:new Uint8Array(4),w:2,h:2,who:1,th:.5,x:.5,y:.5,dx:0,dy:0};
function target(fresh,frz,snap){if(!needObj())return NONE;if(faceFix||ob===false)return guess(fresh,frz);if(!snap&&!conv)obLive();if(OBJ?.src!==src)return NONE;if(src.k!=='image')drift(OBJ);return{...OBJ,who:1,th:.5}}
function fx({x,W,H,U,fresh,frz,snap}){
  const k=S[S.look],G=glassGL();if(!G)return x.drawImage(big,0,0,W,H);const{c,g}=G,{p,u}=fxProg(G,k);g.useProgram(p);if(c.width!==W||c.height!==H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
  const w=Math.round(W/3),h=Math.round(H/3),w2=Math.max(4,Math.round(W/16)),h2=Math.max(4,Math.round(H/16)),m=fitC(softC,w,h),a=fitC(softA,w2*2,h2*2),b=fitC(softB,w2,h2);m.drawImage(big,0,0,w,h);a.drawImage(softC,0,0,w2*2,h2*2);b.drawImage(softA,0,0,w2,h2);
  const up=(i,el)=>{g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,el)};up(0,big);up(1,softB);up(4,softC);
  const q=target(fresh,frz,snap),F=q.who?g.LUMINANCE:g.RGBA;g.activeTexture(g.TEXTURE3);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,F,q.w,q.h,0,F,g.UNSIGNED_BYTE,q.o);
  const f=S.det/80,t=LK.t%600;g.uniform2f(u.size,W,H);g.uniform2f(u.sst,1/w2,1/h2);g.uniform2f(u.ctr,q.x+q.dx,q.y+q.dy);g.uniform2f(u.off,q.dx,q.dy);g.uniform3f(u.bgc,...(q.bg||[0,0,0]));g.uniform1f(u.U,U);g.uniform1f(u.Z,(faceFix?W/720*2.6:U)/f);g.uniform1f(u.C,46*U/f);g.uniform1f(u.seed,LK.seed%97);g.uniform1f(u.tk,calm?0:Math.floor(t*4));g.uniform1f(u.t,calm?0:t);g.uniform1f(u.th,q.th);g.uniform1f(u.who,q.who);
  g.drawArrays(g.TRIANGLES,0,3);x.drawImage(c,0,0)}
const softC=mk(2,2);

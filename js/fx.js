// 블러, 글리치, 청사진. 종류마다 작은 셰이더 하나씩 WebGL로 그림
const GLITCH={text:{n:'글자'},drip:{n:'흘러내림'},tiles:{n:'바둑판'},trail:{n:'잔상'}},BLUR={dream:{n:'꿈결'},frost:{n:'서리'},flower:{n:'꽃무늬'},strip:{n:'세로 띠'}};
LOOKS.glitch={n:'글리치'};LOOKS.blur={n:'블러'};if(S.look==='glass'){S.look='blur';S.blur=S.glass}if(S.look==='trail'){S.look='glitch';S.glitch='trail'}if(S.glitch==='scan')S.glitch='drip';if(!LOOKS[S.look])S.look='xray';   // 예전에 유리를 쓰던 사람은 블러로, 잔상은 글리치로
// 종류를 고를 수 있는 효과들. S.glitch, S.blur에 고른 종류가 들어감
const SUBS={glitch:GLITCH,blur:BLUR};for(const k in SUBS)if(!SUBS[k][S[k]])S[k]=Object.keys(SUBS[k])[0];
// 사물 하나를 찾아서 거기에만 거는 것: 조각, 글리치의 글자와 잔상
const ONE=['text','trail'],isTrail=()=>S.kind==='lk'&&S.look==='glitch'&&S.glitch==='trail',TRAILTIP='사물 하나를 가까이 찍을 때 잘 어울려요. 화면에서 사물을 톡 누르면 그 사물로 바뀌어요',needObj=()=>!src.blue&&S.kind==='lk'&&(S.look==='cut'||S.look==='cyan'||!!SUBS[S.look]&&ONE.includes(S[S.look]));
// ---------- 셰이더 ----------
// C 기본 칸 크기(픽셀), U 화면 720픽셀 기준의 1픽셀, Z 무늬 배율, tk 뚝뚝 끊기며 바뀌는 시간, t 이어지는 시간, ctr 사물의 가운데, off 윤곽을 딴 뒤 사물이 움직인 만큼
const FXH=`precision highp float;varying vec2 v;uniform sampler2D img,soft,near,mid,abc,sheet;uniform vec2 size,sst,ctr,off,lv,sf;uniform vec3 bgc;uniform float U,Z,C,seed,tk,t,th,who,K,bare;
const vec3 Y=vec3(.3,.59,.11);
float h1(vec2 p){p=fract(p*vec2(.1031,.1137)+seed*.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
vec2 k01(vec2 u){return clamp(u,.002,.998);}
vec3 I(vec2 u){return texture2D(img,k01(u)).rgb;}vec3 M(vec2 u){return texture2D(mid,k01(u)).rgb;}
vec3 B(vec2 u){u=k01(u);vec2 d=sst;return(texture2D(soft,u).rgb*2.+texture2D(soft,u+d).rgb+texture2D(soft,u-d).rgb+texture2D(soft,u+vec2(d.x,-d.y)).rgb+texture2D(soft,u+vec2(-d.x,d.y)).rgb)/6.;}
// 사물인 정도(0~1). 화면 밖은 사물이 아님. 화면 끝에 걸친 사물은 윤곽이 움직여도 끝까지 이어지게 함
float sub(vec2 u){vec2 q=clamp(u-off,.002,.998);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;float n=texture2D(near,q).r;if(who<.5)n=n*.55+dot(abs(texture2D(mid,k01(u)).rgb-bgc),vec3(1.))*.35;return smoothstep(th-.09,th+.09,n);}
// 유리를 지나며 꺾인 빛. o만큼 꺾이고 r만큼 초점이 흐려지며, 많이 꺾일수록 색이 아주 조금 갈라짐(픽셀)
vec3 Rf(vec2 o,float r){vec3 s=vec3(0.);vec2 a=v+o*1.035/size,b=v+o/size,e=v+o*.965/size;for(int i=0;i<7;i++){float f=float(i),k=f*2.4;vec2 d=vec2(cos(k),sin(k))*sqrt(f/6.)*r/size;s+=vec3(I(a+d).r,I(b+d).g,I(e+d).b);}return s/7.;}
void main(){vec2 p=v*size;vec3 c;
`;
// 청사진의 사물 한 겹
const LAYER=`
 float tm=t,f=1.1*U;vec3 q=I(v)*.4+(I(v+vec2(f,0.)/size)+I(v-vec2(f,0.)/size)+I(v+vec2(0.,f)/size)+I(v-vec2(0.,f)/size))*.15;
 float l=pow(dot(pow(q,vec3(2.2)),vec3(.24,.6,.16)),1./2.2),s=clamp((l-lv.x)/(lv.y-lv.x),0.,1.),dt=dot(I(v)-M(v),Y);s=clamp(s+dt*.9,0.,1.);
 vec2 sv=(v-.5)*sf+.5;vec2 old=sv.x<0.||sv.y<0.||sv.x>1.||sv.y>1.?vec2(0.):texture2D(sheet,sv).rg;
 float m=0.,near=0.,cv=old.g;if(K>0.){float lift=mix(1.2,5.,smoothstep(.35,.75,vn(p/(120.*U)+seed)));for(int i=0;i<8;i++){float a=float(i)*2.4,r=sqrt((float(i)+.5)/8.);vec2 d=vec2(cos(a),sin(a))*r*U/size;m+=sub(v+d*lift);near+=sub(v+d*40.);}m/=8.;near/=8.;}
 float t=max(old.r,.05*vn(p/(260.*U)+7.)+.05*near*K);
 // 겹친 자리는 둘 다 비쳐 보이고, 새로 놓인 사물 둘레는 살짝 눌려 앞뒤가 보임
 t*=1.-.3*old.g*near*(1.-m)*K;float inn=clamp(.5+.52*pow(s,.75)+dt*.8,0.,1.);t=mix(t,mix(inn,inn*.7+old.r*.3,old.g),m*K);t=max(t,s*bare*(1.-K)*(1.-old.g));cv=max(cv,m*K);`;
const FXS={
// 잔상: 까만 바탕에 사물만 남김. 사물은 얇은 가로줄로 나뉘고 줄마다 작은 벽돌로 끊겨 윤곽이 들쭉날쭉함. 뒤로는 사물을 비스듬히 가른 선의 색이 화면 끝까지 길게 늘어남
// d 늘어나는 방향, n 그와 직각, b 선 위의 자리. 벽돌은 가운데의 색을 거의 그대로 쓰고 가장자리로 갈수록 틈이 짙고 줄이 더 어긋남
trail:`
 float sg=h1(vec2(7.,3.))>.5?1.:-1.;vec2 d=normalize(vec2(.8*sg,.6)),n=vec2(-d.y,d.x),o=ctr*size,e=p-o;float a=dot(e,d),b=dot(e,n),fw=smoothstep(-40.*U,40.*U,a);
 vec3 s=vec3(0.);float al=0.;for(int i=0;i<5;i++){float f=float(i)-2.;vec2 z=(o+n*(b+f*1.7*U)+d*(mix(-70.,55.,fw)+(vn(vec2(b/(26.*U),3.))-.5)*90.)*U)/size;float k=sub(z);s+=mix(I(z),M(z),.35)*k;al+=k;}
 s/=max(al,.01);al=smoothstep(.15,.8,al/5.);float silk=.72+.5*vn(vec2(b/(11.*U),9.))+.28*pow(vn(vec2(b/(30.*U),2.)),3.);s=mix(vec3(dot(s,Y)),s,1.08)*silk*mix(.62,.95,fw)*(1.-.25*smoothstep(.2,1.1,abs(a)/size.y));
 c=mix(vec3(.022,.021,.026),s,al);
 float rh=11.*Z,r=floor(p.y/rh),cy=(r+.5)*rh,in_=0.;for(int i=0;i<8;i++){float z=float(i)*.785;in_+=sub(v+vec2(cos(z),sin(z))*34.*Z/size);}in_/=8.;float ed=1.-smoothstep(.45,1.,in_);
 float sh=(h1(vec2(r,4.))-.5)*(7.+30.*ed)*Z,bw=(12.+16.*h1(vec2(r,8.)))*Z,x=p.x+h1(vec2(r,2.))*bw+sh,i=floor(x/bw),cx=(i+.5)*bw-h1(vec2(r,2.))*bw-sh;
 float on=step(.5,sub(vec2(cx,cy)/size)),j=h1(vec2(i,r));vec2 u=vec2(mix(cx,p.x,.4)+sh*.5+(j-.5)*9.*Z,mix(cy,p.y,.6))/size;vec3 q=mix(I(u),M(u),.25);q*=.9+.2*h1(vec2(i,r+50.));q=1.-(1.-q)*(1.-step(.9,j)*.2);
 float g=abs(fract(p.y/rh)-.5)*2.,gap=smoothstep(1.-2.6*U/rh,1.,g);q*=1.-gap*mix(.3,.78,ed);c=mix(c,q,on);`,
// 청사진: 시아노타입이 만들어지는 순서를 그대로 계산함. 파란 종이에 찾은 사물만 하얗게 남고 배경은 사라짐. 먼저 찍은 사물(sheet)이 있으면 그 위에 겹쳐짐
// 종이 위에 놓인 사물은 햇빛을 가리므로 그 자리가 종이색으로 하얗게 비고, 가리지 않은 둘레는 짙게 파래짐(포토그램). 얇은 곳은 빛이 새어 사물 속 명암이 옅은 파랑으로 남음. 뒤집는 것이 아니라 밝은 곳은 그대로 밝음
// t 빛을 가린 정도, cv 사물이 놓인 정도, m 지금 사물, K 사물을 찾았는지, bare 사물이 없을 때 장면을 얼마나 보일지, sf 겹친 종이의 비율을 맞추는 배율
// plate는 겹쳐 찍을 때 t와 cv만 담아 두는 판. cyan은 그것을 종이에 인화함. 입자(gr)는 사진 위에 얹지 않고 네거티브의 은 알갱이로 넣어서, 중간 밝기에서 가장 잘 보임
// 1 네거티브(t가 클수록 짙음) 2 햇빛. 네거티브가 옅은 곳으로 빛이 많이 지나감 3 빛을 받은 만큼 철염이 프러시안 블루로 바뀌고, 많이 바뀔수록 더디게 바뀜
// 4 물에 씻으면 빛을 못 받은 곳은 종이색으로 남음 5 염료는 빨강을 가장 많이, 파랑을 가장 적게 삼키므로 옅으면 하늘빛, 짙으면 남색. lv는 사진의 어두운 끝과 밝은 끝
plate:LAYER+` c=vec3(t,cv,0.);`,
cyan:LAYER+`
 float gz=max(.92,1.4*Z),fr=floor(tm*12.);vec2 go=vec2(fr*17.3,fr*9.1),gp=mat2(.8,.6,-.6,.8)*p;float gr=(vn(gp/gz+go)-.5)+(vn(gp.yx/(gz*2.3)+go.yx+40.)-.5)*.75+(h1(floor(p/max(1.,.8*U))+go)-.5)*.3;
 float neg=.02+t*1.5+gr*(.1+.72*t*(1.15-t)),sun=3.4*pow(10.,-neg),coat=1.+(vn(p/(210.*U))-.5)*.16,blue=1.-exp(-sun*coat);
 c=pow(pow(vec3(.957,.945,.902),vec3(2.2))*pow(vec3(10.),-blue*vec3(2.25,1.5,.84)),vec3(1./2.2));`,
// 색연필: 파스텔 가루로 그린 그림. 질감 그림을 얹지 않고, 알갱이마다 조금 다른 자리의 색을 떠 와서 형태 자체가 가루로 그려지게 함. lv는 사진의 어두운 끝과 밝은 끝
pencil:`
 // 1 색을 떠 올 자리를 알갱이마다 조금씩 흩음. 그래서 경계가 가루처럼 풀림
 float gz=max(1.,1.5*Z),fr=floor(t*6.);vec2 go=vec2(fr*13.7,fr*7.9),gp=mat2(.8,.6,-.6,.8)*p/gz,gi=floor(gp);float n1=h1(gi+go),n2=h1(gi+go+31.),n3=vn(gp*.55+go);
 float puff=smoothstep(.3,.8,vn(p/(150.*U)+seed));vec2 j=vec2(cos(n1*6.283),sin(n1*6.283))*sqrt(n2)*mix(2.5,13.,puff)*Z*(.7+.7*K),u=(p+j)/size;
 // 2 둘레를 여섯 갈래로 나눠 가장 고른 쪽의 색을 씀. 자잘한 질감은 사라지고 큰 형태만 남음
 vec3 q=vec3(0.);float W=0.;for(int k=0;k<6;k++){vec3 m=vec3(0.);float s2=0.;for(int i=0;i<5;i++){float f=float(i),a=(float(k)+(mod(f,3.)-1.)*.3)*1.0472,r=(1.+f)*(2.6+1.8*K)*Z;vec3 e=I(u+vec2(cos(a),sin(a))*r/size);m+=e;s2+=dot(e*e,vec3(1.));}
  m/=5.;s2=max(s2/5.-dot(m,m),0.);float w=1./(1e-4+s2*s2*90.+s2*.05);q+=m*w;W+=w;}q/=W;q=mix(q,M(u),.18+.3*puff);
 // 3 밝기를 파스텔 폭으로 올림. 어두운 곳도 까매지지 않음
 float l=dot(q,Y),dt=dot(I(v+j*.35/size)-M(v),Y),k=clamp((l-lv.x)/(lv.y-lv.x),0.,1.);vec3 q0=clamp(q+dt*.8,0.,1.);k=clamp(pow(k,1.4)*.92+clamp(dt,-.3,.16)*1.6,0.,1.);float mx=max(q.r,max(q.g,q.b)),mn=min(q.r,min(q.g,q.b)),sat=(mx-mn)/(mx+.06),cs=smoothstep(.1,.62,sat)*smoothstep(.03,.16,mx);
 // 4 색이 없는 곳은 그늘 하늘색 → 라일락 → 분홍 → 크림색. 색이 있는 곳은 그 색을 맑게
 float wash=vn(p/(330.*U)+seed*.7+9.);vec3 a0=mix(vec3(.43,.57,.87),vec3(.55,.53,.85),wash),a1=mix(vec3(.68,.78,.95),vec3(.86,.74,.92),wash),a2=mix(vec3(.80,.91,.98),vec3(.99,.86,.88),wash),a3=vec3(1.,.975,.92);
 vec3 air=k<.35?mix(a0,a1,k/.35):k<.72?mix(a1,a2,(k-.35)/.37):mix(a2,a3,(k-.72)/.28);
 vec3 hu=(q-mn)/max(mx-mn,.001);hu.b=max(hu.b,hu.g*.62*(1.-hu.r));hu.g=max(hu.g,hu.r*.2);vec3 viv=mix(vec3(.36,.40,.62),vec3(1.),hu);viv=mix(viv,vec3(1.,.97,.9),.12+.5*k*k);viv=mix(viv,a0,.42*(1.-smoothstep(0.,.4,k)));
 c=mix(air,viv,cs*.88);
 // K는 세기(조절바). 약하면 사진의 원래 색이 남고, 세면 파스텔 그림이 됨
 q0=mix(vec3(dot(q0,Y)),q0,1.12);q0=mix(vec3(.17,.18,.3),vec3(1.,.985,.95),pow(q0,vec3(.88)));c=mix(q0,c,mix(.12,1.,K));
 // 5 가루. 밝은 색 가루가 그늘진 쪽에 드문드문 얹히고, 종이 결을 따라 짙고 옅어짐
 float sp=step(1.-.2*(1.-k*.6)*mix(.35,1.,puff),n2)*step(.35,n3);c=mix(c,vec3(1.,.985,.95),sp*(.28+.4*n1)*mix(.45,1.,K));c*=1.+(n1-.5)*.085+(n3-.5)*.07;
 c=1.-(1.-c)*(1.-pow(B(v),vec3(2.5))*.2*K);`,
// 뿌연 유리. 화면 전체가 고르게 뿌옇게 퍼짐. 불빛은 조금 더 크게 번지고, 형태는 알아보일 만큼만 흐림. 무늬를 덧칠하지 않음
frost:`
 float R=27.*Z,j=(h1(floor(p/max(1.,1.3*U))+.5)-.5)*2.6,W=0.;c=vec3(0.);
 for(int i=0;i<24;i++){float f=float(i)+.5,a=f*2.4+j,r=sqrt(f/24.)*R;vec3 q=M(v+vec2(cos(a),sin(a))*r/size);float w=(.35+max(dot(q,Y),0.)*1.1)*(1.25-r/R);c+=q*w;W+=w;}c/=W;
 c=mix(c,B(v),.22);c=mix(c,vec3(dot(c,Y)),.08);c=mix(c,vec3(.86,.9,.94),.12);`,
// 유리 무늬는 또렷하면 그래픽 티가 남. 초점은 뒤 풍경에 맞은 것이라 무늬 경계를 여러 점의 평균으로 풀고(j 반복), 자리마다 세기(vis)를 다르게 해서 보였다 사라졌다 하게 함
// 꽃무늬: 가운데에서 사방으로 뻗게 깎은 별 모양 유리. 깎인 면마다 다른 쪽 풍경이 비침. 별 사이의 작은 육각 점은 맑음
flower:`
 float s=132.*Z,vis=.45+.55*smoothstep(.25,.75,vn(p/(s*1.7)+4.)),sf=1.5+s*.03;c=vec3(0.);vec3 bs=B(v);
 for(int t_=0;t_<6;t_++){float z0=float(t_),za=z0*2.4;vec2 pp=p+vec2(cos(za),sin(za))*sqrt(z0/5.)*sf*1.35,vv=pp/size;vec2 g=vec2(pp.x/s,pp.y/(s*.866))+vec2(.18,.3);g+=(vec2(vn(g*.8+1.),vn(g*.8+6.))-.5)*.12;float D=1e3;vec2 m=vec2(0.),id=vec2(0.);
  for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){float r=floor(g.y)+float(b),sh=mod(r,2.)*.5;vec2 i=vec2(floor(g.x-sh)+float(a),r),q=(g-vec2(i.x+sh+.5,i.y+.5))*vec2(1.,.866);float l=length(q);if(l<D){D=l;m=q;id=i;}}
  float a=atan(m.y,m.x),w=6.2832/16.,k=floor(a/w),f=a/w-k-.5,am=(k+.5)*w,tip=.5-.34*abs(f),side=smoothstep(-.12,.12,f)*2.-1.;vec2 rd=vec2(cos(am),sin(am)),tg=vec2(-rd.y,rd.x);float jit=h1(id*7.+k)-.5;
  vec2 t2=mix(tg*side*(.55+.5*jit)+rd*(mod(k,2.)<.5?.3:-.1),-rd*(.7+.5*jit)+tg*side*.15,smoothstep(-.03,.03,D-tip));t2*=smoothstep(0.,.13,D)*(.85+.3*D);
  float dt=1e3;for(int j=0;j<6;j++){float z=float(j)*1.0472+.5236;dt=min(dt,length(m-vec2(cos(z),sin(z))*.5774));}t2*=smoothstep(.06,.13,dt);
  vec2 o=t2*s*.41;vec3 q=mix(I(vv+o/size),M(vv+o/size),.6),fr=B(v+t2*vec2(230.,270.)*U/size);q*=clamp(1.+(dot(fr,Y)-dot(bs,Y))/(dot(bs,Y)+.2)*.36*vis,.76,1.35);q*=1.+.04*vis*dot(t2,vec2(-.5,-.8));c+=q;}
 c/=6.;c=mix(c,I(v)*.45+M(v)*.55,.16+.3*(1.-vis));`,
// 세로 띠: 가느다란 골이 촘촘한 유리. 뒤는 부드럽게 퍼지고, 골마다 좁게 눌린 풍경이 되풀이돼 불빛이 줄지어 보임
strip:`
 float w=21.*Z,vis=.3+.7*smoothstep(.25,.75,vn(p/vec2(w*9.,w*26.)+3.)),W=0.;c=vec3(0.);vec3 bs=B(v);
 for(int j=0;j<12;j++){float g=float(j)+.5,k=g*2.4,r=sqrt(g/12.),x=p.x+(fract(g*.618)-.5)*(w*.62+1.5*U);x+=(vn(vec2(x/(w*3.3),p.y/(w*60.))+1.)-.5)*w*1.1;float s=x/w,i=floor(s),f=(s-i-.5)*2.;f=sin(f*1.5708)*.75+f*.25;
  float ox=f*w*(1.1+.8*f*f)*(.8+.4*h1(vec2(i,8.)))+(h1(vec2(i,3.))-.5)*w*.5;vec2 u=v+vec2(ox+cos(k)*r*w*.7,sin(k)*r*6.*Z)/size;vec3 q=M(u);q+=(B(v+vec2(-f*130.*U,0.)/size)-bs)*.2*vis;q*=1.-.05*vis*f;float z=.3+max(dot(q,Y),0.)*1.2;c+=q*z;W+=z;}
 c/=W;c=mix(c,M(v)*.8+bs*.2,.15+.25*(1.-vis));`,
// 사물을 통째로 글자로 덮음. 글자는 그 자리의 사물 색, 글자 사이는 같은 색을 어둡게 해서 무엇인지 알아보이게 함. 배경은 사진 그대로
text:`
 vec2 g=vec2(C*.31,C*.52);float r=floor(p.y/g.y),jp=h1(vec2(r,floor(tk*.5))),sh=jp>.9?floor((h1(vec2(r,tk))-.5)*9.):0.;vec2 i=vec2(floor(p.x/g.x),r),f=vec2(fract(p.x/g.x),fract(p.y/g.y)),z=(vec2(i.x-sh,r)+.5)*g/size;
 float on=step(.5,sub(z)),n=max(sub(v),on);vec3 o=M(z);vec3 y=mix(M(v),B(v),.25);c=mix(I(v),mix(vec3(dot(y,Y)),y,1.15)*.5,n);
 float l=dot(o,Y),k=clamp(floor((.2+.8*smoothstep(.03,.85,l))*52.+(h1(i+floor(tk*.5+h1(i+6.)*7.)*3.)-.5)*20.),6.,63.),a=texture2D(abc,vec2((mod(k,16.)+f.x)/16.,(floor(k/16.)+f.y)/4.)).r;
 vec3 q=mix(vec3(l),o,1.3);q=q*(1.22+.25*(1.-l))+.05+.13*(1.-smoothstep(0.,.35,l));c=mix(c,q,a*on);`,
// 흘러내림: 위쪽은 사진 그대로 두고, 자리마다 다른 높이에서 그 줄의 색이 아래로 길게 녹아내림
drip:`
 float x0=v.x*size.x/(C*1.),n=vn(vec2(x0*1.3,seed)),m=vn(vec2(x0*3.7,seed+5.)),Y0=.34+.22*n+.05*sin(t*.8+n*6.),L=.10+.42*m,s=(v.y-Y0)/L;vec2 u=v;float hold=0.;
 if(s>0.){float w=1.-exp(-s*1.1);hold=smoothstep(0.,.25,s)*(1.-smoothstep(1.2,2.2,s));u.y=mix(v.y,Y0+L*.10*s,hold);u.x+=hold*(vn(vec2(p.x/(7.*U),2.))-.5)*5.*U/size.x;}
 c=I(u);vec3 r=vec3(I(u+vec2(0.,3.*U/size.y)).r,c.g,I(u-vec2(0.,3.*U/size.y)).b);c=mix(c,r,hold);`,
// 네모로 오려 자리를 바꿈. 선은 없음
tiles:`
 float s=C*2.7;vec2 q=p/s,i=floor(q),f=q-i,o=vec2(0.);float T=floor(tk*.1+h1(i+3.)*5.);if(h1(i+vec2(T,1.))<.46)o=floor((vec2(h1(i+11.+T),h1(i+23.+T))-.5)*vec2(4.99,4.99)+.5);
 vec2 m=(i+o+f)*s/size;if(m.x<0.||m.x>1.)m.x=(i.x-o.x+f.x)*s/size.x;if(m.y<0.||m.y>1.)m.y=(i.y-o.y+f.y)*s/size.y;c=I(m);`,
// 사물이 부드럽게 빛남
dream:`
 vec3 s=vec3(0.),z=s;float W=0.;for(int i=0;i<24;i++){float f=float(i)+.5,a=f*2.4,r=sqrt(f/24.);vec2 d=vec2(cos(a),sin(a))*r/size;vec3 q=M(v+d*C*1.9);float k=smoothstep(.22,.9,dot(q,Y))*(1.2-r);z+=q*k;if(i<12)s+=M(v+d*C*.75);}
 s/=12.;z/=24.;c=mix(I(v),s,.62);c=1.-(1.-c)*(1.-s*s*.2);c=1.-(1.-c)*(1.-z*.72);c=mix(vec3(dot(c,Y)),c,1.1);`,
};
const fxP={};let fxG=null;
function fxProg(G,k){if(fxG!==G){fxG=G;for(const i in fxP)delete fxP[i]}if(fxP[k])return fxP[k];const{g}=G,p=g.createProgram();
  for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FXH+FXS[k]+'\n gl_FragColor=vec4(clamp(c,0.,1.),1.);}']]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(k+' '+g.getShaderInfoLog(o));g.attachShader(p,o)}
  g.bindAttribLocation(p,G.a,'p');g.linkProgram(p);g.useProgram(p);const u={};for(const n of['img','soft','near','mid','size','sst','ctr','off','bgc','U','Z','C','seed','tk','t','th','who','lv','K','sf','bare'])u[n]=g.getUniformLocation(p,n);
  g.uniform1i(u.img,0);g.uniform1i(u.soft,1);g.uniform1i(u.near,3);g.uniform1i(u.mid,4);g.uniform1i(g.getUniformLocation(p,'sheet'),2);if(k==='text'){g.uniform1i(g.getUniformLocation(p,'abc'),5);abcTex(g)}return fxP[k]={p,u}}
// 글자 그림표: 잉크가 적은 글자부터 16×4칸
function abcTex(g){const cs=[..." .`'-,:_;~\"!^|\\/i()<>+=*?1l[]{}rjtfcvxzsJLYunoeaCTU7IXZkhqpdbO0QmwM#&%8B$W@"],n=cs.length,W=32,H=64,c=mk(W,H*n),x=c.getContext('2d',{willReadFrequently:true}),set=(x,g,a,b)=>{x.save();x.translate(a+W/2,b+H/2);x.scale(1,1.12);x.fillText(g,0,2);x.restore()};x.font='600 50px '+FONT;x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
  const ink=cs.map((q,i)=>{set(x,q,0,i*H);const d=x.getImageData(0,i*H,W,H).data;let s=0;for(let p=3;p<d.length;p+=4)s+=d[p];return[s,q]}).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),t=mk(512,256),z=t.getContext('2d');z.fillStyle='#000';z.fillRect(0,0,512,256);z.font=x.font;z.fillStyle='#fff';z.textAlign='center';z.textBaseline='middle';for(let i=0;i<64;i++)set(z,ink[Math.round(i*(n-1)/63)],i%16*W,(i>>4)*H);
  g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)}
// ---------- 사물 하나의 윤곽 ----------
// object.js 일꾼이 화면의 한 점에 있는 사물을 땀. 처음 쓸 때 한 번 내려받고, 사진은 기기 밖으로 나가지 않음. 실시간은 1초에 서너 번만 찾고 그 사이에는 움직인 만큼(off) 윤곽을 옮김
const OP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21',OPM='https://storage.googleapis.com/mediapipe-models/interactive_segmenter/magic_touch/float32/1/magic_touch.tflite';
let ob=null,obJob=null,obMs=150,obBusy=false,obT=0,obId=0,obPen=null,obN=0,OBJ=null,recPt=null;const obWait=new Map();
function obHire(){return obJob??=new Promise(done=>{const quit=e=>{if(ob===false)return;console.warn(e);ob?.terminate();ob=false;clearTimeout(late);for(const f of obWait.values())f(null);obWait.clear();obBusy=false;done(false);obJob=Promise.resolve(false);if(src.k==='live')say('사물을 찾는 기능을 받지 못해 짐작으로 그려요',4000)},late=setTimeout(()=>quit('object timeout'),40000);
  try{if(!window.OffscreenCanvas?.prototype.transferToImageBitmap)throw'no offscreen';obPen=new OffscreenCanvas(2,2).getContext('2d');ob=new Worker('js/object.js'+VER)}catch(e){return quit(e)}
  if(src.k==='live')say('사물을 찾는 기능을 받고 있어요. 처음 한 번만 받아요',8000);ob.onerror=e=>quit(e.message);
  ob.onmessage=({data:r})=>{if(r.hi)return ob.postMessage({load:[OP,OPM]});if(r.fail)return quit(r.fail);if(r.ready){clearTimeout(late);if(src.k==='live'&&needObj())say(isTrail()?TRAILTIP:blueOn()?BLUETIP:'바꾸고 싶은 사물을 톡 누르면 그 사물로 바뀌어요',4500);return done(true)}const f=obWait.get(r.id);obWait.delete(r.id);if(r.err)console.warn(r.err);f?.(r)}})}
function obAsk(el,ar,pt,sure,put){const w=ar>1?512:Math.max(8,Math.round(512*ar)),h=ar>1?Math.max(8,Math.round(512/ar)):512;if(obPen.canvas.width!==w||obPen.canvas.height!==h){obPen.canvas.width=w;obPen.canvas.height=h}put?put(obPen,w,h):obPen.drawImage(el,0,0,w,h);
  const bm=obPen.canvas.transferToImageBitmap(),id=++obId;return new Promise(f=>{obWait.set(id,f);ob.postMessage({id,bm,w,h,pt,sure},[bm])})}
// 윤곽이 얼마나 흐릿한지. 야경처럼 사물 하나로 묶이지 않는 장면은 애매한 칸이 많음
function blurry(o){let a=0,b=0;for(let i=0;i<o.length;i+=3){if(o[i]>128)a++;if(o[i]>50&&o[i]<205)b++}return b/Math.max(1,a)}
function obKeep(a,who,L,hand){if(!a)return;obMs+=(a.ms-obMs)*.3;const r=a.r;const mess=r?blurry(r.o):0;OBJ=r?{src:who,mess,o:r.o,w:a.w,h:a.h,x:r.x,y:r.y,px:r.px,py:r.py,c:r.c,L,dx:0,dy:0,hand}:{src:who,o:new Uint8Array(4),w:2,h:2,x:.5,y:.5,none:true,L:null,dx:0,dy:0}}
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
async function pickAt(u,v){if(pileOn()||BLUE.busy||!needObj()||!await obHire())return;obTap++;obPick++;const who=src,[e,w,h]=size(),live=src.k!=='image',a=await obAsk(live?big:e,w/h,[u,v],true,live?null:(x,W,H)=>place(x,e,W,H,false)).finally(()=>obPick--);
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
function target(fresh,frz,snap){if(!needObj())return NONE;if(faceFix||ob===false)return guess(fresh,frz);if(!snap&&!conv)obLive();if(OBJ?.src!==src||OBJ.none&&isTrail())return isTrail()?guess(fresh,frz):NONE;if(src.k!=='image')drift(OBJ);return{...OBJ,who:1,th:.5}}
function fx({x,W,H,U,fresh,frz,snap,cy}){
  const k=cy?.k||(SUBS[S.look]?S[S.look]:S.look),G=glassGL();if(!G)return x.drawImage(big,0,0,W,H);const{c,g}=G,{p,u}=fxProg(G,k);g.useProgram(p);if(c.width!==W||c.height!==H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
  const w=Math.round(W/3),h=Math.round(H/3),w2=Math.max(4,Math.round(W/16)),h2=Math.max(4,Math.round(H/16)),m=fitC(softC,w,h),a=fitC(softA,w2*2,h2*2),b=fitC(softB,w2,h2);m.drawImage(big,0,0,w,h);a.drawImage(softC,0,0,w2*2,h2*2);b.drawImage(softA,0,0,w2,h2);
  const up=(i,el)=>{g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,el)};up(0,big);up(1,softB);up(4,softC);if(cy){const o=cy.old||blank;if(G.old!==o){G.old=o;up(2,o)}}   // 겹쳐 둔 종이는 바뀔 때만 올림
  const q=cy||target(fresh,frz,snap),F=q.who?g.LUMINANCE:g.RGBA;g.activeTexture(g.TEXTURE3);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,F,q.w,q.h,0,F,g.UNSIGNED_BYTE,q.o);
  const f=(PLAIN.includes(S.look)?PAR.det[2]:S.det)/80,t=LK.t%600;g.uniform2f(u.size,W,H);g.uniform2f(u.sst,1/w2,1/h2);g.uniform2f(u.ctr,q.x+q.dx,q.y+q.dy);g.uniform2f(u.off,q.dx,q.dy);g.uniform3f(u.bgc,...(q.bg||[0,0,0]));g.uniform1f(u.U,U);g.uniform1f(u.Z,(faceFix?W/720*2.6:U)/f);g.uniform1f(u.C,46*U/f);g.uniform1f(u.seed,LK.seed%97);g.uniform1f(u.tk,calm?0:Math.floor(t*4));g.uniform1f(u.t,calm?0:t);g.uniform1f(u.th,q.th);g.uniform1f(u.who,q.on??q.who);g.uniform2f(u.lv,...(q.lv||[0,1]));g.uniform1f(u.K,q.K||0);g.uniform2f(u.sf,...(q.sf||[1,1]));g.uniform1f(u.bare,q.bare||0);
  g.drawArrays(g.TRIANGLES,0,3);x.drawImage(c,0,0)}
const softC=mk(2,2),blank=mk(2,2);blank.getContext('2d').fillRect(0,0,2,2);

// 글리치와 블러 효과. 종류마다 작은 셰이더 하나씩, 유리 효과와 같은 WebGL 화면을 함께 씀
const GLITCH={break:{n:'깨짐'},text:{n:'글자'},scatter:{n:'흩어짐'},scan:{n:'스캔'},strip:{n:'세로 띠'},tiles:{n:'바둑판'}},BLUR={dream:{n:'꿈결'},wind:{n:'바람'},spin:{n:'회전'},flow:{n:'흐름'},water:{n:'물속'},ink:{n:'잉크'}},CYAN={print:{n:'표본'},over:{n:'겹침'},wash:{n:'번짐'},sun:{n:'햇살'},brush:{n:'붓결'},mirror:{n:'물그림자'}};
LOOKS.glitch={n:'글리치'};LOOKS.blur={n:'블러'};
// 종류를 고를 수 있는 효과들. S.cyan, S.glass, S.glitch, S.blur에 고른 종류가 들어감
const SUBS={cyan:CYAN,glass:GLASS,glitch:GLITCH,blur:BLUR};for(const k in SUBS)if(!SUBS[k][S[k]])S[k]=Object.keys(SUBS[k])[0];
// ---------- 셰이더 ----------
// C 기본 칸 크기(픽셀), U 화면 720픽셀 기준의 1픽셀, tk 뚝뚝 끊기며 바뀌는 시간, t 이어지는 시간, ctr 주인공의 가운데
// sub(u): 주인공인 정도. 사람이 있으면 사람 윤곽, 없으면 배경색과 다른 정도
const FXH=`precision highp float;varying vec2 v;uniform sampler2D img,soft,near,mid,abc;uniform vec2 size,sst,ctr;uniform vec3 bgc;uniform float U,C,seed,tk,t,th,who;
const vec3 Y=vec3(.3,.59,.11);
float h1(vec2 p){p=fract(p*vec2(.1031,.1137)+seed*.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
vec2 k01(vec2 u){return clamp(u,.002,.998);}
vec3 I(vec2 u){return texture2D(img,k01(u)).rgb;}vec3 M(vec2 u){return texture2D(mid,k01(u)).rgb;}
vec3 B(vec2 u){u=k01(u);vec2 d=sst;return(texture2D(soft,u).rgb*2.+texture2D(soft,u+d).rgb+texture2D(soft,u-d).rgb+texture2D(soft,u+vec2(d.x,-d.y)).rgb+texture2D(soft,u+vec2(-d.x,d.y)).rgb)/6.;}
float raw(vec2 u){u=k01(u);float n=texture2D(near,u).r;if(who>.5)return n;return n*.55+dot(abs(texture2D(mid,u).rgb-bgc),vec3(1.))*.35;}
vec3 cy(float z){z=clamp(z,0.,1.);return z<.3?mix(vec3(.065,.15,.36),vec3(.13,.29,.57),z/.3):z<.65?mix(vec3(.13,.29,.57),vec3(.47,.63,.81),(z-.3)/.35):mix(vec3(.47,.63,.81),vec3(.95,.945,.91),(z-.65)/.35);}
float sub(vec2 u){return smoothstep(th-.09,th+.09,raw(u));}
void main(){vec2 p=v*size;vec3 c;
`;
const FXS={
text:`
 vec2 g=vec2(C*.2,C*.335);float r=floor(p.y/g.y),jp=h1(vec2(r,floor(tk*.5))),sh=jp>.86?floor((h1(vec2(r,tk))-.5)*11.):0.;vec2 i=vec2(floor(p.x/g.x),r),f=vec2(fract(p.x/g.x),fract(p.y/g.y)),z=(vec2(i.x-sh,r)+.5)*g/size;
 float on=(z.x<0.||z.x>1.)?0.:step(.5,sub(z))*step(.04,texture2D(near,k01(z)).r),hole=step(.27+.1*h1(i+2.),vn(vec2(i.x*.09,r*.17)+floor(tk*.34)*3.7));on*=hole;
 vec3 b=I(v);float m=on*step(abs(sh),.5);c=mix(b*.9,mix(B(v),vec3(dot(B(v),Y)),.4)*.3,max(m,on*.85));
 float l=dot(M(z),Y),k=clamp(floor((.12+.88*smoothstep(.02,.92,l))*52.+(h1(i+floor(tk*.5+h1(i+6.)*7.)*3.)-.5)*22.),1.,63.),a=texture2D(abc,vec2((mod(k,16.)+f.x)/16.,(floor(k/16.)+f.y)/4.)).r;
 c=mix(c,vec3(.95,.95,.91)*(.72+.28*l)+M(z)*.1,a*on);
 vec2 e=min(p,size-p);float q=step(e.x,14.*U)*step(4.*U,e.x)*step(mod(p.y,26.*U),1.8*U)*step(v.y,.34)*step(.5,v.x)+step(e.y,14.*U)*step(4.*U,e.y)*step(mod(p.x,26.*U),1.8*U)*(step(v.x,.32)*step(v.y,.5)+step(.68,v.x)*step(.5,v.y));c=mix(c,vec3(.93),min(q,1.)*.75);`,
break:`
 float r=floor(p.y/(C*1.15)),o=h1(vec2(r,3.)),w=C*(1.5+floor(h1(vec2(r,8.))*3.)*.8);vec2 id=vec2(floor(p.x/w+o),r),cc=vec2((id.x+.5-o)*w,(r+.5)*C*1.15)/size;
 float k=max(max(sub(cc),sub(cc+vec2(w*1.3/size.x,0.))),max(sub(cc-vec2(w*1.3/size.x,0.)),max(sub(cc+vec2(0.,C*1.2/size.y)),sub(cc-vec2(0.,C*1.2/size.y)))));
 vec3 bg=B(cc);if(h1(id+20.)>.5){float l=floor(p.y/(2.6*U));bg=M(cc+vec2((h1(vec2(l,id.x))-.5)*.3,(h1(vec2(l,id.x+7.))-.5)*.25));}
 bg*=.8+.4*h1(id+5.);bg=mix(vec3(.11,.11,.14),bg,.3+.6*k*step(.25,h1(id+41.)));
 c=mix(bg,I(v),sub(v));
 for(int j=0;j<3;j++){float f=float(j);vec2 g=j==0?vec2(C*3.6,C*2.1):j==1?vec2(C*1.9,C*.72):vec2(C*.95,C*.34);float s=h1(vec2(floor(p.y/g.y),f+tk*.37));vec2 q=vec2(p.x/g.x+s,p.y/g.y),i=floor(q);
  float a=h1(i+vec2(f*17.+tk*3.1,f*5.)),b=h1(i+vec2(f*9.+tk*1.7,31.));vec2 m=vec2((i.x+.5-s)*g.x,(i.y+.5)*g.y)/size;float d=(b<.5?-1.:1.)*(1.1+a)*g.x/size.x,e=max(sub(m+vec2(d,0.)),sub(m+vec2(d*.5,0.)));
  if(a<(j==0?.3:.36)&&e>.5&&sub(m)<.75){vec2 z=vec2(v.x+d,m.y);
   if(b<.22||b>.72){float l=floor(p.x/(3.2*U));c=M(vec2((l+.5)*3.2*U/size.x+d+(h1(vec2(l,i.y))-.5)*.12,m.y+(h1(vec2(l,i.y+3.))-.5)*.1))*(.75+.5*h1(vec2(l,2.)));}
   else if(b<.5)c=M(m+vec2(d,0.))*(.85+.35*a)+vec3(.05,0.,.07);else c=I(vec2(v.x+d,v.y));}}`,
scatter:`
 float n=sub(v),s=C*.62;c=mix(mix(B(v),M(v),.35)*.8,I(v),n);vec2 i=floor(p/s),dir=normalize(vec2(mod(seed,2.)<1.?1.:-1.,-.42));float me=sub((i+.5)*s/size),hit=0.;
 for(int j=0;j<9;j++){float f=float(j);if(hit>.5)continue;vec2 q=i-floor(dir*f*1.15+.5);q.y+=floor((h1(i+f*3.)-.5)*f*.5);vec2 z=(q+.5)*s/size;float a=h1(i*1.7+vec2(f*13.,floor(tk*.5+h1(i)*4.)));
  if(sub(z)>.5&&sub(z+dir*s*2.6/size)<.5&&a<.8*exp(-f*.23)){c=M(z)*(.78+.5*h1(i+9.))+.06*h1(i+4.);hit=1.;}}
 vec2 e=fract(p/s);if(hit>.5)c*=.94+.1*step(.06,min(e.x,e.y));`,
scan:`
 float y=v.y*size.y/(C*1.),g=smoothstep(.42,.62,vn(vec2(y*.17+floor(tk*.25)*.0+t*.35,1.))),j=vn(vec2(y*1.1,t*.8)),jj=vn(vec2(y*4.3,7.));
 float yy=v.y+g*C*1.1/size.y*sin(y*1.55+seed),dx=g*((j-.5)*C*2.4+(jj-.5)*C*.5)/size.x+(jj-.5)*C*.05/size.x;
 float hold=step(.72,vn(vec2(floor(y*.45),4.+tk*.1)))*g;yy=mix(yy,(floor(y*.45)+.5)/.45*C/size.y+sin(y*6.)*C*.04/size.y,hold);
 float e=(g*7.+.8)*U/size.x;vec2 u=vec2(v.x+dx,yy);c=vec3(I(u+vec2(e,0.)).r,I(u).g,I(u-vec2(e,e*.4)).b);c*=1.-.05*step(.5,fract(p.y/(3.*U)));c=(c-.5)*1.08+.51;`,
strip:`
 float w=C*1.25,s=p.x/w,i=floor(s),f=s-i,a=C*(1.5+1.6*h1(vec2(i,2.)))*(1.+.18*sin(t*1.3+i));vec2 u=vec2((i+.5+(f-.5)*1.5)*w,p.y+a*(f*f-.35));c=I(u/size);
 c*=.74+.3*smoothstep(0.,.3,f);c+=.07*smoothstep(.9,1.,f)*(.4+dot(c,Y));`,
tiles:`
 float s=C*1.5;vec2 q=p/s,i=floor(q),f=q-i,z=(i+.5)*s/size;float a=h1(i+vec2(floor(tk*.12+h1(i+3.)*5.),1.)),n=sub(z);vec2 o=vec2(0.);
 float k=who>.5?.2+.4*(1.-n):.5;if(a<k)o=floor((vec2(h1(i+11.),h1(i+23.))-.5)*vec2(6.99,4.99)+.5);
 vec2 m=(i+o+f)*s/size;if(m.x<0.||m.x>1.)m.x=(i.x-o.x+f.x)*s/size.x;if(m.y<0.||m.y>1.)m.y=(i.y-o.y+f.y)*s/size.y;c=I(m);
 if(a>.86&&n>.3&&who<.5)c=mix(bgc,B(vec2(z.x,.06)),.5)*(.95+.1*h1(floor(p/(2.*U))));
 vec2 e=min(f,1.-f)*s+(vec2(vn(p/(C*.6)),vn(p.yx/(C*.6)))-.5)*1.6*U;float l=min(e.x,e.y);c=mix(c,vec3(dot(c,Y)),.12)*.97+vec3(.03,.024,.012);c*=.86+.14*smoothstep(0.,7.*U,l);c=mix(vec3(.95,.93,.88),c,smoothstep(1.1*U,2.3*U,l));`,
dream:`
 vec2 d=(v-ctr)*vec2(size.x/size.y,1.);float k=smoothstep(.08,.5,length(d)+(vn(p/(C*5.)+t*.1)-.5)*.16),R=C*(.12+.75*k);vec3 s=vec3(0.);
 for(int i=0;i<16;i++){float f=float(i)+.5,a=f*2.4,r=sqrt(f/16.)*R;s+=M(v+vec2(cos(a)*1.3,sin(a)*.8)*r/size);}s/=16.;c=mix(mix(I(v),s,.35),s,smoothstep(0.,.35,k));c=mix(c,B(v),k*.45);
 vec3 b=B(v)*.6+B(v+vec2(0.,C/size.y))*.2+B(v-vec2(0.,C/size.y))*.2;c=1.-(1.-c)*(1.-b*b*.62);float g=dot(c,Y);c=mix(vec3(g),c,1.12);
 c=c*.86+vec3(.085,.085,.14)*(1.-g);c+=vec3(.1,.035,-.03)*smoothstep(.45,.95,g);c=mix(c,vec3(.62,.72,.9)*(.35+g*.75),.2*smoothstep(.35,0.,v.y+(vn(p/(C*6.))-.5)*.3));`,
wind:`
 float n=sub(v),a=(mod(seed,2.)<1.?-.75:-2.4)+(vn(p/(C*7.)+t*.12)-.5)*1.5,L=C*6.2*(.35+vn(p/(C*3.5)+9.))*(1.-n*(who>.5?.6:.15));vec2 d=vec2(cos(a),sin(a))/size,nn=vec2(-d.y*size.y/size.x,d.x*size.x/size.y);vec3 s=vec3(0.),m=s;float w=0.;
 for(int i=0;i<22;i++){float f=float(i)/21.,k=pow(max(1.-f,0.),.7);vec3 q=M(v+d*L*(f-.12)+nn*L*f*f*.32);s+=q*k;w+=k;m=max(m,q*(1.-f*.75));}
 s/=w;c=mix(s,max(s,m),.42);c=mix(c,I(v),who>.5?.05+.3*n:.06+.08*n);float g=dot(c,Y);c=mix(vec3(g),c,1.18);c=mix(c,c*c*(3.-2.*c),.35);`,
spin:`
 vec2 q=p-ctr*size;float r=length(q)/size.x,A=.62*smoothstep(who>.5?.16:.06,.42,r)*(.55+.9*vn(vec2(atan(q.y,q.x)*2.2,t*.3)));vec3 s=vec3(0.),m=s;float w=0.;
 for(int i=0;i<24;i++){float f=float(i)/23.,a=A*(f-.15),k=1.-f*.8,cs=cos(a),sn=sin(a);vec2 u=(ctr*size+vec2(q.x*cs-q.y*sn,q.x*sn+q.y*cs)*(1.+.08*f*A))/size;vec3 z=M(u);s+=z*k;w+=k;m=max(m,z*(1.-f*.6));}
 s/=w;c=mix(s,max(s,m),.4);c=mix(c,I(v),1.-smoothstep(0.,.3,A)*.85);c=mix(c*c*(1.6-.6*c),c,.35+.65*sub(v));`,
flow:`
 float dr=mod(seed,2.)<1.?1.:-1.,n=sub(v),y=0.,ac=0.,d0=1.;vec3 s=vec3(0.);
 for(int i=0;i<36;i++){float f=(float(i)+.5)/36.,x=f*f*.8+f*.12;vec2 u=v+vec2(dr*x,0.);u.y+=(sin(x*7.+v.y*9.+t*.5)*.5+sin(v.y*23.)*.3)*C*.55/size.y*smoothstep(0.,.35,x);if(u.x<0.||u.x>1.)break;float k=sub(u)*(1.-ac)*.24;if(k>.02&&d0>.99)d0=x;s+=M(u)*k;ac+=k;}
 vec3 z=s/max(ac,.001);float g=dot(z,Y);z=mix(z,z*(.85+.4*cos(6.283*(v.y*3.+vn(vec2(v.y*9.,2.))*.6+vec3(0.,.33,.62)))),.3)+.07;z*=.93+.14*vn(vec2(v.y*size.y/(3.*U),1.));
 float a=smoothstep(.1,.75,ac)*(1.-smoothstep(.1,.85,d0));vec3 b=mix(I(v),B(v),.6*(1.-n));float in_=sub(v-vec2(dr*C*1.4/size.x,0.));c=mix(b,z,a*mix(1.,(1.-in_)*.8,n));`,
water:`
 vec2 q=p/(C*2.6);vec2 w=vec2(vn(q*.7+t*.12),vn(q*.7+5.-t*.1));float z=smoothstep(.3,.7,vn(q*.33+3.)),e=.06;q+=w*2.2;
 #define HH(x) (vn(x)+.45*vn((x)*vec2(1.6,3.2)+4.)+.22*z*sin(vn((x)*.9+8.)*17.))
 float h=HH(q);vec2 g=vec2(HH(q+vec2(e,0.))-h,HH(q+vec2(0.,e))-h)/e;vec2 u=v+g*C*(.2+.26*z)/size;c=mix(B(u),I(u),.45+.4*z);
 float l=dot(g,vec2(-.5,-.8));c*=1.+clamp(l,-1.,1.)*.13;float y=dot(c,Y);c+=pow(clamp(l*.5,0.,1.),4.)*(.1+y*.4);c=mix(c,vec3(.72,.8,.93)*(.45+.6*y),.2);`,
ink:`
 float y=p.y/C,g=smoothstep(.35,.75,vn(vec2(y*.28+t*.1,2.))),dx=((vn(vec2(y*.55,5.+t*.15))-.5)*2.6*g+(vn(vec2(floor(p.y/(5.*U)),6.))-.5)*.16*g)*C,L=C*(.12+2.2*g*vn(vec2(p.x/(C*4.),y*.3)));float s=0.,w=0.;vec2 o=vec2(dx,0.);
 for(int i=0;i<18;i++){float f=float(i)/17.,k=1.-f*.75;vec2 u=(p+o+vec2((f-.15)*L*(vn(vec2(y*.2,9.))<.5?-1.:1.),0.))/size;float l=dot(M(u),Y);s+=sub(u)*(.2+.95*pow(max(1.-l,0.),1.35))*k;w+=k;}
 s/=w;vec2 u=(p+o)/size;float l=dot(I(u),Y),b=dot(M(u),Y);s+=(b-l)*1.1*sub(u)*(1.-g*.7);s+=(1.-sub(v))*.05*(1.-dot(B(v),Y));s=clamp(s*1.12,0.,1.);s+=step(.9975,h1(floor(p/(2.2*U))))*.35*sub(v+vec2(.03,.02));
 c=s<.45?mix(vec3(.925,.9,.935),vec3(.74,.56,.72),s/.45):mix(vec3(.74,.56,.72),vec3(.17,.12,.18),min(1.,(s-.45)/.5));`};
// 청사진의 종류. 표본은 looks.js의 cyan이 그리고 나머지는 여기서. 사람은 네거티브로 뒤집지 않음
Object.assign(FXS,{
over:`
 float l=dot(M(v),Y),z=l*.5+.1+(vn(p/(C*2.))-.5)*.07,sd=mod(seed,2.)<1.?1.:-1.;
 for(int j=0;j<3;j++){float f=float(j);vec2 o=j==0?vec2(.2*sd,-.03):j==1?vec2(-.17*sd,.1):vec2(0.);float k=j==1?1.25:j==0?.95:1.;vec2 u=(v-ctr-o)*k+ctr;float s=(u.x<0.||u.x>1.||u.y<0.||u.y>1.)?0.:sub(u),q=raw(k01(u)),e=s*(1.-s)*4.,b=dot(M(u),Y);
  z=j==1?mix(z,z*.5+.03,s*.8):j==0?mix(z,z*.5+.36,s*.8):mix(z,.12+b*.82,s*.72);z+=e*.26;}
 float st=abs(v.y-.56-.01*sin(v.x*5.+seed))*size.y;z=mix(z,.92,step(st,1.1*U)*step(.35,fract(p.x/(13.*U)))*.75);z-=smoothstep(.96,1.,max(v.x,1.-v.x))*.12;c=cy(z);`,
wash:`
 float sd=mod(seed,2.)<1.?1.:-1.,n1=vn(p/(C*3.2)),n2=vn(p/(C*1.1)+4.),n3=vn(p/(C*.35)+9.),fb=n1*.55+n2*.3+n3*.15;vec2 wv=(vec2(n2,vn(p/(C*.9)+17.))-.5)*C*.55/size*(who>.5?.35:1.);
 float s=0.,b=0.;for(int i=0;i<10;i++){float f=float(i)+.5,a=f*2.4;vec2 u=v+wv+vec2(cos(a),sin(a))*sqrt(f/10.)*C*.42/size*(.3+n1);s+=sub(u);b+=dot(M(u),Y);}s/=10.;b/=10.;b=mix(b,dot(M(v+wv*.4),Y),.6);
 float w=smoothstep(.5,.62,(v.x*sd+(sd<0.?1.:0.))*.62+v.y*.3+(fb-.5)*1.15-.08),z=.06+.34*smoothstep(.35,.75,fb)+s*(.1+.86*b*b+.1*b)*(.8+.4*n2);
 float back=.97-(1.-b)*s*.95*smoothstep(.2,.6,n2*.6+s*.4)-(1.-s)*.1*n3;z=mix(z,back,w);z+=.13*(4.*w*(1.-w));c=cy(z);`,
sun:`
 float g=dot(I(v),Y),b=dot(B(v),Y),tx=(vn(p/(7.*U))-.5)*.16+(vn(p/(C*1.4))-.5)*.2,z=smoothstep(.22,.9,g*.8+b*.2+tx*.7);c=mix(vec3(.03,.33,.7),vec3(.12,.52,.9),min(1.,z*2.2+tx+.15));c=mix(c,vec3(.95,.975,1.),smoothstep(.38,.95,z));
 vec2 S=(who>.5?vec2(ctr.x>.5?.13:.87,.13):vec2(.36+.3*h1(vec2(3.,seed)),.17+.12*h1(vec2(5.,seed))))*size,d=(p-S)/(U*720.);float r=length(d),a=atan(d.y,d.x);
 float ray=exp(-abs(d.y)*230.)*exp(-abs(d.x)*7.)+.7*exp(-abs(d.x*.8+d.y*.6)*260.)*exp(-r*6.)+.6*exp(-abs(d.x*.5-d.y*.87)*260.)*exp(-r*7.)+.35*exp(-abs(d.x*.94+d.y*.34)*300.)*exp(-r*8.),core=exp(-r*r*330.)*1.3+exp(-r*8.)*.55;
 vec3 hue=.6+.4*cos(6.283*(r*3.+a*.5+vec3(0.,.33,.67)));c+=core*vec3(1.,.96,.86)+ray*mix(vec3(1.),hue,.45);
 vec2 q=p/(9.*U),i=floor(q),f=fract(q)-.5;float h=h1(i+3.),pw=(smoothstep(.45,.9,z)*.6+exp(-r*3.2)*.55),tw=.5+.5*sin(t*5.+h*90.);if(h>1.-.16*pw){vec2 o=(vec2(h1(i+7.),h1(i+13.))-.5)*.6;float k=length((f-o)*vec2(1.,2.));c+=smoothstep(.36,.05,k)*(.4+.6*tw)*(.35+cos(6.283*(h1(i+21.)+vec3(0.,.33,.67)))*.55+.35);}`,
brush:`
 float y=p.y/C,bend=(vn(vec2(p.x/(C*5.),y*.35))-.5)*1.7+(v.x-.5)*.5,yy=y*1.05+bend,row=floor(yy),f=yy-row,ln=C*(1.3+2.4*h1(vec2(row,3.))),sg=h1(vec2(row,8.))<.5?-1.:1.;
 float s=0.,m=0.;for(int i=0;i<16;i++){float k=float(i)/15.;vec2 u=(p+vec2(sg*(k-.25)*ln,(k*k)*C*.25*sg))/size;float l=dot(M(u),Y);s+=l;m=max(m,l*(1.-k*.5));}s=mix(s/16.,m,.3);s=mix(s,dot(I(v),Y),.34);
 float h=vn(vec2(p.x/(C*2.2)+row*7.,yy*21.)),h2=vn(vec2(p.x/(C*.8)+row*3.,yy*52.));float z=smoothstep(.06,.92,s)*.86+(h-.5)*.42+(h2-.5)*.24;
 z*=.5+.5*smoothstep(0.,.35,f);z+=.3*smoothstep(.86,.97,f)*h*(.3+s);z+=(vn(p/(C*3.))-.5)*.16;c=cy(z*1.18+.02);`,
mirror:`
 float y0=clamp(ctr.y+(who>.5?.3:.2),.56,.76),dn=step(y0,v.y),dp=max(0.,v.y-y0);vec2 u=v;u.y=mix(v.y,2.*y0-v.y,dn);u.x+=dn*(vn(vec2(p.y/(9.*U),t*1.2))-.5)*(.008+dp*.06);
 float s=0.,b=0.;for(int i=0;i<8;i++){float f=float(i)+.5,a=f*2.4;vec2 q=u+dn*vec2(cos(a),sin(a)*1.6)*sqrt(f/8.)*C*(.05+dp*1.3)/size;s+=sub(q);b+=dot(M(q),Y);}s/=8.;b/=8.;b=mix(dot(I(u),Y)*.75+b*.25,b,dn);
 float sky=mix(.5,.13,smoothstep(0.,y0,v.y+(vn(p/(C*6.))-.5)*.08));sky=mix(sky,.09-dp*.1,dn);sky+=.13*exp(-abs(v.y-y0)*70.)*(1.-s)*.5;
 float z=sky+(b-.5)*.1*(1.-s),k=.3+.72*b;z=mix(z,k,s*mix(1.,.62*exp(-dp*1.6),dn));z+=(h1(floor(p/U))-.5)*.05;c=cy(z);c=mix(c,vec3(.93,.86,.8)*(.35+.68*z),smoothstep(.5,1.,z)*.75);c=mix(c,vec3(dot(c,Y))*vec3(.95,1.,1.04),.28*(1.-smoothstep(0.,y0*.8,v.y))*(1.-s));`});
const fxP={};let fxG=null;
function fxProg(G,k){if(fxG!==G){fxG=G;for(const i in fxP)delete fxP[i]}if(fxP[k])return fxP[k];const{g}=G,p=g.createProgram();
  for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FXH+FXS[k]+'\n gl_FragColor=vec4(clamp(c,0.,1.),1.);}']]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(k+' '+g.getShaderInfoLog(o));g.attachShader(p,o)}
  g.bindAttribLocation(p,G.a,'p');g.linkProgram(p);g.useProgram(p);const u={};for(const n of['img','soft','near','mid','size','sst','ctr','bgc','U','C','seed','tk','t','th','who'])u[n]=g.getUniformLocation(p,n);
  g.uniform1i(u.img,0);g.uniform1i(u.soft,1);g.uniform1i(u.near,3);g.uniform1i(u.mid,4);if(k==='text'){g.uniform1i(g.getUniformLocation(p,'abc'),5);abcTex(g)}return fxP[k]={p,u}}
// 사물 하나만 고르기: 이어진 덩어리들을 나눠 하나를 따라가다가 가끔 다른 것으로 튐
function pickOne(q,th,fresh,frz){const{gw,gh}=LK,N=gw*gh,V=new Uint8Array(N),id=new Int16Array(N),st=[],G=[];for(let y=0,i=0;y<gh;y++)for(let x=0;x<gw;x++,i++)V[i]=q.one?q.o[Math.floor((y+.5)/gh*q.h)*q.w+Math.floor((x+.5)/gw*q.w)]:q.o[i*4];
  for(let s=0;s<N;s++){if(id[s]||V[s]<th*255)continue;const n=G.length+1;let c=0,a=0,b=0;id[s]=n;st.push(s);while(st.length){const i=st.pop(),x=i%gw;c++;a+=x;b+=i;for(const j of[x?i-1:-1,x<gw-1?i+1:-1,i-gw,i+gw])if(j>=0&&j<N&&!id[j]&&V[j]>=th*255){id[j]=n;st.push(j)}}G.push({n,c,x:a/c/gw,y:b/c/N})}
  const L=G.filter(o=>o.c>N*.006);if(!L.length)return{...q};let P=LK.pick;if(!P||fresh||!frz&&LK.t>P.end){const o=L[Math.floor((LK.r||Math.random)()*L.length)];P=LK.pick={x:o.x,y:o.y,end:LK.t+2+Math.random()*2}}
  const o=L.reduce((m,v)=>Math.hypot(v.x-P.x,v.y-P.y)<Math.hypot(m.x-P.x,m.y-P.y)?v:m);if(!frz){P.x=o.x;P.y=o.y}for(let i=0;i<N;i++)if(id[i]!==o.n&&id[i-1]!==o.n&&id[i+1]!==o.n&&id[i-gw]!==o.n&&id[i+gw]!==o.n)V[i]=0;return{...q,o:V,w:gw,h:gh,one:true}}
// 글자 그림표: 잉크가 적은 글자부터 16×4칸
function abcTex(g){const cs=[..." .`'-,:_;~\"!^|\\/i()<>+=*?1l[]{}rjtfcvxzsJLYunoeaCTU7IXZkhqpdbO0QmwM#&%8B$W@"],n=cs.length,W=32,H=64,c=mk(W,H*n),x=c.getContext('2d',{willReadFrequently:true}),set=(x,g,a,b)=>{x.save();x.translate(a+W/2,b+H/2);x.scale(1,1.12);x.fillText(g,0,2);x.restore()};x.font='600 50px '+FONT;x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
  const ink=cs.map((q,i)=>{set(x,q,0,i*H);const d=x.getImageData(0,i*H,W,H).data;let s=0;for(let p=3;p<d.length;p+=4)s+=d[p];return[s,q]}).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),t=mk(512,256),z=t.getContext('2d');z.fillStyle='#000';z.fillRect(0,0,512,256);z.font=x.font;z.fillStyle='#fff';z.textAlign='center';z.textBaseline='middle';for(let i=0;i<64;i++)set(z,ink[Math.round(i*(n-1)/63)],i%16*W,(i>>4)*H);
  g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,t);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
// 주인공이 어디인지: 윤곽 그림, 가르는 값, 가운데, 배경색
function hero(fresh,frz){
  const{gw,gh}=LK,b=edgeTone();let o,cx=0,cy=0,s=0;
  const add=(x,y,v)=>{cx+=x*v;cy+=y*v;s+=v};let th=.5;
  if(seenFaces().length)LK.met=LK.t;                               // 꽃이나 물건을 사람으로 잘못 볼 때가 있어서, 얼굴이 보일 때만 사람 윤곽을 그대로 믿음
  if(mask&&!faceFix&&LK.met!=null&&LK.t-LK.met<2){const{w,h,m}=mask;o=keepBuf('hr',Uint8Array,w,h);for(let i=0;i<o.length;i++)o[i]=lim(m[i])*255;for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4)add(x/w,y/h,m[y*w+x]);o={o,w,h,one:true}}
  else{const n=nearMap(fresh,frz,true);let q=0;for(let i=0;i<gw*gh;i++)q+=n[i*4];th=lim(q/(gw*gh*255)*.95,.13,.5);for(let y=0,i=0;y<gh;y++)for(let x=0;x<gw;x++,i++)add(x/gw,y/gh,Math.max(0,n[i*4]/255-th));o={o:n,w:gw,h:gh}}
  const f=seenFaces()[0],c=f?[f.x,f.y]:s?[lim(cx/s,.2,.8),lim(cy/s,.2,.8)]:[.5,.45],now=[...c,th,...b.map(v=>v/255)],old=LK.hero;LK.hero=!old||fresh||frz?now:old.map((v,i)=>mixN(v,now[i],.12));
  return{...o,who:!!o.one,c:LK.hero}}
function fx({x,W,H,U,fresh,frz}){
  const k=S[S.look],G=glassGL();if(!G)return x.drawImage(big,0,0,W,H);const{c,g}=G,{p,u}=fxProg(G,k);g.useProgram(p);if(c.width!==W||c.height!==H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
  const w=Math.round(W/3),h=Math.round(H/3),w2=Math.max(4,Math.round(W/16)),h2=Math.max(4,Math.round(H/16)),m=fitC(softC,w,h),a=fitC(softA,w2*2,h2*2),b=fitC(softB,w2,h2);m.drawImage(big,0,0,w,h);a.drawImage(softC,0,0,w2*2,h2*2);b.drawImage(softA,0,0,w2,h2);
  const up=(i,el)=>{g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,el)};up(0,big);up(1,softB);up(4,softC);
  let q=hero(fresh,frz);if(k==='text')q=pickOne(q,q.who?.5:q.c[2],fresh,frz);const F=q.one?g.LUMINANCE:g.RGBA,[X,Z,th,...bg]=q.c;g.activeTexture(g.TEXTURE3);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,F,q.w,q.h,0,F,g.UNSIGNED_BYTE,q.o);
  const f=S.det/80,t=LK.t%600;g.uniform2f(u.size,W,H);g.uniform2f(u.sst,1/w2,1/h2);g.uniform2f(u.ctr,X,Z);g.uniform3f(u.bgc,...bg);g.uniform1f(u.U,U);g.uniform1f(u.C,46*U/f);g.uniform1f(u.seed,LK.seed%97);g.uniform1f(u.tk,calm?0:Math.floor(t*4));g.uniform1f(u.t,calm?0:t);g.uniform1f(u.th,q.who?.5:th);g.uniform1f(u.who,q.who?1:0);
  g.drawArrays(g.TRIANGLES,0,3);x.drawImage(c,0,0)}
const softC=mk(2,2);

// 사람 윤곽을 다듬는 계산. 화면(effects.js)과 일꾼(person.js)이 함께 씀
const smooth=(a,b,x)=>{x=x<a?0:x>b?1:(x-a)/(b-a);return x*x*(3-2*x)};
function mean(A,w,h,R){const W=w+1,I=new Float64Array(W*(h+1)),o=new Float32Array(A.length);for(let y=0,i=0;y<h;y++){let s=0;for(let x=0;x<w;x++,i++){s+=A[i];I[(y+1)*W+x+1]=I[y*W+x+1]+s}}
  for(let y=0,i=0;y<h;y++){const a=Math.max(0,y-R),b=Math.min(h,y+R+1);for(let x=0;x<w;x++,i++){const c=Math.max(0,x-R),d=Math.min(w,x+R+1);o[i]=(I[b*W+d]-I[a*W+d]-I[b*W+c]+I[a*W+c])/((b-a)*(d-c))}}return o}
// 윤곽을 원본 밝기의 경계에 맞춰 다듬음 (가이드 필터). 머리카락과 어깨선이 또렷해짐
function guided(G,P,w,h,R,eps){const n=G.length,a=new Float32Array(n),b=new Float32Array(n),g=mean(G,w,h,R),p=mean(P,w,h,R),gp=mean(G.map((v,i)=>v*P[i]),w,h,R),gg=mean(G.map(v=>v*v),w,h,R);
  for(let i=0;i<n;i++){a[i]=(gp[i]-g[i]*p[i])/(gg[i]-g[i]*g[i]+eps);b[i]=p[i]-a[i]*g[i]}const A=mean(a,w,h,R),B=mean(b,w,h,R);return P.map((v,i)=>smooth(.3,.7,A[i]*G[i]+B[i]))}
// 사람일 확률과 원본 색으로 윤곽을 만듦. 사람이 없는 장면이면 null
function outline(P,d,w,h){let c=0;for(const v of P)if(v>.5)c++;if(c<P.length*.008)return null;
  const G=new Float32Array(w*h);for(let i=0,p=0;i<G.length;i++,p+=4)G[i]=(d[p]*77+d[p+1]*150+d[p+2]*29)/65280;return guided(G,P,w,h,4,.002)}
// 얼굴 찾기. d는 둘레에 e만큼 여백을 둔 색, 결과는 화면 너비와 높이에 대한 비율과 점수
function spotFaces(pico,cascade,d,w,h,e,snap){const fw=w+e*2,fh=h+e*2,g=new Uint8Array(fw*fh);for(let i=0,p=0;i<g.length;i++,p+=4)g[i]=(d[p]*77+d[p+1]*150+d[p+2]*29)>>8;
  return pico.cluster_detections(pico.run_cascade({pixels:g,nrows:fh,ncols:fw,ldim:fw},cascade,{shiftfactor:snap?.08:.12,minsize:22,maxsize:Math.min(w,h),scalefactor:snap?1.08:1.14}),.2).map(f=>({x:(f[1]-e)/w,y:(f[0]-e)/h,s:f[2]/w,m:0,v:f[3]}))}

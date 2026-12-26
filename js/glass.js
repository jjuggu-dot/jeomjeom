// 유리 종류 이름, 그리고 fx.js가 쓰는 그래픽 칩(WebGL) 준비와 배경 찾기
const GLASS={frost:{n:'서리'},flower:{n:'꽃무늬'},tile:{n:'타일'},wave:{n:'물결'},strip:{n:'세로 띠'}};
LOOKS.glass={n:'유리'};
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
let GL=null;
function glassGL(){if(GL&&!GL.g.isContextLost())return GL;const c=mk(2,2),g=c.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});if(!g)return null;
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=0;g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  ['img','soft','map','near','mid'].forEach((n,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());const w=i===2?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,i===2?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR)});
  return GL={c,g,a}}
const softA=mk(2,2),softB=mk(2,2),fitC=(c,w,h)=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h}return c.getContext('2d')};
// 배경색: 화면 둘레의 가운데값. 주인공이 가장자리에 걸쳐도 덜 흔들림
function edgeTone(){const{gw,gh,C}=LK,a=[[],[],[]];for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)if(x<gw*.08||x>gw*.92||y<gh*.08){const i=(y*gw+x)*3;for(let j=0;j<3;j++)a[j].push(C[i+j])}return a.map(v=>Uint8Array.from(v).sort()[v.length>>1])}
// 배경과 색이 다른 정도
function nearMap(fresh,frz){const{gw,gh,C}=LK,N=gw*gh,o=keepBuf('nr',Uint8Array,gw,gh),b=edgeTone();for(let i=0;i<N;i++)o[i]=lim((Math.abs(C[i*3]-b[0])+Math.abs(C[i*3+1]-b[1])+Math.abs(C[i*3+2]-b[2]))/330)*255;
  const s=box(o,gw,gh,2,'nb'),old=!fresh&&!frz&&LK.near?.length===N*4?LK.near:null,t=old||new Uint8Array(N*4);for(let i=0;i<N;i++){const v=old?old[i*4]+(s[i]-old[i*4])*.35:s[i];t[i*4]=v;t[i*4+3]=255}return LK.near=t}

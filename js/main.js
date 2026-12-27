// 버튼, 손동작, 저장, 효과 창
$('shot').onclick=()=>{
  if(cnt)return cancel();if(busy||src.k==='image')return; if(rec)return stop();
  if(src.k==='demo')return noCam?$(S.mode==='video'?'fVid':'fPho').click():live();
  if(src.k==='video')return startFile();
  const go=()=>S.mode==='video'?startLive():S.mode==='pile'?pileSnap():blueOn()?blueSnap():photo();if(!S.timer)return go();
  cnt=S.timer;open=false;const step=()=>{$('cnt').hidden=false;$('cnt').textContent=cnt;ctm=setTimeout(()=>{if(--cnt)return step();$('cnt').hidden=true;go();ui()},1000)};step();ui();
};
// 누르는 동안 셔터가 노랗게. 짧게 톡 쳐도 보이도록 조금 더 남겨 둠
{const b=$('shot');let t=0;const off=()=>{clearTimeout(t);t=setTimeout(()=>b.classList.remove('hit'),140)};b.addEventListener('pointerdown',()=>{clearTimeout(t);b.classList.add('hit')});for(const e of['pointerup','pointercancel','pointerleave'])b.addEventListener(e,off)}
let ctm=0;const cancel=()=>{clearTimeout(ctm);cnt=0;$('cnt').hidden=true;ui()};
$('gear').onclick=()=>{menu=!menu;ui()};
$('tim').onclick=()=>{S.timer={0:3,3:10,10:0}[S.timer]??0;keep();ui();say(S.timer?`${S.timer}초 뒤에 찍어요`:'타이머를 껐어요',1500)};
$('fit').onclick=()=>{S.ratio={full:'3:4','3:4':'1:1'}[S.ratio]||'full';keep();ui()};
$('snd').onclick=()=>{const e=$('out').querySelector('video');if(!e)return;e.muted=!e.muted;e.play().catch(()=>{});$('snd').innerHTML=pix(ICON[e.muted?'mute':'spk'].split('/'),1)};
$('gridBtn').onclick=()=>{S.grid=!S.grid;keep();ui();say(S.grid?'구도 가이드를 켰어요':'구도 가이드를 껐어요',1200)};
// 수평계: 중력 방향을 화면 위에서의 각도로 바꿈. 폰을 세우거나 눕혀 들어도 맞고, 바닥이나 하늘을 볼 때는 재지 않음
const tilt=e=>{if(e.beta==null||e.gamma==null)return;const r=Math.PI/180,x=-Math.cos(e.beta*r)*Math.sin(e.gamma*r),y=Math.sin(e.beta*r),flat=Math.hypot(x,y)<.3;
    let a=flat?0:Math.atan2(x,y)/r-(screen.orientation?.angle??window.orientation??0);a=((a+180)%360+360)%360-180;
    $('level').firstElementChild.style.transform=`translate(-50%,-50%) rotate(${a.toFixed(1)}deg)`;$('level').classList.toggle('steady',!flat&&Math.abs(a-Math.round(a/90)*90)<1.5)},
  needAsk=typeof window.DeviceOrientationEvent?.requestPermission==='function';
$('levelBtn').onclick=async()=>{
  if(S.level)removeEventListener('deviceorientation',tilt);
  else{if(!window.DeviceOrientationEvent||!navigator.maxTouchPoints)return say('이 기기에서는 수평계를 쓸 수 없어요',2500);
    if(needAsk)try{if(await DeviceOrientationEvent.requestPermission()!=='granted')throw 0}catch{return say('수평계를 쓰려면 동작 센서 권한을 허용해 주세요',3000)}
    addEventListener('deviceorientation',tilt)}
  S.level=!S.level;keep();ui();say(S.level?'수평이 맞으면 선이 초록색이 돼요':'수평계를 껐어요',S.level?2200:1200)};
if(S.level){if(needAsk)S.level=false;else addEventListener('deviceorientation',tilt)}   // 아이폰은 열 때마다 센서 권한을 다시 받아야 함
let swiped=0;
const MODES=['video','photo','pile'],turn=d=>{const m=MODES[Math.min(2,Math.max(0,MODES.indexOf(S.mode)+d))];if(m!==S.mode)set('mode',m)};
const sheet=o=>{if(o&&(pileOn()||blueOn()&&BLUE.shots.length))return;if(open!==o){open=o;ui();if(o)seek()}},seek=()=>document.querySelectorAll('.strip:not([hidden]) .tile[aria-pressed=true]').forEach(b=>b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.offsetLeft-140);
// 화면을 누른 채 위아래로 끌면 노출, 좌우로 천천히 끌면 대비, 빠르게 휙 넘기면 비디오와 사진 전환. 두 손가락을 벌리면 확대, 두 번 톡톡 치면 원래대로. 맨 아래에서 위로 밀면 효과 창
{const el=$('scr'),hud=(k,v)=>{if(k==='zoom'){$('hud').hidden=false;$('hud').className='z';$('hudT').textContent=v.toFixed(1)+'×';clearTimeout(hud.t);hud.t=setTimeout(()=>$('hud').hidden=true,900);return}const a=k==='ev'?-100:50,z=k==='ev'?100:220,f=(v-a)/(z-a)*100;$('hud').hidden=false;$('hud').className=k==='ev'?'v':'h';$('hudT').textContent=k==='ev'?`노출 ${v>0?'+':''}${v}`:`대비 ${v-115>0?'+':''}${v-115}`;const i=$('hud').querySelector('i');i.style.cssText=k==='ev'?`top:${100-f}%`:`left:${f}%`;clearTimeout(hud.t);hud.t=setTimeout(()=>$('hud').hidden=true,900)};
let p=null,tap=0,pinch=null;const pts=new Map(),span=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1};
for(const t of['gesturestart','gesturechange'])el.addEventListener(t,e=>e.preventDefault());
el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){if(e.isPrimary)pts.clear();pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2&&src.k==='live'&&!cnt&&!(rec&&!rec.raw)){p=null;pinch={d:span(),z:ZOOM};return}}p=e.isPrimary&&!conv&&!work&&!cnt&&!(rec&&!rec.raw)?{x:e.clientX,y:e.clientY,x0:e.clientX,t:e.timeStamp,low:!open&&e.clientY>innerHeight*.7,ev:S.ev,con:S.con,k:null}:null});
el.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);p=pinch=null});
el.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(pinch){if(pts.size>1){say('');wideT++;ZOOM=Math.min(3,Math.max(1,pinch.z*span()/pinch.d));if(ZOOM<1.04)ZOOM=1;if(front&&Math.abs(ZOOM-NEAR)<.04)ZOOM=NEAR;wideIcon();hud('zoom',ZOOM/(front?NEAR:1))}return}if(!p)return;const x=e.clientX-p.x,y=e.clientY-p.y;if(!p.k){if(Math.hypot(x,y)<12)return;say('');p.k=Math.abs(y)>Math.abs(x)?(p.low&&y<0&&!rec?'open':'ev'):'con';p.x=e.clientX;p.y=e.clientY;try{el.setPointerCapture(e.pointerId)}catch{}return}
  if(p.k==='open'||p.k==='con'&&e.timeStamp-p.t<240&&!made&&!open&&!rec)return;let v=p.k==='ev'?p.ev-y/innerHeight*230:p.con+x/innerWidth*150,[a,z,m]=p.k==='ev'?[-100,100,0]:[50,220,115];v=Math.round(Math.min(z,Math.max(a,v)));if(Math.abs(v-m)<4)v=m;if(pileOn()||src.blue)return;if(v!==S[p.k])soon(p.k,v);hud(p.k,v)});
el.addEventListener('pointerup',e=>{pts.delete(e.pointerId);if(pinch){pinch=null;return ui()}if(!p)return;const q=p;p=null;if(q.k==='open')return sheet(true);
  const fx=e.clientX-q.x0;if(q.k==='con'&&!made&&!open&&!rec&&e.timeStamp-q.t<320&&Math.abs(fx)>40){S.con=q.con;$('hud').hidden=true;return turn(fx<0?1:-1)}if(q.k||rec||e.timeStamp-q.t>350)return;
  if(Date.now()-tap<320){tap=0;if(S.ev||S.con!==115||ZOOM!==baseZoom()){S.ev=0;wideT++;ZOOM=baseZoom();set('con',115);say('노출, 대비, 확대를 되돌렸어요',1500)}return}tap=Date.now();if(menu){menu=false;ui()}else if(open)sheet(false);else{const r=spotOf(e);if(r)pickAt(...r)}});
// 누른 자리를 사진 안의 자리(0~1)로 바꿈
function spotOf(e){const im=$('out').firstElementChild,done=made&&!stale;if(done&&im?.tagName!=='IMG')return null;const b=(done?im:el).getBoundingClientRect(),v=$('view'),w=done?im.naturalWidth:v.width,h=done?im.naturalHeight:v.height,full=!done&&v.classList.contains('fill'),s=(full?Math.max:Math.min)(b.width/w,b.height/h),x=(e.clientX-b.left-(b.width-w*s)/2)/(w*s),y=(e.clientY-b.top-(b.height-h*s)*(full||done?.5:.32))/(h*s);return x>0&&y>0&&x<1&&y<1?[x,y]:null}
}
for(const id of['grab','mode']){let p=null;const el=$(id);el.addEventListener('pointerdown',e=>{p=e.isPrimary?[e.clientX,e.clientY]:null});el.addEventListener('pointercancel',()=>p=null);
  el.addEventListener('pointerup',e=>{if(!p||rec||conv||work||cnt)return;const x=e.clientX-p[0],y=e.clientY-p[1];p=null;if(id==='grab'){if(y>20)sheet(false)}else if(Math.abs(x)>14){swiped=Date.now();turn(x<0?1:-1)}})}
$('grab').onclick=()=>sheet(false);$('fx').onclick=()=>sheet(true);
$('on').onclick=()=>$('shot').onclick();
$('back').onclick=()=>{if(conv)conv.off=true;else{if(work)busy=work=false;leave()}};
let autoFc=false;
$('flip').onclick=async()=>{front=!front;wideT++;stream?.getTracks().forEach(t=>t.stop());await live();if(src.k!=='live')return;
  if(front&&S.kind!=='fc'&&S.kind!=='lk'&&!folk()&&S.mode!=='pile'){autoFc=true;set('kind','fc');say('셀카라서 인물 효과로 바꿨어요',2500)}else if(!front&&autoFc&&S.kind==='fc'){autoFc=false;set('kind',S.land)}};
$('pick').onclick=()=>$('fAny').click();
for(const i of['fAny','fPho','fVid'])$(i).onchange=e=>{const f=[...e.target.files];if(S.mode==='pile'&&f.some(v=>v.type.startsWith('image')))pileFiles(f);else if(isBlue()&&(f.length>1||blueOn()&&BLUE.shots.length)&&f.some(v=>v.type.startsWith('image')))blueFiles(f);else load(f[0]);e.target.value=''};
document.addEventListener('visibilitychange',()=>{if(document.hidden)return stop();awake(want);if(src.k==='live'&&!made){if(camLost())live();else cam.play().catch(()=>{})}});
// 컴퓨터 단축키: 스페이스 촬영, F 앞뒤 전환, E 효과, T 타이머, Esc 닫기. 화면에 보이는 버튼만 눌림
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const a=document.activeElement;if(a?.matches('input:not([type=range])')||e.code==='Space'&&a?.matches('button:focus-visible'))return;
  const hit=i=>{const b=$(i);if(b.offsetParent&&getComputedStyle(b).visibility!=='hidden'){e.preventDefault();b.click()}};
  if(e.code==='Escape')return open?sheet(false):hit('back');if(e.code==='KeyE'&&open)return sheet(false);const i={Space:'shot',KeyF:'flip',KeyE:'fx',KeyT:'tim'}[e.code];if(i==='tim'&&$('gear').offsetParent)$('tim').click();else if(i)hit(i)});

// ---------- 저장 ----------
let dl=null;
if(window.claude?.use)claude.use('downloads').then(d=>dl=d);
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),safari=ios&&(/Safari\//.test(navigator.userAgent)||navigator.standalone===true); // 홈 화면에서 열면 이름에 Safari가 없음
async function save(name,data,toPhotos,orig){
  const raw=orig&&new File([orig],name.replace(/\.\w+$/,'-원본.jpg'),{type:'image/jpeg'});   // 카메라로 찍은 사진은 효과 사진과 원본을 함께 저장
  if(toPhotos){
    const f=new File([data],name,{type:data.type});                // 공유 시트가 허용되는 곳에서는 '이미지 저장', '비디오 저장'으로 갤러리에 바로
    try{if(raw&&navigator.canShare?.({files:[f,raw]})){await navigator.share({files:[f,raw]});return}if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e?.name==='AbortError')return false}
    if(safari&&made.ext==='png')return say("사진을 꾹 누르고 '사진 앱에 저장'을 고르세요",9000);
  }
  if(!dl&&!window.claude?.use){const put=(n,d)=>{const e=document.createElement('a');e.href=URL.createObjectURL(new Blob([d]));e.download=n;e.click();setTimeout(()=>URL.revokeObjectURL(e.href),9000)};put(name,data);if(raw)setTimeout(()=>put(raw.name,raw),400);return say(raw?'효과 사진과 원본을 저장했어요':'저장했어요',3000)}
  if(!dl)return say('Safari에서 열면 저장할 수 있어요');
  try{await dl.save({filename:name,data});if(raw)await dl.save({filename:raw.name,data:raw});say(toPhotos&&safari?"받은 파일을 열고 공유 버튼에서 '비디오 저장'을 누르면 갤러리에 들어가요":'저장했어요',toPhotos&&safari?12000:4000)}
  catch(e){say(e?.code==='declined'?'저장을 취소했어요':e?.code==='rate_limited'?'잠시 뒤에 다시 눌러 주세요':'저장하지 못했어요. Safari에서 열어 보세요')}
}
$('wide').onclick=wideTurn;$('undo').onclick=()=>{if(!blueOn())return pileUndo();if(!BLUE.busy){BLUE.shots.pop();say('');ui()}};$('pdone').onclick=()=>blueOn()?blueDone():pileDone();$('mixBtn').onclick=pileShuffle;
$('save').onclick=async()=>{if(stale)return startFile();const p=src.pile?PILE:src.blue?BLUE:{};if(await save(made.name+'.'+made.ext,made.blob,true,made.ext==='png'&&src.orig)!==false)p.saved=true};
$('txt').onclick=()=>save(made.name+'.txt',made.text);
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(made.text);say('글자를 복사했어요',4000)}catch{say('복사하지 못했어요. txt로 저장해 주세요',5000)}};

// ---------- 꾸미기 ----------
// 끄는 동안에는 값만 바로 바꾸고, 저장과 버튼 정리는 화면이 그려질 때 한 번만
let later=0;const soon=(k,v)=>{S[k]=v;later||=requestAnimationFrame(()=>{later=0;set(k,S[k])})};
let wait=0;
function set(k,v){S[k]=v;keep();if(k==='mode'){if(v==='pile'){open=false;if(src.k==='live'&&!PILE.shots.length)say('찍을 때마다 노란 칸에 한 장씩 쌓여요',2600)}else if(src.k==='live')say('')}
  if(src.k==='image'){clearTimeout(wait);wait=setTimeout(develop,80)}
  else if(src.k==='video'&&made&&!stale){stale=true;$('out').querySelector('video')?.pause();src.el.loop=src.el.muted=true;src.el.play().catch(()=>{});say('바뀐 모습 미리보기예요')}
  ui()}
// 색과 종류 타일은 실제 변환 엔진으로 그림
const ball=mk(112,112);{const x=ball.getContext('2d');let g=x.createLinearGradient(0,0,0,112);g.addColorStop(0,'#111');g.addColorStop(1,'#777');x.fillStyle=g;x.fillRect(0,0,112,112);g=x.createRadialGradient(42,36,4,56,56,46);g.addColorStop(0,'#fff');g.addColorStop(.45,'#e8b070');g.addColorStop(1,'#401828');x.fillStyle=g;x.beginPath();x.arc(56,56,42,0,7);x.fill()}
function tile(box,v,name,o,pic=ball){
  const b=document.createElement('button'),c=mk(2,2),l=document.createElement('span'),keepS=S,keepL=LK,keepF=faces,a=lo,z=hi;LK={seed:7,t:0};b.className='tile';b.dataset.v=v;l.textContent=name;b.append(c,l);$(box).append(b);
  S={...S,con:115,star:false,ev:0,hue:0,...o};if(o.col)S.colF=o.col;faceFix=[{x:.5,y:.5,s:.52}];render(c,pic,112,112,false,112*112,true);faceFix=null;faces=keepF;S=keepS;LK=keepL;lo=a;hi=z;return c}
// 효과 목록. 같은 점무늬 공이 효과마다 어떻게 변하는지 보여 줌(assets/fx.png에 BALLS 순서로 한 줄). 인물 효과만 아이콘
const BALLS=['check','bayer','basic','fine','han','num','code','own','xray','cut','cyan','glitch','blur',
  'dream','frost','flower','strip','text','drip','tiles','trail','pencil'];   // 둘째 줄은 블러와 글리치의 종류
function fxTile(v,name,box='sets'){const k=v.split(':')[1],n=BALLS.indexOf(k),b=document.createElement('button'),i=document.createElement('i'),l=document.createElement('span');b.className='tile';b.dataset.v=v;
  if(n<0)i.innerHTML=pix(FXI[k].split('/'),2);else i.style.cssText=`background:url(assets/fx.png?v=8) ${-66*n}px 0/${66*BALLS.length}px 66px`;l.textContent=name;b.append(i,l);$(box).append(b)}
for(const[p,o]of[['pat',PATS],['set',SETS],['face',FACES],['look',LOOKS]])for(const[k,v]of Object.entries(o))fxTile(p+':'+k,v.n);
const made1={};function kindTiles(look){if(made1[look])return;made1[look]=true;for(const[k,v]of Object.entries(SUBS[look]))fxTile(look+':'+k,v.n,'kinds')}
for(const[k,v]of Object.entries(COLS))if((k==='cherry'||k==='color')&&$('cols').append(document.createElement('hr')),1)tile('cols','col:'+k,v.n,{kind:'px',pat:'bayer',col:k,det:14});
for(const i of['sets','kinds','cols'])$(i).onclick=e=>{const d=e.target.closest('.tile')?.dataset.v;if(!d)return;const[k,v]=d.split(':');if(k!=='col')autoFc=false;
  pickTile(k,v);if(k==='col')say(COLS[v].n,900)};
function pickTile(k,v){if(k==='pat')S.kind=S.land='px';if(k==='set')S.kind=S.land='tx';if(k==='face')S.kind='fc';if(k==='look'){if(S.kind==='lk'&&S.look===v&&v!=='blur'&&v!=='cyan'){LK.seed=newSeed();LK.src=null;say('배치를 섞었어요',1000)}S.kind=S.land='lk'}if(SUBS[k]&&S[k]===v&&k==='glitch'){LK.seed=newSeed();LK.src=null;say('배치를 섞었어요',1000)}if(k==='col'&&S.kind==='fc')k='colF';const was=isTrail()&&k!=='look';set(k,v);if(!was&&isTrail())say(TRAILTIP,6000);if(k==='look'&&isBlue()&&src.k!=='image')say(BLUETIP,6000)}
$('star').onclick=()=>set('star',!S.star);
// 랜덤: 효과와 색만 바꾸고 별, 세밀도, 노출은 그대로 둠. 직접 쓰기는 글자를 적어야 해서 뺌
$('rnd').onclick=()=>{const any=q=>{const a=[...document.querySelectorAll(q)].filter(b=>!b.hidden&&b.dataset.v!=='set:own'&&b.getAttribute('aria-pressed')!=='true');return a[Math.floor(Math.random()*a.length)].dataset.v.split(':')};
  autoFc=false;LK.seed=newSeed();LK.src=null;pickTile(...any('#sets .tile'));if(S.kind!=='lk')pickTile(...any('#cols .tile'));else if(SUBS[S.look])pickTile(...any('#kinds .tile'));seek();say(nameNow()+(S.kind==='lk'?'':' · '+COLS[S.kind==='fc'?S.colF:S.col].n),1400)};
// 원본 비교: 누르고 있는 동안만 원본을 보여 줌
{const b=$('cmp'),o=$('orig'),peek=on=>{if(on&&src.k==='image'){const k=Math.min(1,1920/Math.max(src.w,src.h));o.width=Math.round(src.w*k);o.height=Math.round(src.h*k);o.getContext('2d').drawImage(src.el,0,0,o.width,o.height)}o.hidden=!on;b.classList.toggle('active',on)};
  b.onpointerdown=e=>{try{b.setPointerCapture(e.pointerId)}catch{}peek(true)};b.onpointerup=b.onpointercancel=()=>peek(false);b.oncontextmenu=e=>e.preventDefault()}
for(const[k,[,a,z]]of Object.entries(PAR)){const e=$(k);e.min=a;e.max=z;e.value=S[k];e.oninput=()=>{soon(knob(),+e.value)}}
const BASE={det:80,pen:125,ev:0,con:115};$('reset').onclick=()=>{Object.assign(S,BASE);wideT++;ZOOM=baseZoom();set('det',80);say('조절을 처음 값으로 되돌렸어요',2000)};
// 목록이 옆으로 더 있으면 끝을 흐리게
const more=()=>document.querySelectorAll('.strip').forEach(e=>e.classList.toggle('more',e.scrollLeft+e.clientWidth<e.scrollWidth-8));document.querySelectorAll('.strip').forEach(e=>e.addEventListener('scroll',more,{passive:true}));
$('mode').onclick=e=>{const b=e.target.closest('button');if(b&&Date.now()-swiped>400)set('mode',b.dataset.m)};
$('own').value=S.own;$('own').oninput=e=>set('own',e.target.value);
playDemo();ui();
// 새 버전 확인: 열 때와 다른 앱에서 돌아올 때, 기억해 둔 파일이 아니라 서버의 index.html에서 ?v= 숫자를 읽음. 더 새로우면 그 주소로 다시 엶. 찍거나 고르는 중에는 건드리지 않음
const verOf=t=>+(t.match(/[?&]v=(\d+)/)||[])[1]||0,idle=()=>!document.hidden&&!made&&!rec&&!conv&&!work&&!busy&&!cnt&&!open&&!PILE.shots.length&&!BLUE.shots.length;let verAt=0;
async function fresh(){if(Date.now()-verAt<15000)return;verAt=Date.now();try{const t=await(await fetch('./?t='+verAt,{cache:'no-store'})).text(),n=verOf(t.match(/js\/main\.js\?v=\d+/)?.[0]||'');if(n>verOf(VER)&&n>verOf(location.search)&&idle())location.replace('./?v='+n+location.hash)}catch{}}
fresh();document.addEventListener('visibilitychange',()=>{if(!document.hidden)fresh()});
requestAnimationFrame(tick);

// 예시 화면, 아이콘, 화면 상태, 카메라, 앨범, 사진 촬영
// ---------- 예시 화면 ----------
const dimg=new Image(),dvid=Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true});dimg.src='assets/demo.jpg'+VER;
dvid.setAttribute('playsinline','');dvid.src='assets/demo.mp4?v=2';const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const demo=()=>dvid.readyState>1&&!dvid.paused?dvid:dimg.complete&&dimg.naturalWidth?dimg:null,playDemo=()=>{if(!calm)dvid.play().catch(()=>{})};

// ---------- 픽셀 아이콘 ----------
// 20×20. '#' 톤 1, 'o' 톤 2(48%), '*' 포인트, '.' 빈칸
const ICON={
gear:'..................../..................../......##............/.####.##.oooooooooo./.####.##.oooooooooo./......##............/..................../..................../............##....../.##########.##.oooo./.##########.##.oooo./............##....../..................../..................../.....##............./.###.##.ooooooooooo./.###.##.ooooooooooo./.....##............./..................../....................',
wide:'..................../..................../..................../...######.........../...######.........../...####............./...#####............/...##.###.........../...##..###........../........#.........../...........#......../..........###..##.../...........###.##.../............#####.../.............####.../...........######.../...........######.../..................../..................../....................',
near:'..................../..................../...#................/..###..##.........../...###.##.........../....#####.........../.....####.........../...######.........../...######.........../..................../..................../...........######.../...........######.../...........####...../...........#####..../...........##.###.../...........##..###../................#.../..................../....................',
undo:'..................../..................../..................../..................../......##............/.....###............/....####............/...############...../..##############..../...##############.../....####......####../.....###.......###../......##.......###../...............###../..............####../......###########.../......##########..../......########....../..................../....................',
done:'..................../..................../..................../..................../................##../...............####./..............####../.............####.../............####..../..##.......####...../.####.....####....../..####...####......./...####.####......../....#######........./.....#####........../......###.........../.......#............/..................../..................../....................',
fx:'..................../..................../..................../.......##.......##../.......##......####./.......##......####./......####......##../......###o........../.....#####o........./.##############...../.##############...../.....#####oo......../......###oo.....#.../......###o.....###../.......##.......#.../.......##.........../.......##.........../..................../..................../....................',
star:'..................../..................../.........##........./.........##........./.........##........./........###o......../........###o......../.......####oo......./.....######oooo...../..################../..################../.....######oooo...../.......####oo......./........###o......../........###o......../.........##........./.........##........./.........##........./..................../....................',
dice:'..................../.........##........./.......######......./.....####..####...../...######..######.../.....##########...../..#....######....o../..###....##....ooo../..#####......ooooo../..#######..ooooooo../..#..####..oooo..o../..#..####..o..o..o../..#######..o..oooo../..####..#..oooo..o../..####..#..o..o..o../...######..o..ooo.../.....####..oooo...../.......##..oo......./..................../....................',
clock:'..................../.......######......./.........##........./.......######..**.../.....###....###.**../....##........##..../...##....##....##.../..##.....##.....##../..##.....##.....##../..##.....##.....##../..##....####....##../..##.....##.....##../..##............##../...##..........##.../....##........##..../.....###....###...../.......######......./..................../..................../....................',
flip:'..................../..................../.......######......./.....##########..##./....####....####.##./...###........#####./..###..........####./..##.........######./..##.........######./..................../..................../.######.........##../.######.........##../.####..........###../.#####........###.../.##.####....####..../.##..##########...../.......######......./..................../....................',
pic:'..................../..................../..................../####################/####################/##................##/##...........**...##/##....#.....****..##/##...###....****..##/##..##oo#....**...##/##.##oooo#........##/####ooooooo...#...##/###oooooooo..##o..##/##ooooooooo.##ooo.##/##oooooooooooooooo##/####################/####################/..................../..................../....................',
eye:'..................../..................../..................../..................../..................../......########....../....####....####..../...####......####.../..####.##.....####../.#####.##.....#####./.#####........#####./..####........####../...####......####.../....####....####..../......########....../..................../..................../..................../..................../....................',
save:'..................../..................../..................../........####......../........####......../........####......../........####......../........####......../......########....../.......######......./........####......../.##......##......##./.##..............##./.##..............##./.##################./.##################./..oooooooooooooooo../..................../..................../....................',
cam:'..................../..................../..................../.......#####......../..##..#######......./.#################../.#################o./.######.....###..#o./.#####..###..##..#o./.####..#####..####o./.####..#####..####o./.####..#####..####o./.#####..###..#####o./.######.....######o./.#################o./.#################o./..ooooooooooooooooo./..................../..................../....................',
vid:'..................../..................../..................../..................../.############....##./.############...###./.##oooooooo##..####./.##oooooooo##oo####./.##oooooooo##oo####./.##oooooooo##oo####./.##oooooooo##oo####./.##oooooooo##..####./.############...###./.############....##./..oooooooooooo...oo./..................../..................../..................../..................../....................',
spk:'..................../..................../..................../........##......#.../.......###.......#../......####....#...#./.....#####.#...#..#./###o######..#..#..#./###o######..#..#..#./###o######..#..#..#./###o######..#..#..#./###o######..#..#..#./###o######..#..#..#./.....#####.#...#..#./......####....#...#./.......###.......#../........##......#.../..................../..................../....................',
mute:'..................../..................../.................##./.........##.....##../........###....##.../.......####...##..../......#####..##...../..##oo#####.##....../..##oo####.##.o#..../..##oo###.##.oo#..../..##oo##.##..oo#..../..##oo#.##...oo#..../..##oo.##.#...##..../......##.##...#...../.....##.###........./....##..###........./...##....##........./..##................/..................../....................',
copy:'..................../..##########......../..##########o......./..##oooooooo......../..##oooo............/..##ooo.##########../..##ooo.##########../..##ooo.##oooooo##../..##ooo.##oooooo##../..##ooo.##oooooo##../..##ooo.##oooooo##../..##ooo.##oooooo##../..##ooo.##oooooo##../..#####.##oooooo##../..#####.##oooooo##../........##oooooo##../........##########../........##########../..................../....................',
txt:'..................../..................../..##########......../..##########.#....../..##########.##...../..##oooooo##.###..../..##########.####.../..##########......../..##oooooo########../..################../..##oooooooooooo##../..################../..################../..##oooooooooooo##../..################../..################../...ooooooooooooooo../..................../..................../....................',
x:'..................../..................../..................../..###..........###../..####........####../...####......####.../....####....####..../.....####..####...../......########....../.......######......./.......######......./......########....../.....####..####...../....####....####..../...####......####.../..####........####../..###..........###../..................../..................../....................',
d1:'..................../..................../..................../..................../..................../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....oooooooooo...../..................../..................../..................../..................../....................',
w1:'..................../..................../..................../..................../..................../.....oooooooooo...../.....oooooooooo...../.....oooooooooo...../.....oooooooooo...../.....oooooooooo...../.....oooooooooo...../.....oooooooooo...../.....oooooooooo...../.....oooooooooo...../..................../..................../..................../..................../..................../....................',
w2:'..................../..................../..................../..................../..................../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../.....##########...../..................../..................../..................../..................../..................../....................',
d2:'..................../..................../..................../..................../..................../.....##..##..##...../.....##..##..##...../..................../..................../.....##..##..##...../.....##..##..##...../..................../..................../.....##..##..##...../.....##..##..##...../..................../..................../..................../..................../....................',
grid:'..................../..................../..####..####..####../..####..####..####../..####..####..####../..####..####..####../..................../..................../..####..####..####../..####..####..####../..####..####..####../..####..####..####../..................../..................../..####..####..####../..####..####..####../..####..####..####../..####..####..####../..................../....................',
level:'..................../..................../..................../..................../..................../........****......../.......******......./......********....../......********....../.##################./..................../.....oooooooooo...../..................../........oooo......../..................../..................../..................../..................../..................../....................',
fit:'..................../..................../..................../..#####......#####../..#####......#####../..##............##../..##............##../..##............##../..................../..................../..................../..................../..##............##../..##............##../..##............##../..#####......#####../..#####......#####../..................../..................../....................',
up:'..................../..................../..................../..................../..................../..................../.........##........./........####......../.......######......./......########....../.....####oo####...../....####....####..../...####......####.../...o##........##o.../..................../..................../..................../..................../..................../....................',
tree:'..................../.......######......./.....##########...../....###########o..../...############oo.../..############oooo../..############oooo../..############oooo../..############oooo../...###########ooo.../....##########oo..../.....###o##ooo....../........##o........./........##o........./........##o........./........##o........./.......####o......../...oooooooooooooo.../..................../....................',
man:'..................../.......######......./.....##########...../....############..../....###oooooo###..../....##........##..../....##.#....#.##..../....##.#....#.##..../....##........##..../.....##..oo..##...../......##....##....../.......######......./......oooooooo....../....############..../...##############.../..################../..##o##########o##../..##o##########o##../..................../....................'};
// 인물 효과 아이콘. 나머지 효과는 assets/fx.png의 점무늬 공
const FXI={
glow:'..................../........o......**.../..............**..../...o..........**..../.......####...***.../......######...***../.o...########......./.....########......./.....########......./.....########.o...../..o...######......../.......####........./................o.../........##........../.....########......./...############...../...############...../..##############..../..##############..../.################...',
soft:'................*.../................*.../..............*****./........###.....*.../......#######...*.../....###########...../...#############..../...#############..../..###############.../..####..###..####.../..####..###..####.../..###############.../..##oo#######oo##.../..####.####.#####.../...####....#####..../...#############..../....###########...../......#######......./........###........./....................'};
// z는 정수만. edge는 바탕이 없는 버튼용 얇은 외곽선. 포인트 색은 밝게 뒤집힌 버튼에서 --pt로 글자색과 같게 바꿈
const pix=(rows,z,edge)=>{const w=rows[0].length,d=k=>rows.map((r,y)=>[...r].map((c,x)=>c===k?`M${x} ${y}h1v1h-1z`:'').join('')).join('');return`<svg width="${w*z}" height="${rows.length*z}" viewBox="0 0 ${w} ${rows.length}" aria-hidden="true">${edge?`<path class="edge" d="${d('#')+d('o')+d('*')}"/>`:''}<path d="${d('#')}"/><path d="${d('o')}" fill-opacity=".48"/><path d="${d('*')}" style="fill:var(--pt,#FFD98A)"/></svg>`};
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=pix(ICON[e.dataset.i].split('/'),e.matches('.app')?2:1,e.matches('.app')));
// 셔터: 점무늬 고리 안에 사진은 별, 비디오는 노란 동그라미, 멈춤은 네모
const RING=['............###............','........####...####........','......##....###....##......','.....#...............#.....','....#....#########....#....','...#...#############...#...','..#...###############...#..','..#..#################..#..','.#...#################...#.','.#..###################..#.','.#..###################..#.','#.#.###################.#.#','#.#.###################.#.#','#.#.###################.#.#','#.#.###################.#.#','#.#.###################.#.#','.#..###################..#.','.#..###################..#.','.#...#################...#.','..#..#################..#..','..#...###############...#..','...#...#############...#...','....#....#########....#....','.....#...............#.....','......##....###....##......','........####...####........','............###............'];
const shutter=k=>pix(RING.map((r,y)=>[...r].map((c,x)=>{const a=Math.abs(x-13),b=Math.abs(y-13),d=Math.hypot(a,b);if(c!=='#'||d>10.2)return c;
  if(k==='stop')return a<6&&b<6?c:'.';if(k==='video')return d<4.6?'*':c;return a+b<4||!a&&b<6||!b&&a<6?'.':c}).join('')),3);

// ---------- 화면 상태 ----------
let src={k:'demo'},stream=null,front=false,noCam=false,rec=null,txt=null,busy=false,work=false,made=null,stale=false,held=null,wasLive=false,open=false,par='det',tab='sets',tip=0,cnt=0,menu=false;
const cam=Object.assign(document.createElement('video'),{muted:true,playsInline:true});cam.setAttribute('playsinline','');
const say=(t,ms)=>{clearTimeout(tip);$('note').textContent=t;$('note').hidden=!t;if(t)tip=setTimeout(()=>say(''),ms||6000)};
const prog=f=>{$('pt').textContent=Math.round(f*100)+'%';$('pg').firstElementChild.style.width=f*100+'%'};
const nameNow=()=>src.pile||S.mode==='pile'&&src.k==='live'?'콜라주':S.kind==='fc'?FACES[S.face].n:S.kind==='lk'?LOOKS[S.look].n+(SUBS[S.look]?' · '+SUBS[S.look][S[S.look]].n:''):S.kind==='tx'?SETS[S.set].n:PATS[S.pat].n;
const PAR={det:['세밀도',30,180]},knob=()=>S.kind==='lk'&&S.look==='pencil'?'pen':'det';   // 색연필의 조절바는 입자 크기가 아니라 세기(S.pen)
// 녹화하고 변환하는 동안에는 화면이 저절로 꺼지지 않게 함
let lock=null,asking=false,want=false;
async function awake(on){want=on;if(asking)return;if(on&&!lock&&!document.hidden){asking=true;try{const l=lock=await navigator.wakeLock.request('screen');l.onrelease=()=>{if(lock===l)lock=null}}catch{}asking=false}
  if(!want&&lock){lock.release().catch(()=>{});lock=null}}
// 구도 가이드와 수평계를 실제 사진이 찍히는 자리에 맞춤
let boxK='';
function guide(){const v=$('view'),W=$('scr').clientWidth,H=$('scr').clientHeight,full=v.classList.contains('fill'),k=[v.width,v.height,W,H,full,open].join();if(k===boxK)return;boxK=k;
  const s=Math.min(W/v.width,H/v.height),w=full?W:v.width*s,h=full?H:v.height*s;for(const i of['grid','level'])$(i).style.cssText=`left:${(W-w)/2}px;top:${full?0:(H-h)*(open?.14:.32)}px;width:${w}px;height:${h}px`}
// 주소 끝에 #speed를 붙이면 속도를 보여 줌
let speed=null;if(location.hash==='#speed'){const b=Object.assign(document.createElement('div'),{id:'speed'}),q=[];document.body.append(b);speed=ms=>{const t=performance.now();if(q.length&&t-q.at(-1)[0]>800)q.length=0;q.push([t,ms]);if(q.length<31)return;const[a]=q.shift(),n=q.at(-1)[0];if(q.n=(q.n|0)+1,q.n%15)return;const v=q.map(r=>r[1]).sort((x,y)=>x-y);
  b.textContent=`${nameNow()} ${(30000/(n-a)).toFixed(0)}장/초 · 그리기 ${v[15].toFixed(0)}ms(최대 ${v[29].toFixed(0)}) · 사람 ${brain?brainMs.toFixed(0)+'ms':'화면에서'} · ${cam.videoWidth}×${cam.videoHeight}`}}
function ui(){
  const st=conv||work?'conv':rec?'rec':cnt?'count':made?'done':src.k==='demo'?'home':'live',on=(i,v)=>$(i).hidden=!v,shoot=st==='home'||st==='live',face=S.kind==='fc',pile=st!=='home'&&(!!src.pile||S.mode==='pile'&&src.k==='live'),blue=st!=='home'&&(!!src.blue||blueOn()&&BLUE.shots.length>0),stack=st==='live'&&(pile&&PILE.shots.length>0||blue),edit=(shoot||st==='done')&&!pile&&!blue,lk=S.kind==='lk';
  on('hi',st==='home'&&!open);on('wait',st==='conv');on('out',st==='done'&&!stale);$('view').style.visibility=st==='done'&&!stale?'hidden':'';on('rec',st==='rec');
  $('view').classList.toggle('fill',S.ratio==='full'&&(src.k==='demo'||src.k==='live'));
  on('flip',st==='live'&&src.k==='live');on('wide',front&&src.k==='live'&&(st==='live'||st==='rec'));wideIcon();on('gear',shoot);if(!shoot)menu=false;on('tools',menu);$('gear').setAttribute('aria-expanded',menu);$('gear').classList.toggle('set',!menu&&!!(S.timer||S.grid||S.level));on('mixBtn',pile&&(shoot||st==='done')&&PILE.shots.length>0);on('undo',stack);on('pdone',stack);on('star',!lk);on('cols',!lk);on('kinds',lk&&!!SUBS[S.look]);if(lk&&SUBS[S.look])kindTiles(S.look);$('fAny').multiple=S.mode==='pile'||isBlue();for(const k of['grid','level']){$(k).classList.toggle('on',shoot&&S[k]);$(k+'Btn').setAttribute('aria-pressed',S[k])}awake(!!(rec||conv||work));on('snd',st==='done'&&made.sound&&!stale);on('pick',shoot);on('cmp',st==='done'&&src.k==='image'&&!src.pile&&!src.blue);if(st!=='done')$('orig').hidden=true;on('back',st==='done'||st==='conv');
  on('r1',st!=='done'&&st!=='conv');on('save',st==='done');on('mode',st!=='done'&&st!=='conv');on('fx',edit);for(const i of['copy','txt'])on(i,st==='done'&&made.ext==='png'&&!!made.text.trim());$('saveT').textContent=stale?'다시 변환':'저장';
  $('r2').style.visibility=st==='rec'||st==='count'?'hidden':'';on('adj',!(lk&&S.look==='cyan'));if(!shoot||open)$('coach').hidden=true;
  document.body.classList.toggle('open',open&&edit);document.body.classList.toggle('done',st==='done');$('sheet').classList.toggle('off',!open||!edit);on('bar',!(open&&edit));
  $('shot').innerHTML=shutter(rec||cnt?'stop':S.mode);$('shot').setAttribute('aria-label',rec?'녹화 끝내기':cnt?'타이머 취소':S.mode==='video'?'영상 찍기':pile?'한 장 쌓기':blueOn()?'사물 겹쳐 찍기':'사진 찍기');
  $('timT').textContent=S.timer?S.timer+'초':'';$('timT').hidden=!S.timer;$('tim').setAttribute('aria-label',S.timer?`타이머 ${S.timer}초`:'타이머 꺼짐');$('fitT').textContent=S.ratio==='full'?'':S.ratio;$('fitT').hidden=S.ratio==='full';$('fit').setAttribute('aria-label','화면 비율 '+(S.ratio==='full'?'전체':S.ratio));
  document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));
  $('star').setAttribute('aria-checked',S.star);document.querySelectorAll('#cols .tile').forEach(b=>{const k=b.dataset.v.slice(4);b.hidden=face?k==='cherry'||k==='cobalt':k==='auto'});
  on('ownRow',S.kind==='tx'&&S.set==='own');
  document.querySelectorAll('.tile').forEach(b=>{const[k,v]=b.dataset.v.split(':');b.setAttribute('aria-pressed',k==='col'?(face?S.colF:S.col)===v:S.kind===(k==='pat'?'px':k==='face'?'fc':k==='look'||SUBS[k]?'lk':'tx')&&S[k]===v);if(SUBS[k])b.hidden=k!==S.look});
  const soft=lk&&S.look==='pencil';if($('adj').dataset.k!==String(soft)){$('adj').dataset.k=soft;$('det').setAttribute('aria-label',soft?'필터 강도':'세밀도');const[a,z]=$('adj').querySelectorAll('span');a.innerHTML=pix(ICON[soft?'w1':'d1'].split('/'),1);z.innerHTML=pix(ICON[soft?'w2':'d2'].split('/'),1)}
  for(const[k,[,a,z]]of Object.entries(PAR)){const v=S[knob()];$(k).value=v;$(k).style.setProperty('--p',(v-a)/(z-a)*100+'%')}
  $('reset').disabled=S.det===80&&S.pen===125&&S.ev===0&&S.con===115&&ZOOM===baseZoom();requestAnimationFrame(()=>more());
  $('onT').textContent=noCam?(S.mode==='video'?'영상 찍기':'사진 찍기'):'카메라 켜기';
}
// 전면 카메라는 아이폰 기본 카메라처럼 평소에는 가운데를 조금 당겨서 보여 주고, 넓게 버튼을 누르면 카메라가 주는 화면 전체를 씀
const NEAR=1.3,baseZoom=()=>front&&!S.wide?NEAR:1;let wideT=0,wideOn=null;
function wideIcon(){const on=ZOOM<NEAR*.9;if(on===wideOn)return;wideOn=on;$('wide').innerHTML=pix(ICON[on?'near':'wide'].split('/'),2,true);$('wide').setAttribute('aria-label',on?'원래 넓이로 찍기':'넓게 찍기');$('wide').setAttribute('aria-pressed',on)}
function wideTurn(){S.wide=ZOOM>=NEAR*.9;keep();const a=ZOOM,b=baseZoom(),t0=performance.now(),id=++wideT,step=t=>{if(id!==wideT)return;const f=calm?1:Math.min(1,Math.max(0,(t-t0)/220));ZOOM=f<1?a+(b-a)*f*(2-f):b;if(f<1)requestAnimationFrame(step);else ui()};requestAnimationFrame(step);say(S.wide?'넓게 찍어요':'원래 넓이로 돌아왔어요',1200)}
function clearMade(){if(made){URL.revokeObjectURL(made.url);made=null}stale=false;$('out').replaceChildren()}
function drop(){ if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null}dvid.pause();
  if(src.el?.pause)src.el.pause(); src.ac?.close(); if(src.url)URL.revokeObjectURL(src.url);held=null}
function home(){clearMade();drop();src={k:'demo'};playDemo();say('');ui()}
// 다른 앱에 다녀오면 아이폰이 카메라를 끊을 때가 있음
// 결과를 보거나 변환하는 동안 카메라를 쉬게 해서 발열을 줄임. 20초가 넘으면 완전히 끄고, 돌아갈 때 다시 켬
let napT=0,shots=0,drawn=-1;                                     // shots: 카메라가 준 장면 수, drawn: 마지막으로 그린 장면
const lens=on=>stream?.getTracks().forEach(t=>t.enabled=on);
function nap(){const s=stream;cam.pause();lens(false);clearTimeout(napT);napT=setTimeout(()=>{if(held&&stream===s)s?.getTracks().forEach(t=>t.stop())},20000)}
function rouse(){clearTimeout(napT);lens(true);last=performance.now();cam.play().catch(()=>{})}
const camLost=()=>stream?.getVideoTracks()[0]?.readyState!=='live';
// 결과를 닫으면 찍던 카메라로 돌아감
function leave(){
  if(src.pile&&PILE.saved){PILE.shots=[];PILE.seed=newSeed();PILE.saved=false}if(src.blue&&BLUE.saved){BLUE.shots=[];BLUE.saved=false}   // 저장한 더미는 비우고 새로 시작
  if(held){clearMade();if(src.el!==cam){src.el?.pause?.();if(src.url)URL.revokeObjectURL(src.url)}src=held;if(camLost()){held=null;say('');return live()}held=null;rouse();say('');return ui()}
  const again=wasLive;home();if(again)live();
}
async function live(){
  if(busy)return; busy=true;
  try{
    const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:front?'user':'environment',width:{ideal:1920},height:{ideal:1440},frameRate:{ideal:30}}});
    try{await s.getVideoTracks()[0].applyConstraints({width:{ideal:1920},height:{ideal:1440},frameRate:{min:24,ideal:30}})}catch{}   // 어두워도 프레임을 덜 낮추도록 요청
    drop();stream=s;cam.srcObject=s;await cam.play();wasLive=true;ZOOM=baseZoom();const see=()=>{if(stream!==s)return;shots++;cam.requestVideoFrameCallback?.(see)};see();
    src={k:'live',el:cam,mir:s.getVideoTracks()[0].getSettings().facingMode!=='environment'&&(front||!/iPhone|Android/.test(navigator.userAgent))};say(blueOn()&&S.hint===4?BLUETIP:'');
    if(S.hint!==4){S.hint=4;keep();setTimeout(()=>{if(src.k==='live'&&!open)$('coach').hidden=false;setTimeout(()=>$('coach').hidden=true,6500)},200);say('위아래로 끌면 노출, 좌우로 끌면 대비, 두 손가락을 벌리면 확대돼요',5500)}
  }catch(e){
    noCam=true;wasLive=false;drop();src={k:'demo'};playDemo();$('hint').hidden=false;
    $('hint').textContent=e?.name==='NotFoundError'?'카메라를 찾지 못했어요':e?.name==='NotAllowedError'?'카메라 권한을 허용하고 다시 열면 바로 찍을 수 있어요':'여기서는 실시간 카메라가 안 돼요. Safari에서 열면 돼요';
  }
  busy=false;ui();
}
// 고르거나 찍은 파일은 셔터 없이 바로 변환
async function load(f){
  if(!f||busy)return; clearMade();drop();const url=URL.createObjectURL(f);busy=work=true;prog(0);ui();
  try{
    if(f.type.startsWith('video')||/\.(mov|mp4|webm|m4v)$/i.test(f.name)){
      busy=false;return openVideo(f,url);
    }
    const i=new Image();i.src=url;await i.decode();src={k:'image',el:i,w:i.naturalWidth,h:i.naturalHeight,url};busy=work=false;develop();
  }catch{busy=work=false;URL.revokeObjectURL(url);home();say('이 파일은 열 수 없어요',5000)}
}
async function openVideo(f,url){
  const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.src=url;
  await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=j;v.load();setTimeout(j,15000)});
  if(!work)return URL.revokeObjectURL(url);                      // 기다리는 동안 취소함
  src={k:'video',el:v,url,file:f};busy=work=false;return startFile();
}
function size(){
  if(src.k==='image')return[src.el,src.w,src.h];
  const e=src.k==='demo'?demo():src.el,w=src.k==='demo'?1080:e.videoWidth,h=src.k==='demo'?1440:e.videoHeight;if(rec)return[e,rec.w,rec.h];
  if(src.k==='video'||!w)return[e,w,h];
  const sc=$('scr').clientWidth/$('scr').clientHeight,ar=S.ratio==='1:1'?1:S.ratio==='3:4'?(sc>1?4/3:.75):Math.min(2.4,Math.max(.42,sc));return w/h>ar?[e,Math.round(h*ar),h]:[e,w,Math.round(w/ar)];
}

let last=0,cost=0;                                               // cost: 한 장 그리는 데 걸린 시간. 느린 기기에서는 그리는 사이에 손가락 반응을 받을 틈을 둠
function tick(t){
  requestAnimationFrame(tick);
  if(t-last<Math.max(rec?.raw?66:30,cost*1.25)||conv||work||(made&&!stale)||src.k==='image')return;
  if(src.k==='live'&&cam.requestVideoFrameCallback&&shots===drawn&&t-last<200)return;last=t;drawn=shots;   // 어두워서 카메라가 느려지면 같은 장면을 또 그리지 않음
  const[e,w,h]=size(); if(!w||!e||e.readyState<2)return;
  const t0=performance.now();render($('view'),e,w,h,src.mir,1.1e6,false);const took=performance.now()-t0;cost+=(took-cost)*.2;speed?.(took);if(S.grid||S.level)guide();
  if(rec){const s=Math.floor((Date.now()-rec.t)/1000);$('rec').textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;if(src.k==='live'&&s>=60)stop()}
}

// ---------- 촬영 ----------
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`점점-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`};
function show(blob,ext,text,info){
  const v=ext!=='png',first=!made;if(made)URL.revokeObjectURL(made.url);made={blob,ext,text,sound:info?.sound,url:URL.createObjectURL(blob),name:stamp()};stale=false;
  let el=$('out').firstElementChild;if(v||el?.tagName!=='IMG'){el=document.createElement(v?'video':'img');$('out').replaceChildren(el)}
  if(v){el.muted=el.loop=el.playsInline=true;$('snd').innerHTML=pix(ICON.mute.split('/'),1);el.setAttribute('playsinline','')}else{el.alt='변환한 사진';el.draggable=false}el.src=made.url;
  if(v)el.onloadedmetadata=()=>{const x=n=>n.toFixed(1)+'초',d=el.duration;say((info?`원본 ${x(info.len/1000)}, 결과 ${isFinite(d)?x(d):'?'}`:'간이 방식이라 길이가 조금 다를 수 있어요')+(info?.mute?' · 소리 없음':''))};
  else if(first)say('');
  ui();if(v)el.play().catch(()=>{});
}
let dev=0;
async function develop(){const n=++dev,[e,w,h]=size();if(src.pile)await pileReady(w/h);else if(isIm())await prep(e,w,h,true);if(n!==dev||src.k!=='image')return;const c=mk(2,2),t=render(c,e,w,h,false,3.4e6,true)();buf=null;
  c.toBlob(b=>{if(n!==dev||src.k!=='image')return;if(b)show(b,'png',t);else{leave();say('사진을 만들지 못했어요. 세밀도를 낮춰 보세요',5000)}},'image/png')}
function photo(){ // 찍은 순간을 그대로 보관해서, 찍은 뒤에도 무늬와 색을 바꿀 수 있게 함
  const[e,w,h]=size();if(!w)return;$('flash').classList.add('on');setTimeout(()=>$('flash').classList.remove('on'),60);const c=mk(w,h),x=c.getContext('2d');if(src.mir)x.setTransform(-1,0,0,1,w,0);x.drawImage(e,...crop(e,w/h),0,0,w,h);
  held=src;nap();const me=src={k:'image',el:c,w,h};c.toBlob(b=>me.orig=b,'image/jpeg',.95);develop();   // orig: 저장할 때 함께 내보낼 원본. 누른 뒤에 만들면 공유 창이 안 열릴 수 있어 미리 만들어 둠
}

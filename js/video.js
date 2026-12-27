// 영상 녹화와 변환
async function start(){
  if(!window.MediaRecorder||!$('view').captureStream)return say('이 브라우저는 영상 녹화를 지원하지 않아요',5000);
  const[,w,h]=size();if(!w)return; busy=true;
  const st=$('view').captureStream(30),v=src.k==='video'?src.el:null;
  try{
    if(v){ // 원본 영상의 소리도 함께 담기
      v.pause();v.loop=false;
      try{if(!src.ac){src.ac=new AudioContext();src.dst=src.ac.createMediaStreamDestination();src.ac.createMediaElementSource(v).connect(src.dst)}
        src.ac.resume();v.muted=false;src.dst.stream.getAudioTracks().forEach(t=>st.addTrack(t))}catch{}
      if(v.currentTime>0){const seeked=new Promise(r=>{v.onseeked=r;setTimeout(r,2000)});v.currentTime=0;await seeked}
    }
    const type=['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'',r=new MediaRecorder(st,{mimeType:type,videoBitsPerSecond:12e6}),ch=[];
    r.ondataavailable=e=>e.data.size&&ch.push(e.data);
    r.onstop=()=>{const m=r.mimeType||type;st.getVideoTracks().forEach(t=>t.stop());rec=null;if(v){v.onended=null;v.loop=v.muted=true}
      ui();const b=new Blob(ch,{type:m.split(';')[0]});b.size?show(b,m.includes('mp4')?'mp4':'webm'):say('녹화된 내용이 없어요. 다시 해 보세요',5000)};
    if(v){v.onended=stop;try{await v.play()}catch{v.muted=true;await v.play()}}
    r.start();rec={r,t:Date.now(),w,h};say('');
  }catch{if(v)v.loop=v.muted=true;say('녹화를 시작하지 못했어요',5000)}
  busy=false;ui();
}
function stop(){if(rec?.raw)finish();else if(rec?.r.state==='recording')rec.r.stop()}

// ---------- 실시간 촬영: 먼저 담고, 변환은 나중에 ----------
let conv=null,muxLib=null;
const getMux=()=>muxLib??=import('https://cdn.jsdelivr.net/npm/mediabunny@1.66.5/dist/bundles/mediabunny.min.mjs').catch(e=>{muxLib=null;throw e});
async function encoderFor(width,height){
  if(!window.VideoEncoder||!cam.requestVideoFrameCallback)return null;
  width+=width%2;height+=height%2;
  for(const codec of['avc1.640028','avc1.4d0028','avc1.42e028']){const c={codec,width,height,bitrate:14e6,framerate:30,avc:{format:'avc'}};try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch{}}
  return null;
}
// 찍는 동안은 화면을 그대로 담기만 하고(시각 기록), 끝나면 앨범 영상처럼 변환
async function startLive(){
  busy=true;let cfg=null,lib=null;const[,w,h]=size(),k=Math.min(1,Math.sqrt(2e6/(w*h))),W=Math.round(w*k/2)*2,H=Math.round(h*k/2)*2;
  try{cfg=await encoderFor(W,H);if(cfg)lib=await getMux()}catch{cfg=null}
  busy=false;if(src.k!=='live')return;if(!cfg)return start();    // 오래된 브라우저는 예전 방식으로
  const chunks=[],me={raw:true,chunks,lib,t:Date.now(),w,h},c=mk(W,H),x=c.getContext('2d'),mir=src.mir;let t0=-1,n=0;
  try{me.enc=new VideoEncoder({output:(k,m)=>chunks.push([k,m]),error:e=>me.err=e});me.enc.configure({...cfg,latencyMode:'realtime'})}catch{return start()}
  rec=me;recPt=OBJ?.src===src&&!OBJ.none?[OBJ.px+OBJ.dx,OBJ.py+OBJ.dy]:null;say('');ui();
  const grab=now=>{if(rec!==me)return;cam.requestVideoFrameCallback(grab);if(me.err)return stop();if(me.enc.encodeQueueSize>4)return;
    if(t0<0)t0=now;place(x,cam,W,H,mir);const f=new VideoFrame(c,{timestamp:Math.round((now-t0)*1000)});me.enc.encode(f,{keyFrame:n++%30===0});f.close()};
  cam.requestVideoFrameCallback(grab);
}
function pack(e,c,r,mir,t){
  const{im,L}=sample(e,c,r,mir),rgb=colNow().id==='color'||S.kind==='fc';let q=L;
  if(rgb){q=new Uint8Array(L.length*3);for(let p=0,k=0;p<im.data.length;p+=4){q[k++]=im.data[p];q[k++]=im.data[p+1];q[k++]=im.data[p+2]}}
  return{w:c,rgb,q,t};
}
async function finish(){
  const{enc,chunks,lib,err}=rec;rec=null;busy=work=true;prog(0);ui();
  try{
    if(err)throw err;await enc.flush();enc.close();if(chunks.length<2)throw 0;
    const o=new lib.Output({format:new lib.Mp4OutputFormat({fastStart:'in-memory'}),target:new lib.BufferTarget()}),s=new lib.EncodedVideoPacketSource('avc');o.addVideoTrack(s);await o.start();
    for(const[k,m]of chunks)await s.add(lib.EncodedPacket.fromEncodedChunk(k),m);s.close();await o.finalize();
    if(!work)return;const f=new File([o.target.buffer],'raw.mp4',{type:'video/mp4'});held=src;nap();await openVideo(f,URL.createObjectURL(f));
  }catch(e){console.warn(e);busy=work=false;if(held)leave();say('녹화하지 못했어요. 조금 더 길게 찍어 보세요');ui()}
}
// 앨범 영상: 재생하지 않고 파일에서 프레임을 하나씩 꺼내 원본 시각 그대로 변환
async function startFile(){
  clearMade();const s0=src,v=s0.el,w=v.videoWidth,h=v.videoHeight,[c,r,cw,ch]=grid(w,h,1.1e6);busy=work=true;stale=false;v.pause();prog(0);say('');ui();
  if(needSeg()){const late=new Promise(r=>setTimeout(r,20000));if(await hire()&&!brainSeg)await Promise.race([segWait,late]);if(brain===false&&!seg)await Promise.race([getSeg(),late]);if(src!==s0||!work)return}
  let job=null,cfg=null,lib=null;
  try{cfg=await encoderFor(c*cw,r*ch);if(cfg)lib=await getMux()}catch{cfg=null}
  if(cfg)try{
    const inp=new lib.Input({source:new lib.BlobSource(s0.file),formats:lib.ALL_FORMATS}),vt=await inp.getPrimaryVideoTrack(),at=await inp.getPrimaryAudioTrack().catch(()=>null);
    if(!vt||!await vt.canDecode())throw 0;
    const t0=await vt.getFirstTimestamp()*1000,len=await vt.computeDuration()*1000-t0;
    const ov=isIm(),pool=[0,1,2,3].map(()=>ov&&mk(c*cw,r*ch));let pi=0;job={w,h,cfg,t0,len,audio:at,async*frames(){let last=-1e9;for await(const f of new lib.VideoSampleSink(vt).samples()){
      const t=f.timestamp*1000;if(t-last<30){f.close();continue}last=t;let p;if(ov){const k=pool[pi++&3];f.draw(k.getContext('2d'),0,0,k.width,k.height);p={img:k,t}}else p=pack(f,c,r,false,t);f.close();yield p}}};
  }catch{job=null}
  if(cfg&&!job&&(!isIm()||folk()))try{                                              // 파일을 직접 못 읽으면 한 번 재생하며 담기 (소리는 빠짐)
    const fr=[];let mem=0;v.loop=false;v.muted=true;v.currentTime=0;await new Promise(r=>{v.onseeked=r;setTimeout(r,1500)});
    await new Promise((ok,no)=>{const g=(n,m)=>{const f=pack(v,c,r,false,m.mediaTime*1000);fr.push(f);mem+=f.q.length;if(mem>26e7)ok();else v.requestVideoFrameCallback(g)};v.requestVideoFrameCallback(g);v.onended=ok;v.play().catch(no)});
    v.onended=null;v.pause();v.loop=true;if(fr.length>1)job={w,h,cfg,mute:true,t0:fr[0].t,len:(mem>26e7?fr.at(-1).t:v.duration*1000)-fr[0].t,async*frames(){while(fr.length)yield fr.shift()}};
  }catch{v.loop=true}
  if(src!==s0)return;busy=work=false;
  if(job)return convert(job);start();
}
async function convert({w,h,cfg,t0,len,frames,audio,mute}){
  const job=conv={};busy=true;prog(0);ui();const total=Math.max(1,Math.round(len*.03)),cv=mk(2,2);let enc,err=null,out;
  const mixc=mk(2,2),calm=(a,b)=>{if(a?.q&&a!==b)for(let k=0,p=a.q,q=b.q;k<q.length;k++){const d=q[k]-p[k];if(d<14&&d>-14)q[k]=p[k]+d*.35}};   // 어두운 곳의 자글거림 줄이기
  try{
    const lib=await getMux();out=new lib.Output({format:new lib.Mp4OutputFormat({fastStart:'in-memory'}),target:new lib.BufferTarget()});
    const vs=new lib.EncodedVideoPacketSource('avc');out.addVideoTrack(vs,{frameRate:30});
    let as=null,ac=null;if(audio){ac=await audio.getDecoderConfig();if(ac&&out.format.getSupportedCodecs().includes(audio.codec)){as=new lib.EncodedAudioPacketSource(audio.codec);out.addAudioTrack(as)}}
    await out.start();
    const sound=(async()=>{if(!as)return;let first=true;for await(const p of new lib.EncodedPacketSink(audio).packets()){const t=p.timestamp-t0/1000;if(t<0)continue;if(t>=total/30||job.off)break;   // 소리는 다시 압축하지 않고 그대로 옮김
      await as.add(p.clone({timestamp:t}),first?{decoderConfig:ac}:undefined);first=false}as.close()})();sound.catch(e=>err??=e);
    let chain=Promise.resolve();enc=new VideoEncoder({output:(c,m)=>{const p=lib.EncodedPacket.fromEncodedChunk(c);chain=chain.then(()=>vs.add(p,m)).catch(e=>{err??=e})},error:e=>err=e});enc.configure(cfg);
    const it=frames();let A=(await it.next()).value,B=(await it.next()).value||A,shown=0;calm(A,B);
    for(let k=0;k<total;k++){
      const t=t0+k*1000/30;while(B!==A&&B.t<=t){A=B;const n=(await it.next()).value;if(n){calm(A,n);B=n}}
      const gap=B.t-A.t,f=gap>0?Math.min(1,Math.max(0,(t-A.t)/gap)):0;let F=f<.5?A:B;
      if(A.img){F=F.img;if(gap>42&&f>.12&&f<.88){if(mixc.width!==F.width||mixc.height!==F.height){mixc.width=F.width;mixc.height=F.height}const x=mixc.getContext('2d');x.globalAlpha=1;x.drawImage(A.img,0,0);x.globalAlpha=f;x.drawImage(B.img,0,0);F=mixc}}
      else if(gap>42&&f>.12&&f<.88){const q=new Uint8Array(A.q.length);for(let i=0;i<q.length;i++)q[i]=A.q[i]+(B.q[i]-A.q[i])*f;F={...A,q}}   // 카메라가 빠뜨린 프레임은 앞뒤를 섞어 채움
      if(isIm()&&!F.q)await prep(F,w,h,k===0);render(cv,F,w,h,false,1.1e6,k===0);
      const vf=new VideoFrame(cv,{timestamp:Math.round(k*1e6/30),duration:33333});enc.encode(vf,{keyFrame:k%60===0});vf.close();
      while(enc.encodeQueueSize>4&&!err)await new Promise(r=>setTimeout(r,4));
      if(performance.now()-shown>90){shown=performance.now();prog(k/total);
        const v=$('view');if(v.width!==cv.width||v.height!==cv.height){v.width=cv.width;v.height=cv.height}v.getContext('2d').drawImage(cv,0,0);await new Promise(r=>setTimeout(r))}
      if(err)throw err;if(job.off)throw 0;
    }
    it.return?.();await enc.flush();await chain;await sound;if(err)throw err;vs.close();await out.finalize();conv=null;busy=false;
    show(new Blob([out.target.buffer],{type:'video/mp4'}),'mp4',null,{len,mute:mute||(audio&&!as),sound:!!as});
  }catch(e){console.warn(e);out?.cancel?.().catch?.(()=>{});if(!job.off)say('변환하지 못했어요. 세밀도를 낮추거나 더 짧게 해 보세요',8000)}
  if(enc&&enc.state!=='closed')enc.close();conv=null;busy=false;if(job.off)return leave();ui();if(src.k==='video'&&!made)src.el.play().catch(()=>{});
}

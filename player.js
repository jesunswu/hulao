const $=id=>document.getElementById(id),root=document.documentElement
const sceneOn=()=>root.dataset.stage==='show'
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const paintUI=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))
const audio=new Audio()
const duration=36,limit=35.9999
let time=0,playing=false,loop=0,drag=null,scrubbing=false,resume=false,silent=false,since=0,base=0
let hiddenTimer,hintTimer,refine,rate=1
const timeline=$('timeline')
function progress(s,n){
 const v=Math.round(n*100)+'%'
 $('task').textContent=s;$('progress').style.width=v;$('percent').textContent=v
 return paintUI()
}
function icon(id,name,label){
 $(id).querySelector('use').setAttribute('href','#'+name)
 $(id).setAttribute('aria-label',label)
}
function hint(s,t=2480){
 clearTimeout(hintTimer);$('hint').textContent=s;$('hint').classList.add('seen')
 hintTimer=setTimeout(()=>$('hint').classList.remove('seen'),t)
}
function wake(){
 clearTimeout(hiddenTimer)
 root.classList.remove('clean')
 if(playing)hiddenTimer=setTimeout(()=>{if(playing&&!scrubbing&&!drag)root.classList.add('clean')},1900)
}
function failure(err){
 if(root.dataset.stage==='error')return
 console.error(err)
 pause()
 $('cover').inert=false;root.dataset.stage='error'
 $('error').textContent=/webgl|context|显卡/i.test(err?.message||'')?
 '无法建立 4K 场景，请在 Chrome 或 Edge 开启硬件加速，关闭其他 3D 页面后重试。':
 '场景载入中断，请检查网络连接并重新载入。'
}
function mute(){
 audio.muted=!audio.muted
 const label=audio.muted?'开启声音':'静音'
 icon('audio',audio.muted?'mute':'sound',label)
 $('audio').title=label+' (M)'
}
async function full(){
 try{if(!document.fullscreenElement)await root.requestFullscreen();else await document.exitFullscreen()}
 catch(e){if(sceneOn())hint('请使用浏览器的全屏快捷键')}
}
document.addEventListener('fullscreenchange',()=>{
 const f=document.fullscreenElement
 icon('full',f?'shrink':'expand',f?'退出全屏':'全屏')
 $('full').title=(f?'退出全屏':'全屏')+' (F)'
 wake()
})
$('audio').onclick=mute;$('full').onclick=full;$('retry').onclick=()=>location.reload()
if(!document.fullscreenEnabled)$('full').hidden=true
function now(){
 return !playing?time:silent?base+rate*(performance.now()-since)/1000:audio.currentTime
}
function refresh(){
 const value=Math.min(duration,time)
 timeline.value=value
 $('scrub').style.setProperty('--done',value/duration*100+'%')
 const s='00:'+String(Math.floor(value)).padStart(2,'0')
 if($('current').textContent!==s)$('current').textContent=s
 const name=value<7.2?'迎面冲锋':value<17.64?'错马回身':value<25.38?'双剑架戟':'并骑再战'
 if($('chapter').textContent!==name)$('chapter').textContent=name
}
function request(){
 clearTimeout(refine)
 if(!loop&&sceneOn())loop=requestAnimationFrame(tick)
}
function tick(){
 loop=0
 if(!sceneOn())return
 if(playing){
    time=now()
    if(time>=duration||(!silent&&audio.ended)){home(true);return}
 }
 try{window.renderAt(clamp(time,0,limit),1)}catch(e){failure(e);return}
 refresh()
 if(playing)request()
 else refine=setTimeout(()=>{
   if(!sceneOn()||playing||scrubbing||drag||document.hidden)return
   try{window.renderAt(clamp(time,0,limit),7)}catch(e){failure(e)}
 },390)
}
function pause(){
 time=clamp(now(),0,duration)
 playing=false;audio.pause()
 icon('toggle','start','播放')
 wake()
}
function seek(t){
 time=base=clamp(t,0,duration);since=performance.now()
 if(!silent)audio.currentTime=time
 refresh();request();wake()
}
function noAudio(){
 if(silent)return
 silent=true;audio.pause();base=time;since=performance.now()
 $('audio').hidden=true
 if(sceneOn())hint('未能读取音轨，继续无声放映')
}
function play(){
 if(time>=duration-.009)seek(0)
 base=time;since=performance.now()
 playing=true
 if(!silent){
   if(Math.abs(time-audio.currentTime)>.022)audio.currentTime=time
   audio.play().catch(e=>{if(e.name!=='AbortError'&&playing)noAudio()})
 }
 icon('toggle','pause','暂停')
 wake();request()
}
function toggle(){
 if(playing){pause();request()}else play()
}
function speed(v){
 base=time=now();since=performance.now();rate=v
 audio.playbackRate=rate;$('speed').textContent=rate+'×'
 wake()
}
const casting=[
 {subject:'lu',time:20.997,yaw:.32},
 {subject:'guan',time:19.89,yaw:-.35},
 {subject:'zhang',time:19.14,yaw:.37}
]
function refreshCast(){
 document.querySelectorAll('#cast button').forEach((b,i)=>b.setAttribute('aria-pressed',String(window.liveView.subject===casting[i].subject)))
}
function setView(mode){
 root.dataset.view=mode
 const view=window.liveView,ground=mode==='ground',portrait=mode==='portrait'
 Object.assign(view,{mode,yaw:portrait ? .32 : -1.04,pitch:0,zoom:1})
 refreshCast()
 for(const [id,on,name,iconName,key] of [['view',ground,'近看马道','shoe','G'],['focus',portrait,'武将近景','portrait','P']]){
  const label=on?'刘备视角':name
  icon(id,on?'eye':iconName,label)
  $(id).querySelector('span').textContent=label
  $(id).title=label+' ('+key+')'
 }
 if(ground||portrait)hint(matchMedia('(pointer: coarse)').matches?'拖动环看 · 轻触播放或暂停':'拖动环看 · 滚轮调整远近 · 空格播放或暂停',2480)
 else $('hint').classList.remove('seen')
 wake();request()
}
function pickActor(index){
 const {time,...angle}=casting[index]
 Object.assign(window.liveView,angle,{zoom:1,pitch:0})
 refreshCast()
 seek(time)
}
const trackShots=[
 {time:1.35,yaw:2.62,pitch:.19,zoom:1},
 {time:22.25,yaw:-2.03,pitch:.24,zoom:.755},
 {time:19.66,yaw:2.62,pitch:.19,zoom:1}
]
function inspect(index){
 const {time,...angle}=trackShots[index]
 pause();Object.assign(window.liveView,angle);seek(time)
}
function change(){setView(root.dataset.view==='ground'?'ride':'ground')}
function portrait(){setView(root.dataset.view==='portrait'?'ride':'portrait')}
function home(end=false){
 pause();clearTimeout(refine);cancelAnimationFrame(loop);loop=0;drag=null
 scrubbing=resume=false
 $('cover').inert=false;root.dataset.stage='ready';root.dataset.view='ride'
 $('hint').classList.remove('seen')
 $('begin').querySelector('span').textContent=end?'再看一次':'开始观影'
}
function start(ground=false,portrait=false){
 if(root.dataset.stage!=='ready')return
 $('cover').inert=true;root.dataset.stage='show'
 window.liveView.subject='lu'
 setView(ground?'ground':portrait?'portrait':'ride')
 speed(ground||portrait ? .5 : 1)
 if(ground)inspect(0)
 else {seek(portrait?19.31:0);play()}
}
function repeat(){
 seek(0);if(!playing)play()
}
function jump(s){seek(now()+s)}
function step(s){pause();seek((Math.round(time*24)+s)/24)}
function keyboard(e){
 if(e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.code
 if(e.repeat&&!['ArrowLeft','ArrowRight','Comma','Period'].includes(k))return
 if(k==='KeyM')mute()
 else if(k==='KeyF')full()
 else if(root.dataset.stage==='ready'&&(k==='Space'||k==='KeyG'||k==='KeyP'))start(k==='KeyG',k==='KeyP')
 else if(!sceneOn())return
 else if(k==='Space')toggle()
 else if(k==='KeyG')change()
 else if(k==='KeyP')portrait()
 else if(/^Digit[123]$/.test(k)&&root.dataset.view==='portrait')pickActor(+k.slice(5)-1)
 else if(/^Digit[123]$/.test(k)&&root.dataset.view==='ground')inspect(+k.slice(5)-1)
 else if(k==='KeyR')repeat()
 else if(k==='KeyH')root.classList.toggle('clean')
 else if(k==='ArrowLeft'||k==='ArrowRight')jump(k==='ArrowLeft'?-2:2)
 else if(k==='Period'||k==='Comma')step(k==='Comma'?-1:1)
 else if(k==='Escape'&&!document.fullscreenElement){if(root.dataset.view!=='ride')setView('ride');else home()}
 else return
 e.preventDefault()
}
function controls(){
 $('begin').onclick=()=>start(false);$('road').onclick=()=>start(true)
 $('faces').onclick=()=>start(false,true)
 $('focus').onclick=portrait
 document.querySelectorAll('#cast button').forEach((b,i)=>b.onclick=()=>pickActor(i))
 $('home').onclick=()=>home()
 document.querySelectorAll('#details button').forEach((b,i)=>b.onclick=()=>inspect(i))
 $('view').onclick=change;$('toggle').onclick=toggle;$('again').onclick=repeat
 $('speed').onclick=()=>speed(rate===1 ? .5 : rate===.5 ? .25 : 1)
 audio.addEventListener('ended',()=>{if(playing&&!silent)home(true)})
 timeline.addEventListener('pointerdown',()=>{scrubbing=true;resume=playing;pause()})
 timeline.addEventListener('input',()=>seek(+timeline.value))
 function finishScrub(){
   if(!scrubbing)return
   scrubbing=false
   if(resume&&time<duration-.005)play()
   resume=false
   if(!playing)request()
 }
 window.addEventListener('pointerup',finishScrub)
 window.addEventListener('pointercancel',finishScrub)
 const canvas=$('hulao'),view=window.liveView
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failure(Error('WebGL context lost'))})
 canvas.onpointerdown=e=>{
  if(e.button!==0||!sceneOn()||drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:view.yaw,p:view.pitch,moved:false}
  wake()
 }
 canvas.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(Math.abs(dx)+Math.abs(dy)<4&&!drag.moved)return
   drag.moved=true
   if(view.mode==='ride')return
   const extent=Math.min(innerWidth,innerHeight*16/9)
   if(view.mode==='portrait'){
     view.yaw=clamp(drag.yaw-dx*3.8/extent,-1.38,1.38)
     view.pitch=clamp(drag.p+dy*.73/extent,-.19,.36)
   }else {
     view.yaw=drag.yaw-dx*5.8/extent
     view.pitch=clamp(drag.p+dy*2.2/extent,-.32,.34)
   }
   request()
 }
 canvas.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return
   const tap=!drag.moved;drag=null
   if(tap)toggle()
   else {wake();if(!playing)request()}
 }
 canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;wake()}
 canvas.addEventListener('wheel',e=>{
   if(view.mode==='ride'||e.ctrlKey)return
   const portrait=view.mode==='portrait'
   view.zoom=clamp(view.zoom*Math.exp(e.deltaY*.00098),portrait ? .64 : .62,portrait?1.552:1.06)
   e.preventDefault();request();wake()
 },{passive:false})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resume=false;if(playing)pause()}
  else request()
 })
 window.addEventListener('resize',request)
 window.addEventListener('pointermove',wake,{passive:true})
 window.addEventListener('pointerdown',wake,{passive:true})
 window.addEventListener('keydown',keyboard)
}

async function readAsset(key,url){
 if(key==='sound'){
    await new Promise(resolve=>{
     let done=false
     function complete(ok){if(done)return;done=true;if(!ok)noAudio();resolve()}
     audio.addEventListener('loadedmetadata',()=>complete(true),{once:true})
     audio.addEventListener('error',()=>{noAudio();complete(false)},{once:true})
     audio.preload='auto';audio.src=url;audio.load()
     setTimeout(()=>complete(audio.readyState>=1),5800)
    })
    return
 }
 const img=new Image()
 img.decoding='async';img.src=url
 try{await img.decode();window.PICS[key]=img}finally{URL.revokeObjectURL(url)}
}
async function boot(){
 Object.assign(window,{filmW:3840,filmH:2160,isLive:true,msaa:0,temporalScale:0,PICS:{},onBuild:progress})
 const bundles=[{"file":"battle-1.bin","size":6700000},{"file":"battle-2.bin","size":6700000},{"file":"battle-3.bin","size":6700000},{"file":"battle-4.bin","size":8142010},{"file":"battle-5.bin","size":8142010},{"file":"battle-6.bin","size":8142010},{"file":"battle-7.bin","size":8142010},{"file":"battle-8.bin","size":8142010},{"file":"battle-9.bin","size":8142002}]
 const resources=[["earth-map","image/webp",0,2954280],["cloth-map","image/webp",2954280,2287768],["cliff-norm","image/webp",5242048,2101406],["iron-map","image/webp",7343454,1878496],["horse-front","image/webp",9221950,763502],["warrior-portrait-guan","image/webp",9985452,736092],["iron-rough","image/webp",10721544,495182],["cliff-rough","image/webp",11216726,309586],["earth-norm","image/webp",11526312,3411938],["leather-map","image/webp",14938250,2131752],["cliff-map","image/webp",17070002,2008582],["leather-norm","image/webp",19078584,1646566],["cliff-height","image/jpeg",20725150,798149],["warrior-portrait-lu","image/webp",21523299,718584],["stone-norm","image/webp",22241883,556476],["iron-norm","image/webp",22798359,170156],["wet-norm","image/webp",22968515,7033098],["cloth-norm","image/webp",30001613,1969038],["warrior-cloak","image/webp",31970651,1024266],["horse-face","image/webp",32994917,701204],["wood-map","image/webp",33696121,354616],["sky","image/webp",34050737,335566],["wood-rough","image/webp",34386303,93674],["wet-map","image/webp",34479977,7626492],["sound","audio/mpeg",42106469,1441965],["earth-depth","image/webp",43548434,918938],["warrior-faces","image/webp",44467372,723388],["stone-map","image/webp",45190760,572578],["wet-height","image/webp",45763338,144576],["stone-rough","image/webp",45907914,2834],["dry-map","image/webp",45910748,9122322],["warrior-portrait-zhang","image/webp",55033070,907914],["cloth-rough","image/webp",55940984,605936],["leather-rough","image/webp",56546920,595164],["wood-norm","image/webp",57142084,299322],["dry-norm","image/webp",57441406,11181816],["horse-coat","image/webp",68623222,328830]]
 await progress('载入战场',.02)
 if(!window.WebGL2RenderingContext)throw Error('WebGL 2')
 const expected=bundles.reduce((a,b)=>a+b.size,0)
 let loaded=0
 const data=await Promise.all(bundles.map(async ({file,size})=>{
   let blob
   for(let attempt=0;attempt<3;attempt++){
     try{
       const r=await fetch(file,{cache:attempt?'reload':'default'})
       if(!r.ok)throw Error('HTTP '+r.status)
       blob=await r.blob()
       if(blob.size!==size)throw Error('incomplete '+file)
       break
     }catch(e){
       if(attempt===2)throw e
       await new Promise(resolve=>setTimeout(resolve,900*(attempt+1)))
     }
   }
   loaded+=size
   await progress('载入材质与声音',.03+.34*loaded/expected)
   return blob
 }))
 const pack=new Blob(data)
 for(let k=0;k<resources.length;k+=4){
   await Promise.all(resources.slice(k,k+4).map(async ([name,mime,start,length])=>{
     await readAsset(name,URL.createObjectURL(pack.slice(start,start+length,mime)))
   }))
   await progress('解码材质与声音',.37+.17*Math.min(1,(k+4)/resources.length))
 }
 await progress('构建三维场景',.55)
 await window.runScene()
 await progress('准备就绪',1)
 if($('hulao').getContext('webgl2').isContextLost())throw Error('WebGL context lost')
 controls();home()
}
boot().catch(failure)

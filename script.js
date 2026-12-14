const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const image = path => 'assets/images/'+path+'.webp'
const github = 'https://github.com/toreniv/'
const categories = ['All','Embedded Systems','Hardware & RTL','Robotics','AI & Computer Vision','Signal Processing']
const projects = [
 ['ResQBand × ResQVision','Every second counts.','LoRa · YOLO · CUDA','ResQVision','resqband/01_ResQBand_glove_receiver_concept',[1,4]],
 ['MIPS Processor','Five stages. Overlapping execution.','SystemVerilog · ModelSim','mips-from-single-cycle-to-pipeline','mips/prog2_waveform',[2]],
 ['LuxRover Vision','Perception in motion.','Raspberry Pi · OpenCV · MATLAB','luxrover-vision','luxrover/luxrover-hero',[1,3,4]],
 ['SmartBite Scale','Hardware meets intelligence.','Arduino Mega · HX711 · Bluetooth','SmartBite-Scale','smartbite/Capture_screen',[1,4]],
 ['BabyCry Distress Detector','Making sense of sound.','DSP · Python · MobileNetV2','babycry-distress-detector','babycry/result',[4,5]]
]

// A demonstration owns at most one pending callback. A hidden tab and a viewport
// exit suspend its remaining dwell time. A visitor's pause survives both.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
const showcases=new Set()
function updateShowcases(){
 for(const item of showcases)item.sync()
}
document.addEventListener('visibilitychange',updateShowcases)
document.addEventListener('fullscreenchange',updateShowcases)
window.addEventListener('pageshow',updateShowcases)
motionPreference.addEventListener('change',()=>{
 for(const item of showcases)item.preference()
})
function showcase({root,target=root,mount,name,advance,delay=0,manual,change}){
 const dock=document.getElementById('demoPlayback').content.firstElementChild.cloneNode(true)
 const toggle=dock.querySelector('button')
 const track=dock.querySelector('i')
 const explore=dock.querySelector('.explore')
 const events=new AbortController()
 let running=false,inView=false,paused=motionPreference.matches,auto=false
 let timer=null,due=0,remaining=delay,disposed=false
 root.classList.add('demonstration')
 root.dataset.demoName=name
 if(manual){
  explore.hidden=false
  explore.onclick=()=>pause(!paused)
 }
 mount(dock)
 function display(){
  const label=(paused?'Resume ':'Pause ')+name
  toggle.title=label;toggle.setAttribute('aria-label',label)
  dock.classList.toggle('manualMode',paused)
  root.classList.toggle('manualMode',paused)
  explore.textContent=paused?'Auto':'Manual'
  explore.title=paused?'Resume automatic playback':'Explore one step at a time'
  explore.setAttribute('aria-label',explore.textContent+' · '+explore.title+' · '+name)
  manual?.(paused)
  for(const node of root.querySelectorAll('output,[aria-live]'))node.setAttribute('aria-live',paused?'polite':'off')
 }
 function meter(value){track.style.transform='scaleX('+Math.max(0,Math.min(1,value))+')'}
 function schedule(){
  if(!running||timer!==null||!advance)return
  due=performance.now()+remaining
  timer=setTimeout(()=>{
   timer=null
   if(!running||document.hidden||!root.isConnected)return
   auto=true
   try{remaining=advance(meter)}finally{auto=false}
   schedule()
  },remaining)
 }
 function sync(){
  const full=document.fullscreenElement
  const active=!disposed&&inView&&!document.hidden&&!paused&&(!full||full.contains(root))
  root.classList.toggle('isPlaying',active)
  if(active===running)return
  running=active
  if(!running&&timer!==null){
   remaining=Math.max(0,due-performance.now())
   clearTimeout(timer);timer=null
  }
  change?.(running)
  schedule()
 }
 function pause(next){
  paused=next
  display();sync()
 }
 function interact(e){
  if(auto||paused||dock.contains(e.target))return
  if(e.type==='pointerdown'&&!e.target.matches('input[type=range]'))return
  if(e.type==='keydown'&&!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key))return
  if(e.target.closest('button,input,summary'))pause(true)
 }
 for(const type of ['click','input','pointerdown','keydown'])root.addEventListener(type,interact,{capture:true,signal:events.signal})
 toggle.onclick=()=>pause(!paused)
 const observer=new IntersectionObserver(entries=>{
  const e=entries[entries.length-1]
  inView=e.isIntersecting&&e.intersectionRatio>=.45
  sync()
 },{threshold:[0,.45]})
 observer.observe(target)
 const item={sync,preference:()=>pause(motionPreference.matches)}
 showcases.add(item);display()
 return {meter,pause,dispose(){
  disposed=true;sync();observer.disconnect();events.abort();showcases.delete(item)
 }}
}



function choices(parent,labels,change){
 parent.innerHTML=labels.map(x=>'<button>'+x+'</button>').join('')
 const buttons=[...parent.children]
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(el=>el.setAttribute('aria-pressed',el===b))
  change(i)
 })
 buttons[0].click()
}
const menu=$('#menu')
function toggle(open){
 $('#nav').classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'Close':'Menu'
}
menu.onclick=()=>toggle(!$('#nav').classList.contains('open'))
$('header').addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const video=$('video'), film=$('.film')
let paused=reduce,visible=false,started=false
function playback(){
 if((visible||document.fullscreenElement===film)&&!paused&&!document.hidden)video.play().catch(()=>{})
 else video.pause()
}
new IntersectionObserver(entries=>{
 const entry=entries.at(-1)
 visible=entry.isIntersecting&&entry.intersectionRatio>=.45
 playback()
},{threshold:[0,.45]}).observe(video)
document.addEventListener('visibilitychange',playback)
motionPreference.addEventListener('change',e=>{if(e.matches){paused=true;playback()}})
video.onplay=()=>{started=true;film.classList.add('playing');$('#play').textContent='Pause'}
video.onpause=()=>$('#play').textContent='Play'
$('#play').onclick=()=>{started=true;paused=!video.paused;playback()}
$('#sound').onclick=()=>{video.muted=!video.muted;$('#sound').textContent=video.muted?'Unmute':'Mute'}
$('#full').onclick=async()=>{if(!started){started=true;paused=false;playback()}
 try{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(film.requestFullscreen)await film.requestFullscreen()
 else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen()
 else film.classList.toggle('wide')
 }catch{film.classList.toggle('wide')}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')film.classList.remove('wide')})
$('#watch').onclick=()=>{started=true;video.currentTime=0;paused=false;visible=true;playback();$('#full').click()}
video.onerror=()=>{$('.controls').textContent='Concept film unavailable · Poster preview'}

function figure(src,caption){
 return `<figure><img loading="lazy" src="${image(src)}" alt="${caption}"><figcaption>${caption}</figcaption></figure>`
}
function expand(title,body){return '<details><summary>'+title+'</summary>'+body+'</details>'}
function rescue(box){
 box.innerHTML=`<h3>01 · The challenge</h3><p>An aerial image shows where people are. Wearable sensors add physiological context. This AI-generated film imagines how the two could work together.</p>
 <div class="flow">ResQBand → Physiological telemetry<br>ResQVision → Aerial imagery
 <svg viewBox="0 0 400 46" aria-hidden="true"><path d="M80 0V18H200V46M320 0V18H200"/></svg>Data fusion → Medical dashboard</div>
 <h3>02 · ResQBand hardware</h3><div class="hot"><img src="${image(projects[0][4])}" alt="Concept rendering of black glove and external receiver">
 <button style="left:18%;top:38%" aria-label="1 Glove sensor">1</button><button style="left:17%;top:70%" aria-label="2 Telemetry">2</button><button style="left:68%;top:50%" aria-label="3 Receiver">3</button></div>
 <output id="hottext"></output>
 ${expand('Prototype architecture',figure('resqband/06_ResQBand_architecture','ResQBand system design'))}
 <h3>03 · ResQVision computer vision</h3><p>Drag to compare the input scene with the project’s detection preview. YOLO locates people. The boxes alone cannot establish medical status.</p>
 <div class="compare"><img src="${image('resqvision/input_scene')}" alt="Input scene"><img src="${image('resqvision/detection_result')}" alt="Detection overlay"></div>
 <input aria-label="Input versus detection" type="range" value="50">
 <h3>04 · Multimodal data fusion</h3><p>The simulation pairs visual detections with synthetic telemetry. Scaled dot-product attention computes a weighted mix of values for each input.</p>
 ${expand('Inspect the attention output',figure('resqvision/engineering_evidence','Engineering evidence from ResQVision'))}
 <h3>05 · GPU acceleration</h3><p>The tiled CUDA implementation reuses matrix data in shared memory. Compare the reported speedup against the naive CPU implementation on an NVIDIA Tesla T4, with feature dimension d = 64.</p>
 <div id="bars"></div>
 <h3>06 · Engineering results</h3><p>At N = 1,024 the attention benchmark took 142.56 ms on CPU, 3.99 ms with basic CUDA and 1.07 ms with tiled CUDA. These timings cover the computation, excluding the rest of the application.</p>
 ${expand('View measured performance',figure('resqvision/cuda_performance','Public benchmark capture'))}
 <h3>07 · Future integration</h3><p>ResQBand is a wearable prototype. Connecting its live data to ResQVision remains a concept. The combined system has no clinical validation or operational deployment.</p>
 ${figure('resqvision/resqvision_dashboard','Simulated monitoring dashboard')}`
 all('.hot button').forEach((b,i)=>b.onclick=()=>{
 all('.hot button').forEach((node,j)=>node.setAttribute('aria-pressed',i===j))
 $('#hottext').textContent=['01 / Optical sensing · The glove houses the wearable sensor assembly.','02 / Embedded control · The prototype evaluated LoRa for wireless telemetry.','03 / External receiver · A separate display presents readings for review.'][i]
 })
 $('.hot button').click()
 box.querySelector('input').oninput=e=>$('.compare').style.setProperty('--split',e.target.value+'%')


}

// Instruction indices stay stable across IF, ID, EX, MEM, WB and the timing table.
// Only the listed instructions are tracked. Trailing fetches are omitted.
function pipeline(box,variant='lab'){
 const presenting=variant==='showcase'
 const names=['IF','ID','EX','MEM','WB']
 const labels=['Fetch','Decode','Execute','Memory','Write-back']
 const colors=['#a5caff','#d5afff','#f2bf88','#84e3ca']
 const examples=[
  ['Forwarding',['ADD R1, R2, R3','SUB R4, R1, R5']],
  ['Load-use stall',['LW R1, 0(R2)','ADD R3, R1, R4']],
  ['Branch flush',['BEQ R1, R1, target','ADD R2, R3, R4','SUB R5, R6, R7','OR R8, R9, R10']]
 ]
 // A trace entry is the current cycle, before the next rising edge.
 function trace(mode,program){
  const frames=[]
  let slots=[0,null,null,null,null],next=1,bubble=false,redirect=false
  while(slots.some(x=>x!==null)){
   const [f,d,e,m,w]=slots
   const stall=mode===1&&e===0&&d===1
   const taken=mode===2&&e===0
   const source=mode===0&&e===1&&m===0?3:mode===1&&e===1&&w===0?4:null
   frames.push({slots,stall,taken,source,bubble,redirect})
   const fetch=()=>next<program.length?next++:null
   if(taken)slots=[fetch(),null,null,e,m]
   else if(stall)slots=[f,d,null,e,m]
   else slots=[fetch(),f,d,e,m]
   bubble=stall;redirect=taken
  }
  return frames
 }
 box.innerHTML=`<div class="pipeLab">
 <div class="scenarios" role="group" aria-label="Instruction sequence"></div>
 <p class="educational">Educational model of the RTL control rules. No SystemVerilog runs in the browser.</p>
 <div class="pipeControls"><button data-key="prev">Previous</button><button data-key="play">Play</button><button data-key="step">Step +1</button><button data-key="reset">Reset</button><b></b></div>
 <svg class="dataPath" viewBox="0 0 1000 260" role="img" aria-label="Five pipeline stages and four register boundaries"></svg>
 <output class="event" aria-live="polite"></output>
 <div class="timing"></div></div>`
 const q=selector=>box.querySelector(selector)
 const svg=q('.dataPath'),clock=q('.pipeControls b'),status=q('output')
 const [prev,play,step,reset]=box.querySelectorAll('.pipeControls button')
 let current=0,frames,program,timer,mode,lastCycle=-1,director
 function stop(){clearInterval(timer);timer=null;play.textContent='Play'}
 function draw(){
  const frame=frames[current],{slots,source,stall,taken,bubble,redirect}=frame
  const done=current===frames.length-1
  if(done)stop()
  prev.disabled=current===0;step.disabled=done
  director?.meter((current+1)/frames.length)
  clock.textContent='Cycle '+(current+1)+' / '+frames.length
  const compact=box.clientWidth<620
  const h=compact?355:285
  svg.setAttribute('viewBox','0 0 1000 '+h)
  const center=h/2
  const tone=source?colors[0]:taken||redirect?'#ffbd99':'#e0c1ff'
  const route=source?'M'+(source*200+100)+' '+(center+55)+'V'+(h-29)+'H500V'+(center+56):
   stall||taken?'M500 '+(center-55)+'V15H100V'+(center-55):''
  const wiring=route?`<path class="running" d="${route}" fill="none" stroke="${tone}" stroke-width="4"/>
   <path fill="${tone}" d="${source?'M490 '+(center+68)+'h20l-10 -15Z':'M90 '+(center-68)+'h20l-10 15Z'}"/>
   ${source?'':'<path stroke="'+tone+'" stroke-width="3" d="M300 15V'+(center-53)+'"/>'}`:''
  const top=stall?'Hold IF/ID · clear ID/EX':taken?'Redirect PC · clear both registers':redirect?'Target fetched': 'Instruction flow →'
  const legend=source?(source===3?'EX/MEM → ALU A':'MEM/WB → ALU A'):''
  const blocks=slots.map((id,i)=>{
   const x=i*200+100,valid=id!==null
   const color=valid?colors[id]:'#8995b1'
   const op=valid?program[id].split(' ')[0]:bubble&&i===2?'NOP':redirect&&(i===1||i===2)?'Flush':'—'
   const moving=valid&&Math.abs(current-lastCycle)===1&&frames[lastCycle]?.slots.indexOf(id)!==i
   const active=valid&&i<4&&!((stall||taken)&&i<2)
   return `<g transform="translate(${x} ${center})">
   <rect x="-79" y="-54" width="158" height="108" rx="9" fill="${color}" fill-opacity="${valid ? .13 : .035}" stroke="${color}" stroke-opacity="${valid ? .8 : .26}"/>
   <text y="-9" fill="${color}" font-size="${compact?38:25}">${names[i]}</text>
   <text y="34" fill="${color}" font-size="${compact?35:22}" font-weight="600" class="${moving?(lastCycle>current?'m-return':'m-travel'):''}">${op}</text>
   <text y="-72" fill="#adb6cf" font-size="18">${compact?'':labels[i]}</text>
   ${i===4?'':`<path d="M79 0h42" stroke="${active?color:'#46516c'}" stroke-width="4" class="${active?'running':''}"/>
   <rect x="95" y="-32" width="10" height="64" rx="4" fill="${(stall||taken)&&i<2?tone:'#8290b0'}"/>
   <text x="100" y="87" fill="#d3daf0" font-size="${compact?30:17}">${['IF/ID','ID/EX','EX/MEM','MEM/WB'][i]}</text>`}
   </g>`
  }).join('')
  svg.innerHTML=`<g text-anchor="middle" font-family="Plex,monospace">${blocks}${wiring}
   <text x="${compact?500:760}" y="${compact?74:24}" font-size="${compact?30:16}" fill="${stall||taken?tone:'#b4c1de'}">${top}</text>
   <text x="${compact?240:245}" y="${compact?h-42:h-21}" font-size="${compact?30:18}" fill="${tone}">${legend}</text></g>`
  lastCycle=current
  let msg='Each instruction advances one stage at the next clock edge.'
  if(!current)msg='Fetch the first instruction. The later stages are still empty.'
  else if(stall)msg='LW is in EX. ADD needs R1 before the load has returned. Hold the PC and IF/ID for one cycle and clear ID/EX.'
  else if(bubble)msg='A bubble occupies EX while LW reads memory. ADD stays in decode for this extra cycle.'
  else if(taken)msg='BEQ resolves in EX. Both operands are R1, so the branch is taken. Discard ADD in ID and SUB in IF at the next edge.'
  else if(redirect)msg='Both younger instructions have been cleared. Fetch OR at the branch target. The branch itself makes no register write.'
  else if(source)msg=source===3?'Forward A = 10. The ADD result in EX/MEM feeds SUB directly, before R1 is written back.':'Forward A = 01. MEM/WB now supplies the loaded R1 to ADD. No second stall is needed.'
  else if(done)msg='The final instruction reaches write-back. The example is complete.'
  else if(mode===2&&current===4)msg='The target instruction reaches decode. The discarded instructions cannot change architectural state.'
  else if(mode===0&&current===2)msg='ADD computes R1. SUB is decoding and will need the result in EX on the next cycle.'
  status.textContent=msg
  svg.setAttribute('aria-label',slots.map((id,i)=>names[i]+': '+(id===null?'empty':program[id])).join('. ')+'. '+msg)
  q('.timing').innerHTML=`<table><caption>Instruction timing · clock cycles</caption><thead><tr><th scope="col">Instruction</th>${frames.map((_,j)=>'<th scope="col" '+(current===j?'aria-current="step"':'')+'>'+ (j+1)+'</th>').join('')}</tr></thead>
   <tbody>${program.map((op,id)=>`<tr style="--lane:${colors[id]}"><th scope="row">${op}</th>${frames.map((f,j)=>{
   const s=f.slots.indexOf(id)
   const value=s>=0?names[s]:f.redirect&&(id===1||id===2)?'×':''
   return '<td class="'+(j===current?'now':j>current?'later':'past')+'">'+value+'</td>'
  }).join('')}</tr>`).join('')}</tbody></table>
  <div class="timingKey">${['R1 connects ADD to SUB.','Repeated ID marks the one-cycle hold.','× marks a discarded instruction. OR is the target.'][mode]}</div>`
 }
 function select(i){stop();lastCycle=-1;mode=i;program=examples[i][1];frames=trace(i,program);current=0;draw()}
 prev.onclick=()=>{stop();current=Math.max(0,current-1);draw()}
 step.onclick=()=>{stop();current=Math.min(frames.length-1,current+1);draw()}
 reset.onclick=()=>select(mode)
 choices(q('.scenarios'),examples.map(ex=>ex[0]),select)
 const root=q('.pipeLab')
 let labObserver,labVisible=true,requested=false
 function manualRun(){
  stop()
  if(!requested)return
  play.textContent='Pause'
  if(!labVisible||document.hidden)return
  timer=setInterval(()=>{
   if(!box.isConnected||document.hidden)return stop()
   current++;draw()
   if(step.disabled)requested=false
  },1250)
 }
 if(presenting){
  root.classList.add('showcasePipe')
  play.hidden=true
  director=showcase({
   root,target:svg,name:'pipeline',delay:1150,
   mount:dock=>q('.pipeControls').append(dock),
   manual:paused=>{for(const b of [prev,step,reset])b.hidden=!paused},
   advance:()=>{
    if(current===frames.length-1){
     q('.scenarios').children[(mode+1)%examples.length].click()
     return 1250
    }
    current++;draw()
    const f=frames[current]
    if(current===frames.length-1)return 2600
    return f.source||f.stall||f.taken||f.bubble||f.redirect?2900:1150
   }
  })
  director.meter(1/frames.length)
 }else{
  // Lab playback only starts by request. A suspended manual run may resume.
  root.addEventListener('click',e=>{if(e.target.closest('button')&&e.target!==play)requested=false},true)
  play.onclick=()=>{
   if(step.disabled){current=0;draw()}
   requested=!requested;manualRun()
  }
  labObserver=new IntersectionObserver(([entry])=>{labVisible=entry.isIntersecting;manualRun()})
  labObserver.observe(root)
  document.addEventListener('visibilitychange',manualRun)
 }
 let narrow=box.clientWidth<620
 const observer=new ResizeObserver(()=>{if(narrow!==(box.clientWidth<620)){narrow=!narrow;draw()}})
 observer.observe(box)
 return (dispose=false)=>{
  stop()
  if(dispose){
   observer.disconnect();labObserver?.disconnect();director?.dispose()
   document.removeEventListener('visibilitychange',manualRun)
  }
 }
}

function mipsShowcase(article){
 const local=s=>article.querySelector(s)
 const base='assets/images/mips/'
 local('.chapterHead').replaceWith(document.getElementById('processorIntro').content.cloneNode(true))
 local('.evidence').append(document.getElementById('processorEvidence').content.cloneNode(true))
 const programs=[
  ['Arithmetic and memory','Exercise arithmetic, logic, branching and the final memory write.','Initial immediates 5 and 12','0x54','0x07','7',21,0,'prog1_waveform'],
  ['Greatest common divisor','Check a subtraction loop with conditional branches.','120 and 180','0x00','0x3C','60',26,4,'prog2_waveform'],
  ['Factorial','Verify repeated arithmetic and nested loop control.','7!','0x00','0x13B0','5,040',45,8,'waveform_prog3'],
  ['Store-data forwarding','Store the sum immediately after ADD, using the forwarded value.','5 + 3','0x00','0x08','8',6,0,'prog4_waveform']
 ]
 const viewer=local('.viewer'),windowEl=local('.waveWindow'),wave=local('.waveWindow img')
 const [minus,plus,fit,full]=viewer.querySelectorAll('button')
 let zoom=1,drag=null
 function magnify(n){
  const x=(windowEl.scrollLeft+windowEl.clientWidth/2)/zoom
  const y=(windowEl.scrollTop+windowEl.clientHeight/2)/zoom
  zoom=Math.max(1,Math.min(5,n))
  wave.style.width=zoom*100+'%'
  wave.style.height=zoom*100+'%'
  windowEl.scrollTo(zoom===1?0:x*zoom-windowEl.clientWidth/2,zoom===1?0:y*zoom-windowEl.clientHeight/2)
  minus.disabled=zoom===1;plus.disabled=zoom===5
  windowEl.classList.toggle('zoomed',zoom>1)
  fit.textContent=zoom===1?'Fit':'Fit · '+zoom+'×'
 }
 minus.onclick=()=>magnify(zoom-1)
 plus.onclick=()=>magnify(zoom+1)
 fit.onclick=()=>magnify(1)
 windowEl.onkeydown=e=>{
  const moves={ArrowLeft:[-72,0],ArrowRight:[72,0],ArrowUp:[0,-72],ArrowDown:[0,72]}
  if(moves[e.key])windowEl.scrollBy(...moves[e.key])
  else if(e.key==='+'||e.key==='=')magnify(zoom+1)
  else if(e.key==='-')magnify(zoom-1)
  else if(e.key==='0')magnify(1)
  else return
  e.preventDefault()
 }
 windowEl.onpointerdown=e=>{
  if(zoom===1)return
  windowEl.setPointerCapture(e.pointerId)
  drag=[e.clientX+windowEl.scrollLeft,e.clientY+windowEl.scrollTop]
 }
 windowEl.onpointermove=e=>{if(drag)windowEl.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)}
 windowEl.onlostpointercapture=windowEl.onpointercancel=windowEl.onpointerup=()=>drag=null
 function screenState(){
  full.textContent=document.fullscreenElement===viewer||viewer.classList.contains('expanded')?'Exit fullscreen':'Fullscreen'
  magnify(1)
 }
 function fallback(){viewer.classList.toggle('expanded');screenState();full.focus()}
 full.onclick=async()=>{
  if(viewer.classList.contains('expanded'))return fallback()
  try{
   if(document.fullscreenElement===viewer)await document.exitFullscreen()
   else if(viewer.requestFullscreen)await viewer.requestFullscreen()
   else fallback()
  }catch{fallback()}
 }
 viewer.addEventListener('fullscreenchange',screenState)
 viewer.addEventListener('keydown',e=>{if(e.key==='Escape'&&viewer.classList.contains('expanded'))fallback()})
 choices(local('.testTabs'),programs.map(p=>p[0]),i=>{
  const [name,objective,input,address,value,decimal,cycles,flushes,file]=programs[i]
  local('.testFacts').innerHTML=`<div><b>Program 0${i+1}</b><p>${objective}</p></div><dl>
   <div><dt>Input</dt><dd>${input}</dd></div>
   <div><dt>Expected write</dt><dd>mem[${address}] = ${value}</dd></div>
   <div><dt>Reported value</dt><dd>${value} · ${decimal} decimal</dd></div>
   <div><dt>Status</dt><dd>Passed</dd></div></dl>
   <span>${cycles} pipeline cycles · 0 stalls · ${flushes} flushes</span>`
  wave.src=base+file+'.png'
  wave.alt='ModelSim capture for '+name
  local('.waveFoot a').href=wave.src
  windowEl.style.aspectRatio='554 / '+[206,273,228,163][i]
  magnify(1)
  if(!reduce)wave.animate([{opacity:.4},{opacity:1}],{duration:320})
 })
 const strip=local('.compareCore')
 strip.innerHTML=['IF','ID','EX','MEM','WB'].map(name=>'<span>'+name+'</span>').join('')
 choices(local('.compareControls'),['Single-cycle baseline','My five-stage extension'],i=>{
  strip.classList.toggle('splitCore',!!i)
  local('.compareText').textContent=i?'Four register boundaries let five instructions overlap. A load-use dependency still costs one cycle.':'One instruction completes per clock. The longest path determines the minimum clock period.'
 })
 const conclusion=local('.sources')
 const source=conclusion.querySelector('a')
 source.className='m-source'
 source.textContent='View source on GitHub ↗'
 const next=document.createElement('a')
 next.href='#lux'
 next.className='m-next'
 next.innerHTML='<span>Next project</span> LuxRover Vision ↓'
 conclusion.replaceChildren(source,next)
 next.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  event.stopPropagation()
  const target=document.getElementById('lux')
  const finish=()=>{target.tabIndex=-1;target.focus({preventScroll:true});history.replaceState(null,'','#lux')}
  if(heroScroll&&!reduce)heroScroll.scrollTo(target,{offset:-72,duration:.75,onComplete:finish})
  else{target.scrollIntoView({behavior:reduce?'instant':'smooth'});finish()}
 })
 if(!reduce&&window.gsap&&window.ScrollTrigger)gsap.from(local('.silicon img'),{scale:1.045,opacity:.45,duration:.85,ease:'power2.out',scrollTrigger:{trigger:article,start:'top 92%',once:true}})
}




function rover(box){
 box.innerHTML=`<p>Navigation simulation · Assume a stable sign detection. Move the obstacle closer to see ultrasonic sensing take priority below 22 cm.</p>
 <div class="row signs"></div><svg viewBox="0 0 400 180" aria-label="Rover camera field and obstacle"><path fill="#5ac8fa22" stroke="#5ac8fa" d="M200 145L90 5H310Z"/><rect x="177" y="130" width="46" height="45" rx="10" fill="#8999ad"/><text x="200" y="161" text-anchor="middle" font-size="25"></text><rect x="164" width="72" height="9" rx="4" fill="#4fe3c1"/></svg>
 <label>HC-SR04 distance<input type="range" min="5" max="100" value="65"></label><output></output><div class="capture"></div>
 ${figure('luxrover/luxrover-hero','Two-wheel prototype with Raspberry Pi 4 and Pi Camera V2')}`
 const range=box.querySelector('input')
 choices($('.signs'),['Clear','Left','Right','Stop'],i=>{
 $('.capture').innerHTML=i?figure('luxrover/'+['','left-turn','right-turn','stop-sign'][i]+'-detection','OpenCV detection preview'):''
 range.oninput=()=>{
 const near=range.value<22
 box.querySelector('rect:last-child').setAttribute('y',120-range.value*1.1)
 box.querySelector('text').textContent=near?'?':['↑','←','→','■'][i]
 box.querySelector('output').textContent=range.value+' cm · '+(near?'Brake and check side clearance':['Drive forward','Turn left','Turn right','Stop'][i])
 }
 range.oninput()
 })
}

function scale(box){
 box.innerHTML=`<p>Demo mode · Adjust a simulated load below the original app screens. The screenshots show recorded values.</p>
 <div class="row screens"></div><img id="phone" alt="SmartBite app"><output id="weight"></output>
 <input type="range" min="0" max="1000" value="250" aria-label="Simulated grams">
 <div class="flow" style="color:#175797">Load cell → HX711 → Arduino Mega → HC-06 Bluetooth → Mobile app → AI meal analysis</div>
 ${figure('smartbite/circuit','Load cell and controller wiring')}`
 choices($('.screens'),['Connect','Dashboard','Capture'],i=>$('#phone').src=image('smartbite/'+['First','Home','Capture'][i]+'_screen'))
 $('#weight').innerHTML='<b>250</b> g'

 box.querySelector('input').oninput=e=>$('#weight').textContent=e.target.value+' g'
}

// A 40 ms chirp sampled at 16 kHz. Cache the windowed Fourier basis for the Mel axis.
let basis
function signal(canvas,hz){
 const c=canvas.getContext('2d'),sr=16000,N=128,rows=96,cols=160
 canvas.width=1100;canvas.height=380
 if(!basis)basis=Array.from({length:rows},(_,row)=>{
 const f=700*(Math.pow(1+5400/700,1-row/rows)-1)
 const real=new Float32Array(N),imag=new Float32Array(N)
 for(let j=0;j<N;j++){
 const phase=2*Math.PI*f*j/sr,weight=.5-.5*Math.cos(2*Math.PI*j/(N-1))
 real[j]=weight*Math.cos(phase);imag[j]=weight*Math.sin(phase)
 }
 return {real,imag}
 })
 const values=new Float32Array(640+N)
 c.strokeStyle='#a2eaff';c.lineWidth=2;c.beginPath()
 for(let j=0;j<640;j++){
 const t=j/640,a=.25+.75*Math.sin(t*12)**2
 const phase=2*Math.PI*hz*.04*(t+t*t)/2
 const v=a*(Math.sin(phase)+.35*Math.sin(phase*2)+.16*Math.sin(phase*3))
 values[j+N/2]=v
 c.lineTo(j*1100/640,93+v*67)
 }
 c.stroke()
 const tmp=document.createElement('canvas');tmp.width=cols;tmp.height=rows
 const g=tmp.getContext('2d'),img=g.createImageData(cols,rows)
 for(let r=0;r<rows;r++){
 const {real,imag}=basis[r]
 for(let x=0;x<cols;x++){
 let re=0,im=0
 for(let j=0;j<N;j++){
 const v=values[x*4+j];re+=v*real[j];im+=v*imag[j]
 }
 const a=Math.max(0,Math.min(1,(Math.log10(re*re+im*im+1e-7)+2)/5))
 const i=(r*cols+x)*4
 img.data[i]=16+260*a*a;img.data[i+1]=14+146*a*a;img.data[i+2]=30+225*Math.sin(a*2.55);img.data[i+3]=255
 }
 }
 g.putImageData(img,0,0);c.drawImage(tmp,0,192,1100,188)
}
function audioDemo(box){
 box.innerHTML=`<p>Synthetic chirp · The upper trace shows amplitude over 40 ms. The lower plot shows short-time spectral energy on a Mel frequency axis. A 128-sample Hann window separates the fundamental and its harmonics.</p>
 <canvas aria-label="Waveform and Mel-scaled spectrogram"></canvas><label>Center frequency<input type="range" min="150" max="1200" value="540"></label><output></output>`
 const r=box.querySelector('input')
 r.oninput=()=>{signal(box.querySelector('canvas'),+r.value);box.querySelector('output').textContent=r.value+' Hz · '+Math.round(2595*Math.log10(1+r.value/700))+' mel'}
 r.oninput()
}
function instrument(box,labels,body){
 box.innerHTML='<div class="labScope"><div class="rack"><div class="bank"></div></div>'+body+'</div>'
 const root=box.firstElementChild
 const find=s=>root.querySelector(s)
 return {root,find,start(name,target,advance,delay){
  return showcase({root,target:find(matchMedia('(max-width:760px)').matches?'.rack':target),name,advance,delay,mount:d=>find('.rack').append(d)})
 },select:cb=>choices(find('.bank'),labels,cb)}
}

// Each network is a list of parallel branches. Each branch contains
// successive rows of switches, with parallel devices within a row.
function cmos(type,A,B){
 const nets={A,B},cells=[]
 function cell(out,up,down){
  function network(branches,p){
   return branches.map(rows=>{
    const switches=rows.map(row=>row.map(key=>({key,on:nets[key]===(p?0:1)})))
    return {switches,live:switches.every(row=>row.some(t=>t.on))}
   })
  }
  const high=network(up,true),low=network(down,false)
  const value=+high.some(b=>b.live)
  if(value===+low.some(b=>b.live))throw Error('Floating or shorted node '+out)
  nets[out]=value
  cells.push({high,low,out,value})
 }
 function inv(k,out){cell(out,[[[k]]],[[[k]]])}
 if(type==='NOT')inv('A','Y')
 else if(type==='XOR'||type==='XNOR'){
  inv('A','A′');inv('B','B′')
  const [b,nb]=type==='XOR'?['B','B′']:['B′','B']
  cell('Y',[[['A',b],['A′',nb]]],[[['A'],[b]],[['A′'],[nb]]])
 }else{
  const par=[[['A','B']]],series=[[['A'],['B']]]
  const nand=type.endsWith('AND'),extra=type[0]!=='N'
  cell(extra?'Z':'Y',nand?par:series,nand?series:par)
  if(extra)inv('Z','Y')
 }
 return {nets,cells}
}
function labTrace(d,cls=''){return '<path class="'+cls+'" d="'+d+'"/>'}
function labText(x,y,msg,cls=''){return '<text x="'+x+'" y="'+y+'" class="'+cls+'">'+msg+'</text>'}
function labSVG(w,h,title,body){return '<svg role="img" aria-label="'+title+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>'}
function transistorCell({high,low,out,value}){
 const wide=[...high,...low].some(b=>b.switches.length>1||b.switches[0].length>1)
 const w=wide?248:144,x=w/2
 let s=labText(x,15,'VDD')+labTrace('M'+(x-13)+' 23h26 M'+x+' 23V35',value?'hot':'')
 s+=labTrace('M'+x+' 345v10m-14 0h28m-23 5h18m-13 5h8',value?'':'cold')+labText(x,382,'GND')
 function draw(branches,p){
  const y0=p?35:190, end=y0+155,color=p?'hot':'cold'
  branches.forEach((branch,i)=>{
   const rows=branch.switches,h=155/rows.length
   const bx=branches.length===1?x:x+(i?52:-52)
   rows.forEach((row,j)=>row.forEach(({on,key},k)=>{
    const cx=row.length===1?bx:x+(k?52:-52)
    const y=y0+h*j,cy=y+h/2
    const cls=branch.live&&on?color:on?'on':''
    const a=j?bx:x,b=j===rows.length-1?x:bx
    s+=labTrace('M'+a+' '+y+'H'+cx+'V'+(cy-17)+'h-13 M'+b+' '+(y+h)+'H'+cx+'V'+(cy+17)+'h-13',cls)
    s+='<g transform="translate('+cx+' '+cy+')">'+labTrace('M-13 -22v44 M-19 -16v32 M-44 0H'+(p?-29:-19),on?'on':'')
    if(p)s+='<circle cx="-24" r="5" class="'+(on?'on':'')+'"/>'
    s+=labText(-54,5,key)+labText(19,5,on?'ON':'OFF',on?'on':'')+'</g>'
    if(branch.live&&on)s+=labTrace('M'+a+' '+y+'H'+cx+'V'+(cy-17)+'h-13v34h13V'+(y+h)+'H'+b,'pulse '+color)
   }))
  })
 }
 draw(high,true);draw(low,false)
 const c=value?'hot':'cold'
 s+=labTrace('M'+x+' 190H'+(w-43),c)+'<circle cx="'+x+'" cy="190" r="4" class="node '+c+'"/>'+labText(w-22,195,out+'='+value,c)
 return labSVG(w,390,out+' CMOS stage, '+(value?'pull-up':'pull-down')+' conducting',s)
}
function symbolSVG(type,{A,B,Y}){
 const not=type==='NOT',and=type.endsWith('AND'),bubble=type.startsWith('N')||type==='XNOR'
 let s=labTrace(not?'M90 21L179 70L90 119Z':and?'M90 24H134A46 46 0 0 1 134 116H90Z':'M82 24Q120 70 82 116Q153 119 185 70Q153 21 82 24Z','gateBody')
 if(type.startsWith('X'))s+=labTrace('M72 24Q110 70 72 116','gateBody')
 const tip=not?179:and?180:185
 if(bubble)s+='<circle class="gateBody" cx="'+(tip+7)+'" cy="70" r="7"/>'
 function lead(k,v,y,a,b,label){
  const c=v?'hot':'cold',d='M'+a+' '+y+'H'+b
  return labTrace(d,c)+labTrace(d,c+' pulse')+labText(label,y+5,k+'='+v,c)
 }
 s+=lead('A',A,not?70:49,46,not||and?90:type[0]==='X'?87:97,23)
 if(!not)s+=lead('B',B,91,46,and?90:type[0]==='X'?87:97,23)
 return labSVG(300,140,type+' output '+Y,s+lead('Y',Y,70,tip+(bubble?14:0),254,277))
}
function logic(box){
 const expressions={NOT:'¬A',NAND:'¬(A ∧ B)',NOR:'¬(A ∨ B)',AND:'A ∧ B',OR:'A ∨ B',XOR:'A ⊕ B',XNOR:'¬(A ⊕ B)'}
 const gates=Object.keys(expressions)
 const {find,start,select}=instrument(box,gates,`
 <div class="deviceGrid"><div class="logicPanel"><h4>Logic level</h4><output></output><div class="symbol"></div><div class="pins"></div>
 <h4>Truth table</h4><div class="truth"></div></div>
 <div class="silicon"><h4>CMOS switching network</h4><div class="railKey">PMOS · pull-up</div><div class="cells"></div><div class="railKey">NMOS · pull-down</div>
 <div class="key"><span>1 · VDD</span><span>0 · GND</span> ON · closed switch</div></div></div>
 <div class="labCaption">Matching labels share a net. <span></span> Ideal switches only, without SPICE timing or device physics.</div>`)
 let mode,index=0,count,control
 function render(){
  const a=count===2?index:index>>1,b=index&1
  const {nets,cells}=cmos(mode,a,b)
  find('output').textContent='Y = '+expressions[mode]+' = '+nets.Y
  find('.symbol').innerHTML=symbolSVG(mode,nets)
  find('.cells').innerHTML=cells.map(transistorCell).join('')
  find('.cells').classList.toggle('triple',cells.length===3)
  for(const btn of find('.pins').children){
   const key=btn.dataset.key
   btn.textContent=key+'  '+nets[key];btn.setAttribute('aria-pressed',!!nets[key])
  }
  ;[...find('.truth').children].slice(1).forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
  control?.meter((index+1)/count)
 }
 select(i=>{
  mode=gates[i];index=0;count=i?4:2
  find('.labCaption span').innerHTML=mode.startsWith('X')?'A′ and B′ come from two inverters. The <a href="https://archive.nptel.ac.in/content/storage2/courses/117101004/downloads/Handouts/ANC/Prof%20A%20N%20Chandorkar%20L-11.PDF#page=2" target="_blank" rel="noopener">12T circuit</a> pulls low for '+(mode==='XOR'?'equal':'unequal')+' inputs.':i===3||i===4?'Z drives the final inverter.':'PMOS closes at 0 and NMOS at 1.'
  const keys=i?['A','B']:['A']
  find('.pins').innerHTML=keys.map(k=>'<button data-key="'+k+'"></button>').join('')
  ;[...find('.pins').children].forEach((btn,j)=>btn.onclick=()=>{index^=keys.length-j;render()})
  const line=arr=>arr.map(v=>'<span>'+v+'</span>').join('')
  find('.truth').innerHTML='<div>'+line([...keys,'Y'])+'</div>'
  for(let n=0;n<count;n++){
   const btn=document.createElement('button'),bits=n.toString(2).padStart(keys.length,'0').split('').map(Number)
   btn.innerHTML=line([...bits,cmos(mode,...bits).nets.Y])
   btn.onclick=()=>{index=n;render()}
   find('.truth').append(btn)
  }
  render()
 })
 control=start('CMOS inputs','.deviceGrid',()=>{index=(index+1)%count;render();return 1900},1900)
 control.meter(1/count)
 return ()=>control.dispose()
}

function digital(box){
 const labels=['Half adder','Full adder','2:1 MUX','D flip-flop']
 const {find,start,select}=instrument(box,labels,'<div class="digitalGrid"><div><h4>Input pins</h4><div class="pins"></div><output></output><div class="labCaption"></div></div><div class="stagesLab"></div></div>')
 let mode,step,pins,state,q,master,control
 const sequence=[[0,0],[1,0],[1,1],[0,1],[0,0],[0,1],[1,1],[1,0]]
 function render(edge=false){
  const [a,b,c]=state,p=a^b,g=a&b,t=p&c
  if(!b)master=a
  if(edge)q=master
  const stages=[
   [['XOR','A',a,'B',b,'S',p],['AND','A',a,'B',b,'C',g]],
   [['XOR','A',a,'B',b,'P',p],['AND','A',a,'B',b,'G',g],['XOR','P',p,'Cin',c,'S',p^c],['AND','P',p,'Cin',c,'T',t],['OR','G',g,'T',t,'Cout',g|t]],
   [['NOT','Sel',c,'',0,'¬Sel',1-c],['AND','A',a,'¬Sel',1-c,'U',a&(1-c)],['AND','B',b,'Sel',c,'V',b&c],['OR','U',a&(1-c),'V',b&c,'Y',c?b:a]],
   [['LOW latch','D',a,'CLK',b,'M',master],['HIGH latch','M',master,'CLK',b,'Q',q]]
  ][mode]
  find('output').textContent=['S = '+p+'   C = '+g,'S = '+(p^c)+'   Cout = '+(g|t),'Y = '+(c?b:a),'Q = '+q+'   '+(edge?'↑ Captured':'Hold')][mode]
  find('.labCaption').textContent=['XOR gives the sum bit. AND gives the carry.','P propagates carry, G generates it. Cout combines G with the propagated carry T.','Sel = 0 passes A. Sel = 1 passes B.','M follows D while CLK is low. Q captures M on the rising edge and holds until the next one.'][mode]+' Matching labels connect stages.'
  ;[...find('.pins').children].forEach((el,i)=>{el.textContent=pins[i]+' '+state[i];el.setAttribute('aria-pressed',!!state[i])})
  find('.stagesLab').innerHTML=labSVG(360,stages.length*78,labels[mode]+' stages',stages.map(([op,x,u,y,v,z,w],i)=>{
   function lead(k,val,h,out){
    const d='M'+(out?230:75)+' '+h+'h55',cls=val?'hot':'cold'
    return labTrace(d,cls)+labTrace(d,'pulse '+cls)+labText(out?322:36,h+5,k+'='+val,cls)
   }
   return '<g transform="translate(0 '+(i*78+39)+')" style="--lag:'+i*120+'ms">'+lead(x,u,y?-13:0,false)+(y?lead(y,v,13,false):'')+'<rect class="gateBody" x="130" y="-28" width="100" height="56" rx="6"/>'+labText(180,5,op,'on')+lead(z,w,0,true)+'</g>'
  }).join(''))
  control?.meter((step+1)/(mode===0?4:8))
 }
 function apply(next){
  const edge=mode===3&&!state[1]&&next[1]
  state=next;render(edge)
 }
 select(i=>{
  mode=i;step=q=master=0
  pins=[['A','B'],['A','B','Cin'],['A','B','Sel'],['D','CLK']][i]
  state=pins.map(()=>0)
  find('.pins').innerHTML=pins.map(()=>'<button></button>').join('')
  ;[...find('.pins').children].forEach((el,j)=>el.onclick=()=>apply(state.map((v,k)=>v^(k===j))))
  render()
 })
 control=start('digital circuit','.stagesLab',()=>{
  step=(step+1)%(mode===0?4:8)
  if(mode===3){
   if(state[1]&&!sequence[step][1])apply([state[0],0])
   if(!state[1]&&sequence[step][1]&&sequence[step][0]!==state[0])apply([sequence[step][0],0])
  }
  apply(mode===3?sequence[step]:pins.map((_,i)=>(step>>(pins.length-i-1))&1))
  return 1650
 },1650)
 return ()=>control.dispose()
}

// 40 ms record, 16 kHz sampling. Odd partials are truncated below Nyquist.
function labSamples(shape,hz,amp,phase,noise){
 let seed=77
 return Float64Array.from({length:640},(_,i)=>{
  const t=i/640,theta=2*Math.PI*hz*.04,phi=phase*Math.PI/180
  const a=theta*t+phi
  let v=0
  if(shape===0)v=Math.sin(a)
  else if(shape===3){
   const b=theta*(t+t*t)/2+phi
   v=(.25+.75*Math.sin(t*12)**2)*(Math.sin(b)+.35*Math.sin(2*b)+.16*Math.sin(3*b))
  }else for(let k=1;k*hz<8000;k+=2){
   v+=Math.sin(k*a)*(shape===1?4/(Math.PI*k):8*(k%4===1?1:-1)/(Math.PI*k)**2)
  }
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return amp*v+noise*(seed/2147483648-1)
 })
}
function labFilter(data,type,cut){
 const k=Math.tan(Math.PI*cut/16000),a=(k-1)/(k+1)
 const b=(type===1?k:1)/(1+k),c=type===1?b:-b
 let y=0
 const samples=data.map((v,i)=>y=b*v+c*(data[i-1]||0)-a*y)
 function db(f){
  const cos=Math.cos(Math.PI*f/8000)
  return 10*Math.log10(Math.max(1e-12,(b*b+c*c+2*b*c*cos)/(1+a*a+2*a*cos)))
 }
 return {samples,db}
}
function labFFT(samples){
 const n=2048,re=new Float64Array(n),im=new Float64Array(n)
 samples.forEach((v,i)=>re[i]=v*(.5-.5*Math.cos(2*Math.PI*i/(samples.length-1))))
 for(let i=1,j=0;i<n;i++){
  let bit=n>>1
  while(j&bit){j^=bit;bit>>=1}
  j^=bit
  if(i<j)[re[i],re[j]]=[re[j],re[i]]
 }
 for(let len=2;len<=n;len*=2){
  const dr=Math.cos(-2*Math.PI/len),di=Math.sin(-2*Math.PI/len)
  for(let i=0;i<n;i+=len){
   let r=1,s=0
   for(let j=i;j<i+len/2;j++){
    const h=j+len/2,x=r*re[h]-s*im[h],y=s*re[h]+r*im[h]
    re[h]=re[j]-x;im[h]=im[j]-y;re[j]+=x;im[j]+=y
    const next=r*dr-s*di;s=s*dr+r*di;r=next
   }
  }
 }
 return re.slice(0,n/2+1).map((v,i)=>20*Math.log10(Math.max(1e-6,Math.hypot(v,im[i])*(i&&i<n/2?4:2)/(samples.length-1))))
}
// Centered Hann STFT, 128 samples per frame, 4-sample hops, Mel-spaced bins.
function labHeat(){
 const tmp=document.createElement('canvas'),g=tmp.getContext('2d')
 tmp.width=160;tmp.height=96
 const img=g.createImageData(160,96)
 const bins=Array.from({length:96},(_,r)=>{
  const f=700*((1+5400/700)**(1-r/95)-1)
  const basis=fn=>Float32Array.from({length:128},(_,j)=>fn(2*Math.PI*f*j/16000)*(.5-.5*Math.cos(2*Math.PI*j/127)))
  return [basis(Math.cos),basis(Math.sin)]
 })
 return samples=>{
  const padded=new Float32Array(768);padded.set(samples,64)
  bins.forEach(([real,imag],r)=>{
   for(let x=0;x<160;x++){
    let re=0,im=0
    for(let j=0;j<128;j++){
     const v=padded[x*4+j];re+=v*real[j];im+=v*imag[j]
    }
    const a=Math.min(1,Math.max(0,(10*Math.log10((re*re+im*im+1e-10)/31.75**2)+60)/60))
    const i=4*(r*160+x)
    img.data[i]=15+98*Math.sin(a*2.6);img.data[i+1]=19+226*a*a;img.data[i+2]=29+203*Math.sin(a*1.8);img.data[i+3]=255
   }
  })
  g.putImageData(img,0,0);return tmp
 }
}
function explorer(box){
 const controls=[['Frequency',100,1500,1,440,' Hz'],['Amplitude',0,1,.01,.8,' V'],['Phase',0,360,1,0,'°'],['Noise',0,.3,.01,0,' V'],['Cutoff',50,7000,10,800,' Hz']]
 const {root,find,start,select}=instrument(box,['Sine','Square','Triangle','Chirp'],`
 <div class="readings"></div>
 <div class="plots">${['Waveform · V / ms','FFT · dBV peak / kHz','Spectrogram · Hz (Mel scale) / ms','Response · dB / kHz'].map(label=>'<div><h4>'+label+'</h4><canvas role="img" aria-label="'+label+'"></canvas></div>').join('')}</div>
 <div class="key"><span class="raw">Input</span><span class="filtered">Output</span><i></i> −60 to 0 dB re 1 V peak</div>
 <div class="sliders">${controls.map(([label,min,max,step,val])=>'<label>'+label+'<b></b><input type="range" aria-label="'+label+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>').join('')}</div>
 <div class="filterRack"><div class="filtersLab"></div><div class="labCaption"></div></div>`)
 const inputs=[...root.querySelectorAll('input')],plots=[...root.querySelectorAll('canvas')]
 const heat=labHeat()
 let shape=0,filter=0,angle=Math.asin(-360/700),ready=false
 function plot(canvas,data,min,max,extent,color,second,image,mel=false){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  const ctx=canvas.getContext('2d'),l=mel?42:33,t=11,W=w-l-16,H=h-35
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  if(image)ctx.drawImage(image,l,t,W,H)
  ctx.font='11px monospace';ctx.fillStyle='#a7b5c3';ctx.strokeStyle='#91adcd30';ctx.lineWidth=1
  ctx.beginPath()
  for(let i=0;i<=4;i++){
   const x=l+i*W/4,y=t+i*H/4
   ctx.moveTo(x,t);ctx.lineTo(x,t+H);ctx.moveTo(l,y);ctx.lineTo(l+W,y)
   ctx.textAlign='center';ctx.fillText(extent*i/4,x,h-6)
   ctx.textAlign='right';ctx.fillText(mel?Math.round(700*((1+5400/700)**(1-i/4)-1)):max-(max-min)*i/4,l-6,y+4)
  }
  ctx.stroke()
  function trace(arr,line){
   ctx.beginPath();ctx.strokeStyle=line;ctx.lineWidth=1.6
   arr.forEach((v,i)=>ctx.lineTo(l+W*i/(arr.length-1),t+H*Math.max(0,Math.min(1,(max-v)/(max-min)))))
   ctx.stroke()
  }
  if(second)trace(second,'#b39af5')
  if(data)trace(data,color)
 }
 function paint(){
  if(!ready)return
  const [hz,amp,phase,noise,cut]=inputs.map(el=>+el.value)
  inputs.forEach((el,i)=>el.previousElementSibling.textContent=el.value+controls[i][5])
  const raw=labSamples(shape,hz,amp,phase,noise),response=filter&&labFilter(raw,filter,cut)
  const samples=response?response.samples:raw
  find('.readings').innerHTML=[hz+' Hz',(1000/hz).toFixed(2)+' ms',Math.round(2595*Math.log10(1+hz/700))+' mel','16 kHz'].map((v,i)=>'<div><small>'+['Frequency','Period','Pitch scale','Sample rate'][i]+(shape===3&&i<3?' · center':'')+'</small>'+v+'</div>').join('')
  const cyan='#78e6f6',mint='#7de5bd'
  plot(plots[0],samples.slice(0,321),-2,2,20,filter?mint:cyan,filter&&raw.slice(0,321))
  plot(plots[1],labFFT(samples),-72,8,8,filter?mint:cyan)
  plot(plots[2],null,0,5400,40,null,null,heat(samples),true)
  if(filter)plot(plots[3],Array.from({length:513},(_,i)=>response.db(8000*i/512)),-64,0,8,mint)
 }
 select(i=>{shape=i;paint()})
 choices(find('.filtersLab'),['Bypass','Low-pass','High-pass'],i=>{
  filter=i;root.classList.toggle('filteredMode',!!i)
  inputs[4].parentElement.hidden=plots[3].parentElement.hidden=!i
  find('.labCaption').textContent=i?'First-order filter · −3 dB at cutoff. FFT and spectrogram show the output.':'40 ms capture · 2,048-point Hann FFT · 8 ms spectral windows'
  paint()
 })
 ready=true
 inputs.forEach(el=>el.oninput=()=>{
  if(el===inputs[0])angle=Math.asin((+el.value-800)/700)
  paint()
 })
 const resize=new ResizeObserver(paint);resize.observe(find('.plots'))
 const control=start('frequency sweep','.plots',meter=>{
  angle+=.029;inputs[0].value=Math.round(800+700*Math.sin(angle))
  meter((1+Math.sin(angle))/2);paint();return 95
 },350)
 return ()=>{control.dispose();resize.disconnect()}
}
let stopLab,stopProject
choices($('#modules'),['MIPS pipeline','Signal explorer','CMOS logic','Digital circuits'],i=>{
 stopLab?.(true)
 stopLab=[box=>pipeline(box,'showcase'),explorer,logic,digital][i]($('#bench'))
})


const ids=['resq','mips','lux','scale','audio']
function chapter(i){
 const [name,headline,tags,repo]=projects[i]
 const article=document.createElement('article')
 article.id=ids[i]
 $('#chapters').append(article)
 article.innerHTML=`<div class="chapterHead"><small>0${i+1} / ${tags}</small><h2>${i?name:'Inside the system'}</h2><p>${i?headline:'ResQBand × ResQVision · Academic prototype and simulated integration'}</p></div>
 <div class="demo"></div><div class="evidence"></div><div class="row sources"><a href="${github+repo}">GitHub ↗</a><a href="${github+repo}#readme">Documentation ↗</a><a href="#work">Back to work ↑</a></div>`
 const box=article.querySelector('.demo')
 const cleanup=[rescue,pipeline,rover,scale,audioDemo][i](box,'showcase')
 if(cleanup)new IntersectionObserver(([e])=>{if(!e.isIntersecting)cleanup()}).observe(article)
 if(i===1)mipsShowcase(article)
 if(i===4)article.querySelector('.evidence').innerHTML=`<h3>From audio to classification</h3><p>Three MobileNetV2 models process normalized 128 × 128 Mel spectrograms to distinguish hunger from distress. The research prototype uses global average pooling, batch normalization, a 128-unit dense layer, dropout and a sigmoid output.</p>
 <p>At threshold 0.3647, the reported test run detected 22 of 23 distress samples and produced six false alarms across 138 samples. Distress recall was 95.65%, precision 78.57% and ROC AUC 0.9739. This is an educational classifier with no medical validation.</p>
 ${figure('babycry/result','Confusion matrices and ROC curve')}${expand('Evaluation report',figure('babycry/output','Recorded test output'))}`
}$('#skills').innerHTML=[
 ['Embedded hardware','C · EFM8/8051 · Arduino Mega · ADC · PWM · SPI · UART · LoRa'],
 ['Architecture & digital design','SystemVerilog · ModelSim · MIPS · RTL verification'],
 ['Robotics & intelligent computing','Raspberry Pi · OpenCV · Python · CUDA · TensorFlow'],
 ['Engineering tools','Oscilloscope · Function generator · LTspice · MATLAB · Simulink · Git']
].map(([title,text])=>expand(title,'<p>'+text+'</p>')).join('')
$('#skills details').open=true


projects.forEach((_,i)=>chapter(i))
choices($('#filters'),categories,filter=>{
 const summaries=[
 'A wearable sensor prototype and a vision system, linked in a simulated monitoring workflow.',
 'A 32-bit pipeline with data forwarding, hazard detection and branch flushing.',
 'A camera-guided rover that combines sign recognition and ultrasonic ranging.',
 'A connected scale that pairs live weight readings with meal photographs.',
 'A three-model ensemble that classifies infant cry recordings from Mel spectrograms.'
 ]
 $('#links').innerHTML=projects.map(([name,,tags,repo,src,cats],i)=>filter&&!cats.includes(filter)?'':`
 <div class="entry e${i}"><a href="#${ids[i]}" class="cover"><img loading="lazy" src="${image(src)}" alt="${name} project preview"></a>
 <div class="entryText"><small>${tags}</small><h3><a href="#${ids[i]}">${name} ↘</a></h3>
 <p>${summaries[i]}</p><a class="source" href="${github+repo}">GitHub ↗</a></div></div>`).join('')
})

// Contact glyphs share one accessible label and tooltip.
const contacts=[
 ['GitHub',github.slice(0,-1),'M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.67-3.7-1.3-3.7-1.3-.5-1.28-1.23-1.62-1.23-1.62-1-.69.08-.67.08-.67 1.11.08 1.7 1.14 1.7 1.14.98 1.68 2.58 1.19 3.2.91.1-.71.38-1.19.7-1.46-2.45-.28-5.02-1.22-5.02-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.03 1.13a10.5 10.5 0 0 1 5.5 0C16.88 5.26 17.8 5.56 17.8 5.56c.6 1.51.22 2.63.11 2.91.7.77 1.13 1.75 1.13 2.95 0 4.23-2.58 5.16-5.03 5.43.39.34.74 1.01.74 2.04v3.02c0 .29.2.64.76.53A11 11 0 0 0 12 1'],
 ['LinkedIn','https://www.linkedin.com/in/toreniv','M2 2h20v20H2z M5 9v10h3V9zm1.5-5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM10 9v10h3v-5c0-2.9 3.6-3.2 3.6 0v5h3v-6c0-4.5-4.5-5.1-6.6-2.7V9z'],
 ['Email','mailto:torenniv@gmail.com','M2 4H22V20H2ZM4 6L12 12L20 6ZM4 8.5V18H20V8.5L12 14.5Z']
]
all('.socials').forEach(el=>el.innerHTML=contacts.map(([label,url,path])=>`<a href="${url}" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${path}"/></svg></a>`).join(''))

// Separate physical components from the proposed data link.
$('.flow').innerHTML=`<div>ResQBand<br><span>Physiological telemetry</span></div><div>ResQVision<br><span>Computer vision</span></div>
<svg viewBox="0 0 400 60" aria-hidden="true"><path d="M100 0V30H200V60M300 0V30H200"/></svg><b>Data fusion → Medical dashboard</b>`
$('.hot').insertAdjacentHTML('afterend',`<button id="explode" aria-expanded="false">Separate components +</button>
<div class="parts" hidden><div>Optical sensing</div><div>Embedded control</div><div>LoRa radio</div><div>External receiver</div></div>
<p class="note">Concept rendering · Functional layers shown schematically. The waveform below is synthetic.</p>
<svg class="ecg" viewBox="0 0 720 70" aria-label="Illustrative pulse and transmission"><path d="${Array.from({length:10},(_,i)=>'M'+72*i+' 48q6 -36 13 -34t10 18q7 12 10 4t8 1q10 12 31 11').join(' ')}"/></svg>`)
const components=$('.parts')
components.innerHTML='<svg viewBox="0 0 400 240" aria-label="Conceptual exploded sensor, controller and radio stack">'+
 ['LoRa radio','Embedded control','Optical sensor'].map((label,i)=>`<g class="layer" style="--delay:${i*80}ms">
 <path d="M44 ${167-i*65}l85 -34 85 34 -85 35Z" fill="#20454b" stroke="#84e2d3"/>
 <path d="M44 ${167-i*65}v8l85 35 85 -35v-8l-85 35Z" fill="#0c242d" stroke="#427474"/>
 <path d="M90 ${167-i*65}l39 -16 39 16 -39 16Z" fill="#0c151f" stroke="#9eacb1"/>
 <path d="M161 ${167-i*65}h78" stroke="#a6efef" stroke-dasharray="2 3"/>
 <text x="246" y="${172-i*65}" font-size="14" fill="#dbfffd">${label}</text></g>`).join('')+'</svg>'
$('#explode').onclick=e=>{
 const parts=$('.parts')
 parts.hidden=!parts.hidden;$('.hot').classList.toggle('separated',!parts.hidden)
 e.target.setAttribute('aria-expanded',!parts.hidden)
 e.target.textContent=parts.hidden?'Separate components +':'Reassemble −'
}



$('#scale .flow').className='bluetooth'
$('#scale .bluetooth').insertAdjacentHTML('beforebegin','<div class="transmit" aria-hidden="true"></div>')
$('#audio canvas').insertAdjacentHTML('afterend','<div class="registers">WAV → Mel spectrogram → MobileNetV2 × 3 → Classification</div>')

// Navigation and cinematic timing.
const mainSections=all('main > section')
function scrollUI(){
 const end=document.documentElement.scrollHeight-innerHeight
 $('#progress').style.transform='scaleX('+scrollY/end+')'
 const current=scrollY>=end-3?'contact':mainSections.filter(el=>el.getBoundingClientRect().top<innerHeight*.35).pop()?.id
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+current||current==='projects'&&a.hash==='#work'))
 document.body.classList.toggle('down',scrollY>70)
}
addEventListener('scroll',scrollUI,{passive:true})
scrollUI()
// All positions are percentages of the same square, independent of screen size.
let progress=0,heroTrigger,heroScroll,selected=-1
const stage=$('.stage'),universe=$('#universe'),objects=all('.object')
const scenes=[
 ['Curiosity','Driven by curiosity.','Inspired by <br>engineering.','Exploring embedded systems, digital design, robotics and intelligent technologies through hands-on projects.',['Explore work','projects']],
 ['Digital design','VLSI &','Digital Design','RTL · SystemVerilog · Computer Architecture',['MIPS processor','mips']],
 ['Perception','Robotics &','Perception','Robotics · Computer Vision · Autonomous Systems',['LuxRover Vision','lux']],
 ['Infrastructure','IT &','Infrastructure','Networking · IT Infrastructure · Troubleshooting',['My experience','about']],
 ['Signals','Embedded systems','& signal processing','Microcontrollers · Communication · DSP',['ResQBand','resq'],['SmartBite','scale'],['BabyCry','audio']],
 ['Connected','Always curious.','Always learning.','Connected engineering.',['Selected projects','work']]
]
const initial=[[50,49,50],[25,73,32],[73,25,29],[73,75,29],[24,26,27]]
// Each tuple holds x, y, width and optional opacity.
const frames=[initial,
 [[50,50,84],[10,85,18,.12],[92,15,18,.12],[87,86,18,.12],[8,15,18,.12]],
 [[85,18,26,.24],[49,51,63],[88,62,15,.15],[74,90,18,.15],[11,17,17,.2]],
 [[13,50,22,.18],[18,85,18,.14],[57,46,57],[85,80,22,.25],[16,15,14,.12]],
 [[82,14,22,.16],[11,87,16,.12],[91,46,15,.12],[62,63,49],[30,33,40]],
 initial]
const buttons=$('.chapNav')
buttons.innerHTML=scenes.map(([name],i)=>'<button type="button" aria-label="0'+(i+1)+' '+name+'" title="'+name+'"><span>0'+(i+1)+'</span> <strong>'+name+'</strong></button>').join('')
const navSteps=Array.from(buttons.children)
const layers=all('.overlay')
const linework=$('#circuits')
const paths=[
 'M205 564L205 465 323 396 400 396',
 'M578 195L578 309 455 380 400 380',
 'M598 605L598 516 440 424 400 424',
 'M191 208L191 293 326 371 400 371',
 'M188 224L316 148 440 148 568 222',
 'M584 220L690 282 690 521 580 584',
 'M209 567L345 646 490 646 585 591',
 'M198 211L86 277 86 501 205 569'
]
linework.innerHTML=paths.map((d,i)=>`<g><path d="${d}"/><path transform="translate(6 6)" d="${d}"/><path class="packet" d="${d}" style="animation-delay:-${i*.37}s"/></g>`).join('')+
 [[316,148],[440,148],[690,282],[690,521],[345,646],[490,646],[86,277],[86,501],[191,293],[578,309],[598,516],[205,465]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4"/>`).join('')
const topic=$('h1'),intro=$('.intro'),actions=$('.intro .row'),social=$('.intro .socials')
function caption(i){
 if(i===selected)return
 selected=i
 const [name,first,second,description,...links]=scenes[i]
 stage.dataset.chapter=i
 topic.innerHTML='<span>'+first+'</span><span>'+second+'</span>'
 $('.intro p').textContent=description
 actions.replaceChildren()
 links.forEach(([label,id],n)=>{
 const a=document.createElement('a')
 a.href='#'+id;a.className=n?'btn':'btn primary';a.textContent=label+' ↘'
 actions.append(a)
 })
 if(i===0||i===5){
 const resume=document.createElement('a')
 resume.href='assets/documents/Niv-Toren.pdf';resume.target='_blank';resume.className='paper';resume.textContent='Resume ↗'
 actions.append(resume,social)
 }
 navSteps.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)))
}
function drawUniverse(value){
 const a=Math.min(4,Math.floor(value)),raw=value-a
 const t=Math.max(0,Math.min(1,(raw-.13)/.74))
 const blend=t*t*(3-2*t)
 const mix=(x,y)=>x+(y-x)*blend
 const weight=i=>a===i?1-blend:a+1===i?blend:0
 progress=weight(1);if(reduce)$('#scene').dispatchEvent(new Event('redraw'))
 $('#scene').classList.toggle('unpacked',progress>.7)
 caption(a+(blend>=.5?1:0))
 if(!reduce){
 const amount=(.72+.28*Math.abs(2*blend-1))
 topic.style.opacity=amount
 $('.intro p').style.opacity=actions.style.opacity=amount
 topic.style.transform='translateY('+(1-amount)*(blend<.5?-12:12)+'px)'
 }
 objects.forEach((node,i)=>{
 const [x,y,w,o=1]=frames[a][i], [nx,ny,nw,no=1]=frames[a+1][i]
 const width=mix(w,nw),alpha=mix(o,no)
 node.style.transform='translate('+((mix(x,nx)-50)*2)+'%,'+((mix(y,ny)-50)*2)+'%) scale('+width/50+')'
 node.style.opacity=alpha
 node.style.zIndex=String(Math.round(width))
 node.inert=alpha<.45
 })
 layers.forEach((layer,i)=>{layer.style.opacity=weight(i+2);layer.style.translate='0 '+(1-weight(i+2))*20+'px'})
 linework.style.opacity=.3+.7*(weight(0)+weight(3)+weight(5))
}
drawUniverse(0)
navSteps.forEach((b,i)=>b.onclick=()=>{
 if(!heroTrigger){drawUniverse(i);return}
 const top=heroTrigger.start+(heroTrigger.end-heroTrigger.start)*i/5
 if(heroScroll)heroScroll.scrollTo(top,{immediate:true})
 else window.scrollTo(0,top)
})
if(!reduce&&window.ScrollTrigger&&window.gsap){
 gsap.registerPlugin(ScrollTrigger)
 const state={value:0}
 const journey=gsap.to(state,{value:5,ease:'none',onUpdate:()=>drawUniverse(state.value),
 scrollTrigger:{trigger:'#home',pin:'.stage',start:'top top',end:()=>'+='+Math.round(innerHeight*2.85),scrub:.25,invalidateOnRefresh:true}})
 heroTrigger=journey.scrollTrigger
 const moveX=gsap.quickTo(universe,'x',{duration:.65,ease:'power3.out'})
 const moveY=gsap.quickTo(universe,'y',{duration:.65,ease:'power3.out'})
 stage.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return
 moveX((e.clientX/innerWidth-.5)*16);moveY((e.clientY/innerHeight-.5)*12)
 })
 stage.addEventListener('pointerleave',()=>{moveX(0);moveY(0)})
}
let sampleTimer,heroPresent=false
function manageReading(){
 stage.classList.toggle('dormant',!heroPresent||document.hidden)
 clearInterval(sampleTimer)
 if(heroPresent&&!document.hidden&&!motionPreference.matches)sampleTimer=setInterval(()=>{
 if(selected===4&&!document.hidden)$('#reading').textContent=(1.65+1.15*Math.sin(performance.now()/480)).toFixed(2)+' V'
 },180)
}
new IntersectionObserver(([entry])=>{heroPresent=entry.isIntersecting;manageReading()}).observe(stage)
document.addEventListener('visibilitychange',manageReading)
motionPreference.addEventListener('change',manageReading)


universe.insertAdjacentHTML("beforeend",'<div class="annotations"><div>Heat spreader</div><div>Silicon die</div><div>Substrate</div></div>')
// Jump straight to the destination, including when smooth wheel scrolling is enabled.
stage.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]')
 if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
 const target=document.getElementById(link.hash.slice(1))
 if(!target)return
 event.preventDefault()
 event.stopPropagation()
 const offset=target.id==='projects'?0:75
 if(heroScroll)heroScroll.scrollTo(target,{immediate:true,offset:-offset})
 else window.scrollTo(0,scrollY+target.getBoundingClientRect().top-offset)
 target.tabIndex=-1
 target.focus({preventScroll:true})
 history.replaceState(null,'',link.hash)
})



if(!reduce&&window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger)
 if(window.Lenis&&matchMedia('(pointer:fine)').matches){
 const lenis=heroScroll=new Lenis({lerp:.16,anchors:true})
 lenis.on('scroll',ScrollTrigger.update)
 gsap.ticker.add(t=>lenis.raf(t*1000))
 }
 gsap.timeline().from('.intro .name,.intro small',{autoAlpha:0,y:12,duration:.5,stagger:.08})
 .from('h1 span',{clipPath:'inset(100% 0 0 0)',y:25,stagger:.13,duration:.72,ease:'power3.out'},.1)
 .from('.intro p,.intro .row',{opacity:0,y:15,stagger:.1},.48)

}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)playback()})
document.addEventListener('toggle',()=>window.ScrollTrigger?.refresh(),true)

// Orthographic product stage. Instance contacts and batch traces into shared buffers.
function processor(T){
 const host=$('#scene'),canvas=document.createElement('canvas')
 const opts={alpha:true,antialias:true,powerPreference:'low-power'}
 const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts)
 if(!context)return
 const renderer=new T.WebGLRenderer({...opts,canvas,context})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100)
 const core=new T.Group()
 scene.add(core)
 const material=(color,metalness=.65,roughness=.36)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const silver=material(0xbac6d2),graphite=material(0x28313c),black=material(0x10171e),gold=material(0xb3986a)
 const cyan=new T.MeshBasicMaterial({color:0x67ecff})
 const tint=new T.MeshBasicMaterial({color:0x128ca9})
 const light=(x,y,z,color,power)=>{
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
 }
 light(-5,7,-4,0xe3f5ff,3.3);light(5,2,2,0x80d6ff,2);light(-2,1,5,0xffffff,1.7)
 scene.add(new T.HemisphereLight(0xe4efff,0x4d7c96,1.5))
 const group=()=>{let g=new T.Group();core.add(g);return g}
 const base=group(),middle=group(),cap=group()
 function plate(parent,w,h,y,mat,b=.04){
 const a=w/2,r=.1,s=new T.Shape()
 s.moveTo(-a+r,-a);s.lineTo(a-r,-a);s.quadraticCurveTo(a,-a,a,-a+r);s.lineTo(a,a-r);s.quadraticCurveTo(a,a,a-r,a);s.lineTo(-a+r,a);s.quadraticCurveTo(-a,a,-a,a-r);s.lineTo(-a,-a+r);s.quadraticCurveTo(-a,-a,-a+r,-a)
 const geo=new T.ExtrudeGeometry(s,{depth:h,bevelSegments:3,bevelSize:b,bevelThickness:b,curveSegments:4})
 const mesh=new T.Mesh(geo,mat);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;parent.add(mesh)
 }
 plate(base,4.65,.18,-.58,black)
 plate(base,4.57,.025,-.362,silver,.012)
 plate(base,4.52,.08,-.322,graphite,.015)
 plate(base,4.24,.025,-.22,tint,.01)
 plate(middle,4.11,.09,-.11,black)
 plate(middle,4.1,.035,.015,cyan,.009)
 plate(middle,4.08,.08,.07,graphite,.015)
 plate(middle,3.38,.06,.17,tint)
 plate(cap,3.84,.17,.31,black)
 plate(cap,3.86,.045,.51,silver,.015)
 plate(cap,3.8,.13,.6,graphite,.045)
 plate(cap,3.68,.022,.774,silver,.008)
 // Brushed lid with printed registration marks and debossed identity.
 const lid=document.createElement('canvas');lid.width=lid.height=1024
 const ctx=lid.getContext('2d'),shade=ctx.createLinearGradient(0,0,800,1100)
 ;['#17202b','#485560','#1e2731','#111922'].forEach((v,i)=>shade.addColorStop(i/3,v))
 ctx.fillStyle=shade;ctx.fillRect(0,0,1024,1024)
 for(let i=0;i<12000;i++){ctx.fillStyle='rgba(255,255,255,'+Math.random()*.055+')';ctx.fillRect(Math.random()*1150-140,Math.random()*1024,Math.random()*220,.75)}
 ctx.font='bold 302px Arial';ctx.textAlign='center';ctx.fillStyle='#f6fcff';ctx.fillText('NT',480,600)
 ctx.fillStyle='#63ebff';ctx.beginPath();ctx.arc(720,573,30,0,7);ctx.fill()
 ctx.fillStyle='#bdcbd9';ctx.font='25px monospace';ctx.fillText('N I V   T O R E N',512,695)
 ctx.fillRect(54,54,22,22)
 for(let i=0;i<32;i++)ctx.fillRect(735+i*7,927,2+i%4,42)
 const map=new T.CanvasTexture(lid);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const top=new T.Mesh(new T.PlaneGeometry(3.65,3.65),new T.MeshBasicMaterial({map}))
 top.rotation.x=-Math.PI/2;top.position.y=.806;cap.add(top)
 const dummy=new T.Object3D()
 function batch(parent,mat,items){
 const inst=new T.InstancedMesh(new T.BoxGeometry(),mat,items.length)
 items.forEach(([x,y,z,w,h,d],i)=>{dummy.scale.set(w,h,d);dummy.position.set(x,y,z);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)})
 parent.add(inst)
 }
 const pads=[],pins=[],lines=[],lit=[],tracks=[],tiles=[]
 for(let i=0;i<14;i++)for(let j=0;j<14;j++)tiles.push([(i-6.5)*.235,.268,(j-6.5)*.235,.215,.035,.215])
 batch(middle,graphite,tiles)
 for(let k=0;k<4;k++)for(let i=0;i<34;i++){
 const u=(i-16.5)*.127,sign=k<2?1:-1
 const pt=(a,b,y)=>k%2?[a,y,sign*b]:[sign*b,y,a]
 const rect=(b,y,w,h,d)=>[...pt(u,b,y),...(k%2?[w,h,d]:[d,h,w])]
 pins.push(rect(2.37,-.49,.067,.14,.32),rect(2.51,-.62,.067,.19,.062))
 pads.push(rect(2.01,.236,.065,.093,.16),rect(2.19,-.174,.073,.13,.132))
 const turn=2.7+(i%6)*.15,shift=u*.78
 const route=[pt(u,2.52,-.71),pt(u,turn,-.71),pt(u+shift,turn+Math.abs(shift),-.71),pt(u+shift,9,-.71)]
 for(let j=1;j<4;j++)(i%6===1?lit:lines).push(...route[j-1],...route[j])
 if(i%3===1)tracks.push(new T.CurvePath())
 if(i%3===1)for(let j=1;j<4;j++)tracks.at(-1).add(new T.LineCurve3(new T.Vector3(...route[j-1]),new T.Vector3(...route[j])))
 }
 batch(base,silver,pins);batch(middle,gold,pads)
 function wires(coords,color,opacity){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 base.add(new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity})))
 }
 wires(lines,0x6691a5,.38);wires(lit,0x42dafb,.68)
 const points=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(tracks.length*3),3)
 points.setAttribute('position',positions)
 const dots=new T.Points(points,new T.PointsMaterial({size:3,color:0x7cefff,sizeAttenuation:false}))
 dots.frustumCulled=false;core.add(dots)
 const glow=document.createElement('canvas');glow.width=glow.height=128
 const gc=glow.getContext('2d'),grad=gc.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#14dfff');grad.addColorStop(.63,'#00b9ff66');grad.addColorStop(1,'#009aff00')
 gc.fillStyle=grad;gc.fillRect(0,0,128,128)
 const halo=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,transparent:true,opacity:.55,depthWrite:false}))
 halo.rotation.x=-Math.PI/2;halo.position.y=-.75;core.add(halo)
 let targetX=0,targetY=0,x=0,y=0,active=false,last=-100,frame
 function render(t){
 if(!active)return
 if(t-last>=(innerWidth<850?48:32)&&(!objects[0].inert||reduce)){
 last=t
 const time=reduce?0:t*.001,p=progress
 x+=(targetX-x)*.11;y+=(targetY-y)*.11;camera.position.set(2*x,8+y+2*p,12);camera.lookAt(0,0,0)
 core.rotation.y=-.53+p*1.6+Math.sin(time*.43)*.04
 cap.position.y=.32+p*1.22+Math.sin(time*1.25)*.055
 middle.position.y=.085+p*.14;base.position.y=-.13-p*1.35
 halo.position.y=-.88-p*1.35
 tracks.forEach((path,i)=>{const v=path.getPointAt((time*.23+i*.381)%1);positions.setXYZ(i,v.x,v.y+base.position.y,v.z)})
 positions.needsUpdate=true
 renderer.render(scene,camera)
 }
 if(!motionPreference.matches)frame=requestAnimationFrame(render)
 }
 function resize(){
 const w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 const size=Math.max(4.05,3.55*w/h)
 camera.left=-size;camera.right=size;camera.top=size*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<850?1.15:1.5));renderer.setSize(w,h)
 if(reduce){last=-100;render(0)}
 }
 host.append(canvas);resize();host.addEventListener('redraw',()=>{last=-100;render(0)})
 new ResizeObserver(resize).observe(host)
 let inScene=false
 function matchScene(){
 active=inScene&&!document.hidden;cancelAnimationFrame(frame)
 if(active){last=-100;render(performance.now());$('#fallback').hidden=true}
 }
 new IntersectionObserver(([e])=>{inScene=e.isIntersecting;matchScene()}).observe(host)
 document.addEventListener('visibilitychange',matchScene)
 motionPreference.addEventListener('change',matchScene)
 canvas.addEventListener('webglcontextlost',()=>{active=false;$('#fallback').hidden=false})
 if(!reduce)window.addEventListener('pointermove',e=>{targetX=e.clientX/innerWidth-.5;targetY=e.clientY/innerHeight-.5},{passive:true})
}
if(window.THREE)processor(THREE)


// Group the technical chapters without duplicating any interactive controls.
function wrapSequence(start,end,cls){
 const wrapper=document.createElement('div')
 wrapper.className=cls
 start.before(wrapper)
 while(wrapper.nextElementSibling&&wrapper.nextElementSibling!==end)wrapper.append(wrapper.nextElementSibling)
 return wrapper
}
const subtitles=all('#resq .demo>h3')
const hardware=wrapSequence(subtitles[1],subtitles[2],'hardware')
const sensor=wrapSequence(hardware.querySelector('#explode'),null,'sensor')
sensor.prepend(subtitles[1])
const vision=wrapSequence(subtitles[2],subtitles[4],'vision')
wrapSequence(subtitles[2],vision.querySelector('.compare'),'visionText')
wrapSequence(vision.querySelector('.compare'),subtitles[3],'visual')
const benchmark=wrapSequence(subtitles[4],subtitles[6],'benchmark')
const app=wrapSequence($('#scale .screens'),$('#weight'),'app')
wrapSequence($('#weight'),null,'scaleData').prepend($('#scale .demo p'))
$('#scale .demo').prepend(app)

const leftPanel=$('#lux .demo')
const sceneSVG=leftPanel.querySelector('svg')
sceneSVG.innerHTML=`<defs><pattern id="road" width="42" height="24" patternUnits="userSpaceOnUse"><path d="M42 0H0V24" stroke="#fff" stroke-opacity=".12" fill="none"/></pattern></defs>
<path class="ground" d="M0 -24H400V180H0Z" fill="url(#road)"/>
<g id="vehicle"><path fill="#5ac8fa22" stroke="#5ac8fa" d="M200 143L112 10H288Z"/>
<path d="M182 99Q200 92 218 99M170 87Q200 74 230 87" stroke="#74ffdb" fill="none"/>
<rect x="179" y="117" width="42" height="50" rx="9" fill="#b2c7d7"/>
<path class="motor" stroke="#63e1ff" stroke-width="7" stroke-dasharray="4 2" d="M176 122v40M224 122v40"/>
<text x="200" y="150" text-anchor="middle" font-size="25" fill="#000"></text></g>
<text class="sign" x="320" y="48" fill="#c9ffbd" font-size="16"></text>
<rect x="164" width="72" height="8" rx="4" fill="#4fe3c1"/>`
const obstacle=leftPanel.querySelector('input')
leftPanel.querySelector('output').insertAdjacentHTML('beforebegin','<div id="side" hidden>Simulated side readings<label>Left <input type="range" min="5" max="140" value="84"></label><label>Right <input type="range" min="5" max="140" value="36"></label></div>')
const sides=all('#side input')
function navigate(){
 const choice=$('.signs [aria-pressed=true]').textContent
 const near=+obstacle.value<22
 const [l,r]=sides.map(el=>+el.value)
 const action=near?(l>=r?'Left':'Right'):choice
 $('#side').hidden=!near
 $('.sign').textContent=choice==='Clear'?'':choice.toUpperCase()
 sceneSVG.dataset.action=action
 $('#vehicle text').textContent={Left:'←',Right:'→',Clear:'↑',Stop:'■'}[action]
 $('#vehicle').style.transform='rotate('+({Left:-32,Right:32,Clear:0,Stop:0})[action]+'deg)'
 $('#lux output').textContent=obstacle.value+' cm · '+(near?'Brake → scan left '+l+' cm / right '+r+' cm → turn '+action.toLowerCase()+' 90° → resume':{Left:'Turn left 90°',Right:'Turn right 90°',Clear:'Drive forward',Stop:'Stop'}[choice])
}
for(const el of [obstacle,...sides])el.addEventListener('input',navigate)
$('.signs').addEventListener('click',()=>{
 navigate()
 if(motionPreference.matches)return
 const move=sceneSVG.dataset.action
 const dx=move==='Left'?-68:move==='Right'?68:0
 $('#vehicle').getAnimations().filter(a=>a.id==='travel').forEach(a=>a.cancel())
 if(move!=='Stop')$('#vehicle').animate([{translate:'0 0'},{translate:dx+'px -42px',offset:.76},{translate:'0 0'}],{duration:1700,easing:'ease-in-out',id:'travel'})
})
navigate()
let layoutRefresh
const layoutWatcher=new ResizeObserver(()=>{
 clearTimeout(layoutRefresh)
 layoutRefresh=setTimeout(()=>window.ScrollTrigger?.refresh(),170)
})
layoutWatcher.observe($('main'))
{
 const scan=document.createElement('div')
 scan.className='scan'
 $('#audio canvas').after(scan)
 wrapSequence($('#audio canvas'),$('#audio .registers'),'scope')
}




// The public README reports rounded times and a separately computed speedup.
const readings=[
 [128,2.54,.11,.07,38.93],
 [256,9.87,.30,.11,89.25],
 [512,40.58,1.05,.31,129.98],
 [768,79.85,2.26,.61,130.65],
 [1024,142.56,3.99,1.07,133.50]
]
const snapshot=benchmark.querySelector('details')
benchmark.innerHTML=`
<small>05 / GPU acceleration · NVIDIA Tesla T4</small>
<h3>How much faster is attention on the GPU?</h3>
<p>Each person in the scene has a row of features. Attention compares every row with every other row. Doubling the number of rows creates four times as many pairs to score.</p>
<div class="performance">
<div class="metric">
<small>Reported tiled speedup</small><strong id="factor">133.50×</strong>
<div id="sampleN"></div>
<dl id="timing"></dl></div>
<div class="chart">
<h4>CUDA Tiled speedup relative to CPU Naive</h4>
<div class="axisY">Speedup (×)</div>
<div class="plot" role="group" aria-label="Select a measured sequence length to compare execution times">
<svg viewBox="0 0 1024 150" preserveAspectRatio="none" aria-hidden="true"><polyline vector-effect="non-scaling-stroke" points="${readings.map(([n,,,,v])=>n+','+(150-v)).join(' ')}"/></svg>
</div>
<div class="axisX">Sequence length (N)</div>
<p class="note">Hover, tap or focus a point for its measured times.</p>
</div></div>
<p class="method">N counts the rows in the benchmark input. Each row has d = 64 features. The timing covers score calculation, scaling, softmax and the weighted sum. It excludes image detection, telemetry, data transfers and the monitoring interface.</p>
${expand('Measurement precision and validation','<p>The published table rounds times to 0.01 ms. At N = 1,024, dividing the displayed 142.56 ms by 1.07 ms gives about 133.23×. The benchmark computes the ratio before display rounding and reports 133.50×. The raw times for this run were unavailable for independent recalculation.</p><p>Both GPU paths passed the project’s numerical check against the CPU reference. The reported root mean square error was 1.39 × 10⁻⁸ for both implementations.</p><a href="https://github.com/toreniv/ResQVision#cuda-performance">Published results ↗</a>')}
<div id="captureSlot"></div>
<div class="walk">
<small>Inside the kernel</small><h3>How threads share data</h3>
<p>Switch between two ways to multiply matrices. Step through one block of 256 parallel threads. Each thread builds a single output value.</p>
<div class="row" id="paths"></div>
<div class="memoryWalk">
<div class="banks"><div>Global memory <span>Q · K</span></div><div>Shared memory <span>16 × 16 tiles</span></div><div>Thread registers <span>Accumulators</span></div><div>Score matrix <span>QKᵀ</span></div></div>
<div><div class="matrixGrid" aria-hidden="true">${'<i></i>'.repeat(256)}</div><p class="note" id="gridLegend"></p></div>
<div class="explain"><small id="stepNo"></small><h4 id="stepTitle"></h4><p id="instruction" aria-live="polite"></p>
<div class="row"><button id="backStep">Previous</button><button id="nextStep">Next step →</button></div></div>
</div><p class="note">Conceptual walkthrough of the QKᵀ kernels. The final multiplication by V also uses tiles in the optimized path. Both versions use shared memory for softmax reductions.</p>
<a href="https://github.com/toreniv/ResQVision/blob/main/resqvision_merged.py">Read the CUDA implementation ↗</a></div>
<div class="walk"><small>06 / Multimodal data fusion</small><h3>From features to a weighted output</h3>
<p>In ResQVision, visual and physiological features contribute to a simulated ranking. This small example uses two fictional input rows and two features per row so you can follow each calculation.</p>
<div class="row" id="mathControl"></div><div id="equation"></div><p id="mathText" aria-live="polite"></p></div>`
$('#captureSlot').append(snapshot)
const plot=$('.plot')
for(let v=0;v<=150;v+=30){
 const tick=document.createElement('div')
 tick.className='yTick';tick.style.bottom=v/1.5+'%';tick.innerHTML='<span>'+v+'</span>';plot.append(tick)
}
function chooseSample(i){
 const [n,cpu,basic,tiled,speed]=readings[i]
 $('#factor').textContent=speed.toFixed(2)+'×'
 $('#sampleN').textContent='N = '+n.toLocaleString('en-US')+' · d = 64'
 $('#timing').innerHTML=['CPU Naive','CUDA Basic','CUDA Tiled'].map((name,k)=>'<div><dt>'+name+'</dt><dd>'+[cpu,basic,tiled][k].toFixed(2)+' ms</dd></div>').join('')
 all('.point').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
readings.forEach(([n,c,b,t,v],i)=>{
 const point=document.createElement('button')
 point.className='point'
 point.style.left=n/10.24+'%';point.style.bottom=v/1.5+'%'
 point.setAttribute('aria-label','N '+n+', '+v.toFixed(2)+'×. CPU '+c+' ms, basic '+b+' ms, tiled '+t+' ms')
 point.innerHTML='<span>'+v.toFixed(2)+'×</span>'
 point.onclick=point.onfocus=point.onpointerenter=()=>chooseSample(i)
 plot.insertAdjacentHTML('beforeend','<div class="xTick" style="left:'+n/10.24+'%">'+n+'</div>')
 plot.append(point)
})
chooseSample(4)
const explanations=[
 [
 ['Assign output cells','Each thread takes a row of Q and a row of K. Its first task is to locate their starting addresses in global memory.'],
 ['Read directly','For each feature, the thread requests a pair of values from global memory. Neighboring threads also need many of the same inputs.'],
 ['Accumulate products','Each thread multiplies its two values and adds the product to its private running sum. Repeat for all 64 features.'],
 ['Write the scores','Each thread writes its sum to one cell of the score matrix in global memory.']
 ],[
 ['Load together','Each thread loads one Q value and one K value. Together, the block fills two 16 × 16 tiles in shared memory.'],
 ['Synchronize and reuse','The block waits until both tiles are ready. Threads then reuse the same rows and columns across many dot products.'],
 ['Accumulate in registers','Each thread adds 16 products to its running sum. A second barrier protects the tiles before reuse. Four tile pairs cover 64 features.'],
 ['Write the scores','The same output cells are written as in Basic. The difference is how often the block fetches the inputs from global memory.']
 ]]
let kernel=0,phase=0
function showStep(){
 const [title,body]=explanations[kernel][phase]
 $('#stepNo').textContent='Step '+(phase+1)+' / 4'
 $('#stepTitle').textContent=title;$('#instruction').textContent=body
 $('#backStep').disabled=!phase;$('#nextStep').textContent=phase===3?'Restart ↺':'Next step →'
 $('.banks').classList.toggle('direct',!kernel)
 all('.banks div').forEach((el,i)=>el.classList.toggle('hotBank',i===(kernel?phase:[0,0,2,3][phase])))
 $('.matrixGrid').dataset.mode=kernel+'-'+phase
 $('#gridLegend').textContent=['16 × 16 thread block',kernel?'Shared tile · highlighted row and column':'Direct reads · independent threads','256 partial sums','One output tile'][phase]
}
choices($('#paths'),['CUDA Basic','CUDA Tiled'],i=>{kernel=i;phase=0;showStep()})
$('#nextStep').onclick=()=>{phase=(phase+1)%4;showStep()}
$('#backStep').onclick=()=>{phase=Math.max(0,phase-1);showStep()}

// Work through the same scaled dot-product formula with a small, readable example.
const Q=[[1,0],[1,1]],K=[[1,0],[0,1]],V=[[2,0],[0,4]]
const scores=Q.map(q=>K.map(k=>q[0]*k[0]+q[1]*k[1]))
const scaled=scores.map(row=>row.map(v=>v/Math.sqrt(2)))
const weights=scaled.map(row=>row.map(x=>Math.exp(x)/(Math.exp(row[0])+Math.exp(row[1]))))
const result=weights.map(row=>row.map((_,j)=>row[0]*V[0][j]+row[1]*V[1][j]))
function matrix(name,data){
 return '<div><b>'+name+'</b><div class="matrix">'+data.flat().map(x=>'<span>'+Number(x.toFixed(2))+'</span>').join('')+'</div></div>'
}
choices($('#mathControl'),['1. Inputs','2. Compare','3. Scale','4. Softmax','5. Output'],i=>{
 $('#equation').innerHTML=[
 matrix('Q · Queries',Q)+matrix('K · Keys',K)+matrix('V · Values',V),
 matrix('Q',Q)+' × '+matrix('Kᵀ',K)+' = '+matrix('Scores',scores),
 matrix('Scores',scores)+' ÷ √2 = '+matrix('Scaled',scaled),
 matrix('Scaled',scaled)+' → '+matrix('Weights',weights),
 matrix('Weights',weights)+' × '+matrix('V',V)+' = '+matrix('Output',result)
 ][i]
 $('#mathText').textContent=[
 'Queries describe what each row looks for. Keys describe what each row offers. Values contain the information to combine.',
 'Multiply each query by every key using a dot product. The first query matches the first key more strongly.',
 'Divide every score by the square root of the feature count. Here d is 2. In the benchmark the divisor is √64 = 8.',
 'Softmax converts each row into positive weights that sum to one. Equal scores give the second row two equal weights.',
 'The first output favors the first value. The second output averages both values. Displayed numbers are rounded after calculation.'
 ][i]
})
$('.flow').innerHTML=`<div><b>ResQBand</b><span>Optical sensing</span><span>Embedded processing</span><span>LoRa telemetry</span></div>
<div><b>ResQVision</b><span>Aerial image</span><span>YOLO person detection</span><span>Visual features</span></div>
<svg viewBox="0 0 400 48" aria-hidden="true"><path d="M100 0V20H200V48M300 0V20H200"/></svg><b>Multimodal fusion</b><small>Simulated integration</small><b>Medical monitoring interface</b>`
const stories=[
 ['MIPS Processor','I extended the single-cycle design to overlap instructions while protecting dependencies. Select a hazard and step the clock to see when an instruction must wait.','The four test programs exercise specific hazards. Broader instruction coverage and randomized verification would test additional corner cases.'],
 ['LuxRover Vision','I combined OpenCV sign recognition with ultrasonic distance readings on a Raspberry Pi. Select a sign to see the original camera result alongside the navigation decision.','The photos document prototype detections. This model assumes centered, stable signs. Lighting changes and motor calibration still affect a physical run.'],
 ['SmartBite Scale','I calibrated a load cell and connected its HX711 interface to an Arduino Mega. Bluetooth carries weight readings to the app, where meal photos add context.','The live control simulates a calibrated weight. The screenshots document the app workflow. Validating meal estimates against weighed ingredients is a separate step.'],
 ['BabyCry Distress Detector','I used Mel spectrograms to turn cry recordings into inputs for an audio classifier. Change the frequency to see how pitch appears in the plot.','The recorded results describe this test split. An independent dataset would help evaluate how well the models generalize.']
]
stories.forEach(([name,copy,limits],i)=>{
 if(i===0)return
 const el=$('#'+ids[i+1])
 el.querySelector('.chapterHead').insertAdjacentHTML('beforeend','<p class="contribution">'+copy+'</p>')
 el.querySelector('.sources').insertAdjacentHTML('beforebegin','<div class="validation"><small>Scope and next steps</small><p>'+limits+'</p></div>')
})
const labNotes=[
 'Watch forwarding, a load-use stall and a taken branch in sequence. Choose Manual to step through individual cycles.',
 'Follow the sweep from time to frequency. Adjust a control to freeze the sweep and inspect one signal.',
 'Trace a logic level through the transistors. Toggle an input or select a truth-table row to hold that state.',
 'Follow each intermediate bit from input to output. Toggle a pin to take control.'
]
$('#bench').insertAdjacentHTML('beforebegin','<p id="labNote"></p>')
function labNote(){$('#labNote').textContent=labNotes[all('#modules button').findIndex(b=>b.getAttribute('aria-pressed')==='true')]}
$('#modules').addEventListener('click',labNote);labNote()

// Work bypasses the pinned introduction, even on a long page.
$('nav a[href="#work"]').addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey)return
 e.preventDefault();e.stopPropagation();toggle(false)
 const el=$('#work')
 if(heroScroll)heroScroll.scrollTo(el,{immediate:true,offset:-72})
 else window.scrollTo(0,el.getBoundingClientRect().top+scrollY-72)
 el.tabIndex=-1;el.focus({preventScroll:true});history.replaceState(null,'','#work')
})
if(!reduce&&window.gsap&&window.ScrollTrigger){
 gsap.from('.film',{clipPath:'inset(0 6% 0 6%)',scrollTrigger:{trigger:'.story',start:'top bottom',end:'top 18%',scrub:true}})
 gsap.fromTo('.film video',{scale:1.045},{scale:1,scrollTrigger:{trigger:'.story',start:'top bottom',end:'top top',scrub:true}})
 gsap.from('.highlights div',{y:12,opacity:0,stagger:.09,duration:.45,scrollTrigger:{trigger:'.highlights',start:'top 96%',once:true}})
 
}



// Keep the selected overview filter when jumping back from a chapter.
$('#links').addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault();e.stopPropagation()
 const el=$(link.hash)
 if(heroScroll)heroScroll.scrollTo(el,{immediate:true,offset:-72})
 else window.scrollTo(0,el.getBoundingClientRect().top+scrollY-72)
 el.tabIndex=-1;el.focus({preventScroll:true});history.replaceState(null,'',link.hash)
})
$('#sampleN').setAttribute('aria-live','polite')
$('#timing').setAttribute('aria-live','polite')
$('.plot').addEventListener('keydown',e=>{
 const selectors=['ArrowLeft','ArrowRight','Home','End']
 if(!selectors.includes(e.key))return
 e.preventDefault()
 const points=all('.point'),i=points.indexOf(document.activeElement)
 points[Math.min(4,Math.max(0, [i-1,i+1,0,4][selectors.indexOf(e.key)]))].focus()
})
const table=document.createElement('div')
table.className='dataRows'
table.innerHTML=expand('All five measurements',`<table><caption>Tesla T4 · attention computation · d = 64</caption><thead><tr><th>N</th><th>CPU<br>ms</th><th>Basic<br>ms</th><th>Tiled<br>ms</th><th>Tiled<br>speedup</th></tr></thead><tbody>${readings.map(([n,c,b,t,v])=>'<tr><th scope="row">'+n+'</th>'+[c,b,t,v].map((x,i)=>'<td>'+x.toFixed(2)+(i===3?'×':'')+'</td>').join('')+'</tr>').join('')}</tbody></table>`)
$('.method').after(table)


// Reuse the existing GitHub glyph once the navigation has initialized.
const mipsGlyph=document.querySelector('header .socials a[aria-label=GitHub] svg')
if(mipsGlyph)document.querySelector('#mips .m-source').prepend(mipsGlyph.cloneNode(true))


// Local controls reuse the same scenario handlers as manual exploration.
function beside(selector){
 return dock=>{
  const row=$(selector),bar=document.createElement('div')
  bar.className='storyBar'
  row.before(bar);bar.append(row,dock)
 }
}
function activeIndex(parent){return [...parent.children].findIndex(el=>el.getAttribute('aria-pressed')==='true')}
function turn(parent){
 const n=(activeIndex(parent)+1)%parent.children.length
 parent.children[n].click()
 return n
}
function dissolve(node){
 if(motionPreference.matches)return
 node.getAnimations().filter(a=>a.id==='handoff').forEach(a=>a.cancel())
 node.animate([{opacity:.48,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out',id:'handoff'})
}
function setRange(control,n){
 control.value=n
 control.dispatchEvent(new Event('input',{bubbles:true}))
}

// Wireless telemetry and the wearable are separate viewport regions.
const network=$('#resq .flow')
showcase({root:network,name:'telemetry',mount:dock=>network.append(dock)})
const wearable=showcase({
 root:hardware,target:$('.hot'),name:'wearable tour',delay:3800,
 mount:beside('.sensor h3'),
 advance:meter=>{
  const buttons=all('.hot button')
  const idx=(buttons.findIndex(el=>el.getAttribute('aria-pressed')==='true')+1)%buttons.length
  buttons[idx].click();meter((idx+1)/buttons.length)
  dissolve($('#hottext'))
  return 4100
 }
})
wearable.meter(1/3)
const split=$('.visual input')
let splitDirection=1
showcase({
 root:vision,target:$('.compare'),name:'image comparison',
 mount:dock=>$('.visual').append(dock),
 delay:850,advance:meter=>{
  let value=+split.value+splitDirection
  value=Math.min(100,Math.max(0,value))
  setRange(split,value);meter(value/100)
  if(value===100||value===0){splitDirection*=-1;return 1450}
  return 35
 }
})

// Reveal the measured line once. Pause the same GSAP tween when scrolled away.
const chart=$('.plot')
const graph=window.gsap&&!reduce?gsap.from(chart.querySelector('svg'),{
 clipPath:'inset(0 100% 0 0)',duration:1.1,ease:'power2.out',paused:true
}):null
if(graph){
 function graphState(){
  if(motionPreference.matches)graph.progress(1)
  else if(chartVisible&&!document.hidden)graph.play()
  else graph.pause()
 }
 let chartVisible=false
 new IntersectionObserver(([entry])=>{chartVisible=entry.intersectionRatio>=.45;graphState()},{threshold:[0,.45]}).observe(chart)
 document.addEventListener('visibilitychange',graphState)
 motionPreference.addEventListener('change',graphState)
}
const memory=$('.memoryWalk')
const cuda=showcase({
 root:memory.closest('.walk'),target:memory,name:'CUDA walkthrough',
 mount:beside('#paths'),delay:4200,
 manual:paused=>{$('#backStep').parentElement.hidden=!paused},
 advance:meter=>{
  if(phase===3)turn($('#paths'))
  else{phase++;showStep()}
  meter((phase+1)/4)
  dissolve($('#instruction'))
  return phase===3?4400:5400
 }
})
cuda.meter(1/4)
const math=$('#mathControl')
const attention=showcase({
 root:math.closest('.walk'),target:$('#equation'),name:'attention example',
 mount:beside('#mathControl'),delay:4400,
 advance:meter=>{
  const i=turn(math);meter((i+1)/5)
  dissolve($('#equation'))
  return 4900
 }
})
attention.meter(1/5)

// Distance below 22 cm takes priority. The existing navigator compares the
// simulated side readings before picking a turn, including its left tie break.
const signs=$('.signs')
const patrol=[[0,78,3000],[1,46,3400],[0,59,2200],[2,39,3400],[0,31,1700],[0,16,4300],[0,71,2200],[3,42,3000]]
let routeStep=0
const roverTour=showcase({
 root:leftPanel,target:sceneSVG,name:'rover simulation',delay:2700,
 mount:beside('.signs'),
 change:playing=>{
  for(const a of $('#vehicle').getAnimations().filter(a=>a.id==='travel')){
   if(playing)a.play();else a.pause()
  }
 },
 advance:meter=>{
  routeStep=(routeStep+1)%patrol.length
  const [choice,cm,duration]=patrol[routeStep]
  obstacle.value=cm
  signs.children[choice].click()
  meter((routeStep+1)/patrol.length)
  return duration
 }
})
roverTour.meter(1/patrol.length)

// A lightweight eased counter follows the example screen, never its printed weight.
const screens=$('.screens'),grams=$('#scale input')
let massStart=+grams.value,massGoal=325,weightFrame=0
function weightTarget(){
 massStart=+grams.value
 massGoal=[0,325,480][activeIndex(screens)]
 weightFrame=0
}
const weigh=showcase({
 root:$('#scale .demo'),target:$('#phone'),name:'scale simulation',
 mount:beside('.screens'),delay:1000,
 change:on=>{if(on)weightTarget()},
 advance:meter=>{
  if(weightFrame>=23){
   turn(screens);weightTarget()
   dissolve($('#phone'))
  }
  const t=++weightFrame/23
  const value=massStart+(massGoal-massStart)*(1-Math.pow(1-t,3))
  setRange(grams,Math.round(value));meter((activeIndex(screens)+t)/3)
  return weightFrame===23?2750:50
 }
})
// Bound the actual Fourier work to at most 8 updates/s (5 on small screens).
const frequency=$('#audio input')
let rising=true
showcase({
 root:$('#audio .demo'),target:$('#audio canvas'),name:'synthetic signal',
 mount:dock=>$('.scope').before(dock),
 delay:300,advance:meter=>{
  const small=innerWidth<760
  const next=Math.max(150,Math.min(1200,+frequency.value+(rising?1:-1)*(small?24:15)))
  setRange(frequency,next);meter((next-150)/1050)
  if(next>=1200||next<=150)rising=!rising
  return small?200:125
 }
})


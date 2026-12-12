'use strict'
const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const lang = document.documentElement.lang
const tr = lang === 'tr'
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const menu = one('.menu')
document.addEventListener('click', event => {
  if (!event.target.closest('.menu summary')) menu.open = false
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})

if (one('.playground')) setupPlayground()
function setupPlayground(){
  const actions = [
    [[tr?'Sol masaüstü':'Previous desktop','⌃ ←'],[tr?'Sağ masaüstü':'Next desktop','⌃ →']],
    [[tr?'Önceki parça':'Previous track','◀◀'],[tr?'Sonraki parça':'Next track','▶▶']],
    [[tr?'Notlar’ı aç':'Open Notes',tr?'Notlar':'Notes'],[tr?'Günümü planla':'Plan my day',tr?'Notlar → Takvim':'Notes → Calendar']]
  ]
  const hud = one('#hud'), pads = all('.pad'), mode = one('#mode')
  const sound = one('#sound'), play = one('#play'), label = play.querySelector('strong')
  const canvas = one('.trace canvas'), pen = canvas.getContext('2d')
  const sample = [[245,0],[656,0],[1845,1],[2256,1]]
  const colors = ['#ff5908','#193df0']
  const defaultLabel = label.textContent
  const clock = 3000, gap = 700
  let beats = sample, start = 0, last = null, seek = 0, frame, playing = false
  let hideTimer, soundOn = false, audio, tapping = false, onStage = false
  let introducing = !motion.matches && !location.hash
  const keyTimers = []
  function display(title,caption,right,matched=false){
    clearTimeout(hideTimer)
    const detail=document.createElement('small')
    detail.textContent=caption
    hud.replaceChildren(document.createTextNode(title),detail)
    if(matched){
      const symbol=one('.mode g:not([hidden])').cloneNode(true)
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
      svg.setAttribute('aria-hidden','true')
      svg.setAttribute('viewBox','0 0 32 26')
      svg.append(symbol)
      hud.prepend(svg)
    }
    hud.classList.toggle('right',Boolean(right))
    hud.classList.add('show')
    hideTimer=setTimeout(()=>{hud.classList.remove('show')},2000)
  }

  // Each note is generated locally on demand. No audio input or device access.
  function knock(side,match=false) {
    if (!soundOn || !audio) return
    if (audio.state==='suspended') audio.resume()
    const at=audio.currentTime, base=side?330:220
    for(const [ratio,volume,duration] of [[1,.14,.16],[3.07,.042,.05],[7.6,.012,.022]]){
      const tone=audio.createOscillator(), env=audio.createGain()
      tone.frequency.setValueAtTime(base*ratio*1.37,at)
      tone.frequency.exponentialRampToValueAtTime(base*ratio,at+.026)
      env.gain.setValueAtTime(.0001,at)
      env.gain.exponentialRampToValueAtTime(volume,at+.002)
      env.gain.exponentialRampToValueAtTime(.0001,at+duration*(match?1.9:1))
      tone.connect(env).connect(audio.destination)
      tone.start(at)
      tone.stop(at+duration*2)
    }
  }
  const Context=window.AudioContext || window.webkitAudioContext
  if (!Context) sound.hidden=true
  sound.onclick=()=>{
    soundOn=!soundOn
    if(soundOn){
      audio ??= new Context()
      knock(0)
    }
    sound.setAttribute('aria-pressed',String(soundOn))
  }

  // Draw the actual time gaps on a three-second ruler. Only animate during a take.
  function draw(time=-1){
    const w=canvas.clientWidth,h=canvas.clientHeight,mid=h*.5
    if(!w||!h)return
    const ratio=Math.min(3,window.devicePixelRatio||1)
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio)
      canvas.height=Math.round(h*ratio)
      pen.setTransform(ratio,0,0,ratio,0,0)
    }
    pen.clearRect(0,0,w,h)
    const count=Math.round(w/Math.max(3.7,Math.min(6,w/128)))
    pen.lineCap='round'
    for(let i=0;i<=count;i++){
      const x=i*w/count, t=clock*i/count
      let amp=0, tint='#222220'
      for(const [stamp,side] of beats){
        const delta=t-stamp, abs=Math.abs(delta)
        const envelope=Math.exp(-abs/(delta>0?118:44))
        const a=envelope*(.68+.32*Math.pow(Math.cos(delta*.036),2))
        if(a>amp){amp=a;tint=abs<62?colors[side]:'#21211f'}
      }
      const peak=1+amp*mid*.98
      pen.strokeStyle=tint
      pen.lineWidth=amp>.3?2.4:1.5
      pen.globalAlpha=time>=0&&t>time&&(playing||introducing) ? .3 : 1
      pen.beginPath();pen.moveTo(x,mid-peak);pen.lineTo(x,mid+peak);pen.stroke()
    }
    pen.globalAlpha=1
    if(time>=0 && !motion.matches){
      pen.fillStyle='#181815a6'
      pen.fillRect(Math.min(1,time/clock)*w,0,1,h)
    }
  }
  new ResizeObserver(()=>draw()).observe(canvas)

// The functional F/J keys and their neighbours sit on the same perspective plane
  // as the photographed palm rests. Only F and J have a gesture binding.
  function mountKeys(){
    const matrix = [
      ['esc:1.5','☼','☀','▣','⌕','♩','☾','◂◂','▶Ⅱ','▸▸','◁','◀','◀))','◉:1.5'],
      ['~','1','2','3','4','5','6','7','8','9','0','−','=','delete:2'],
      ['tab:1.5',...'QWERTYUIOP[]','\\:1.5'],
      ['caps lock:1.75',..."ASDFGHJKL;'",'return:2.25'],
      ['shift:2.25',...'ZXCVBNM,./','shift:2.75'],
      ['◍','⌃ control','⌥ option','⌘ command:1.25',' :5.5','⌘ command:1.25','⌥ option','◂','↕','▸']
    ]
    const bed=document.createElement('div')
    bed.className='keybed'
    bed.setAttribute('aria-hidden','true')
    matrix.forEach((row,y)=>{
      const strip=document.createElement('div')
      row.forEach((legend,x)=>{
        const [text,width]=legend.split(':')
        const key=document.createElement('span')
        key.style.flex=(width||1)+' 1 0'
        key.textContent=y===5?text.replace(' ','\n'):text
        if(text.length>2) key.classList.add('modifier')
        if(y===0 && x>0 && x<13)key.dataset.fn='F'+x
        if(text==='F'||text==='J'){
          const side=text==='F'?0:1
          key.classList.add('physical',side?'key-j':'key-f')
          key.onclick=()=>tap(side)
        }
        strip.append(key)
      })
      bed.append(strip)
    })
    const deck=one('.instrument')
    deck.append(bed)
    new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      if(!width||!height)return
      const aspect=height*1.5/width
      bed.style.transform='matrix(1,'+(.176*aspect)+','+(-.627/aspect)+',1,0,0)'
    }).observe(deck)
    return [bed.querySelector('.key-f'),bed.querySelector('.key-j')]
  }
  const keys=mountKeys()
  function pulse(side){
    const pad=pads[side]
    keys[side].classList.add('active')
    pad.classList.add('active')
    clearTimeout(keyTimers[side])
    keyTimers[side]=setTimeout(()=>{pad.classList.remove('active');keys[side].classList.remove('active')},340)
    if(!motion.matches){
      pad.querySelectorAll('.rings i').forEach((circle,index)=>{
        circle.getAnimations().forEach(animation=>animation.cancel())
        circle.animate([{transform:'scale(.56)',opacity:.15},{transform:'scale(1.18)',opacity:1,offset:.42},{transform:'scale(1)'}],
          {duration:490,delay:(3-index)*26,easing:'cubic-bezier(.18,.63,.36,1)'})
      })
      pad.querySelector('.rings b').animate([{transform:'scale(.6)'},{transform:'scale(1.9)'},{transform:'scale(1)'}],{duration:390})
    }
  }
  function hit(side,time){
    const matched=last && last.side===side && time-last.time<=gap
    last=matched?null:{side,time}
    pulse(side)
    knock(side,matched)
    if(matched) display(...actions[mode.selectedIndex][side],side,true)
    else display(tr?'Bir kez daha':'Tap again',(side?'J':'F')+'   1 / 2',side)
  }
  function stop(){
    cancelAnimationFrame(frame)
    introducing=false
    playing=false
    tapping=false
    last=null
    label.textContent=beats===sample?defaultLabel:(tr?'Ritmi çal':'Replay')
    play.classList.remove('running')
    draw()
  }
  function tick(now){
    const elapsed=Math.max(0,now-start)
    if(playing||introducing){
      while(seek<beats.length && elapsed>=beats[seek][0]){
        const [time,side]=beats[seek++]
        if(introducing)pulse(side)
        else hit(side,time)
      }
    }
    const end=beats.at(-1)[0]+(playing?500:1100)
    if(elapsed>=Math.min(clock,end)){stop();return}
    if(!motion.matches)draw(elapsed)
    frame=requestAnimationFrame(tick)
  }
  function tap(side){
    const now=performance.now()
    if(playing || !tapping || now-start>clock || beats.length>=8 || now-start-beats.at(-1)[0]>1100){
      stop()
      start=now-80
      beats=[]
      tapping=true
      label.textContent=tr?'Ritmi çal':'Replay'
      frame=requestAnimationFrame(tick)
    }
    const stamp=now-start
    beats.push([stamp,side])
    hit(side,stamp)
    draw(stamp)
  }
  pads.forEach((pad,i)=>pad.onclick=()=>tap(i))
  all('a[href$="#playground"]').forEach(link=>link.onclick=()=>{
    if(!playing)play.click()
  })
  play.onclick=()=>{
    const wasPlaying=playing
    stop()
    if(wasPlaying){hud.classList.remove('show');return}
    playing=true
    seek=0
    play.classList.add('running')
    label.textContent=tr?'Durdur':'Stop'
    start=performance.now()
    frame=requestAnimationFrame(tick)
  }
  mode.onchange=()=>{
    stop()
    hud.classList.remove('show')
    one('#modeName').textContent=mode.selectedOptions[0].textContent
    all('.mode g').forEach((icon,i)=>icon.toggleAttribute('hidden',i!==mode.selectedIndex))
    if(beats===sample) play.click()
  }
  document.addEventListener('keydown',e=>{
    if(!onStage || menu.open || gallery.open || e.repeat || e.altKey || e.metaKey || e.ctrlKey || e.target.matches('select,input,textarea,[contenteditable],video'))return
    const key=e.key.toLowerCase()
    if(key==='f'||key==='j'){e.preventDefault();tap(key==='f'?0:1)}
  })
  new IntersectionObserver(([entry])=>{
    onStage=entry.intersectionRatio>.07
    if(!onStage)stop()
    else if(introducing){
      start=performance.now()+360
      frame=requestAnimationFrame(tick)
    }
  },{threshold:.08}).observe(one('.instrument'))
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      stop()
      video.pause()
      if(audio?.state==='running')audio.suspend()
    }
  })
  const video=one('#movie'), steps=all('.steps button'), big=one('#bigPlay')
  function mark(index){
    steps.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)))
  }
  const clips=['tap','rhythm','workflow']
  let touring=true
  function playAt(i){
    stop()
    // Standalone clips also work on connections without HTTP byte ranges.
    touring=i===undefined
    const file='media/'+lang+'-'+(touring?'tour':clips[i])+'.mp4'
    one('#duration').textContent=touring?'00:25':'00:08'
    if(video.getAttribute('src')!==file){
      video.poster='media/'+lang+'-'+clips[i??0]+'.jpg'
      video.src=file
    }else video.currentTime=0
    mark(i??0)
    video.play().catch(()=>{if(video.paused) big.hidden=false})
  }
  steps.forEach((s,i)=>s.onclick=()=>playAt(i))
  video.addEventListener('timeupdate',()=>{
    const index=touring?Math.min(2,Math.floor(video.currentTime/8.4)):clips.findIndex(name=>video.src.endsWith('-'+name+'.mp4'))
    mark(index)
    steps.forEach((step,i)=>step.style.setProperty('--progress',i===index?Math.max(0,video.currentTime/8.4-(touring?index:0)):0))
  })
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting && video.currentTime>1 && !video.paused)video.pause()
  }).observe(video)
  video.onplay=()=>{big.hidden=true;stop()}
  video.onpause=()=>{big.hidden=false}
  video.onended=()=>{big.hidden=false}
  big.onclick=()=>video.play().catch(()=>{big.hidden=false})
  one('#watch').onclick=()=>playAt()
  const prints=[['presets','14 presets','14 hazır hareket'],['taps','Tap guide','Vuruş rehberi'],['order','Tap sequence','Vuruş sırası'],['rhythm','Rhythm practice','Ritim provası'],['tap','Edit a gesture','Hareketi düzenle'],['workflow-2','Two-step workflow','İki adımlı iş akışı']]
  const gallery = one('dialog')
  let photo=0
  function show(i){
    photo = (i+prints.length)%prints.length
    const row = prints[photo]
    one('#shot').src='images/'+lang+'-'+row[0]+'.webp'
    one('#shot').alt=row[tr?2:1]
    one('#shotTitle').textContent=one('#shot').alt+' · '+(photo+1)+' / '+prints.length
  }
  one('[data-photo]').onclick=()=>{video.pause();show(0);gallery.showModal()}
  one('#prev').onclick=()=>show(photo-1)
  one('#next').onclick=()=>show(photo+1)
  one('#close').onclick=()=>gallery.close()
  gallery.onkeydown=e=>{if(e.key==='ArrowLeft')show(photo-1);if(e.key==='ArrowRight')show(photo+1)}
  gallery.addEventListener('click',e=>{
    const r=gallery.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) gallery.close()
  })
}

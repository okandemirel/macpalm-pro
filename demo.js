'use strict'
const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const lang = document.documentElement.lang
const tr = lang === 'tr'
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const actions = [
  [[tr?'Sol masaüstü':'Previous desktop','⌃ ←'],[tr?'Sağ masaüstü':'Next desktop','⌃ →']],
  [[tr?'Önceki parça':'Previous track','◀◀'],[tr?'Sonraki parça':'Next track','▶▶']],
  [[tr?'Notlar’ı aç':'Open Notes',tr?'Notlar':'Notes'],[tr?'Günümü planla':'Plan my day',tr?'Notlar → Takvim':'Notes → Calendar']]
]
const hud = one('#hud')
const buttons = all('.tray button')
let mode = 0, previous = null, timeout
function display(title,caption) {
  const detail = document.createElement('small')
  detail.textContent = caption
  hud.replaceChildren(document.createTextNode(title),detail)
  hud.classList.add('show')
}
function reset(){
  clearTimeout(timeout)
  previous = null
  hud.classList.remove('show')
  hud.textContent = ''
}
function mark(group,index){
  group.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{
  reset()
  mode = i
  mark(buttons,i)
  display(actions[i][0][0]+'  /  '+actions[i][1][0],tr?'Sol  /  Sağ':'Left  /  Right')
  timeout = setTimeout(reset,2000)
}))
all('.tap').forEach((tap,index)=>{
  tap.addEventListener('click',ev=>{
    const double = previous===index || ev.detail===0
    reset()
    if (!motion.matches) {
      tap.querySelector('i').animate([{transform:'scale(.64)'},{transform:'scale(1.51)'},{transform:'scale(1)'}],{duration:400,easing:'ease-out'})
    }
    if (double) {
      display(...actions[mode][index])
      timeout = setTimeout(reset,2500)
    } else {
      previous=index
      display(tr?'Bir kez daha':'Tap again','1 / 2')
      timeout = setTimeout(reset,1000)
    }
  })
})
const video=one('#movie'), steps=all('.steps button'), big=one('#bigPlay')
const clips=['tap','rhythm','workflow']
let touring=true
function playAt(i){
  // Standalone clips also work on connections without HTTP byte ranges.
  touring=i===undefined
  const file='media/'+lang+'-'+(touring?'tour':clips[i])+'.mp4'
  if(video.getAttribute('src')!==file){
    video.poster='media/'+lang+'-'+clips[i??0]+'.jpg'
    video.src=file
  }else video.currentTime=0
  mark(steps,i??0)
  video.play().catch(()=>{if(video.paused) big.hidden=false})
}
steps.forEach((s,i)=>s.onclick=()=>playAt(i))
video.addEventListener('timeupdate',()=>{if(touring)mark(steps,Math.min(2,Math.floor(video.currentTime/8.4)))})
video.onplay=()=>{big.hidden=true}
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

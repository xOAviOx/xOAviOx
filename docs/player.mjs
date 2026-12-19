import {scenes,atTime,escape,repoURL,intro} from './story.mjs'

const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s)
function ambient(k){
 const field=$('.ambience')
 field.replaceChildren()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let r=735
 function rand(){r=(r*16807)%2147483647;return r/2147483647}
 function add(x,y,d,w,h,delay){
 const el=document.createElement('i')
 el.style.cssText='left:'+x+'%;top:'+y+'%;animation-duration:'+d+'s;animation-delay:'+delay+'s;width:'+w+'cqw;height:'+h+'cqw;'
 field.append(el)
 }
 if(k==='night'){
 const points=[[64.35,17.9],[69,24.5],[43.4,37.8],[30.5,29.3],[14.9,40.3],[81.7,32.6],[57.3,33.9],[91.3,41],[81.9,44.4],[21.65,37.5],[58,39.9],[46.1,38],[35,37],[37.7,42],[41.4,53.5]]
 points.forEach(([x,y],i)=>add(x,y,i?3+rand()*5:2.5,i?.23:.33,i?.28:.33,-rand()*6))
 }
 if(k==='morning')for(let i=0;i<38;i++){const w=.10+rand()*.23;add(rand()*58,12+rand()*74,5+5*rand(),w,w,-10*rand())}
 if(k==='train')for(let i=0;i<7;i++)add(13,64.2+rand()*6.6,1.6+rand(),.9+rand()*3,.11+rand()*.18,-3*rand())
 if(k==='sleep')for(let i=0;i<72;i++){
 const x=13+80*rand()
 add(x,x>40&&x<78?-12+10*rand():12*rand(),.7+rand()*1.15,.09,.6+rand()*1.25,-2*rand())
 }
 if(k==='roof')add(24,22,13,3.8,.2,-.4)
}

const player = $('#auto')
const credits = $('.credits')
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit'
})
let selected = -1
let mode = 'live'
let timer
let playback = 0
const frames = [...$$('.stillimage')].map(image => image.decode().catch(() => {
  // A missing still should not block the rest of the story.
  image.hidden = true
}))

$('.hi').innerHTML = scenes.map(s =>
  '<span class="aside-line" hidden>' + intro(s) + '</span>'
).join('')
$('.credits-list').innerHTML = scenes.map(s => {
  const projects = s.projects.map(([repo, name, detail]) =>
    '<a href="' + repoURL(repo) + '"><strong>' + escape(name) +
    '</strong><small>' + escape(detail) + '</small></a>'
  ).join('')
  return '<li class="credit-row"><div class="scene-ref"><time>' + s.time +
    '</time><span>' + s.name.toLowerCase() + '</span></div>' + projects + '</li>'
}).join('')
$$('.hi a,.credits a').forEach(link => {
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
})

function show(index) {
  selected = (index + scenes.length) % scenes.length
  const s = scenes[selected]
  document.documentElement.style.setProperty('--darkaccent', s.dark)
  $('#readme').dataset.scene = s.key
  $('#time').textContent = s.time
  $('#line').textContent = s.caption
  $('#kanji').textContent = s.jp
  $('#num').textContent = String(selected+1).padStart(2,'0')
  const w = [18.5,15.5,11.5,6.5,3][selected]
  $('#charge').setAttribute('d','M3.5 3.5h'+w+'v7H3.5z')
  $('#charge').style.fill = selected === 4 ? '#ff7468' : 'currentColor'
  $$('.stillimage').forEach((im,i) => {
    im.classList.toggle('on',i === selected)
    im.setAttribute('aria-hidden',i !== selected)
  })
  $$('.aside-line').forEach((el,i) => el.hidden = i !== selected)
  $$('.credit-row').forEach((el,i) => el.classList.toggle('current-credit',i === selected))
  $$('.stop').forEach((el,i) => {
    el.classList.toggle('now',i === selected)
    el.classList.toggle('past',i < selected)
    el.setAttribute('aria-pressed',i === selected)
  })
  $('.distance').style.width = (selected*20)+'%'
  $('.car').style.left = (10+selected*20)+'%'
  ambient(s.key)
}

async function switchMode(next) {
  const run = ++playback
  clearTimeout(timer)
  mode = next
  player.setAttribute('aria-pressed', mode === 'playing')
  player.querySelector('span').textContent = ({
    playing:'Pause', paused:'Resume', ended:'Replay', live:'Play', manual:'Play'
  })[mode]
  if (mode === 'playing' && !document.hidden) {
    // Count only time with art on screen. A pause or a manual selection
    // invalidates both waits, even if the network request is still pending.
    await frames[selected]
    if (run !== playback) return
    timer = setTimeout(async () => {
      if (selected + 1 < scenes.length) {
        await frames[selected + 1]
        if (run !== playback) return
        show(selected+1)
        switchMode('playing')
      } else {
        switchMode('ended')
        credits.open = true
        credits.scrollIntoView({
          block:'nearest',
          behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
        })
      }
    }, 4500)
  }
}
function play() {
  credits.open = false
  if (mode !== 'paused') show(0)
  switchMode('playing')
}
function choose(i) {
  switchMode('manual')
  show(i)
}
function sync() {
  $('#clock').textContent = clock.format(new Date())
  if (mode === 'live' && selected !== atTime()) show(atTime())
}
player.onclick = () => mode === 'playing' ? switchMode('paused') : play()
$('#prev').onclick = () => choose(selected-1)
$('#next').onclick = () => choose(selected+1)
$$('.stop').forEach((el,i) => el.onclick = () => choose(i))
credits.ontoggle = () => {
  if (credits.open && mode === 'playing') switchMode('paused')
}
$('.hi').onfocusin = () => { if (mode === 'playing') switchMode('paused') }
document.addEventListener('keydown',e => {
  if (e.metaKey || e.altKey || e.ctrlKey) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    choose(selected + (e.key === 'ArrowLeft' ? -1 : 1))
    if (e.target.matches('.stop')) $$('.stop')[selected].focus()
  } else if (e.code === 'Space' && e.target === document.body) {
    e.preventDefault()
    player.click()
  }
})
document.addEventListener('visibilitychange', () => {
  if (mode === 'playing') switchMode('playing')
  sync()
})
const params = new URLSearchParams(location.search)
const start = scenes.findIndex(s => s.key === params.get('scene'))
if (params.has('play')) play()
else if (start >= 0) choose(start)
else switchMode('live')
sync()
setInterval(sync, 10000)

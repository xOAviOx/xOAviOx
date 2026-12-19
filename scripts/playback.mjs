// Generate the inline profile artwork with node scripts/playback.mjs.
// Each SVG is self-contained. The art, station marker and text share a timeline.
import { readFileSync, writeFileSync } from 'node:fs'
import { escape, scenes } from '../docs/story.mjs'

const read = (path, encoding = 'base64') => readFileSync(new URL('../docs/' + path, import.meta.url), encoding)
const write = (name, source) => writeFileSync(new URL('../assets/' + name + '.svg', import.meta.url), source.replace(/[ \t]+$/gm, ''))
const car = read('icon.svg','utf8').replace(/^<svg[^>]+>/,'').replace('</svg>','').trim()
  .replaceAll('#ffa973','currentColor').replace('#0d1117','none')
const art = scenes.map(s => read('art/' + s.key + '.webp'))
const count = scenes.length
const cycle = count + 1 // last stop is the credit roll
const duration = cycle * 5
const percent = n => Number((100 * n / cycle).toFixed(5)) + '%'
const base = `
  @font-face{font-family:Instrument;src:url(data:font/woff2;base64,${read('fonts/instrument.woff2')}) format('woff2');font-style:italic}
  @font-face{font-family:Plex;src:url(data:font/woff2;base64,${read('fonts/plex.woff2')}) format('woff2');font-weight:500}
  :root{--ink:#202833;--soft:#596575;--track:#8592a3;${scenes.map((s,i)=>'--p'+i+':'+s.light).join(';')}}
  @media(prefers-color-scheme:dark){:root{--ink:#eff4fa;--soft:#a2acba;--track:#717e8f;${scenes.map((s,i)=>'--p'+i+':'+s.dark).join(';')}}}
  text{font-family:Plex,monospace;font-weight:500;fill:currentColor}
  .title{font:italic 400 66px Instrument,serif;letter-spacing:-1.4px}
  .sub{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;fill:var(--ink);font-weight:400}
  .rec{animation:blink 2.8s infinite}
  @keyframes blink{0%,45%,100%{opacity:1}58%,82%{opacity:.35}}
  @keyframes spark{0%,100%{opacity:0}42%{opacity:.8}}
  @keyframes rain{0%{transform:translate(0,-10px);opacity:0}22%,60%{opacity:.42}100%{transform:translate(-8px,52px);opacity:0}}
  @keyframes beam{0%{opacity:0}4%,16%{opacity:.85}25%,100%{transform:translate(330px,-6px);opacity:0}}
  @keyframes float{0%{opacity:0}35%{opacity:.8}100%{transform:translate(40px,-35px);opacity:0}}
  @keyframes streak{0%{opacity:0}4%,12%{opacity:.75}20%,100%{transform:translate(170px,-36px);opacity:0}}
  @media(prefers-reduced-motion:reduce){.ambience,.rec{animation:none!important}.ambience{display:none}}
`

// Slowly cross-fade the photographs. Change the sentences at the midpoint of
// each dissolve so the viewer never sees two introductions superimposed.
function timeline(mobile) {
  const stops = [...scenes.keys(),0]
  const journey = stops.map((n,i) => {
    const prev = i ? stops[i-1] : 0
    return `${percent(i)}{transform:translateX(${x(prev,mobile)}px);color:var(--p${prev})}
      ${percent(i+.115)}{transform:translateX(${x(n,mobile)}px);color:var(--p${n})}`
  }).join('\n    ')
  return `
  @media (min-width:1px){
  .shot,.words{opacity:0;animation:show ${duration}s linear infinite}
  .words{animation-name:caption}
  .travel{animation:ride ${duration}s cubic-bezier(.6,0,.25,1) infinite}
  @keyframes ride{${journey} 100%{transform:translateX(${x(0,mobile)}px);color:var(--p0)}}
  @keyframes show{0%,${percent(1.12)},100%{opacity:0}${percent(.12)},${percent(1)}{opacity:1}}
  @keyframes caption{0%,${percent(.045)},${percent(1.04)},100%{opacity:0}${percent(.12)},${percent(.97)}{opacity:1}}
  ${Array.from({length:cycle},(_,i)=>'.s'+i+'{animation-delay:'+(-duration+i*5-.65)+'s}').join('\n  ')}
  }
  @media(prefers-reduced-motion:reduce){.travel{animation-timing-function:steps(1,end)}.words,.shot{animation-name:cut}}
  @keyframes cut{0%,${percent(.999)}{opacity:1}${percent(1)},100%{opacity:0}}
`
}
function atmosphere(i) {
  let seed=735
  const rand = n => {seed=seed*16807%2147483647;return +(n*seed/2147483647).toFixed(2)}
  const repeat=(n,fn)=>Array.from({length:n},fn).join('')
  const fx=(name,seconds)=>`style="animation:${name} ${seconds}s linear -${rand(seconds)}s infinite"`
  if(i===0)return repeat(30,()=>`<circle cx="${rand(510)}" cy="${rand(220)+45}" r="${.6+rand(1)}" fill="#fff2ba" ${fx('float',5+rand(6))}/>`)
  if(i===1)return '<path d="m220 74 30-6" stroke="url(#light)" stroke-width="2" style="animation:streak 8s linear -.4s infinite"/>'
  if(i===2)return repeat(6,()=>`<path d="M117 ${192+rand(18)}h${10+rand(22)}" stroke="url(#light)" stroke-width="1.6" ${fx('beam',2+rand(2))}/>`)
  if(i===3)return [[579,54],[621,74],[391,113],[275,88],[134,121],[735,98],[516,102],[822,123],[196,113],[522,120],[415,114],[315,111],[340,126]].map(([x,y],j)=>
    `<circle cx="${x}" cy="${y}" r="${j?1.2:1.8}" fill="${j?'#ffd594':'#ff6d56'}" ${fx('spark',j?3+rand(4):2.5)}/>`).join('')
  return repeat(68,()=>`<path d="M${117+rand(710)} ${rand(57)-35}l-1.3 10" stroke="#c3d8ff" stroke-width=".85" ${fx('rain',.8+rand(1))}/>`)
}
const x = (i,mobile) => mobile?90+180*i:104+173*i
function rail(i,mobile,H) {
  const y = H+(mobile?68:52)
  return scenes.map((s,j) => `<g transform="translate(${x(j,mobile)} ${y})" color="${j<=i?'var(--p'+i+')':'var(--soft)'}">
    ${j<count-1?`<path d="M10 0H${mobile?170:163}" stroke="currentColor" opacity="${j < i ? .84 : .44}" stroke-width="${mobile?3:1.7}"/>`:''}
    <circle r="${mobile?(i===j?9:6):(i===j?6:4.6)}" stroke="currentColor" stroke-width="${mobile?3:1.5}" fill="${i===j?'currentColor':'none'}"/>
    <text y="${mobile?44:31}" text-anchor="middle" font-size="${mobile?25:14}" letter-spacing="${mobile?-1:0}" color="${j===i?'currentColor':'var(--soft)'}">${mobile&&j===2?'last train':s.name.toLowerCase()}</text>
  </g>`).join('\n  ')
}
function line(s,i,mobile,H) {
  const parts=s.sentence.split(/\[|\]/)
  const accent=str=>`<tspan fill="var(--p${i})">${escape(str)}</tspan>`
  const label=(text,y)=>`<text class="sub" x="450" y="${H+y}" text-anchor="middle" font-size="${mobile?38:16}">${text}</text>`
  if(!mobile) return label(parts.map((v,j)=>j%2?accent(v):escape(v)).join(''),134)
  return label(escape(parts[0])+accent(parts[1]),189)+label(escape(parts[2].trimStart())+accent(parts[3])+escape(parts[4]),238)
}
function scene(i,mobile,H,play) {
  const s=scenes[i], z=mobile?1.5:1, left=mobile?35:25
  const classes=kind=>play?`class="${kind} s${i}"`:''
  return `<g ${classes('shot')} clip-path="url(#window)">
    <g transform="${mobile?'translate(-184 0) scale(1.32)':'scale(1)'}">
      <image width="900" height="300" href="data:image/webp;base64,${art[i]}"/>
      <g class="ambience">${atmosphere(i)}</g>
    </g>
    <rect width="900" height="${H}" fill="url(#shade)"/>
    <rect width="900" height="${H}" fill="url(#corner)"/>
  </g>
  <g ${classes('words')} color="#fffaf3">
    <g transform="translate(${900-left} ${H*.09}) scale(${z})">
      <text x="-37" y="5" text-anchor="end" font-size="14" letter-spacing="1">${s.time}</text>
      <g transform="translate(-28 -7)" fill="currentColor">
        <rect x="1" y="1" width="23" height="12" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/>
        <path d="M25.5 4.5h2v5h-2z"/><path d="M3.5 3.5h${[18.5,15.5,11.5,6.5,3][i]}v7H3.5z" fill="${i===4?'#ff7468':'currentColor'}"/>
      </g>
    </g>
    <text x="${mobile?37:33}" y="${H-(mobile?37:32)}" font-size="${mobile?25:14.6}" letter-spacing=".2">${s.caption}</text>
    <g transform="translate(${900-left} ${H-(mobile?37:32)}) scale(${z})">
      <text x="-96" y="0" text-anchor="end" style="font-family:'Hiragino Mincho ProN',serif;font-size:17px;letter-spacing:3px">${s.jp}</text>
      <path d="M-90 -5h32" stroke="#fff9"/>
      <text text-anchor="end" letter-spacing=".5" font-size="12.6">0${i+1} / 05</text>
    </g>
    ${rail(i,mobile,H)}
    ${play?line(s,i,mobile,H):''}
  </g>`
}
function credits(mobile,H) {
  const rows=scenes.map((s,i)=>`<g transform="translate(0 ${(mobile?94:65)+i*(mobile?105:67)})">
    <path d="M30 -${mobile?33:27}H870" stroke="var(--track)" opacity=".44"/>
    <text x="32" color="var(--p${i})" font-size="${mobile?24:15}">${s.time}${mobile?' · '+s.name.toLowerCase():''}</text>
    ${!mobile?`<text x="32" y="20" font-size="13" color="var(--soft)">${s.name.toLowerCase()}</text>`:''}
    ${s.projects.map(([,name,desc],j)=>`<g transform="translate(${mobile?[32,450,868][j]:180+j*234} ${mobile?45:0})">
      <text class="sub" text-anchor="${mobile?['start','middle','end'][j]:'start'}" style="font-weight:600" font-size="${mobile?27:16}">${escape(name)}</text>
      ${mobile?'':`<text x="0" y="20" font-size="13" color="var(--soft)" style="font-family:system-ui,sans-serif">${escape(desc)}</text>`}
    </g>`).join('')}
  </g>`).join('\n')
  return `<g class="words s5" color="var(--ink)" transform="translate(0 ${mobile?18:6})">
  <text x="31" y="${mobile?34:24}" class="title" style="font-size:${mobile?48:34}px;letter-spacing:-.5px">afterhours.avi</text>
  <text x="866" y="${mobile?30:22}" text-anchor="end" font-size="${mobile?21:13}" color="var(--p2)" letter-spacing="1.4">END CREDITS  /  AVI SHUKLA</text>
  ${rows}
  <text x="450" y="${H+(mobile?217:117)}" text-anchor="middle" font-size="${mobile?26:15}" color="var(--soft)">thanks for riding along.</text>
  </g>`
}
function graphic(mobile,index) {
  const play = index === undefined
  const H=mobile?396:300
  const gap=mobile?24:10
  const height=gap+H+(play?(mobile?260:146):(mobile?126:95))
  const title=play?'afterhours.avi · all five scenes':scenes[index].name+' · '+scenes[index].caption
  const trainY=H+(mobile?8:11)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -${gap} 900 ${height}" width="900" height="${height}" role="img">
  <title>${escape(title)}</title>
  <defs>
    <clipPath id="window"><rect width="900" height="${H}" rx="3"/></clipPath>
    <linearGradient id="shade" x2="0" y2="1">
      <stop stop-color="#02040f" stop-opacity=".4"/><stop offset=".26" stop-color="#02040f" stop-opacity="0"/>
      <stop offset=".57" stop-color="#06070d" stop-opacity="0"/><stop offset="1" stop-color="#06070d" stop-opacity=".53"/>
    </linearGradient>
    <linearGradient id="light"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#ffefcd"/></linearGradient>
    <radialGradient id="corner" cx="0" cy=".9" r=".68"><stop stop-color="#04060f" stop-opacity=".47"/><stop offset="1" stop-color="#04060f" stop-opacity="0"/></radialGradient>
  </defs>
  <style>${base}${play?timeline(mobile):''}</style>
  ${(play?scenes.map((_,i)=>i):[index]).map(i=>scene(i,mobile,H,play)).join('\n  ')}
  <g color="#fffaf3" ${play?'class="common"':''}>
    <g transform="translate(${mobile?35:25} ${H*.09}) scale(${mobile?1.53:1})">
      <circle class="rec" cx="5" r="4.7" fill="#ff544b"/><text x="18" y="5" font-size="14" letter-spacing="1.4">REC</text>
    </g>
    <text class="title" x="${mobile?35:31}" y="${H-(mobile?84:65)}" style="font-size:${mobile?91:66}px">afterhours.avi</text>
    <g ${play?'class="travel"':`transform="translate(${x(index,mobile)} 0)" color="var(--p${index})"`}>
      <g transform="translate(${mobile?-22:-15} ${trainY}) scale(${mobile?1.47:1})" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" fill="none">${car}</g>
    </g>
  </g>
  ${play?`<style>
    @media(min-width:1px){.common{animation:logo ${duration}s linear -.65s infinite}}
    @keyframes logo{0%,${percent(count+.08)},100%{opacity:0}${percent(.1)},${percent(count)}{opacity:1}}
  </style>
  ${credits(mobile,H)}`:''}
</svg>\n`
}
for (const mobile of [false,true]) {
  const suffix=mobile?'-mobile':''
  for(const [i,s] of scenes.entries())write(s.key+suffix,graphic(mobile,i))
  write('play'+suffix,graphic(mobile))
}

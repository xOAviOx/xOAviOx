// Run once after changing the stations or colours. The scheduled job switches
// only the README so a cached image always refers to a single point in the day.
import { writeFileSync,readFileSync } from 'node:fs'
import { scenes } from '../docs/story.mjs'

const train = readFileSync(new URL('../docs/icon.svg', import.meta.url),'utf8')
  .replace(/^<svg[^>]+>/,'').replace('</svg>','')
  .replaceAll('#ffa973','currentColor').replace('#0d1117','none')

for (const [idx,scene] of scenes.entries()) {
  const x = i => 104+173*i
  const stops = scenes.map((s,i) => {
    const active = idx === i
    return `  <g transform="translate(${x(i)},52)" class="${active?'active':i<idx?'past':'future'}">
    ${i<4?`<path d="M10 0H163" stroke="currentColor" opacity="${i<idx ? 0.84 : 0.44}" stroke-width="1.7" />`:''}
    <circle r="${active?6:4.6}" stroke="currentColor" stroke-width="1.5" fill="${active?'currentColor':'none'}"/>
    ${active?`<g transform="translate(-15,-41)" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" fill="none">${train}</g>`:''}
    <text y="31" fill="${active?'currentColor':'var(--label)'}">${s.name.toLowerCase()}</text>
  </g>`
  }).join('\n')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 95" width="900" height="95" role="img" aria-label="${scene.name}, stop ${idx+1} of 5">
  <style>
    :root { --label: #596575; --accent: ${scene.light} }
    @media (prefers-color-scheme:dark) { :root { --label: #9da7b3; --accent: ${scene.dark} } }
    text { font: 500 14px 'SFMono-Regular',Consolas,'Liberation Mono',monospace; text-anchor:middle }
    .active,.past { color:var(--accent) }
    .active text { font-weight:700 }
    .future { color:var(--label) }
    .active > path:first-child { stroke:var(--label) }
    @media(max-width:570px) { text {font-size:17px; letter-spacing:-.3px} }
  </style>
${stops}
</svg>\n`
  writeFileSync(new URL('../assets/'+scene.key+'-route.svg',import.meta.url),svg)
}

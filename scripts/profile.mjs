import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { atTime, escape, intro, repoURL, scenes } from '../docs/story.mjs'

const player = 'https://xoaviox.github.io/xOAviOx/?play=1'
const start = '<!-- afterhours:start -->'
const end = '<!-- afterhours:end -->'

function row(s, active) {
  const label = s.time + (active ? ' &nbsp;●&nbsp; ' : ' &nbsp;·&nbsp; ') + s.name.toLowerCase()
  const cells = s.projects.map(([repo, name, detail]) =>
    '    <td align="center"><a href="' + repoURL(repo) + '"><strong>' + escape(name) +
    '</strong></a><br><sub>' + escape(detail) + '</sub></td>'
  )
  return [
    '  <tr><td colspan="3" align="center"><samp>' + label + '</samp></td></tr>',
    '  <tr>',
    ...cells,
    '  </tr>'
  ].join('\n')
}

export function render(i) {
  const s = scenes[i]
  return `${start}
<p align="center">
  <a href="${player}" title="Play afterhours.avi · watch all five scenes"><picture>
    <source media="(max-width: 560px)" srcset="assets/${s.key}-mobile.webp">
    <img width="100%" src="assets/${s.key}.webp" alt="Play afterhours.avi — ${s.name}. ${s.alt} ${s.caption}">
  </picture></a><br>
  <a href="${player}" title="Play all five scenes"><picture>
    <source media="(max-width: 560px)" srcset="assets/${s.key}-route-mobile.svg">
    <img width="100%" src="assets/${s.key}-route.svg" alt="Stop ${i+1} of 5 · ${s.name} · Play the film"></picture></a>
</p>

<p align="center">${intro(s)}</p>

<div align="center">
<details>
<summary><samp>end credits &nbsp;·&nbsp; 15 projects</samp></summary>
<br>
<table>
${scenes.map((item, j) => row(item, j === i)).join('\n')}
</table>
</details>
</div>
${end}`
}

export function update(before, i) {
  if (!before.trim()) return render(i) + '\n'
  const a = before.indexOf(start)
  const b = before.indexOf(end)
  if (a < 0 || b <= a) throw new Error('Missing profile markers. Nothing was changed.')
  return before.slice(0, a) + render(i) + before.slice(b + end.length)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = new URL('../README.md', import.meta.url)
  const i = atTime()
  const prev = readFileSync(path, 'utf8')
  const next = update(prev, i)
  console.log('Asia/Kolkata ·', scenes[i].name, prev === next ? '(already current)' : '(updated)')
  if (prev !== next) writeFileSync(path, next)
}

import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { atTime, escape, intro, repoURL, scenes } from '../docs/story.mjs'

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

function picture(name, alt) {
  return `<picture>
  <source media="(max-width: 600px)" srcset="assets/${name}-mobile.svg">
  <img width="100%" src="assets/${name}.svg" alt="${escape(alt)}">
</picture>`
}

const transcript = 'A day with Avi. ' + scenes.map(s =>
  s.name + '. ' + s.sentence.replace(/[\[\]]/g, '')
).join(' ') + ' Project links are in the end credits.'

// The two views share a disclosure group so the animation replaces the
// live artwork. Credits can be expanded independently in either view.
export function render(i) {
  const s = scenes[i]
  return `${start}
<div align="center">
<details name="afterhours" open>
<summary title="Show the current scene in India"><samp>now &nbsp;·&nbsp; IST</samp></summary>
<p>${picture(s.key, 'afterhours.avi — ' + s.name + '. ' + s.alt + ' ' + s.caption)}</p>
<p>${intro(s)}</p>
</details>
<details name="afterhours">
<summary title="Play all five scenes on this profile"><kbd>&nbsp; Play all &nbsp;</kbd></summary>
${picture('play', transcript)}
</details>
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

import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { atTime, escape, intro, repoURL, scenes } from '../docs/story.mjs'

// GitHub renders a standalone attachment URL as a native player.
// Each cut starts with its IST scene, visits the other four, then rolls credits.
export const films = {
  morning: 'https://github.com/user-attachments/assets/6189be46-bcc3-4c14-ad41-ae8528d0e716',
  roof: 'https://github.com/user-attachments/assets/eb31ce41-ee3b-406b-a73d-5463c24aee08',
  train: 'https://github.com/user-attachments/assets/729c4fdf-f44e-46b1-bf96-863f47220304',
  night: 'https://github.com/user-attachments/assets/b5709a71-d585-4e56-be9a-adbede1f82e4',
  sleep: 'https://github.com/user-attachments/assets/ac4e9a08-d432-4bdb-a19d-1cc1b3649c55'
}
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

${films[s.key]}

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

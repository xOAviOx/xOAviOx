import assert from 'node:assert/strict'
import { atTime, intro, scenes } from '../docs/story.mjs'
import { films, update, render } from './profile.mjs'

const midnight = Date.parse('2026-12-19T00:00:00+05:30')
for (let min = 0; min < 1440; min++) {
  const hour = Math.floor(min/60)
  const expected = hour < 2 ? 3 : hour < 6 ? 4 : hour < 12 ? 0 : hour < 17 ? 1 : hour < 20 ? 2 : 3
  assert.equal(atTime(new Date(midnight + 60000*min)), expected, 'minute ' + min)
}
assert.equal(new Set(Object.values(films)).size, scenes.length)
for (const [i, s] of scenes.entries()) {
  const doc = render(i)
  assert.match(films[s.key], /^https:\/\/github\.com\/user-attachments\/assets\/[a-f0-9-]{36}$/)
  assert.equal(doc.split('\n\n')[1], films[s.key])
  assert.equal(doc.match(/github\.com\/user-attachments\//g).length, 1)
  assert.ok(!doc.includes('github.io') && !doc.includes('?play='))
  assert.equal(intro(s).match(/<a href/g).length,2)
  assert.equal(new Set(doc.split('<details>')[1].match(/https:\/\/github.com\/xOAviOx\/[\w-]+/g)).size,15)
  assert.ok(doc.includes(intro(s)))
  assert.equal(update(doc,i),doc)
  assert.equal(update('x\n'+doc+'\ny',(i+1)%5),'x\n'+render((i+1)%5)+'\ny')
}
assert.throws(()=>update('manual readme',0))
console.log('All 1,440 IST minutes and all five profile versions passed.')

import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { atTime, intro, scenes } from '../docs/story.mjs'
import { update, render } from './profile.mjs'

const midnight = Date.parse('2026-12-19T00:00:00+05:30')
for (let min = 0; min < 1440; min++) {
  const hour = Math.floor(min/60)
  const expected = hour < 2 ? 3 : hour < 6 ? 4 : hour < 12 ? 0 : hour < 17 ? 1 : hour < 20 ? 2 : 3
  assert.equal(atTime(new Date(midnight + 60000*min)), expected, 'minute ' + min)
}
for (const [i, s] of scenes.entries()) {
  const doc = render(i)
  for (const suffix of ['.webp', '-mobile.webp', '-route.svg', '-route-mobile.svg']) {
    const asset = 'assets/' + s.key + suffix
    assert.ok(doc.includes(asset) && existsSync(new URL('../' + asset, import.meta.url)))
  }
  assert.equal(intro(s).match(/<a href/g).length,2)
  assert.equal(new Set(doc.split('<details>')[1].match(/https:\/\/github.com\/xOAviOx\/[\w-]+/g)).size,15)
  assert.ok(doc.includes('?play=1') && doc.includes(intro(s)))
  assert.equal(update(doc,i),doc)
  assert.equal(update('x\n'+doc+'\ny',(i+1)%5),'x\n'+render((i+1)%5)+'\ny')
}
assert.throws(()=>update('manual readme',0))
console.log('All 1,440 IST minutes and all five profile versions passed.')

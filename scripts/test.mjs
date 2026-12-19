import assert from 'node:assert/strict'
import { atTime, intro, scenes } from '../docs/story.mjs'
import { readFileSync } from 'node:fs'
import { update, render } from './profile.mjs'

const midnight = Date.parse('2026-12-19T00:00:00+05:30')
for (let min = 0; min < 1440; min++) {
  const hour = Math.floor(min/60)
  const expected = hour < 2 ? 3 : hour < 6 ? 4 : hour < 12 ? 0 : hour < 17 ? 1 : hour < 20 ? 2 : 3
  assert.equal(atTime(new Date(midnight + 60000*min)), expected, 'minute ' + min)
}
function svg(key) {
  return readFileSync(new URL('../assets/' + key + '.svg', import.meta.url), 'utf8')
}
for (const suffix of ['', '-mobile']) {
  const loop = svg('play' + suffix)
  assert.equal(loop.match(/class="shot s/g).length, scenes.length)
  assert.ok(loop.includes('END CREDITS'))
  for (const s of scenes) {
    assert.ok(svg(s.key + suffix).includes(s.caption))
    assert.ok(loop.includes(s.caption))
    for (const [,phrase] of s.sentence.matchAll(/\[([^\]]+)\]/g)) assert.ok(loop.includes(phrase))
    for (const [,name] of s.projects) assert.ok(loop.includes(name))
  }
}
for (const [i, s] of scenes.entries()) {
  const doc = render(i)
  assert.equal(doc.match(/name="afterhours"/g).length,2)
  assert.equal(doc.match(/<details [^>]* open>/g).length,1)
  assert.ok(doc.includes('assets/'+s.key+'.svg') && doc.includes('assets/play.svg'))
  for (const scene of scenes) assert.ok(doc.includes(scene.sentence.replace(/[\[\]]/g, '')))
  assert.ok(!/user-attachments|<video|github\.io|\.mp4/.test(doc))
  assert.equal(intro(s).match(/<a href/g).length,2)
  assert.equal(new Set(doc.split('<details>')[1].match(/https:\/\/github.com\/xOAviOx\/[\w-]+/g)).size,15)
  assert.ok(doc.includes(intro(s)))
  assert.equal(update(doc,i),doc)
  assert.equal(update('x\n'+doc+'\ny',(i+1)%5),'x\n'+render((i+1)%5)+'\ny')
}
assert.throws(()=>update('manual readme',0))
console.log('All 1,440 IST minutes and all five profile versions passed.')

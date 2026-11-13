// every built-in word must survive Cyrillic -> Latin -> Cyrillic, and must not break native words
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WORDS } from '../src/lib/words.ts'
import { cyrillicToLatin, latinToCyrillic } from '../src/lib/transliterate.ts'

const words = WORDS.split(/\s+/).filter(Boolean)
const title = (s: string) => s[0].toUpperCase() + s.slice(1)

// everyday native words: a dictionary entry must never change these
const NATIVE = `
салом дунё ер етти ёз ёш ёқ йўл йўқ ёғ ёд ёдда қаерда ҳаёт оила мол сол ел
кел кетса айтсин отсиз тутсун битса ўтса кетсин ўтсиз тоғ боғ ўзбек ғалаба маъно
санъат таълим эълон шеър феъл масъулият журъат мактаб китоб дарё дарёлар қозон
ёқа ёғоч ялпиз юлдуз юрак олма анор узум нон сув чой гўшт шаҳар қишлоқ
давлат ҳукумат вазир ҳоким туман вилоят ёшлар аёл эркак бола она ота ака опа
синф дафтар қалам ўқитувчи ўқувчи дўст меҳмон тўй байрам ватан мустақиллик
`.split(/\s+/).filter(Boolean)

test(`${words.length} built-in words round-trip`, () => {
  assert.ok(words.length >= 1000)
  for (const w of words) {
    const lat = cyrillicToLatin(w)
    assert.equal(latinToCyrillic(lat), w, `${w} -> ${lat}`)
    assert.equal(latinToCyrillic(title(lat)), title(w), title(lat))
  }
})

test('built-in words work with suffixes', () => {
  assert.equal(latinToCyrillic('vaksinalar slesarlar Sibirda rayonga'), 'вакциналар слесарлар Сибирда районга')
})

test('native words are untouched', () => {
  for (const w of NATIVE) assert.equal(latinToCyrillic(cyrillicToLatin(w)), w, cyrillicToLatin(w))
})

test('no duplicate words', () => {
  assert.equal(new Set(words).size, words.length)
})

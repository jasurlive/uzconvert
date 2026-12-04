// run: npm test  (Node 22.18+ runs TypeScript directly)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createLatinToCyrillic, cyrillicToLatin, latinToCyrillic } from '../src/lib/transliterate.ts'

const lat2cyr: [string, string][] = [
  // basics, digraphs, case
  ['Salom dunyo', 'Салом дунё'],
  ['shahar SHAHAR Shahar', 'шаҳар ШАҲАР Шаҳар'],
  ["O'zbekiston O'ZBEKISTON", 'Ўзбекистон ЎЗБЕКИСТОН'],
  ["oʻzbek o‘zbek o’zbek o`zbek", 'ўзбек ўзбек ўзбек ўзбек'],
  ["yo'l YO'L Yo'l", 'йўл ЙЎЛ Йўл'],
  ["g'alaba tog' bog'da", 'ғалаба тоғ боғда'],
  ['choy chiroyli', 'чой чиройли'],
  ['yer yetti yoz yulduz yaxshi', 'ер етти ёз юлдуз яхши'],
  ['ekran poeziya aeroport kelmoq', 'экран поэзия аэропорт келмоқ'],
  // tutuq belgisi vs quotes
  ["ma'no san'at ta'lim e'lon", 'маъно санъат таълим эълон'],
  ["U 'yaxshi' dedi", "У 'яхши' деди"],
  ["’Salom’ dedi", '’Салом’ деди'],
  ["Is'hoq", 'Исҳоқ'],
  // ts: native t + s
  ['ketsa aytsin otsiz tutsun bitsa', 'кетса айтсин отсиз тутсун битса'],
  // ts: loanwords
  ['militsiya revolyutsiya natsional protsent kontsert retsept litsey abzats Kuznetsov', 'милиция революция национал процент концерт рецепт лицей абзац Кузнецов'],
  ['tsirk Tsement', 'цирк Цемент'],
  // ц written as s in official Latin
  ['sirk konsert stansiya konferensiya aksiya funksiya korrupsiya Fransiya', 'цирк концерт станция конференция акция функция коррупция Франция'],
  ['sirka pensiya', 'сирка пенсия'],
  ['konsertlar konsertga sexda', 'концертлар концертга цехда'],
  // lost ь / ъ
  ['aprel aprelda dekabr dekabrda', 'апрель апрелда декабрь декабрда'],
  ['film filmlar kompyuter kompyuterlashtirish', 'фильм фильмлар компьютер компьютерлаштириш'],
  ['obyekt obyektiv subyekt Vasilyev', 'объект объектив субъект Васильев'],
  ["mo'jiza", 'мўъжиза'],
  // typing hints
  ['ww Ww qw w', 'щ Щ ы ь'],
  // left alone
  ['https://kun.uz/news/2024 va info@gov.uz @jasurlive', 'https://kun.uz/news/2024 ва info@gov.uz @jasurlive'],
  ['XXI asr, II bob', 'XXI аср, II боб'],
  ['Facebook va iPhone, Windows', 'Facebook ва iPhone, Windows'],
  ['Привет dunyo', 'Привет дунё'],
  ['2024-yil 5-mart', '2024-йил 5-март'],
]

const cyr2lat: [string, string][] = [
  ['Салом дунё', 'Salom dunyo'],
  ['ШАҲАР Шаҳар', 'SHAHAR Shahar'],
  ['Ўзбекистон ЎЗБЕКИСТОН', "O'zbekiston O'ZBEKISTON"],
  ['ер поезд Ер', 'yer poyezd Yer'],
  ['маъно санъат', "ma'no san'at"],
  ['цирк концерт милиция станция', 'sirk konsert militsiya stansiya'],
  ['объект субъект', 'obyekt subyekt'],
  ['апрель фильм', 'aprel film'],
  ['Исҳоқ', "Is'hoq"],
  ['Hello дунё', 'Hello dunyo'],
]

test('Latin -> Cyrillic', () => {
  for (const [lat, cyr] of lat2cyr) assert.equal(latinToCyrillic(lat), cyr, lat)
})

test('Cyrillic -> Latin', () => {
  for (const [cyr, lat] of cyr2lat) assert.equal(cyrillicToLatin(cyr), lat, cyr)
})

test('Cyrillic -> Latin with official apostrophes', () => {
  assert.equal(cyrillicToLatin("Ўзбекистон маъно ғалаба", { apostrophe: 'unicode' }), 'Oʻzbekiston maʼno gʻalaba')
})

test('Cyrillic -> new Latin alphabet', () => {
  const opts = { alphabet: 'new' } as const
  assert.equal(cyrillicToLatin('Ўзбекистон ЎЗБЕКИСТОН ғалаба тоғ', opts), 'Özbekiston ÖZBEKISTON ğalaba toğ')
  assert.equal(cyrillicToLatin('шаҳар ШАҲАР Шаҳар чой Чой щётка', opts), 'şahar ŞAHAR Şahar çoy Çoy şyotka')
  assert.equal(cyrillicToLatin('цирк милиция объект Исҳоқ', opts), 'sirk milisiya obyekt Ishoq')
  assert.equal(cyrillicToLatin('маъно мўъжиза', opts), "ma'no mö'jiza")
  assert.equal(cyrillicToLatin('маъно', { ...opts, apostrophe: 'unicode' }), 'maʼno')
  assert.equal(cyrillicToLatin('Спецназ шоу', { ...opts, dictionary: { spetsnaz: 'спецназ', "sho'u": 'шоу' } }), 'Spetsnaz şöu')
})

test('Latin -> Cyrillic reads the new alphabet', () => {
  assert.equal(latinToCyrillic('Özbekiston ÖZBEKISTON ğalaba toğ yöl'), 'Ўзбекистон ЎЗБЕКИСТОН ғалаба тоғ йўл')
  assert.equal(latinToCyrillic('Şahar ŞAHAR çoy Ishoq'), 'Шаҳар ШАҲАР чой Исҳоқ')
  assert.equal(latinToCyrillic('shahar Ishoq'), 'шаҳар Ишоқ') // no new letters: 1995 text
})

test('round trip in the new alphabet', () => {
  const cyr = "Ўзбекистон Республикаси Президенти йиғилишда маъруза қилди. Етти киши кетса ҳам, иш тўхтамайди. Исҳоқ чой ичди."
  const lat = cyrillicToLatin(cyr, { alphabet: 'new' })
  assert.equal(latinToCyrillic(lat), cyr)
})

test('round trip keeps native words', () => {
  const text = "O'zbekiston Respublikasi Prezidenti yig'ilishda ma'ruza qildi. Yetti kishi ketsa ham, ish to'xtamaydi."
  assert.equal(cyrillicToLatin(latinToCyrillic(text)), text)
})

test('user dictionary wins and works with suffixes', () => {
  const convert = createLatinToCyrillic({ dictionary: { spetsnaz: 'спецназ' } })
  assert.equal(convert('Spetsnaz spetsnazlar').text, 'Спецназ спецназлар')
  assert.equal(cyrillicToLatin('Спецназ', { dictionary: { spetsnaz: 'спецназ' } }), 'Spetsnaz')
})

test('review lists unsure words once with a count', () => {
  const { review } = createLatinToCyrillic()('Facebook, Facebook va matsuo')
  assert.deepEqual(
    review.map((r) => [r.word, r.reason, r.count, r.alt]),
    [
      ['Facebook', 'foreign', 2, 'Фацебоок'],
      ['matsuo', 'ts', 1, 'мацуо'],
    ],
  )
})

test('keepForeign off converts English-looking words', () => {
  assert.equal(latinToCyrillic('Facebook', { keepForeign: false }), 'Фацебоок')
})

test('large text is fast', () => {
  const para = "O'zbekiston Respublikasi Prezidenti 2024-yil 15-aprelda konsertda ishtirok etdi. Militsiya xodimlari ketsa ham, 'yangi' tartib o'rnatildi. "
  const big = para.repeat(5000) // ~700k chars
  const t = performance.now()
  latinToCyrillic(big)
  assert.ok(performance.now() - t < 1500, `took ${performance.now() - t}ms`)
})

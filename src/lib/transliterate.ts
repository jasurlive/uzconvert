// Uzbek Latin <-> Cyrillic. Pure functions, no React.
//
// Works word by word so it can use context (start of word, suffixes, loanword stems),
// leaves URLs / emails / @mentions / Roman numerals alone, and reports the words
// it wasn't sure about so they can be fixed once (user dictionary) instead of by hand.

import { LEXICON } from './lexicon.ts'
import { WORDS } from './words.ts'

export type Dictionary = Record<string, string> // lowercase source word -> lowercase target word

export type Options = {
  dictionary?: Dictionary // user words, Latin -> Cyrillic (used in reverse for Cyrillic -> Latin)
  keepForeign?: boolean // leave English-looking words (Google, iPhone, Windows) as they are
  apostrophe?: 'ascii' | 'unicode' // Cyrillic -> Latin: o' g' ' or the official oʻ gʻ ʼ
  alphabet?: Alphabet // Cyrillic -> Latin: 1995 alphabet (oʻ gʻ sh ch) or the new one (ö ğ ş ç)
}

// 'new': the reformed Latin alphabet (law OʻRQ-1184), see https://alfavit.uz/alphabet
// Oʻ -> Ö, Gʻ -> Ğ, Sh -> Ş, Ch -> Ç, ц -> s; the apostrophe is only the tutuq belgisi ʼ
export type Alphabet = 'old' | 'new'

const NEW_LETTERS = /[ÖöĞğŞşÇç]/

export type ReviewReason = 'ts' | 'foreign'

// a word the converter guessed on; `alt` is the other reading
export type Review = { word: string; key: string; result: string; alt: string; reason: ReviewReason; count: number }

export type Conversion = { text: string; review: Review[] }

const APOS = "'ʻʼ‘’`´"
const APOS_RE = /[ʻʼ‘’`´]/g
const VOWELS = 'aeiou'

// ---------- shared ----------

const SUFFIX =
  /^(?:lar|ga|ka|qa|da|ta|dan|tan|ni|ning|i|si|im|ing|imiz|ingiz|miz|ngiz|m|ng|chi|li|siz|lik|cha|dek|day|dagi|gacha|ki|mi|dir|ov|lash|la|lan|man|san|viy)/

type Stem = { from: string; to: string; open: boolean }

function buildStems(entries: Record<string, string>): Map<string, Stem> {
  const map = new Map<string, Stem>()
  for (const [key, to] of Object.entries(entries)) {
    const open = key.endsWith('*')
    const from = normalize(open ? key.slice(0, -1) : key).toLowerCase()
    if (from) map.set(from, { from, to: to.toLowerCase(), open })
  }
  return map
}

const normalize = (s: string) => s.replace(APOS_RE, "'")

// new-alphabet word -> 1995 spelling, so the lexicon and rules below apply unchanged.
// "sh" in new-alphabet text is two letters (Ishoq = Исҳоқ): the 1995 spelling is s'h.
const NEW_TO_OLD: Record<string, string> = { ö: "o'", ğ: "g'", ş: 'sh', ç: 'ch', Ö: "O'", Ğ: "G'", Ş: 'SH', Ç: 'CH' }
const newToOld = (word: string) =>
  word.replace(/(s)(h)/gi, "$1'$2").replace(/[ÖöĞğŞşÇç]/g, (c) => NEW_TO_OLD[c])

// 1995 spelling -> new alphabet (user dictionary entries)
const OLD_TO_NEW: Record<string, string> = { "o'": 'ö', "g'": 'ğ', sh: 'ş', ch: 'ç' }
const oldToNew = (word: string) =>
  normalize(word)
    .replace(/[og]'|sh|ch/gi, (m) => {
      const to = OLD_TO_NEW[m.toLowerCase()]
      return isUpper(m[0]) ? to.toUpperCase() : to
    })
    .replace(/s'h/gi, (m) => m[0] + m[2]) // Is'hoq = Ishoq: sh is no longer one letter

// longest stem that starts the word and is followed by nothing / a suffix / anything (open stems)
function findStem(word: string, ...maps: Map<string, Stem>[]): Stem | undefined {
  for (let len = word.length; len >= 2; len--) {
    const head = word.slice(0, len)
    for (const map of maps) {
      const stem = map.get(head)
      if (!stem) continue
      const rest = word.slice(len)
      if (!rest || stem.open || SUFFIX.test(rest)) return stem
    }
  }
}

const isUpper = (c: string) => c !== c.toLowerCase()
const isLower = (c: string) => c !== c.toUpperCase()
const isLetter = (c: string) => isUpper(c) || isLower(c)

// apply the case of `src` (one Latin chunk) to `dst`
function matchCase(src: string, dst: string) {
  const letters = [...src].filter(isLetter)
  if (!letters.length || !isUpper(letters[0])) return dst
  if (letters.length > 1 && letters.every(isUpper)) return dst.toUpperCase()
  return dst[0].toUpperCase() + dst.slice(1)
}

const wordCase = (word: string): 'upper' | 'title' | 'lower' => {
  const letters = [...word].filter(isLetter)
  if (letters.length > 1 && letters.every(isUpper)) return 'upper'
  return letters.length && isUpper(letters[0]) ? 'title' : 'lower'
}

const applyWordCase = (mode: 'upper' | 'title' | 'lower', s: string) =>
  mode === 'upper' ? s.toUpperCase() : mode === 'title' && s ? s[0].toUpperCase() + s.slice(1) : s

// ---------- Latin -> Cyrillic ----------

const MAP: Record<string, string> = {
  a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', j: 'ж', z: 'з', i: 'и', y: 'й', k: 'к',
  l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', f: 'ф',
  x: 'х', q: 'қ', h: 'ҳ', w: 'ь', c: 'ц',
}

const Y_VOWEL: Record<string, string> = { o: 'ё', u: 'ю', a: 'я', e: 'е' }

// what follows "ts" in loanwords where it is ц: -tsiya, -tsion, protsent, kontsert, retsept ...
const TS_SOFT = /^(?:iya|ion|iyen|ient|ent|ept|ert|ern|evt|ial|ian|ikl|irk|ey|(?:ov|ev)(?:a|ich|na)?$)/
// t-stem + Uzbek s-suffix: ketsa, aytsin, otsiz, tutsun ... (т + с, no need to review)
const TS_NATIVE = /^(?:a|in|iz|un|an|ang|ak|am|ay)/
// n/k/p + s that is нц / кц / пц: stansiya, aksiya, korrupsiya, konsert, konsept
const S_AS_TS: Record<string, RegExp> = {
  n: /^s(?:iya|ert|ept|ern|entr)/,
  k: /^s(?:iya|ion)/,
  p: /^siya/,
}

const ROMAN = /^(?=[MDCLXVI]{2,})M{0,3}(?:C[MD]|D?C{0,3})(?:X[CL]|L?X{0,3})(?:I[XV]|V?I{0,3})$/

type Step = { len: number; out: string; flag?: ReviewReason }

// one Latin chunk at w[i] (w is lowercase, apostrophes normalized)
function step(w: string, i: number): Step {
  const c = w[i]
  const n = w[i + 1] ?? ''
  const n2 = w[i + 2] ?? ''
  const prev = w[i - 1] ?? ''

  if (c === 'y' && n === 'o' && n2 === "'") return { len: 3, out: 'йў' } // yo'l = йўл, not ёъл
  if (c === 's' && n === "'" && n2 === 'h') return { len: 3, out: 'сҳ' } // Is'hoq = Исҳоқ
  if (n === "'" && (c === 'o' || c === 'g')) return { len: 2, out: c === 'o' ? 'ў' : 'ғ' }
  if (c === "'") return { len: 1, out: 'ъ' }

  if (c === 'y' && Y_VOWEL[n]) {
    // obyekt = объект, Vasilyev = Васильев: a consonant before "ye" means a lost ъ / ь
    if (n === 'e' && prev && !VOWELS.includes(prev) && prev !== "'" && prev !== 'y') {
      return { len: 2, out: (prev === 'b' || prev === 'd' ? 'ъ' : 'ь') + 'е' }
    }
    return { len: 2, out: Y_VOWEL[n] }
  }

  if (c === 'c' && n === 'h') return { len: 2, out: 'ч' }
  if (c === 's' && n === 'h') return { len: 2, out: 'ш' }
  if (c === 'w' && n === 'w') return { len: 2, out: 'щ' }
  if (c === 'q' && n === 'w') return { len: 2, out: 'ы' }

  if (c === 't' && n === 's') {
    const rest = w.slice(i + 2)
    if (i === 0 || (!rest && VOWELS.includes(prev)) || TS_SOFT.test(rest)) return { len: 2, out: 'ц' }
    return { len: 2, out: 'тс', flag: TS_NATIVE.test(rest) ? undefined : 'ts' }
  }

  if (S_AS_TS[c]?.test(w.slice(i + 1))) return { len: 2, out: MAP[c] + 'ц' }

  // e = э at the start of a word or after a vowel, е elsewhere
  if (c === 'e') return { len: 1, out: i === 0 || VOWELS.includes(prev) || prev === "'" ? 'э' : 'е' }

  return { len: 1, out: MAP[c] ?? c }
}

// lowercase word -> Cyrillic, using the user dictionary, then the lexicon, then the rules
function convertLower(w: string, src: string, stems: Map<string, Stem>[]): { out: string; flag?: ReviewReason } {
  let out = ''
  let flag: ReviewReason | undefined
  let i = 0

  const stem = findStem(w, ...stems)
  if (stem) {
    i = stem.from.length
    // final ь drops before a suffix: апрель -> апрелда
    out = matchCase(src.slice(0, i), i < w.length && !stem.open ? stem.to.replace(/ь$/, '') : stem.to)
  }

  while (i < w.length) {
    const s = step(w, i)
    out += matchCase(src.slice(i, i + s.len), s.out)
    flag ??= s.flag
    i += s.len
  }

  return { out, flag }
}

// English / brand words: c (not ch), w before a vowel, or camelCase (iPhone, YouTube)
const looksForeign = (word: string) =>
  /c(?!h)|w[aeiou]/i.test(word) || /[a-z][A-Z][a-z]/.test(word)

const LAT_LETTERS = 'A-Za-zÖöĞğŞşÇç'
const LAT_WORD = `[${LAT_LETTERS}]+(?:[${APOS}][${LAT_LETTERS}]+)*[${APOS}]?`
const PROTECTED = String.raw`https?:\/\/\S+|www\.\S+|[\w.+-]+@[\w-]+\.[\w.-]+|@\w+`
const LAT_TOKEN = new RegExp(`(${PROTECTED})|(${LAT_WORD})`, 'g')

export function createLatinToCyrillic(options: Options = {}) {
  const userStems = buildStems(options.dictionary ?? {})
  const stems = [userStems, lexiconStems()]
  const keepForeign = options.keepForeign ?? true
  const cache = new Map<string, { out: string; review?: Omit<Review, 'count'> }>()

  // isNew: the text is in the new alphabet (it has ö ğ ş ç), so "sh" there means с + ҳ
  function word(raw: string, isNew: boolean) {
    const cacheKey = isNew ? '\0' + raw : raw
    const hit = cache.get(cacheKey)
    if (hit) return hit

    let src = raw
    let tail = ''
    // trailing apostrophe: part of the word only for g' (tog' = тоғ), otherwise a closing quote
    if (APOS.includes(src[src.length - 1]) && !/g$/i.test(src.slice(0, -1))) {
      tail = src.slice(-1)
      src = src.slice(0, -1)
    }
    const shown = src
    if (isNew) src = newToOld(src)

    const norm = normalize(src)
    const lower = norm.toLowerCase()
    let res: { out: string; review?: Omit<Review, 'count'> }

    if (/[XV]|^I{2,3}$/.test(src) && ROMAN.test(src)) {
      res = { out: raw } // XXI asr
    } else if (findStem(lower, userStems)) {
      res = { out: convertLower(lower, norm, stems).out + tail }
    } else if (keepForeign && looksForeign(src)) {
      const alt = convertLower(lower, norm, stems).out
      res = { out: raw, review: { word: shown, key: lower, result: shown, alt, reason: 'foreign' } }
    } else {
      const { out, flag } = convertLower(lower, norm, stems)
      res = { out: out + tail }
      if (flag === 'ts') {
        // same word with ц instead of тс
        const alt = out.replace(/тс/i, (m) => (isUpper(m[0]) ? 'Ц' : 'ц'))
        res.review = { word: shown, key: lower, result: out, alt, reason: 'ts' }
      }
    }

    cache.set(cacheKey, res)
    return res
  }

  return function convert(text: string): Conversion {
    const review = new Map<string, Review>()
    const isNew = NEW_LETTERS.test(text)

    const out = text.replace(LAT_TOKEN, (match, prot: string | undefined) => {
      if (prot) return match
      const res = word(match, isNew)
      if (res.review) {
        const seen = review.get(res.review.key)
        if (seen) seen.count++
        else review.set(res.review.key, { ...res.review, count: 1 })
      }
      return res.out
    })

    return { text: out, review: [...review.values()] }
  }
}

// built on first use: WORDS keys come from the Cyrillic -> Latin converter defined below
let LEXICON_STEMS: Map<string, Stem> | undefined
function lexiconStems() {
  if (!LEXICON_STEMS) {
    const toLatin = createCyrillicToLatin()
    const fromWords: Record<string, string> = {}
    for (const w of WORDS.split(/\s+/)) if (w) fromWords[toLatin(w).text] = w
    LEXICON_STEMS = buildStems({ ...fromWords, ...LEXICON }) // hand-written entries win
  }
  return LEXICON_STEMS
}

// ---------- Cyrillic -> Latin (1995 alphabet, or the new one) ----------

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j',
  з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'sh', ъ: 'ʼ', ы: 'i', ь: '', э: 'e', ю: 'yu',
  я: 'ya', ў: 'oʻ', қ: 'q', ғ: 'gʻ', ҳ: 'h',
}

const CYR_NEW: Record<string, string> = { ў: 'ö', ғ: 'ğ', ш: 'ş', щ: 'ş', ч: 'ç', ц: 's' }

const CYR_VOWELS = 'аеёиоуэюяў'
const CYR_WORD = /[А-Яа-яЁёЎўҚқҒғҲҳ]+/g

export function createCyrillicToLatin(options: Options = {}) {
  const unicode = options.apostrophe === 'unicode'
  const isNew = options.alphabet === 'new'
  const fix = (s: string) => (unicode ? s : s.replace(APOS_RE, "'"))
  const table = isNew ? { ...CYR, ...CYR_NEW } : CYR

  // user dictionary in reverse: Cyrillic word -> Latin word (exact matches)
  const reverse = new Map<string, string>()
  for (const [lat, cyr] of Object.entries(options.dictionary ?? {})) {
    if (lat.endsWith('*')) continue
    // o' g' -> oʻ gʻ, any other ' is the tutuq belgisi ʼ
    const spelled = isNew ? oldToNew(lat) : lat.replace(/([og])'/gi, '$1ʻ')
    reverse.set(cyr.toLowerCase(), fix(spelled.replace(/'/g, 'ʼ')))
  }

  function word(w: string): string {
    const known = reverse.get(w.toLowerCase())
    if (known !== undefined) return applyWordCase(wordCase(w), known)

    let res = ''
    for (let i = 0; i < w.length; i++) {
      const curr = w[i]
      const lower = curr.toLowerCase()
      const prev = w[i - 1] ?? ''
      const next = w[i + 1] ?? ''
      const prevLower = prev.toLowerCase()
      let lat = table[lower]

      if (lower === 'е' && (!prev || CYR_VOWELS.includes(prevLower) || prevLower === 'ъ' || prevLower === 'ь')) {
        lat = 'ye' // ер = yer, поезд = poyezd
      } else if (lower === 'ц' && !isNew) {
        lat = prev && CYR_VOWELS.includes(prevLower) ? 'ts' : 's' // цирк = sirk, милиция = militsiya
      } else if (lower === 'ъ' && (/[еёюя]/i.test(next) || (!isNew && /[ўғ]/i.test(prev)))) {
        lat = '' // объект = obyekt, мўъжиза = mo'jiza (one apostrophe)
      } else if (lower === 'ь' && next.toLowerCase() === 'о') {
        lat = 'y' // медальон = medalyon
      } else if (lower === 'с' && next.toLowerCase() === 'ҳ' && !isNew) {
        lat = 'sʼ' // Исҳоқ = Isʼhoq (not Ishoq)
      }

      if (isUpper(curr) && lat) {
        // ШАҲАР -> SHAHAR, Шаҳар -> Shahar
        const allCaps = (isLetter(next) && isUpper(next)) || (!isLetter(next) && isLetter(prev) && isUpper(prev))
        lat = allCaps ? lat.toUpperCase() : lat[0].toUpperCase() + lat.slice(1)
      }

      res += lat
    }
    return fix(res)
  }

  return function convert(text: string): Conversion {
    return { text: text.replace(CYR_WORD, word), review: [] }
  }
}

// one-off helpers (tests, quick use)
export const latinToCyrillic = (text: string, options?: Options) => createLatinToCyrillic(options)(text).text
export const cyrillicToLatin = (text: string, options?: Options) => createCyrillicToLatin(options)(text).text

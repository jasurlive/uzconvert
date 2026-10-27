// Uzbek Latin <-> Cyrillic. Pure functions, no React.

// Latin -> Cyrillic. Two-letter keys win over one-letter keys.
const latCyr: Record<string, string> = {
  A: "А",
  B: "Б",
  V: "В",
  G: "Г",
  D: "Д",
  Ye: "Е",
  YE: "Е",
  J: "Ж",
  Z: "З",
  I: "И",
  Y: "Й",
  K: "К",
  L: "Л",
  M: "М",
  N: "Н",
  O: "О",
  P: "П",
  R: "Р",
  S: "С",
  T: "Т",
  U: "У",
  F: "Ф",
  X: "Х",
  Ts: "Ц",
  TS: "Ц",
  Ch: "Ч",
  CH: "Ч",
  Sh: "Ш",
  SH: "Ш",
  EE: "Э",
  Yu: "Ю",
  YU: "Ю",
  Ya: "Я",
  YA: "Я",
  "G'": "Ғ",
  "G`": "Ғ",
  "O'": "Ў",
  "O’": "Ў",
  "O`": "Ў",
  Yo: "Ё",
  YO: "Ё",
  Q: "Қ",
  H: "Ҳ",
  a: "а",
  b: "б",
  v: "в",
  g: "г",
  d: "д",
  ye: "е",
  yE: "е",
  j: "ж",
  z: "з",
  i: "и",
  y: "й",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  f: "ф",
  x: "х",
  ts: "ц",
  tS: "ц",
  ch: "ч",
  cH: "ч",
  sh: "ш",
  sH: "ш",
  "'": "ъ",
  ee: "э",
  eE: "э",
  yu: "ю",
  yU: "ю",
  ya: "я",
  yA: "я",
  "o'": "ў",
  "o`": "ў",
  q: "қ",
  "g'": "ғ",
  "g`": "ғ",
  yo: "ё",
  yO: "ё",
  h: "ҳ",
  w: "ь",
  ww: "щ",
  Ww: "Щ",
  Qw: "Ы",
  qw: "ы",
  W: "Ь",
};

// Uzbek apostrophe look-alikes (oʻ, gʻ, o‘ ...) all count as '
const APOSTROPHES = /[\u2018\u2019\u02BB\u02BC]/g
const VOWELS = "aeiouAEIOU"

export function latinToCyrillic(input: string): string {
  const latin = input.replace(APOSTROPHES, "'")
  let res = ""

  for (let i = 0; i < latin.length; i++) {
    const curr = latin[i]
    const prev = latin[i - 1] || ""
    const next = latin[i + 1] || ""
    const next2 = latin[i + 2] || ""

    // yo' = й + ў, not ё + ъ
    if (
      (curr === "y" || curr === "Y") &&
      (next === "o" || next === "O") &&
      (next2 === "'" || next2 === "`")
    ) {
      res += (curr === "Y" ? "Й" : "й") + (next === "O" ? "Ў" : "ў")
      i += 2
      continue
    }

    // e = э at the start of a word or after a vowel, е elsewhere
    if (curr === "e" || curr === "E") {
      const wordStart = i === 0 || /[\s\-–—.,!?()"«]/.test(prev)
      const afterVowel = VOWELS.includes(prev) || prev === "'" || prev === "`"
      if (wordStart || afterVowel) res += curr === "E" ? "Э" : "э"
      else res += curr === "E" ? "Е" : "е"
      continue
    }

    const pair = curr + next
    if (latCyr[pair]) {
      res += latCyr[pair]
      i++
      continue
    }

    res += latCyr[curr] || curr
  }

  return res
}

// Cyrillic -> Latin (official 1995 alphabet, ' for the apostrophe)
const cyrLat: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "ts",
  ч: "ch", ш: "sh", щ: "sh", ъ: "'", ы: "i", ь: "", э: "e", ю: "yu",
  я: "ya", ў: "o'", қ: "q", ғ: "g'", ҳ: "h",
}

const CYR_VOWELS = "аеёиоуэюяўАЕЁИОУЭЮЯЎ"
const isUpper = (c: string) => c !== c.toLowerCase()
const isLetter = (c: string) => c.toLowerCase() !== c.toUpperCase()

export function cyrillicToLatin(cyr: string): string {
  let res = ""

  for (let i = 0; i < cyr.length; i++) {
    const curr = cyr[i]
    const lower = curr.toLowerCase()
    let lat = cyrLat[lower]

    if (lat === undefined) {
      res += curr
      continue
    }

    const prev = cyr[i - 1] || ""
    const next = cyr[i + 1] || ""

    // е = ye at the start of a word or after a vowel / ъ / ь
    if (lower === "е" && (!isLetter(prev) || CYR_VOWELS.includes(prev) || /[ъьЪЬ]/.test(prev))) {
      lat = "ye"
    }

    if (isUpper(curr) && lat) {
      // ШАҲАР -> SHAHAR, Шаҳар -> Shahar
      const allCaps = (isLetter(next) && isUpper(next)) || (!isLetter(next) && isLetter(prev) && isUpper(prev))
      lat = allCaps ? lat.toUpperCase() : lat[0].toUpperCase() + lat.slice(1)
    }

    res += lat
  }

  return res
}

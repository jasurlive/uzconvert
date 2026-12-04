import { createStore } from '../../lib/store'
import type { Alphabet, Dictionary } from '../../lib/transliterate'

export type Settings = {
  keepForeign: boolean // leave Facebook, iPhone, Windows ... as they are
  apostrophe: 'ascii' | 'unicode' // Cyrillic -> Latin: o' g' ' or oʻ gʻ ʼ
  alphabet: Alphabet // Latin side: 1995 (oʻ gʻ sh ch) or new (ö ğ ş ç)
}

const DEFAULTS: Settings = { keepForeign: true, apostrophe: 'ascii', alphabet: 'old' }
const settings = createStore<Settings>('uzconvert-settings', DEFAULTS)

export function useSettings() {
  const value = { ...DEFAULTS, ...settings.use() } // settings saved before a field existed
  const update = (patch: Partial<Settings>) => settings.set((s) => ({ ...s, ...patch }))
  return { settings: value, update }
}

// user words: Latin (lowercase, ' apostrophe) -> Cyrillic (lowercase)
const dictionary = createStore<Dictionary>('uzconvert-dictionary', {})

export const normalizeKey = (word: string) =>
  word.trim().toLowerCase().replace(/[ʻʼ‘’`´]/g, "'")

export function useDictionary() {
  const words = dictionary.use()

  return {
    words,
    add: (latin: string, cyrillic: string) => {
      const key = normalizeKey(latin)
      const value = cyrillic.trim().toLowerCase()
      if (key && value) dictionary.set((d) => ({ ...d, [key]: value }))
    },
    remove: (latin: string) =>
      dictionary.set((d) => {
        const { [latin]: _, ...rest } = d
        return rest
      }),
    replaceAll: (next: Dictionary) => dictionary.set(next),
  }
}

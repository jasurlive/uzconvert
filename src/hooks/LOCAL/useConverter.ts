import { useDeferredValue, useEffect, useMemo } from 'react'
import { useHistory } from './useHistory'
import { useDictionary, useSettings } from './useSettings'
import { load, save } from '../../lib/storage'
import { createCyrillicToLatin, createLatinToCyrillic } from '../../lib/transliterate'

export type Direction = 'lat2cyr' | 'cyr2lat'

type State = { text: string; direction: Direction }

const KEY = 'uzconvert'

// input text + direction: undoable, remembered between visits
export function useConverter() {
  const { state, set, undo, redo, canUndo, canRedo } = useHistory<State>(() =>
    load<State>(KEY, { text: '', direction: 'lat2cyr' }),
  )
  const { text, direction } = state
  const { settings, update } = useSettings()
  const { words } = useDictionary()

  useEffect(() => save(KEY, state), [state])

  // new converter (and word cache) only when the options or the dictionary change
  const convert = useMemo(() => {
    const options = { ...settings, dictionary: words }
    return direction === 'lat2cyr' ? createLatinToCyrillic(options) : createCyrillicToLatin(options)
  }, [direction, settings, words])

  // big pastes: typing stays responsive, the result catches up a moment later
  const deferred = useDeferredValue(text)
  const { text: result, review } = useMemo(() => convert(deferred), [convert, deferred])

  return {
    text,
    result,
    review,
    pending: deferred !== text,
    direction,
    alphabet: settings.alphabet,
    toggleAlphabet: () => update({ alphabet: settings.alphabet === 'new' ? 'old' : 'new' }),
    setText: (value: string) => set((s) => (s.text === value ? s : { ...s, text: value })),
    clear: () => set((s) => (s.text ? { ...s, text: '' } : s)),
    // result becomes the new input, so you can keep editing it
    // convert(text), not `result`: the deferred result can be a keystroke behind
    swap: () => set({ text: convert(text).text, direction: direction === 'lat2cyr' ? 'cyr2lat' : 'lat2cyr' }),
    undo,
    redo,
    canUndo,
    canRedo,
  }
}

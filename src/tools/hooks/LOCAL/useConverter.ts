import { useEffect } from 'react'
import { useHistory } from './useHistory'
import { load, save } from '../../lib/storage'
import { cyrillicToLatin, latinToCyrillic } from '../../lib/transliterate'

export type Direction = 'lat2cyr' | 'cyr2lat'

type State = { text: string; direction: Direction }

const KEY = 'uzconvert'

// input text + direction: undoable, remembered between visits
export function useConverter() {
  const { state, set, undo, redo, canUndo, canRedo } = useHistory<State>(() =>
    load<State>(KEY, { text: '', direction: 'lat2cyr' }),
  )
  const { text, direction } = state

  useEffect(() => save(KEY, state), [state])

  const result = direction === 'lat2cyr' ? latinToCyrillic(text) : cyrillicToLatin(text)

  return {
    text,
    result,
    direction,
    setText: (value: string) => set((s) => (s.text === value ? s : { ...s, text: value })),
    clear: () => set((s) => (s.text ? { ...s, text: '' } : s)),
    // result becomes the new input, so you can keep editing it
    swap: () =>
      set({ text: result, direction: direction === 'lat2cyr' ? 'cyr2lat' : 'lat2cyr' }),
    undo,
    redo,
    canUndo,
    canRedo,
  }
}

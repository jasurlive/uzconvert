import { useEffect, useState } from 'react'

// copy text to the clipboard; `copied` is true for 2s after a copy
export function useCopy() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async (text: string) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      // clipboard blocked (http, old browser, permissions)
    }
  }

  return { copy, copied }
}

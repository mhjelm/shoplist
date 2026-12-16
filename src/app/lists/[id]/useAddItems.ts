import { useRef, useState } from 'react'
import { deleteHistoryItem, extractAddItems } from './actions'
import { splitPlainItems } from '@/lib/parseAddInput'
import { dedupeAddBatch } from '@/lib/itemListHelpers'
import { muAddItem, muUpdateItem } from '@/lib/sync/mutations'
import { findExistingItem, buildLocalItem } from './itemHelpers'
import type { Item } from '@/lib/types'
import { log } from '@/lib/log'

export function useAddItems({
  listId,
  items,
  suggestions,
  isOffline,
}: {
  listId: string
  items: Item[]
  suggestions: string[]
  isOffline: boolean
}) {
  const [input, setInput] = useState('')
  const [filtered, setFiltered] = useState<string[]>([])
  const [highlightIdx, setHighlightIdx] = useState(-1)
  const [loading, setLoading] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [urlInput, setUrlInput] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const deletedNamesRef = useRef<Set<string>>(new Set())

  function handleInputChange(value: string) {
    setInput(value)
    setHighlightIdx(-1)
    if (value.trim().length < 1 || /[,\n\d]/.test(value)) { setFiltered([]); return }
    const lower = value.toLowerCase()
    setFiltered(suggestions.filter(s => !deletedNamesRef.current.has(s) && s.toLowerCase().includes(lower)).slice(0, 6))
  }

  function selectSuggestion(name: string) {
    setInput(name)
    setFiltered([])
    inputRef.current?.focus()
  }

  function handleDeleteSuggestion(name: string) {
    deletedNamesRef.current.add(name)
    setFiltered(f => f.filter(s => s !== name))
    if (!isOffline) deleteHistoryItem(name)
    inputRef.current?.focus()
  }

  async function handleAdd() {
    const raw = input.trim()
    if (!raw) return
    setAddError(null)

    const hasSplit = /[,\n]/.test(raw)
    const hasDigit = /\d/.test(raw)

    if (!hasSplit && !hasDigit) {
      // Fast path: plain single name, works offline via local outbox.
      setLoading(true)
      setInput('')
      setFiltered([])
      if (inputRef.current) inputRef.current.style.height = 'auto'
      const pictureUrl = urlInput.trim() || undefined
      setUrlInput('')

      const match = findExistingItem(items, raw)
      if (match) {
        await muUpdateItem(listId, match.id, { quantity: match.quantity + 1, is_checked: false })
      } else {
        await muAddItem(buildLocalItem(listId, raw, { pictureUrl }))
      }
      setLoading(false)
      inputRef.current?.focus()
      return
    }

    // Multi-item or digit-bearing.
    const previousInput = raw
    setLoading(true)
    setInput('')
    setFiltered([])
    if (inputRef.current) inputRef.current.style.height = 'auto'

    try {
      // Plain names — dedupe within the batch then route through the outbox.
      const addPlain = async () => {
        for (const { name, quantity } of dedupeAddBatch(splitPlainItems(raw))) {
          const match = findExistingItem(items, name)
          if (match) {
            await muUpdateItem(listId, match.id, { quantity: match.quantity + quantity, is_checked: false })
          } else {
            await muAddItem(buildLocalItem(listId, name, { quantity }))
          }
        }
      }

      // Digit-bearing input needs server-side AI extraction. If the AI is
      // unavailable (quota, outage, offline) never block the add: fall back to
      // adding the raw text as plain, uncategorised items.
      let extracted: Awaited<ReturnType<typeof extractAddItems>> | null = null
      if (hasDigit) {
        try {
          extracted = await extractAddItems(raw)
        } catch (e) {
          extracted = { error: e instanceof Error ? e.message : String(e) }
        }
        if (extracted.error || !extracted.items) {
          log.fallback('add.extract_fallback_plain', { error: extracted.error ?? 'no items' })
          extracted = null
        }
      }

      if (!extracted?.items) {
        await addPlain()
      } else {
        // Each AI-parsed item goes through the outbox (offline-capable, Dexie-first).
        for (const parsed of extracted.items) {
          const match = findExistingItem(items, parsed.name)
          if (match) {
            const incoming = parsed.measurement?.trim() || null
            const mergedMeasurement = incoming
              ? (match.measurement ? `${match.measurement} + ${incoming}` : incoming)
              : match.measurement
            await muUpdateItem(listId, match.id, {
              quantity: match.quantity + parsed.quantity,
              measurement: mergedMeasurement,
              is_checked: false,
            })
          } else {
            await muAddItem(buildLocalItem(listId, parsed.name, {
              quantity: parsed.quantity,
              measurement: parsed.measurement,
              category: parsed.category,
            }))
          }
        }
      }
    } catch (e) {
      setAddError(e instanceof Error ? e.message : 'Kunde inte lägga till')
      setInput(previousInput)
    } finally {
      setLoading(false)
    }
    inputRef.current?.focus()
  }

  return {
    input, setInput,
    filtered, setFiltered,
    highlightIdx, setHighlightIdx,
    loading,
    addError, setAddError,
    showUrlInput, setShowUrlInput,
    urlInput, setUrlInput,
    inputRef,
    handleInputChange,
    selectSuggestion,
    handleDeleteSuggestion,
    handleAdd,
  }
}

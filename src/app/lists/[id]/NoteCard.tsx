'use client'

import { useState } from 'react'
import type { Item } from '@/lib/types'
import { noteHostname } from '@/lib/notesView'
import { noteColorFor } from '@/lib/noteColors'

// Edit pencil + trash with an inline two-step confirm. Shared by both card
// layouts; `floating` positions it over the preview image (rich layout).
function CardActions({
  name,
  onEdit,
  onDelete,
  floating = false,
  tinted = false,
}: {
  name: string
  onEdit: () => void
  onDelete: () => void
  floating?: boolean
  tinted?: boolean
}) {
  // On a pastel-tinted card the default faint grays vanish — use a fixed mid gray.
  const iconTone = tinted && !floating ? 'text-gray-500' : 'text-gray-300 dark:text-gray-600'
  const [confirming, setConfirming] = useState(false)

  const wrap = floating
    ? 'absolute right-2 top-2 flex items-center gap-1 rounded-full bg-white/85 px-1 py-0.5 backdrop-blur dark:bg-gray-900/75'
    : 'flex shrink-0 items-center gap-1'

  if (confirming) {
    return (
      <div className={wrap}>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Confirm delete ${name || 'note'}`}
          className="rounded-md px-2 py-0.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          aria-label="Cancel delete"
          className="rounded-md px-2 py-0.5 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <div className={wrap}>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit ${name || 'note'}`}
        className={`${iconTone} transition-colors hover:text-indigo-400 dark:hover:text-indigo-400`}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${name || 'note'}`}
        className={`${iconTone} transition-colors hover:text-red-500 dark:hover:text-red-400`}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
        </svg>
      </button>
    </div>
  )
}

// Host pill (link glyph + hostname), shared by both layouts.
function HostPill({ host, tinted = false }: { host: string; tinted?: boolean }) {
  return (
    <span className={`mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium ${tinted ? 'text-gray-600' : 'text-gray-400 dark:text-gray-500'}`}>
      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
      </svg>
      {host}
    </span>
  )
}

const NewDot = () => (
  <span
    aria-label="Tillagd sedan ditt senaste besök"
    title="Tillagd sedan ditt senaste besök"
    className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#EC4899]"
  />
)

// In select mode, a full-card overlay button intercepts taps (so the link
// underneath doesn't navigate) and toggles selection; a checkbox sits top-left.
function SelectOverlay({ selected, name, onToggle }: { selected: boolean; name: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      aria-label={`${selected ? 'Avmarkera' : 'Markera'} ${name || 'scrap'}`}
      className="absolute inset-0 z-20"
    >
      <span
        className={`absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors ${
          selected
            ? 'border-indigo-600 bg-indigo-600 text-white'
            : 'border-gray-300 bg-white/90 dark:border-gray-600 dark:bg-gray-900/80'
        }`}
      >
        {selected && (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        )}
      </span>
    </button>
  )
}

// A single scrap card. A link with a preview image renders as a rich
// link-preview card (full-width image on top, then title / description / host —
// the WhatsApp style). Everything else (plain notes, links without an image)
// uses the compact layout: optional thumbnail on the left, title, body, host.
export function NoteCard({
  item,
  isNew = false,
  onEdit,
  onDelete,
  selectable = false,
  selected = false,
  onToggleSelect,
}: {
  item: Item
  isNew?: boolean
  onEdit: () => void
  onDelete: () => void
  selectable?: boolean
  selected?: boolean
  onToggleSelect?: () => void
}) {
  const host = noteHostname(item.url)
  const selRing = selectable && selected ? ' ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-gray-950' : ''
  // Optional user-chosen background (preset pastel). Tinted cards always use
  // dark text — the pastels are light in every theme, including dark mode.
  const tint = noteColorFor(item.color)
  const tinted = tint !== null
  const surface = tinted ? '' : ' border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
  const tintStyle = tint ? { backgroundColor: tint.bg, borderColor: tint.border } : undefined
  const titleText = tinted ? 'text-gray-900' : 'text-gray-900 dark:text-gray-100'
  const bodyText = tinted ? 'text-gray-700' : 'text-gray-600 dark:text-gray-400'
  const linkText = tinted ? 'text-indigo-800' : 'text-indigo-600 dark:text-indigo-400'

  // Rich link-preview layout.
  if (item.url && item.picture_url) {
    return (
      <li data-note-color={tint?.slug} style={tintStyle} className={`relative overflow-hidden rounded-xl border${surface}${selRing}`}>
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="block">
          <img
            src={item.picture_url}
            alt=""
            className="max-h-72 w-full bg-gray-50 object-contain dark:bg-gray-800"
            loading="lazy"
          />
          <div className="p-3">
            <div className="flex items-start gap-2">
              {isNew && <NewDot />}
              <span className={`min-w-0 flex-1 break-words text-sm font-semibold ${titleText}`}>
                {item.name || item.url}
              </span>
            </div>
            {item.note && (
              <p className={`mt-1 line-clamp-3 whitespace-pre-wrap break-words text-sm ${bodyText}`}>
                {item.note}
              </p>
            )}
            {host && <HostPill host={host} tinted={tinted} />}
          </div>
        </a>
        <CardActions name={item.name} onEdit={onEdit} onDelete={onDelete} floating />
        {selectable && <SelectOverlay selected={selected} name={item.name} onToggle={onToggleSelect ?? (() => {})} />}
      </li>
    )
  }

  // Compact layout. In select mode the left padding grows so the top-left
  // checkbox overlay never sits on top of the title/thumbnail.
  return (
    <li data-note-color={tint?.slug} style={tintStyle} className={`relative flex gap-3 rounded-xl border${surface} ${selectable ? 'py-3 pr-3 pl-11' : 'p-3'}${selRing}`}>
      {item.picture_url && (
        <img
          src={item.picture_url}
          alt=""
          className="h-16 w-16 shrink-0 rounded-lg object-cover bg-gray-100 dark:bg-gray-800"
          loading="lazy"
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          {isNew && <NewDot />}
          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`min-w-0 flex-1 break-words text-sm font-medium ${linkText} hover:underline`}
            >
              {item.name || item.url}
            </a>
          ) : (
            <span className={`min-w-0 flex-1 break-words text-sm font-medium ${titleText}`}>
              {item.name}
            </span>
          )}

          <CardActions name={item.name} onEdit={onEdit} onDelete={onDelete} tinted={tinted} />
        </div>

        {item.note && (
          <p className={`mt-1 whitespace-pre-wrap break-words text-sm ${bodyText}`}>
            {item.note}
          </p>
        )}

        {host && <HostPill host={host} tinted={tinted} />}
      </div>
      {selectable && <SelectOverlay selected={selected} name={item.name} onToggle={onToggleSelect ?? (() => {})} />}
    </li>
  )
}

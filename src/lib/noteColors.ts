// Preset background colours for Scrapbook (notes) cards, set from select mode
// ("Markera"). Stored as a slug in `items.color` (migration 0035 — the DB CHECK
// mirrors NOTE_COLOR_SLUGS). Every swatch is a light pastel with a saturated
// border: clearly visible in the feed in both light and dark themes, and dark
// text stays highly readable on all of them (≥ 12:1 contrast vs gray-900).
// Tinted cards therefore always render dark text, even in dark mode.

export const NOTE_COLORS = [
  { slug: 'yellow', label: 'Gul', bg: '#FEF08A', border: '#EAB308' },
  { slug: 'green', label: 'Grön', bg: '#BBF7D0', border: '#22C55E' },
  { slug: 'blue', label: 'Blå', bg: '#BFDBFE', border: '#3B82F6' },
  { slug: 'pink', label: 'Rosa', bg: '#FBCFE8', border: '#EC4899' },
  { slug: 'purple', label: 'Lila', bg: '#DDD6FE', border: '#8B5CF6' },
  { slug: 'orange', label: 'Orange', bg: '#FED7AA', border: '#F97316' },
] as const

export type NoteColor = (typeof NOTE_COLORS)[number]['slug']

export const NOTE_COLOR_SLUGS: readonly NoteColor[] = NOTE_COLORS.map(c => c.slug)

export function isValidNoteColor(v: unknown): v is NoteColor {
  return typeof v === 'string' && (NOTE_COLOR_SLUGS as readonly string[]).includes(v)
}

export function noteColorFor(slug: string | null | undefined) {
  return NOTE_COLORS.find(c => c.slug === slug) ?? null
}

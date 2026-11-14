import type { CategorySlug } from '@/lib/categories'
import type { ListKind } from '@/lib/types'

export interface LocalList {
  id: string
  name: string
  owner_id: string
  created_at: string
}

export interface LocalItem {
  id: string
  list_id: string
  added_by: string
  name: string
  is_checked: boolean
  created_at: string
  updated_at: string
  picture_url: string | null
  sort_order: number | null
  quantity: number
  category: CategorySlug | null
  measurement: string | null
  shared_group_id: string | null
  // Task-list fields (null/ignored for shopping items). See migration 0025.
  assignee_id: string | null
  due_date: string | null
  // Notes-list fields (null/ignored for other kinds). See migration 0029.
  url: string | null
  note: string | null
  // Scrapbook card colour slug (migration 0035). Optional: rows cached before
  // the column existed simply lack it (→ default surface).
  color?: string | null
  _pending_local_updated_at?: number
}

export interface LocalListMember {
  list_id: string
  user_id: string
  added_at: string
}

export interface LocalHistory {
  user_id: string
  name_lower: string
  name: string
  last_used_at: string
  use_count: number
  category: CategorySlug | null
}

export interface LocalPrefs {
  user_id: string
  theme: 'light' | 'dark'
  list_text_size: 'normal' | 'large' | 'x-large' | 'large-store-xlarge'
  category_order: string[]
  updated_at: string
}

export interface OutboxEntry {
  seq?: number
  list_id: string
  type:
    | 'item.insert'
    | 'item.update'
    | 'item.delete'
    | 'list.insert'
    | 'list.delete'
    | 'item.reorder'
    | 'item.merge'
  payload: unknown
  // 'dead' = dead-lettered: exhausted its retries (or hit an unrecoverable
  // error) so it is no longer dispatched, and — crucially — no longer blocks the
  // strictly-ordered entries queued behind it. Kept in Dexie for debugging.
  status: 'pending' | 'in_flight' | 'failed' | 'dead'
  attempts: number
  last_error?: string
  created_at: number
  idempotency_key: string
}

export interface SyncMeta {
  list_id: string
  last_sync_at: string
}

export interface LocalListCatalog {
  id: string
  name: string
  owner_id: string
  created_at: string
  kind: ListKind
  has_members: boolean
  // Add-only activity signal that drives the /lists NEW marker: the timestamp
  // and actor of the most recent item INSERT (migration 0024). Deletes, edits,
  // and move-from do NOT bump these, so the marker only fires on genuine adds.
  last_add_at: string | null
  last_add_by: string | null
}

export interface LocalListView {
  list_id: string
  last_viewed_at: string
}

-- Scrapbook card background colour.
--
-- Users can mark scraps (e.g. saved recipes) in select mode and give them a
-- preset background colour. Stored as a slug; null = default (no tint).
-- The allowed set mirrors NOTE_COLOR_SLUGS in src/lib/noteColors.ts — keep the
-- two in sync. Nullable and ignored by shopping/task rows.
--
-- No new table, so no grants needed (existing items grants cover new columns).

alter table public.items
  add column if not exists color text null;

alter table public.items
  drop constraint if exists items_color_check;
alter table public.items
  add constraint items_color_check
  check (color is null or color in ('yellow', 'green', 'blue', 'pink', 'purple', 'orange'));

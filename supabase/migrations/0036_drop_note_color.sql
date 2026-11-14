-- Roll back 0035 (Scrapbook card colour).
--
-- The feature was built in the wrong app and reverted; 0035 had already been
-- applied to prod, so it stays in history and this migration undoes it.

alter table public.items
  drop constraint if exists items_color_check;

alter table public.items
  drop column if exists color;

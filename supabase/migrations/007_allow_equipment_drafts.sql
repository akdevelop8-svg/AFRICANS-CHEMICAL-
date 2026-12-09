-- Allow incomplete equipment drafts; the publication trigger requires an image before PUBLISHED.
ALTER TABLE public.equipment_items
  ALTER COLUMN image_url DROP NOT NULL;

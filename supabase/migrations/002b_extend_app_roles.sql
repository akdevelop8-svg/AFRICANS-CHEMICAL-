-- Add role enum values in a dedicated transaction before the commerce migration uses them.
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'CONTENT_EDITOR';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'CATALOG_MANAGER';

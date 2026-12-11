ALTER TABLE templates
    DROP COLUMN IF EXISTS color_palette,
    DROP COLUMN IF EXISTS support_video_greeting,
    DROP COLUMN IF EXISTS detected_widgets,
    DROP COLUMN IF EXISTS rejection_note,
    DROP COLUMN IF EXISTS thumbnail_url;

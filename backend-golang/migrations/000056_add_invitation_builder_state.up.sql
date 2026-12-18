ALTER TABLE invitation_versions
ADD COLUMN IF NOT EXISTS builder_state JSONB NOT NULL DEFAULT '{}'::jsonb;

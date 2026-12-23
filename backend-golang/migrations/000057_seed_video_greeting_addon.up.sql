INSERT INTO addons (name, slug, description, addon_type, price, billing_type, status, sort_order)
VALUES (
    'Video Greeting & Voice Note',
    'video-greeting',
    'Izinkan tamu merekam & mengirim ucapan video serta voice note (maks. 20 dtk). File tersimpan otomatis di Google Drive Partner dengan metadata di PostgreSQL.',
    'feature',
    50000,
    'one_time',
    'active',
    1
)
ON CONFLICT (slug) DO NOTHING;

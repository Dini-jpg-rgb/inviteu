DELETE FROM templates AS t
WHERE t.slug IN (
    'soft-moca',
    'elegan-brown',
    'navy-elegant',
    'vina',
    'navya',
    'retro',
    'rustic-garden',
    'envelope-burgundy',
    'soft-pastel-floral',
    'lavicia',
    'royal-gold',
    'javanesse-elegant',
    'emerald-gold-basic',
    'wedding',
    'minimalist',
    'floral',
    'modern',
    'bali-tropical',
    'romantic',
    'rustic',
    'classic'
)
AND NOT EXISTS (SELECT 1 FROM invitations i WHERE i.template_id = t.id)
AND NOT EXISTS (SELECT 1 FROM package_templates pt WHERE pt.template_id = t.id)
AND NOT EXISTS (SELECT 1 FROM invitation_favorites f WHERE f.template_id = t.id);

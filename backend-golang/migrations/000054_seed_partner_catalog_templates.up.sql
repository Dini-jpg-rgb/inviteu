-- Idempotent seed untuk kategori Wedding dan 21 template katalog Partner.
INSERT INTO template_categories (name, slug, description)
VALUES ('Wedding', 'wedding', 'Template undangan pernikahan digital')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO users (name, email, role, status)
SELECT 'Lead Designer InviteU', 'designer@inviteu.id', 'designer', 'active'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'designer');

WITH seed_refs AS (
    SELECT
        (SELECT id FROM template_categories WHERE slug = 'wedding' LIMIT 1) AS category_id,
        (SELECT id FROM users WHERE role = 'designer' ORDER BY id ASC LIMIT 1) AS designer_id
)
INSERT INTO templates (
    category_id,
    designer_id,
    name,
    slug,
    description,
    price,
    style,
    color,
    tier,
    status
)
SELECT
    seed_refs.category_id,
    seed_refs.designer_id,
    v.name,
    v.slug,
    v.description,
    0.00,
    v.style,
    v.color,
    v.tier,
    'publish'
FROM seed_refs
CROSS JOIN (
    VALUES
        (
            'Soft Moca',
            'soft-moca',
            'Undangan hangat dan elegan bernuansa Soft Mocha, Warm Cream & Gold dengan bingkai lengkung arch pada foto utama & penutup, ornamen percikan emas, tipografi Cormorant Garamond & Cinzel, galeri mosaik 5 foto, serta fitur Hadiah Pernikahan & RSVP.',
            'Soft Minimalist',
            'Soft Mocha, Warm Cream dan Gold',
            1::SMALLINT
        ),
        (
            'Elegan Brown',
            'elegan-brown',
            'Undangan elegan bernuansa Warm Brown, Bronze Gold & Ivory dengan bingkai wreath dedaunan, tipografi Cormorant Garamond, Cinzel, Niconne, Nuosu SIL, Alex Brush, Alice, Cormorant SC, Roboto & Poppins, galeri kolase 7 foto, Buku Tamu, dan Amplop Digital.',
            'Elegant',
            'Warm Brown dan Cream',
            1::SMALLINT
        ),
        (
            'Navy Elegant',
            'navy-elegant',
            'Keanggunan klasik bernuansa Royal Navy Blue & Crisp White dengan bingkai lingkaran ganda bercahaya bintang, tipografi Cormorant Garamond & Cinzel, galeri kolase 5 foto, serta fitur Hadiah Pernikahan & Konfirmasi Kehadiran.',
            'Elegant',
            'Navy Blue dan Putih',
            1::SMALLINT
        ),
        (
            'Vina',
            'vina',
            'Undangan minimalis hangat bernuansa Warm Cream, Sand Beige & Earth Brown dengan animasi Smart Animate pintu ganda terbelah (doorL & doorR) pada Cover bersegel monogram F&V, tipografi Pinyon Script, Cormorant Garamond & Poppins, serta fitur rekam Pesan Personal.',
            'Minimalist Warm Arch',
            'Warm Cream, Sand Beige dan Earth Brown',
            2::SMALLINT
        ),
        (
            'Navya',
            'navya',
            'Keanggunan klasik bernuansa Warm Ivory & Sage Olive dengan animasi Smart Animate 4 tahap (zoom menembus gapura bunga saat Buka Undangan diklik), bunga & ranting yang berayun tertiup angin, carousel kisah cinta, serta fitur rekam Personal Message.',
            'Classical Floral Arch',
            'Sage Olive dan Warm Ivory',
            2::SMALLINT
        ),
        (
            'Retro',
            'retro',
            'Nuansa sinema analog & scrapbook retro dengan pita film 35mm, tumpukan Polaroid berwashi-tape yang menyebar otomatis (Smart Animate), tiket bioskop bernomor, buku catatan bergaris, sticky notes ucapan, serta angka LED oranye menyala.',
            'Retro Film & Polaroid',
            'Vintage Cream, Brick Red dan Film Black',
            2::SMALLINT
        ),
        (
            'Rustic Garden',
            'rustic-garden',
            'Nuansa taman rustic hangat di atas kertas Kraft bertekstur bintik alami dengan bunga cat air Peony yang berayun lembut, siluet bayangan dedaunan, galeri foto Polaroid, serta fitur rekam Pesan Pribadi.',
            'Rustic Garden',
            'Kraft Brown dan Peony Pink',
            2::SMALLINT
        ),
        (
            'Envelope Burgundy',
            'envelope-burgundy',
            'Undangan romantis berkonsep amplop interaktif bernuansa Burgundy & Blush Pink dengan animasi Smart Animate pembukaan amplop dan foto Polaroid, bunga anggrek & kupu-kupu, serta fitur rekam Pesan Pribadi.',
            'Romantic Envelope',
            'Burgundy dan Blush Pink',
            2::SMALLINT
        ),
        (
            'Soft Pastel Floral',
            'soft-pastel-floral',
            'Kelembutan floral pastel bernuansa Blush Pink, Cream & Lavender dengan animasi bunga dan dedaunan yang berayun lembut tertiup angin, Smart Animate cover, serta tipografi Allura, Cormorant Garamond & Nunito.',
            'Soft Pastel Floral',
            'Blush Pink dan Lavender',
            2::SMALLINT
        ),
        (
            'Lavicia',
            'lavicia',
            'Keanggunan taman botanis romantis bernuansa Sage Olive & Warm Cream dengan animasi bunga dan dedaunan yang bergerak lembut tertiup angin, lengkung cermin floral, serta tipografi Tangerine & EB Garamond.',
            'Botanical Garden',
            'Sage Olive dan Cream',
            2::SMALLINT
        ),
        (
            'Royal Gold',
            'royal-gold',
            'Kemewahan kerajaan bernuansa Royal Navy & Metallic Gold dengan ornamen sudut Art Deco, sinar sunburst emas, bingkai lengkung klasik, serta tipografi Pinyon Script & Playfair Display.',
            'Royal Classic',
            'Navy dan Emas',
            2::SMALLINT
        ),
        (
            'Javanese Elegant',
            'javanesse-elegant',
            'Keanggunan tradisi bernuansa Islami Jawa modern dengan palet dark olive green, aksen bintang segi delapan emas, tipografi Amiri & Inter, dan lengkungan kubah masjid yang sakral.',
            'Traditional Javanese',
            'Hijau dan Emas',
            2::SMALLINT
        ),
        (
            'Emerald Gold Basic',
            'emerald-gold-basic',
            'Desain undangan Art Deco bertema Emerald & Gold yang megah dan eksklusif untuk akun paket Basic, menampilkan monogram kaligrafi dan ornamen emas mewah.',
            'Art Deco',
            'Emerald dan Emas',
            1::SMALLINT
        ),
        (
            'Elegant',
            'wedding',
            'Nuansa alam botanis hijau sage elegan, kaligrafi anggun, bingkai cermin klasik, RSVP digital, dan live countdown.',
            'Elegant',
            'Emas dan krem',
            1::SMALLINT
        ),
        (
            'Minimalist',
            'minimalist',
            'Desain minimalis berkelas dengan palet navy blue malam dan aksen emas tipis yang modern.',
            'Minimalist',
            'Navy dan Emas',
            1::SMALLINT
        ),
        (
            'Floral',
            'floral',
            'Sentuhan bunga mekar bernuansa terracotta hangat dan mawar lembut untuk pernikahan romantis.',
            'Floral',
            'Terracotta dan Rose',
            3::SMALLINT
        ),
        (
            'Modern',
            'modern',
            'Kombinasi modern geometri mewah dengan dedaunan botanis segar dan tata letak kontemporer.',
            'Modern',
            'Hijau dan Emas',
            3::SMALLINT
        ),
        (
            'Traditional',
            'bali-tropical',
            'Kemegahan ornamen Pulau Dewata dengan Gapura Bali, penjor artistik, bunga kamboja putih mekar, dan aksen emas suci.',
            'Traditional Bali',
            'Emerald dan Emas',
            2::SMALLINT
        ),
        (
            'Romantic',
            'romantic',
            'Nuansa manis penuh cinta dengan gradasi pastel pink, bingkai bunga romantis, dan doa restu.',
            'Romantic',
            'Pastel Pink dan Krem',
            2::SMALLINT
        ),
        (
            'Rustic',
            'rustic',
            'Kehangatan elemen kayu alami, dedaunan kering rustic, dan pencahayaan hangat temaram.',
            'Rustic',
            'Earth Tone dan Cokelat',
            3::SMALLINT
        ),
        (
            'Classic',
            'classic',
            'Kemewahan klasik abadi dengan monogram kaligrafi formal, kertas bertekstur, dan ornamen vintage.',
            'Classic',
            'Putih dan Emas',
            3::SMALLINT
        )
) AS v(name, slug, description, style, color, tier)
ON CONFLICT (slug) DO NOTHING;

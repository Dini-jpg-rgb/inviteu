CREATE TABLE IF NOT EXISTS package_catalogs (
    id BIGSERIAL PRIMARY KEY,
    package_id BIGINT NOT NULL UNIQUE REFERENCES packages(id) ON DELETE RESTRICT,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    flyer_url TEXT,
    flyer_storage_path TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_package_catalogs_status
    ON package_catalogs(status);

CREATE TABLE IF NOT EXISTS client_catalog_orders (
    id BIGSERIAL PRIMARY KEY,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    catalog_id BIGINT NOT NULL REFERENCES package_catalogs(id) ON DELETE RESTRICT,
    partner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    template_id BIGINT REFERENCES templates(id) ON DELETE SET NULL,
    client_name VARCHAR(255) NOT NULL,
    client_contact VARCHAR(100) NOT NULL,
    bride_name VARCHAR(255) NOT NULL,
    groom_name VARCHAR(255) NOT NULL,
    event_date DATE NOT NULL,
    event_location TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_client_catalog_orders_partner_created
    ON client_catalog_orders(partner_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_client_catalog_orders_catalog
    ON client_catalog_orders(catalog_id);

CREATE INDEX IF NOT EXISTS idx_client_catalog_orders_status
    ON client_catalog_orders(status);

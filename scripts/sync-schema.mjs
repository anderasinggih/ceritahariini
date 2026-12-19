import 'dotenv/config';
import mysql from 'mysql2/promise';

async function tableExists(conn, tableName) {
    const [rows] = await conn.execute(
        'SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? LIMIT 1',
        [tableName],
    );
    return rows.length > 0;
}

async function columnExists(conn, tableName, columnName) {
    const [rows] = await conn.execute(
        'SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1',
        [tableName, columnName],
    );
    return rows.length > 0;
}

async function indexExists(conn, tableName, indexName) {
    const [rows] = await conn.execute(
        'SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ? LIMIT 1',
        [tableName, indexName],
    );
    return rows.length > 0;
}

async function main() {
    const dsn = process.env.DATABASE_URL;
    if (!dsn) {
        throw new Error('DATABASE_URL tidak ditemukan di .env');
    }

    const conn = await mysql.createConnection(dsn);
    try {
        if (!(await columnExists(conn, 'users', 'crm_stage'))) {
            await conn.execute(
                "ALTER TABLE users ADD COLUMN crm_stage ENUM('baru','prospek','aktif','prioritas','tidak_aktif') NOT NULL DEFAULT 'baru' AFTER role",
            );
        }
        if (!(await columnExists(conn, 'users', 'crm_note'))) {
            await conn.execute('ALTER TABLE users ADD COLUMN crm_note VARCHAR(300) NULL AFTER crm_stage');
        }

        await conn.execute('ALTER TABLE music_tracks MODIFY COLUMN file_path VARCHAR(255) NULL');
        if (!(await columnExists(conn, 'music_tracks', 'youtube_url'))) {
            await conn.execute('ALTER TABLE music_tracks ADD COLUMN youtube_url VARCHAR(255) NULL AFTER file_path');
        }
        if (!(await columnExists(conn, 'music_tracks', 'start_seconds'))) {
            await conn.execute('ALTER TABLE music_tracks ADD COLUMN start_seconds INT NOT NULL DEFAULT 0 AFTER youtube_url');
        }

        if (!(await columnExists(conn, 'wishes', 'visitor_hash'))) {
            await conn.execute('ALTER TABLE wishes ADD COLUMN visitor_hash VARCHAR(64) NULL AFTER guest_id');
        }
        if (!(await indexExists(conn, 'wishes', 'wishes_inv_visitor_idx'))) {
            await conn.execute('ALTER TABLE wishes ADD INDEX wishes_inv_visitor_idx (invitation_id, visitor_hash)');
        }
        if (!(await indexExists(conn, 'wishes', 'wishes_inv_guest_idx'))) {
            await conn.execute('ALTER TABLE wishes ADD INDEX wishes_inv_guest_idx (invitation_id, guest_id)');
        }

        if (!(await columnExists(conn, 'themes', 'base_price'))) {
            await conn.execute('ALTER TABLE themes ADD COLUMN base_price BIGINT NOT NULL DEFAULT 0 AFTER map_style_variant');
        }
        if (!(await columnExists(conn, 'themes', 'strike_price'))) {
            await conn.execute('ALTER TABLE themes ADD COLUMN strike_price BIGINT NULL AFTER base_price');
        }
        if (!(await columnExists(conn, 'themes', 'photo_price'))) {
            await conn.execute('ALTER TABLE themes ADD COLUMN photo_price BIGINT NOT NULL DEFAULT 0 AFTER strike_price');
        }
        if (!(await columnExists(conn, 'themes', 'video_price'))) {
            await conn.execute('ALTER TABLE themes ADD COLUMN video_price BIGINT NOT NULL DEFAULT 0 AFTER photo_price');
        }
        if (await indexExists(conn, 'themes', 'themes_tier_idx')) {
            await conn.execute('ALTER TABLE themes DROP INDEX themes_tier_idx');
        }
        if (await columnExists(conn, 'themes', 'tier_level')) {
            await conn.execute('ALTER TABLE themes DROP COLUMN tier_level');
        }

        if (await columnExists(conn, 'packages', 'allowed_theme_tiers_json')) {
            await conn.execute('ALTER TABLE packages DROP COLUMN allowed_theme_tiers_json');
        }

        if (!(await columnExists(conn, 'promos', 'strike_price'))) {
            await conn.execute('ALTER TABLE promos ADD COLUMN strike_price BIGINT NULL AFTER max_discount_amount');
        }

        if (!(await columnExists(conn, 'invitations', 'og_cover_path'))) {
            await conn.execute('ALTER TABLE invitations ADD COLUMN og_cover_path VARCHAR(255) NULL AFTER cover_image_path');
        }

        await conn.execute('ALTER TABLE orders MODIFY COLUMN package_id INT NULL');
        if (!(await columnExists(conn, 'orders', 'selected_options_json'))) {
            await conn.execute('ALTER TABLE orders ADD COLUMN selected_options_json JSON NULL AFTER total_amount');
        }

        if (!(await tableExists(conn, 'testimonials'))) {
            await conn.execute(`
                CREATE TABLE testimonials (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT NULL,
                    invitation_id INT NULL,
                    author_name VARCHAR(120) NOT NULL,
                    author_role VARCHAR(120) NULL,
                    rating INT NOT NULL DEFAULT 5,
                    message TEXT NOT NULL,
                    is_published BOOLEAN NOT NULL DEFAULT FALSE,
                    sort_order INT NOT NULL DEFAULT 0,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX testimonials_published_idx (is_published),
                    INDEX testimonials_user_idx (user_id),
                    CONSTRAINT testimonials_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
                    CONSTRAINT testimonials_inv_fk FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE SET NULL
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            `);
        }

        if (!(await columnExists(conn, 'guests', 'wa_sent_at'))) {
            await conn.execute('ALTER TABLE guests ADD COLUMN wa_sent_at TIMESTAMP NULL AFTER rsvp_at');
        }

        if (!(await columnExists(conn, 'themes', 'navigation_mode'))) {
            await conn.execute("ALTER TABLE themes ADD COLUMN navigation_mode VARCHAR(16) NOT NULL DEFAULT 'scroll' AFTER map_style_variant");
        }

        if (!(await columnExists(conn, 'promos', 'apply_mode'))) {
            await conn.execute("ALTER TABLE promos ADD COLUMN apply_mode ENUM('coupon','auto_discount') NOT NULL DEFAULT 'coupon' AFTER strike_price");
        }
        if (!(await columnExists(conn, 'promos', 'applies_to_all'))) {
            await conn.execute('ALTER TABLE promos ADD COLUMN applies_to_all BOOLEAN NOT NULL DEFAULT TRUE AFTER apply_mode');
        }
        if (!(await tableExists(conn, 'promo_themes'))) {
            await conn.execute(`
                CREATE TABLE promo_themes (
                    promo_id INT NOT NULL,
                    theme_id INT NOT NULL,
                    PRIMARY KEY (promo_id, theme_id),
                    INDEX promo_themes_theme_idx (theme_id),
                    CONSTRAINT promo_themes_promo_fk FOREIGN KEY (promo_id) REFERENCES promos(id) ON DELETE CASCADE,
                    CONSTRAINT promo_themes_theme_fk FOREIGN KEY (theme_id) REFERENCES themes(id) ON DELETE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            `);
        }

        if (!(await tableExists(conn, 'photographers'))) {
            await conn.execute(`
                CREATE TABLE photographers (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(140) NOT NULL,
                    slug VARCHAR(140) NOT NULL UNIQUE,
                    area VARCHAR(100) NOT NULL,
                    specialty VARCHAR(120) NULL,
                    price_start_label VARCHAR(80) NULL,
                    bio TEXT NULL,
                    whatsapp VARCHAR(20) NULL,
                    instagram_handle VARCHAR(80) NULL,
                    instagram_embed_urls JSON NOT NULL,
                    cover_image_path VARCHAR(255) NULL,
                    sort_order INT NOT NULL DEFAULT 0,
                    is_published BOOLEAN NOT NULL DEFAULT TRUE,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX photographers_pub_area_sort_idx (is_published, area, sort_order)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            `);
        }

        console.log('Sinkronisasi skema MySQL selesai.');
    } finally {
        await conn.end();
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});

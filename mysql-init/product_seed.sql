-- Seeder data for Attack Shark X85 Product
-- Target Database: product_catalog

USE `product_catalog`;

-- 1. Insert Product
INSERT INTO products (id, product_name, sku, price, cost_price, discription, category_id, brand_id, stock_level, min_stock_threshold, availability, status, is_deleted, gallery_images)
VALUES (1, 'ATTACK SHARK X85 Wireless Mechanical Keyboard', 'AS-X85-GASKET', 1718000.00, 1200000.00, 
'75% Gasket-mounted Bluetooth 5.1/2.4G Wireless & Type-C Wired Mechanical Keyboard. 
Features: 
- 75% ANSI Layout & Knob Design
- Upgraded Gasket-Mount Mechanical Keyboard
- Triple Connection Modes & Multi-Device Tasking
- Hot-swappable & Linear White Jade Switch
- PBT Side-Printed Keycap & South-facing RGB', 
1, 1, 100, 10, 100, 'ACTIVE', false, '[]');

-- 2. Insert Options (Color, Switch, Cable)
INSERT INTO product_options (product_id, name, option_values, position)
VALUES (1, 'Color', '["Gradient Black", "White Purple", "BlackBerry", "Gradient Purple"]', 0);

INSERT INTO product_options (product_id, name, option_values, position)
VALUES (1, 'Switch Type', '["Linear White Jade Switch"]', 1);

-- 3. Insert Variants
-- Variant 1: Gradient Black
INSERT INTO product_variants (id, product_id, sku, price, stock_level, attributes, display_name, is_default)
VALUES (1, 1, 'AS-X85-GB-PRO', 1718000.00, 25, '{"Color": "Gradient Black", "Switch Type": "Linear White Jade Switch"}', 'Gradient Black (with Coiled Pro Cable)', true);

-- Variant 2: White Purple
INSERT INTO product_variants (id, product_id, sku, price, stock_level, attributes, display_name, is_default)
VALUES (2, 1, 'AS-X85-WP-PRO', 1718000.00, 30, '{"Color": "White Purple", "Switch Type": "Linear White Jade Switch"}', 'White Purple (with Coiled Pro Cable)', false);

-- Variant 3: BlackBerry
INSERT INTO product_variants (id, product_id, sku, price, stock_level, attributes, display_name, is_default)
VALUES (3, 1, 'AS-X85-BB-PRO', 1718000.00, 20, '{"Color": "BlackBerry", "Switch Type": "Linear White Jade Switch"}', 'BlackBerry (with Coiled Pro Cable)', false);

-- Variant 4: Gradient Purple
INSERT INTO product_variants (id, product_id, sku, price, stock_level, attributes, display_name, is_default)
VALUES (4, 1, 'AS-X85-GP-PRO', 1718000.00, 25, '{"Color": "Gradient Purple", "Switch Type": "Linear White Jade Switch"}', 'Gradient Purple (with Coiled Pro Cable)', false);

-- 4. Insert Images
-- Shared Main Image
INSERT INTO product_images (product_id, variant_id, url, image_type, display_order)
VALUES (1, NULL, 'https://res.cloudinary.com/dmppv757t/image/upload/v1714815131/attack_shark_x85_main.jpg', 'MAIN', 0);

-- Images for Gradient Black (Variant 1)
INSERT INTO product_images (product_id, variant_id, url, image_type, display_order)
VALUES (1, 1, 'https://res.cloudinary.com/dmppv757t/image/upload/v1714815131/x85_gb_1.jpg', 'GALLERY', 10);
INSERT INTO product_images (product_id, variant_id, url, image_type, display_order)
VALUES (1, 1, 'https://res.cloudinary.com/dmppv757t/image/upload/v1714815131/x85_gb_2.jpg', 'GALLERY', 11);

-- Images for White Purple (Variant 2)
INSERT INTO product_images (product_id, variant_id, url, image_type, display_order)
VALUES (1, 2, 'https://res.cloudinary.com/dmppv757t/image/upload/v1714815131/x85_wp_1.jpg', 'GALLERY', 20);
INSERT INTO product_images (product_id, variant_id, url, image_type, display_order)
VALUES (1, 2, 'https://res.cloudinary.com/dmppv757t/image/upload/v1714815131/x85_wp_2.jpg', 'GALLERY', 21);

-- Images for BlackBerry (Variant 3)
INSERT INTO product_images (product_id, variant_id, url, image_type, display_order)
VALUES (1, 3, 'https://res.cloudinary.com/dmppv757t/image/upload/v1714815131/x85_bb_1.jpg', 'GALLERY', 30);

-- Images for Gradient Purple (Variant 4)
INSERT INTO product_images (product_id, variant_id, url, image_type, display_order)
VALUES (1, 4, 'https://res.cloudinary.com/dmppv757t/image/upload/v1714815131/x85_gp_1.jpg', 'GALLERY', 40);

-- 5. Insert Specifications
INSERT INTO product_specifications (product_id, spec_key, spec_value, position)
VALUES (1, 'Mount Type', 'Gasket Mount', 0);
INSERT INTO product_specifications (product_id, spec_key, spec_value, position)
VALUES (1, 'Connectivity', 'Bluetooth 5.1 / 2.4G / Type-C', 1);
INSERT INTO product_specifications (product_id, spec_key, spec_value, position)
VALUES (1, 'Battery', '4000mAh', 2);
INSERT INTO product_specifications (product_id, spec_key, spec_value, position)
VALUES (1, 'RGB', 'South-facing RGB', 3);

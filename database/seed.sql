-- Re-runnable seed for shopping products.
-- Uses fixed ids and INSERT IGNORE, so running it twice does not create duplicates.
-- Expects the products table from database/schema.sql:
--   id, name, description, price, image, category, stock, active, created_at

INSERT IGNORE INTO products (id, name, description, price, image, category, stock, active, created_at) VALUES
(1,  'Wireless Headphones',   'Over-ear wireless headphones with 30 hour battery and noise isolation.', 4999.00, 'images/products/headphones.svg', 'Electronics', 15, 1, NOW()),
(2,  'Smart Watch',           'Fitness smart watch with heart-rate sensor, GPS and water resistance.',   7499.00, 'images/products/watch.svg',      'Electronics', 0,  1, NOW()),
(3,  'Bluetooth Speaker',     'Portable waterproof speaker with deep bass and 12 hour playtime.',        3299.00, 'images/products/speaker.svg',    'Electronics', 22, 1, NOW()),
(4,  'Cotton Hoodie',         'Soft brushed cotton hoodie with a relaxed fit and kangaroo pocket.',      2199.00, 'images/products/hoodie.svg',     'Clothing',    30, 1, NOW()),
(5,  'Denim Jacket',          'Classic blue denim jacket with durable stitching and button closure.',    3499.00, 'images/products/jacket.svg',     'Clothing',    8,  1, NOW()),
(6,  'Running Sneakers',      'Lightweight breathable sneakers with cushioned soles for daily runs.',    2999.00, 'images/products/sneakers.svg',   'Footwear',    12, 1, NOW()),
(7,  'Leather Sandals',       'Handcrafted leather sandals with an adjustable strap and soft lining.',   1599.00, 'images/products/sandals.svg',    'Footwear',    0,  1, NOW()),
(8,  'Stainless Steel Bottle','Insulated 1 litre bottle that keeps drinks cold for 24 hours.',           1299.00, 'images/products/bottle.svg',     'Home',        40, 1, NOW()),
(9,  'Ceramic Coffee Mug',    'Glazed 350 ml ceramic mug, microwave and dishwasher safe.',               699.00,  'images/products/mug.svg',        'Home',        55, 1, NOW()),
(10, 'Desk Lamp',             'LED desk lamp with three brightness levels and a flexible neck.',         1899.00, 'images/products/lamp.svg',       'Home',        9,  1, NOW()),
(11, 'Backpack',              'Water-resistant 25 litre backpack with laptop sleeve and padded straps.', 2799.00, 'images/products/backpack.svg',   'Accessories', 18, 1, NOW()),
(12, 'Sunglasses',            'UV400 polarised sunglasses with a lightweight metal frame.',              1399.00, 'images/products/sunglasses.svg', 'Accessories', 0,  1, NOW());
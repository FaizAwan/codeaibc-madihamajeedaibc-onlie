-- Sample products for the shop (re-runnable).
-- Run this after database/schema.sql.

INSERT INTO products (name, category, price, stock, description, image)
SELECT * FROM (
    SELECT 'Wireless Headphones' AS name, 'Electronics' AS category, 2499.00 AS price, 15 AS stock,
           'Comfortable over-ear headphones with 20 hour battery.' AS description, '' AS image
    UNION ALL
    SELECT 'Cotton T-Shirt', 'Clothing', 899.00, 40, 'Soft 100% cotton t-shirt, available in many sizes.', ''
    UNION ALL
    SELECT 'Running Shoes', 'Footwear', 3499.00, 12, 'Lightweight shoes for daily running and walking.', ''
    UNION ALL
    SELECT 'Stainless Steel Bottle', 'Home', 1199.00, 25, 'Keeps drinks cold for 24 hours or hot for 12.', ''
    UNION ALL
    SELECT 'Smart Watch', 'Electronics', 5999.00, 8, 'Fitness tracking, heart rate and notifications.', ''
    UNION ALL
    SELECT 'Backpack', 'Accessories', 1899.00, 20, 'Water resistant backpack with laptop sleeve.', ''
) AS sample
WHERE NOT EXISTS (SELECT 1 FROM products WHERE products.name = sample.name);
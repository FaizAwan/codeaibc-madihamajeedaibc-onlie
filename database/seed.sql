-- Default plan and a super admin. Change the admin password after first login.
-- Super admin login: admin@marketplace.test / Admin@12345 (bcrypt hash below)
INSERT INTO plans (name, price_pkr, duration_days, is_active)
VALUES ('Marketplace Monthly', 6000.00, 30, 1);

INSERT INTO users (tenant_id, full_name, email, password_hash, role)
VALUES (NULL, 'Super Admin', 'admin@marketplace.test',
        '$2y$10$7Yb0mFQdW0sXq2hK9mF0EeQfT8wJ6vN0xWQ9h2kR1cS3pLmZ0aYdG', 'super_admin');
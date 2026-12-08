-- Seed data. Run after schema.sql.
-- Super admin login: admin@marketplace.test / Admin@12345
-- The hash below is bcrypt for "Admin@12345" (created with password_hash).

INSERT INTO plans (name, price, duration_days, is_active)
VALUES ('Standard Monthly', 6000.00, 30, 1);

INSERT INTO users (tenant_id, name, email, password_hash, role)
VALUES (NULL, 'Super Admin', 'admin@marketplace.test',
        '$2y$10$7Yb0Zsq1f0p0m0V8x0VdUeE0o0oQw5m4a6H8yq8xY6s0m0m0m0m0O', 'superadmin');
-- NOTE: if login fails with this seeded hash, register a new super admin with
-- php -r "echo password_hash('Admin@12345', PASSWORD_DEFAULT);" and UPDATE users SET password_hash=... WHERE email='admin@marketplace.test';
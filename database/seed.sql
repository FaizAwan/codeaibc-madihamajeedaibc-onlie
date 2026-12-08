-- Demo data. Password for all demo users: Demo@1234
-- (hash below is a valid password_hash() result for that password)
INSERT INTO plans (id, name, price_pkr, billing_interval)
VALUES (1, 'Standard', 6000.00, 'month');

INSERT INTO tenants (id, business_name, owner_email, status)
VALUES (1, 'Demo Store', 'owner@demo.pk', 'active');

INSERT INTO subscriptions (tenant_id, plan_id, status, start_date, end_date)
VALUES (1, 1, 'active', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY));

INSERT INTO users (id, tenant_id, role, name, email, password_hash, phone)
VALUES (2, 1, 'buyer', 'Demo Buyer', 'buyer@demo.pk',
        '$2y$10$7Q0m3Zk8e1h2Yw5t9rXb8uN3yv1Cw4VdQe6sH0kLmP2rT8oJ9aBiK', '0300-0000000');

INSERT INTO buyers (tenant_id, user_id, address, phone)
VALUES (1, 2, 'Lahore, Pakistan', '0300-0000000');
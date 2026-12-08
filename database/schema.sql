-- Multi-tenant marketplace schema (MySQL 8 / MariaDB, InnoDB, utf8mb4)
-- Re-runnable: child tables are dropped before parents.
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS order_tracking;
DROP TABLE IF EXISTS returns;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS seller_payouts;
DROP TABLE IF EXISTS sellers;
DROP TABLE IF EXISTS buyers;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS platform_payments;
DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS plans;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS tenants;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE tenants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  business_name VARCHAR(150) NOT NULL,
  owner_email VARCHAR(190) NOT NULL,
  status ENUM('active','suspended') NOT NULL DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  price_pkr DECIMAL(10,2) NOT NULL DEFAULT 6000.00,
  billing_interval VARCHAR(20) NOT NULL DEFAULT 'month'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE subscriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  plan_id INT NOT NULL,
  status ENUM('pending','active','expired','unpaid') NOT NULL DEFAULT 'pending',
  start_date DATE NULL,
  end_date DATE NULL,
  CONSTRAINT fk_sub_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_sub_plan FOREIGN KEY (plan_id) REFERENCES plans(id),
  INDEX idx_sub_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE platform_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  amount_pkr DECIMAL(10,2) NOT NULL,
  method ENUM('jazzcash','easypaisa','card','bank_transfer') NOT NULL,
  reference VARCHAR(100) NOT NULL,
  status ENUM('pending_approval','approved','rejected') NOT NULL DEFAULT 'pending_approval',
  approved_by INT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pp_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  INDEX idx_pp_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NULL,
  subject VARCHAR(190) NOT NULL,
  message TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NULL,
  role ENUM('superadmin','admin','seller','buyer','delivery') NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(40) NULL,
  status ENUM('active','disabled') NOT NULL DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  INDEX idx_users_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE buyers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  user_id INT NOT NULL,
  address VARCHAR(255) NULL,
  phone VARCHAR(40) NULL,
  CONSTRAINT fk_buyers_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_buyers_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_buyers_tenant (tenant_id),
  INDEX idx_buyers_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE sellers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  user_id INT NOT NULL,
  shop_name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  logo VARCHAR(255) NULL,
  status ENUM('active','suspended') NOT NULL DEFAULT 'active',
  CONSTRAINT fk_sellers_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_sellers_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_sellers_tenant (tenant_id),
  INDEX idx_sellers_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  seller_id INT NOT NULL,
  name VARCHAR(190) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT NULL,
  price_pkr DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  image VARCHAR(255) NULL,
  status ENUM('active','hidden') NOT NULL DEFAULT 'active',
  CONSTRAINT fk_products_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_products_seller FOREIGN KEY (seller_id) REFERENCES sellers(id),
  INDEX idx_products_tenant (tenant_id),
  INDEX idx_products_seller (seller_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  buyer_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  CONSTRAINT fk_cart_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_cart_buyer FOREIGN KEY (buyer_id) REFERENCES buyers(id),
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id),
  INDEX idx_cart_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  buyer_id INT NOT NULL,
  total_pkr DECIMAL(12,2) NOT NULL DEFAULT 0,
  status ENUM('placed','packed','dispatched','out_for_delivery','delivered','cancelled') NOT NULL DEFAULT 'placed',
  delivery_staff_id INT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_orders_buyer FOREIGN KEY (buyer_id) REFERENCES buyers(id),
  CONSTRAINT fk_orders_delivery FOREIGN KEY (delivery_staff_id) REFERENCES users(id),
  INDEX idx_orders_tenant (tenant_id),
  INDEX idx_orders_buyer (buyer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  seller_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price_pkr DECIMAL(10,2) NOT NULL,
  line_total_pkr DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_oi_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_oi_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_oi_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_oi_seller FOREIGN KEY (seller_id) REFERENCES sellers(id),
  INDEX idx_oi_tenant (tenant_id),
  INDEX idx_oi_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  order_id INT NOT NULL,
  method ENUM('cash_on_delivery','jazzcash','easypaisa','card') NOT NULL,
  amount_pkr DECIMAL(12,2) NOT NULL,
  status ENUM('pending','paid','refunded') NOT NULL DEFAULT 'pending',
  reference VARCHAR(100) NULL,
  CONSTRAINT fk_pay_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_pay_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_pay_tenant (tenant_id),
  INDEX idx_pay_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE seller_payouts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  seller_id INT NOT NULL,
  amount_pkr DECIMAL(12,2) NOT NULL,
  status ENUM('requested','paid','rejected') NOT NULL DEFAULT 'requested',
  requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  paid_at DATETIME NULL,
  CONSTRAINT fk_po_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_po_seller FOREIGN KEY (seller_id) REFERENCES sellers(id),
  INDEX idx_po_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  product_id INT NOT NULL,
  buyer_id INT NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT NULL,
  status ENUM('visible','hidden') NOT NULL DEFAULT 'visible',
  CONSTRAINT fk_rev_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_rev_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_rev_buyer FOREIGN KEY (buyer_id) REFERENCES buyers(id),
  INDEX idx_rev_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE returns (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  order_id INT NOT NULL,
  buyer_id INT NOT NULL,
  reason VARCHAR(500) NOT NULL,
  status ENUM('requested','approved','rejected','refunded') NOT NULL DEFAULT 'requested',
  refund_pkr DECIMAL(12,2) NOT NULL DEFAULT 0,
  CONSTRAINT fk_ret_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_ret_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_ret_buyer FOREIGN KEY (buyer_id) REFERENCES buyers(id),
  INDEX idx_ret_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE order_tracking (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  order_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  note VARCHAR(255) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tr_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  CONSTRAINT fk_tr_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_tr_tenant (tenant_id),
  INDEX idx_tr_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
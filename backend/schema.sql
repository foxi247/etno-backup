-- ============================================================
-- Кайтаги — MySQL Schema
-- ============================================================
-- Создание базы данных
CREATE DATABASE IF NOT EXISTS kaytagi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kaytagi;

-- ── SETTINGS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  id                INT PRIMARY KEY DEFAULT 1,
  phone             VARCHAR(50)  DEFAULT '',
  whatsapp          VARCHAR(50)  DEFAULT '',
  telegram          VARCHAR(100) DEFAULT '',
  address           TEXT         DEFAULT '',
  hours             VARCHAR(100) DEFAULT '',
  map_url           TEXT         DEFAULT '',
  tagline           TEXT         DEFAULT '',
  herodesc          TEXT         DEFAULT '',
  about1            TEXT         DEFAULT '',
  about2            TEXT         DEFAULT '',
  about3            TEXT         DEFAULT '',
  hero_img          TEXT         DEFAULT '',
  about_img         TEXT         DEFAULT '',
  admin_email       VARCHAR(200) DEFAULT 'admin@kaytagi.ru',
  admin_pass        VARCHAR(200) DEFAULT 'admin123',
  waiters_enabled   TINYINT(1)   DEFAULT 1,
  intro_logo        VARCHAR(200) DEFAULT 'Кайтаги',
  intro_sub         VARCHAR(200) DEFAULT 'Даргинская кухня',
  open_time         VARCHAR(10)  DEFAULT NULL,
  close_time        VARCHAR(10)  DEFAULT NULL,
  tables_count      INT          DEFAULT 10,
  meta_title        VARCHAR(200) DEFAULT '',
  meta_desc         TEXT         DEFAULT '',
  hero_eyebrow      VARCHAR(200) DEFAULT '',
  footer_logo       VARCHAR(200) DEFAULT '',
  footer_tagline    VARCHAR(200) DEFAULT '',
  footer_copy       VARCHAR(200) DEFAULT '',
  footer_nav1       VARCHAR(100) DEFAULT '',
  footer_nav2       VARCHAR(100) DEFAULT '',
  footer_nav3       VARCHAR(100) DEFAULT '',
  footer_nav4       VARCHAR(100) DEFAULT '',
  footer_nav5       VARCHAR(100) DEFAULT '',
  hm_nav1           VARCHAR(100) DEFAULT '',
  hm_nav2           VARCHAR(100) DEFAULT '',
  hm_nav3           VARCHAR(100) DEFAULT '',
  hm_nav4           VARCHAR(100) DEFAULT '',
  hm_nav5           VARCHAR(100) DEFAULT '',
  hm_call           VARCHAR(100) DEFAULT '',
  hm_wa             VARCHAR(100) DEFAULT '',
  seo_og_title      VARCHAR(300) DEFAULT '',
  seo_og_desc       TEXT         DEFAULT '',
  seo_og_image      TEXT         DEFAULT '',
  seo_keywords      TEXT         DEFAULT '',
  seo_robots        VARCHAR(100) DEFAULT 'index, follow',
  seo_canonical     TEXT         DEFAULT '',
  seo_jsonld        LONGTEXT     DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Начальная запись настроек (id=1 — синглтон)
INSERT IGNORE INTO settings (id, phone, whatsapp, telegram, address, hours,
  intro_logo, intro_sub, admin_email, admin_pass, waiters_enabled, tables_count)
VALUES (1, '+7 (928) 000-00-00', '79280000000', '@kaytagi',
  'Элиста, ул. Ленина 1', '10:00–22:00',
  'Кайтаги', 'Даргинская кухня', 'admin@kaytagi.ru', 'admin123', 1, 10);

-- ── CATEGORIES ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(200) NOT NULL,
  is_active  TINYINT(1)   DEFAULT 1,
  sort_order INT          DEFAULT 0,
  INDEX idx_sort (sort_order, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── DISHES ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dishes (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  category_id  INT          NOT NULL,
  name         VARCHAR(300) NOT NULL,
  description  TEXT         DEFAULT '',
  ingredients  TEXT         DEFAULT '',
  price        DECIMAL(10,2) NOT NULL DEFAULT 0,
  old_price    DECIMAL(10,2) DEFAULT NULL,
  weight       VARCHAR(50)  DEFAULT '',
  image        TEXT         DEFAULT '',
  is_popular   TINYINT(1)   DEFAULT 0,
  is_new       TINYINT(1)   DEFAULT 0,
  is_sale      TINYINT(1)   DEFAULT 0,
  is_spicy     TINYINT(1)   DEFAULT 0,
  is_hidden    TINYINT(1)   DEFAULT 0,
  sort_order   INT          DEFAULT 0,
  INDEX idx_category (category_id),
  INDEX idx_hidden (is_hidden),
  INDEX idx_sort (sort_order, id),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── GALLERY ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS gallery (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  url        TEXT         NOT NULL,
  span       VARCHAR(50)  DEFAULT '',
  sort_order INT          DEFAULT 0,
  INDEX idx_sort (sort_order, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── REVIEWS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  author     VARCHAR(200) NOT NULL,
  rating     TINYINT      NOT NULL DEFAULT 5,
  text       TEXT         DEFAULT '',
  date       DATETIME     DEFAULT CURRENT_TIMESTAMP,
  visible    TINYINT(1)   DEFAULT 1,
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_visible (visible),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── PROMOTIONS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS promotions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(300) NOT NULL,
  description TEXT         DEFAULT '',
  image       TEXT         DEFAULT '',
  badge_text  VARCHAR(100) DEFAULT '',
  is_active   TINYINT(1)   DEFAULT 1,
  sort_order  INT          DEFAULT 0,
  INDEX idx_active (is_active),
  INDEX idx_sort (sort_order, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── WAITERS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS waiters (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(200) NOT NULL,
  login      VARCHAR(100) NOT NULL UNIQUE,
  password   VARCHAR(200) NOT NULL,
  is_active  TINYINT(1)   DEFAULT 1,
  is_online  TINYINT(1)   DEFAULT 0,
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_login (login)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ORDERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  table_number    INT          NOT NULL,
  items           JSON         NOT NULL,
  total           DECIMAL(10,2) NOT NULL DEFAULT 0,
  status          ENUM('new','taken','delivered','closed') DEFAULT 'new',
  guest_session   VARCHAR(100) DEFAULT NULL,
  waiter_id       INT          DEFAULT NULL,
  waiter_name     VARCHAR(200) DEFAULT NULL,
  comment         TEXT         DEFAULT NULL,
  rating          TINYINT      DEFAULT NULL,
  rating_comment  TEXT         DEFAULT NULL,
  created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
  taken_at        DATETIME     DEFAULT NULL,
  delivered_at    DATETIME     DEFAULT NULL,
  closed_at       DATETIME     DEFAULT NULL,
  INDEX idx_status (status),
  INDEX idx_table (table_number),
  INDEX idx_created (created_at),
  INDEX idx_session (guest_session),
  FOREIGN KEY (waiter_id) REFERENCES waiters(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── STOPLIST ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stoplist (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  dish_id    INT          NOT NULL UNIQUE,
  reason     VARCHAR(300) DEFAULT '',
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_dish (dish_id),
  FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── PUSH SUBSCRIPTIONS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  waiter_id  INT          NOT NULL,
  subscription JSON       NOT NULL,
  user_agent TEXT         DEFAULT '',
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_waiter (waiter_id),
  FOREIGN KEY (waiter_id) REFERENCES waiters(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── WAITER CALLS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS waiter_calls (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  table_number INT          NOT NULL,
  message      VARCHAR(300) DEFAULT 'Вызов официанта',
  status       ENUM('pending','acknowledged') DEFAULT 'pending',
  created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ANALYTICS EVENTS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS analytics_events (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  event_type   VARCHAR(50)   NOT NULL,
  table_number INT           DEFAULT NULL,
  order_id     INT           DEFAULT NULL,
  dish_id      INT           DEFAULT NULL,
  dish_name    VARCHAR(300)  DEFAULT NULL,
  amount       DECIMAL(10,2) DEFAULT 0,
  created_at   DATETIME      DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_type (event_type),
  INDEX idx_created (created_at),
  INDEX idx_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

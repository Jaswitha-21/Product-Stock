-- SQL Script to Setup Inventory Database
-- Run this in MySQL Workbench

CREATE DATABASE IF NOT EXISTS inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE inventory_db;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  product_id INT PRIMARY KEY AUTO_INCREMENT,
  product_name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Insert admin user if not exists
INSERT IGNORE INTO users (username, password) VALUES ('admin', 'rskyamini');

-- Insert sample products if table is empty
INSERT INTO products (product_name, price, quantity) VALUES
  ('Laptop', 999.99, 10),
  ('USB Cable', 9.99, 50),
  ('Monitor', 299.99, 5)
ON DUPLICATE KEY UPDATE product_name = product_name;
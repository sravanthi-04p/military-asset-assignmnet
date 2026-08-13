-- ============================================================
-- Military Asset Management System — MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS military_asset_management;
USE military_asset_management;

CREATE TABLE IF NOT EXISTS bases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER')),
    base_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (base_id) REFERENCES bases(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS equipment_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS purchases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    base_id INT NOT NULL,
    equipment_type_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_cost DECIMAL(12,2) NULL,
    purchased_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (base_id) REFERENCES bases(id),
    FOREIGN KEY (equipment_type_id) REFERENCES equipment_types(id),
    FOREIGN KEY (purchased_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS transfers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    source_base_id INT NOT NULL,
    destination_base_id INT NOT NULL,
    equipment_type_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    status VARCHAR(20) DEFAULT 'COMPLETED',
    initiated_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (source_base_id) REFERENCES bases(id),
    FOREIGN KEY (destination_base_id) REFERENCES bases(id),
    FOREIGN KEY (equipment_type_id) REFERENCES equipment_types(id),
    FOREIGN KEY (initiated_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    base_id INT NOT NULL,
    equipment_type_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    assigned_to VARCHAR(150) NOT NULL,
    assigned_by INT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (base_id) REFERENCES bases(id),
    FOREIGN KEY (equipment_type_id) REFERENCES equipment_types(id),
    FOREIGN KEY (assigned_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS expenditures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    base_id INT NOT NULL,
    equipment_type_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    reason VARCHAR(255) NULL,
    recorded_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (base_id) REFERENCES bases(id),
    FOREIGN KEY (equipment_type_id) REFERENCES equipment_types(id),
    FOREIGN KEY (recorded_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(50) NOT NULL,
    details TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_purchases_base_id ON purchases(base_id);
CREATE INDEX idx_purchases_equipment_type_id ON purchases(equipment_type_id);
CREATE INDEX idx_purchases_created_at ON purchases(created_at);

CREATE INDEX idx_transfers_source_base_id ON transfers(source_base_id);
CREATE INDEX idx_transfers_destination_base_id ON transfers(destination_base_id);
CREATE INDEX idx_transfers_equipment_type_id ON transfers(equipment_type_id);
CREATE INDEX idx_transfers_created_at ON transfers(created_at);

CREATE INDEX idx_assignments_base_id ON assignments(base_id);
CREATE INDEX idx_assignments_equipment_type_id ON assignments(equipment_type_id);

CREATE INDEX idx_expenditures_base_id ON expenditures(base_id);
CREATE INDEX idx_expenditures_equipment_type_id ON expenditures(equipment_type_id);

-- Waste Management Database Portal
-- MySQL Workbench Schema Script
-- Database Name: wastemanagementdatabase
--
-- Usage in MySQL Workbench:
--   1. Open MySQL Workbench
--   2. Connect to your MySQL server
--   3. File > Open SQL Script > select this file
--   4. Execute the script (lightning bolt icon)

CREATE DATABASE IF NOT EXISTS wastemanagementdatabase
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wastemanagementdatabase;

-- ============================================================
-- GEOGRAPHY
-- ============================================================

CREATE TABLE IF NOT EXISTS geography_province (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    description LONGTEXT NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS geography_ward (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(20) NOT NULL,
    population INT UNSIGNED NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    UNIQUE KEY uq_ward_province_code (province_id, code),
    CONSTRAINT fk_ward_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS geography_gislocation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    ward_id BIGINT NULL,
    location_name VARCHAR(200) NOT NULL,
    location_type VARCHAR(50) NOT NULL DEFAULT 'other',
    latitude DECIMAL(10,7) NOT NULL,
    longitude DECIMAL(10,7) NOT NULL,
    description LONGTEXT NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_gis_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_gis_ward
        FOREIGN KEY (ward_id) REFERENCES geography_ward(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- ORDINANCES
-- ============================================================

CREATE TABLE IF NOT EXISTS ordinances_provincialordinance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    ordinance_number VARCHAR(50) NOT NULL,
    description LONGTEXT NOT NULL,
    effective_date DATE NOT NULL,
    expiry_date DATE NULL,
    document_url VARCHAR(200) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_ordinance_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ordinances_provincialstrategy (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_strategy_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ordinances_provincialactionplan (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    strategy_id BIGINT NULL,
    title VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'planned',
    budget_allocated DECIMAL(14,2) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_actionplan_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_actionplan_strategy
        FOREIGN KEY (strategy_id) REFERENCES ordinances_provincialstrategy(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- PROGRAMS
-- ============================================================

CREATE TABLE IF NOT EXISTS programs_provincialwasteprogram (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    budget DECIMAL(14,2) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_wasteprogram_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS programs_awarenessprogram (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    waste_program_id BIGINT NULL,
    name VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    target_audience VARCHAR(200) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_awareness_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_awareness_program
        FOREIGN KEY (waste_program_id) REFERENCES programs_provincialwasteprogram(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS programs_collectionprogram (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    waste_program_id BIGINT NULL,
    name VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    collection_method VARCHAR(50) NOT NULL DEFAULT 'curbside',
    frequency VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_collection_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_collection_program
        FOREIGN KEY (waste_program_id) REFERENCES programs_provincialwasteprogram(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS programs_recyclingprogram (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    waste_program_id BIGINT NULL,
    name VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    recycling_type VARCHAR(50) NOT NULL DEFAULT 'mixed',
    start_date DATE NOT NULL,
    end_date DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_recycling_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_recycling_program
        FOREIGN KEY (waste_program_id) REFERENCES programs_provincialwasteprogram(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- WASTE CATEGORIES
-- ============================================================

CREATE TABLE IF NOT EXISTS waste_categories_wastecategory (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    description LONGTEXT NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS waste_categories_wastesubcategory (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(30) NOT NULL,
    description LONGTEXT NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    UNIQUE KEY uq_subcategory_code (category_id, code),
    CONSTRAINT fk_subcategory_category
        FOREIGN KEY (category_id) REFERENCES waste_categories_wastecategory(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- WASTE ACTIVITIES
-- ============================================================

CREATE TABLE IF NOT EXISTS waste_activities_wastecollection (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    sub_category_id BIGINT NULL,
    collection_program_id BIGINT NULL,
    gis_location_id BIGINT NULL,
    collection_date DATE NOT NULL,
    quantity_tons DECIMAL(12,3) NOT NULL,
    location_description VARCHAR(255) NOT NULL,
    notes LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_collection_prov
        FOREIGN KEY (province_id) REFERENCES geography_province(id) ON DELETE CASCADE,
    CONSTRAINT fk_collection_cat
        FOREIGN KEY (category_id) REFERENCES waste_categories_wastecategory(id) ON DELETE RESTRICT,
    CONSTRAINT fk_collection_subcat
        FOREIGN KEY (sub_category_id) REFERENCES waste_categories_wastesubcategory(id) ON DELETE SET NULL,
    CONSTRAINT fk_collection_prog
        FOREIGN KEY (collection_program_id) REFERENCES programs_collectionprogram(id) ON DELETE SET NULL,
    CONSTRAINT fk_collection_gis
        FOREIGN KEY (gis_location_id) REFERENCES geography_gislocation(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS waste_activities_wastedisposal (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    sub_category_id BIGINT NULL,
    gis_location_id BIGINT NULL,
    disposal_date DATE NOT NULL,
    quantity_tons DECIMAL(12,3) NOT NULL,
    disposal_method VARCHAR(50) NOT NULL DEFAULT 'landfill',
    notes LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_disposal_prov
        FOREIGN KEY (province_id) REFERENCES geography_province(id) ON DELETE CASCADE,
    CONSTRAINT fk_disposal_cat
        FOREIGN KEY (category_id) REFERENCES waste_categories_wastecategory(id) ON DELETE RESTRICT,
    CONSTRAINT fk_disposal_subcat
        FOREIGN KEY (sub_category_id) REFERENCES waste_categories_wastesubcategory(id) ON DELETE SET NULL,
    CONSTRAINT fk_disposal_gis
        FOREIGN KEY (gis_location_id) REFERENCES geography_gislocation(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS waste_activities_recyclingactivity (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    sub_category_id BIGINT NULL,
    recycling_program_id BIGINT NULL,
    activity_date DATE NOT NULL,
    quantity_tons DECIMAL(12,3) NOT NULL,
    material_recovered VARCHAR(200) NOT NULL,
    notes LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_recycling_prov
        FOREIGN KEY (province_id) REFERENCES geography_province(id) ON DELETE CASCADE,
    CONSTRAINT fk_recycling_cat
        FOREIGN KEY (category_id) REFERENCES waste_categories_wastecategory(id) ON DELETE RESTRICT,
    CONSTRAINT fk_recycling_subcat
        FOREIGN KEY (sub_category_id) REFERENCES waste_categories_wastesubcategory(id) ON DELETE SET NULL,
    CONSTRAINT fk_recycling_prog
        FOREIGN KEY (recycling_program_id) REFERENCES programs_recyclingprogram(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS waste_activities_wastecomposition (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    ward_id BIGINT NULL,
    analysis_date DATE NOT NULL,
    organic_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    plastic_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    paper_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    metal_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    glass_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    other_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    sample_size_kg DECIMAL(10,2) NULL,
    notes LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_composition_prov
        FOREIGN KEY (province_id) REFERENCES geography_province(id) ON DELETE CASCADE,
    CONSTRAINT fk_composition_cat
        FOREIGN KEY (category_id) REFERENCES waste_categories_wastecategory(id) ON DELETE RESTRICT,
    CONSTRAINT fk_composition_ward
        FOREIGN KEY (ward_id) REFERENCES geography_ward(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS waste_activities_awarenesseducation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    awareness_program_id BIGINT NULL,
    event_date DATE NOT NULL,
    topic VARCHAR(255) NOT NULL,
    participants_count INT UNSIGNED NOT NULL DEFAULT 0,
    venue VARCHAR(255) NOT NULL,
    facilitator VARCHAR(150) NOT NULL,
    notes LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_awareness_act_prov
        FOREIGN KEY (province_id) REFERENCES geography_province(id) ON DELETE CASCADE,
    CONSTRAINT fk_awareness_act_prog
        FOREIGN KEY (awareness_program_id) REFERENCES programs_awarenessprogram(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- REPORTS
-- ============================================================

CREATE TABLE IF NOT EXISTS reports_provincialreports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    report_type VARCHAR(50) NOT NULL DEFAULT 'annual',
    report_date DATE NOT NULL,
    period_start DATE NULL,
    period_end DATE NULL,
    summary LONGTEXT NOT NULL,
    file_url VARCHAR(200) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_provreport_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reports_nationalreports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    report_type VARCHAR(50) NOT NULL DEFAULT 'annual',
    report_date DATE NOT NULL,
    period_start DATE NULL,
    period_end DATE NULL,
    summary LONGTEXT NOT NULL,
    file_url VARCHAR(200) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reports_dashboardanalytics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    province_id BIGINT NULL,
    category_id BIGINT NULL,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(14,2) NOT NULL,
    unit VARCHAR(30) NOT NULL DEFAULT 'tons',
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    notes LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_dashboard_province
        FOREIGN KEY (province_id) REFERENCES geography_province(id) ON DELETE CASCADE,
    CONSTRAINT fk_dashboard_category
        FOREIGN KEY (category_id) REFERENCES waste_categories_wastecategory(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- AUDIT
-- ============================================================

CREATE TABLE IF NOT EXISTS audit_auditlog (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(20) NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    object_id VARCHAR(50) NOT NULL,
    object_repr VARCHAR(255) NOT NULL,
    ip_address VARCHAR(39) NULL,
    user_agent VARCHAR(500) NOT NULL,
    details JSON NOT NULL,
    timestamp DATETIME(6) NOT NULL,
    CONSTRAINT fk_audit_user
        FOREIGN KEY (user_id) REFERENCES auth_user(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- SEED: WASTE CATEGORIES
-- ============================================================

INSERT INTO waste_categories_wastecategory (name, code, description, is_active, created_at, updated_at) VALUES
('Solid Waste', 'SOLID', 'Municipal and industrial solid waste', 1, NOW(6), NOW(6)),
('Liquid Waste', 'LIQUID', 'Wastewater and liquid effluents', 1, NOW(6), NOW(6)),
('Healthcare Waste', 'HEALTH', 'Medical and clinical waste', 1, NOW(6), NOW(6)),
('E-Waste', 'EWASTE', 'Electronic and electrical waste', 1, NOW(6), NOW(6)),
('Hazardous Waste', 'HAZARD', 'Toxic and hazardous materials', 1, NOW(6), NOW(6))
ON DUPLICATE KEY UPDATE updated_at = NOW(6);

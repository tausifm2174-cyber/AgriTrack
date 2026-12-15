-- ==============================================================================
-- AgriTrack: Smart Farm Management System
-- Step 1 (Phase 4): Smart Crop Recommendation & Complete Crop Lifecycle Schema
-- Script: 11_create_crop_knowledge_and_schedule_tables.sql
-- Description: Creates reusable agronomic knowledge, variety, suitability,
--              growth stage, activity template, and generated crop schedule tables.
--              Maintains spring.jpa.hibernate.ddl-auto=none.
-- Compatible with: MySQL 8.0+
-- ==============================================================================

USE `agritrack_db`;

-- 1. Authoritative Agronomic Sources
CREATE TABLE IF NOT EXISTS `crop_recommendation_sources` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `organization` VARCHAR(150) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `source_url` VARCHAR(500) NOT NULL,
    `publication_date` DATE NULL,
    `region` VARCHAR(100) NOT NULL DEFAULT 'Karnataka & South India',
    `verification_status` VARCHAR(30) NOT NULL DEFAULT 'VERIFIED',
    `notes` TEXT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_crop_sources_org` (`organization`),
    INDEX `idx_crop_sources_status` (`verification_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Crop Knowledge Base (Separated from application logic)
CREATE TABLE IF NOT EXISTS `crop_knowledge` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `crop_name` VARCHAR(100) NOT NULL UNIQUE,
    `scientific_name` VARCHAR(150) NULL,
    `crop_category` VARCHAR(50) NOT NULL,
    `primary_source_id` BIGINT NOT NULL,
    `suitable_regions` VARCHAR(255) NOT NULL,
    `suitable_seasons` VARCHAR(150) NOT NULL,
    `reference_event_type` VARCHAR(20) NOT NULL COMMENT 'DAS or DAT - never mixed',
    `nursery_duration_days` INT NULL,
    `duration_min_days` INT NOT NULL,
    `duration_max_days` INT NOT NULL,
    `water_requirement_category` VARCHAR(30) NOT NULL COMMENT 'LOW, MEDIUM, HIGH',
    `water_requirement_mm_min` INT NULL,
    `water_requirement_mm_max` INT NULL,
    `compatible_irrigation_methods` VARCHAR(255) NOT NULL,
    `sowing_window_notes` TEXT NOT NULL,
    `harvest_indicators` TEXT NOT NULL,
    `post_harvest_guidance` TEXT NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_crop_knowledge_source`
        FOREIGN KEY (`primary_source_id`)
        REFERENCES `crop_recommendation_sources` (`id`),
    INDEX `idx_crop_knowledge_category` (`crop_category`),
    INDEX `idx_crop_knowledge_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Crop Varieties
CREATE TABLE IF NOT EXISTS `crop_varieties` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `crop_knowledge_id` BIGINT NOT NULL,
    `variety_name` VARCHAR(100) NOT NULL,
    `variety_type` VARCHAR(50) NOT NULL,
    `developed_by` VARCHAR(150) NULL,
    `duration_min_days` INT NOT NULL,
    `duration_max_days` INT NOT NULL,
    `yield_potential_t_per_ha` VARCHAR(50) NULL,
    `suitable_seasons` VARCHAR(150) NOT NULL,
    `disease_resistance` VARCHAR(255) NULL,
    `spacing_cm` VARCHAR(50) NULL,
    `seed_rate_per_ha` VARCHAR(80) NULL,
    `npk_recommendation_kg_per_ha` VARCHAR(80) NULL,
    `source_id` BIGINT NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_crop_varieties_knowledge`
        FOREIGN KEY (`crop_knowledge_id`)
        REFERENCES `crop_knowledge` (`id`)
        ON DELETE CASCADE,
    CONSTRAINT `fk_crop_varieties_source`
        FOREIGN KEY (`source_id`)
        REFERENCES `crop_recommendation_sources` (`id`),
    UNIQUE KEY `uk_crop_variety_name` (`crop_knowledge_id`, `variety_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Crop Soil & Climatic Suitability Criteria
CREATE TABLE IF NOT EXISTS `crop_suitability` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `crop_knowledge_id` BIGINT NOT NULL UNIQUE,
    `suitable_soil_types` VARCHAR(255) NOT NULL,
    `ph_min` DECIMAL(4,2) NOT NULL,
    `ph_optimal_min` DECIMAL(4,2) NOT NULL,
    `ph_optimal_max` DECIMAL(4,2) NOT NULL,
    `ph_max` DECIMAL(4,2) NOT NULL,
    `temp_min_c` DECIMAL(5,2) NULL,
    `temp_optimal_min_c` DECIMAL(5,2) NULL,
    `temp_optimal_max_c` DECIMAL(5,2) NULL,
    `temp_max_c` DECIMAL(5,2) NULL,
    `rainfall_min_mm` INT NULL,
    `rainfall_max_mm` INT NULL,
    `drainage_requirement` VARCHAR(100) NOT NULL,
    `nitrogen_low_threshold_kg_ha` DECIMAL(7,2) NULL,
    `nitrogen_high_threshold_kg_ha` DECIMAL(7,2) NULL,
    `phosphorus_low_threshold_kg_ha` DECIMAL(7,2) NULL,
    `phosphorus_high_threshold_kg_ha` DECIMAL(7,2) NULL,
    `potassium_low_threshold_kg_ha` DECIMAL(7,2) NULL,
    `potassium_high_threshold_kg_ha` DECIMAL(7,2) NULL,
    `limitations_notes` TEXT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_crop_suitability_knowledge`
        FOREIGN KEY (`crop_knowledge_id`)
        REFERENCES `crop_knowledge` (`id`)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Crop Growth Stages
CREATE TABLE IF NOT EXISTS `crop_growth_stages` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `crop_knowledge_id` BIGINT NOT NULL,
    `stage_order` INT NOT NULL,
    `stage_name` VARCHAR(100) NOT NULL,
    `reference_event` VARCHAR(20) NOT NULL COMMENT 'PRE_PLANTING, DAS, DAT',
    `start_day` INT NOT NULL,
    `end_day` INT NOT NULL,
    `description` TEXT NOT NULL,
    `irrigation_sensitivity` VARCHAR(30) NOT NULL DEFAULT 'MODERATE',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_crop_stages_knowledge`
        FOREIGN KEY (`crop_knowledge_id`)
        REFERENCES `crop_knowledge` (`id`)
        ON DELETE CASCADE,
    UNIQUE KEY `uk_crop_stage_order` (`crop_knowledge_id`, `stage_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Crop Activity Templates (Source-backed lifecycle activities)
CREATE TABLE IF NOT EXISTS `crop_activity_templates` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `crop_knowledge_id` BIGINT NOT NULL,
    `variety_id` BIGINT NULL,
    `growth_stage_id` BIGINT NOT NULL,
    `category` VARCHAR(40) NOT NULL COMMENT 'LAND_PREP, SEED_PLANTING, IRRIGATION, FERTILISER, CROP_PROTECTION, WEED_MANAGEMENT, GROWTH_MONITORING, HARVEST',
    `activity_type` VARCHAR(60) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NOT NULL,
    `reference_event` VARCHAR(20) NOT NULL COMMENT 'PRE_PLANTING, DAS, DAT',
    `day_offset_start` INT NOT NULL,
    `day_offset_end` INT NULL,
    `requirement_level` VARCHAR(30) NOT NULL DEFAULT 'MANDATORY' COMMENT 'MANDATORY, OPTIONAL, CONDITION_BASED',
    `recommended_material` VARCHAR(150) NULL,
    `recommended_quantity_per_ha` DECIMAL(10,2) NULL,
    `quantity_unit` VARCHAR(40) NULL,
    `application_method` VARCHAR(150) NULL,
    `nutrient_adjust_rule` VARCHAR(50) NOT NULL DEFAULT 'NONE',
    `target_pest_or_disease` VARCHAR(150) NULL,
    `condition_trigger` VARCHAR(255) NULL,
    `pre_harvest_interval_days` INT NULL,
    `safety_precautions` TEXT NULL,
    `completion_criteria` VARCHAR(255) NULL,
    `advisory_notes` TEXT NULL,
    `weather_rule_tag` VARCHAR(50) NOT NULL DEFAULT 'NONE',
    `source_id` BIGINT NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_crop_tpl_knowledge`
        FOREIGN KEY (`crop_knowledge_id`)
        REFERENCES `crop_knowledge` (`id`)
        ON DELETE CASCADE,
    CONSTRAINT `fk_crop_tpl_variety`
        FOREIGN KEY (`variety_id`)
        REFERENCES `crop_varieties` (`id`)
        ON DELETE SET NULL,
    CONSTRAINT `fk_crop_tpl_stage`
        FOREIGN KEY (`growth_stage_id`)
        REFERENCES `crop_growth_stages` (`id`)
        ON DELETE CASCADE,
    CONSTRAINT `fk_crop_tpl_source`
        FOREIGN KEY (`source_id`)
        REFERENCES `crop_recommendation_sources` (`id`),
    INDEX `idx_crop_tpl_knowledge_cat` (`crop_knowledge_id`, `category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Generated Farmer Crop Schedules (Linked to CropCycle)
CREATE TABLE IF NOT EXISTS `crop_schedules` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `crop_cycle_id` BIGINT NOT NULL UNIQUE,
    `crop_knowledge_id` BIGINT NOT NULL,
    `variety_id` BIGINT NULL,
    `planting_date` DATE NOT NULL,
    `reference_event_type` VARCHAR(20) NOT NULL COMMENT 'DAS or DAT',
    `field_area_acres` DECIMAL(10,2) NOT NULL,
    `irrigation_method` VARCHAR(50) NULL,
    `season` VARCHAR(30) NOT NULL,
    `expected_harvest_start` DATE NOT NULL,
    `expected_harvest_end` DATE NOT NULL,
    `soil_test_available` BOOLEAN NOT NULL DEFAULT FALSE,
    `status` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_crop_sched_cycle`
        FOREIGN KEY (`crop_cycle_id`)
        REFERENCES `crop_cycles` (`id`)
        ON DELETE CASCADE,
    CONSTRAINT `fk_crop_sched_knowledge`
        FOREIGN KEY (`crop_knowledge_id`)
        REFERENCES `crop_knowledge` (`id`),
    CONSTRAINT `fk_crop_sched_variety`
        FOREIGN KEY (`variety_id`)
        REFERENCES `crop_varieties` (`id`)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Individual Scheduled Tasks in a Farmer Crop Calendar
CREATE TABLE IF NOT EXISTS `crop_schedule_tasks` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `crop_schedule_id` BIGINT NOT NULL,
    `template_id` BIGINT NULL,
    `growth_stage_name` VARCHAR(100) NOT NULL,
    `category` VARCHAR(40) NOT NULL,
    `activity_type` VARCHAR(60) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NOT NULL,
    `reference_event` VARCHAR(20) NOT NULL,
    `day_offset` INT NOT NULL,
    `planned_date` DATE NOT NULL,
    `planned_end_date` DATE NULL,
    `requirement_level` VARCHAR(30) NOT NULL DEFAULT 'MANDATORY',
    `recommended_material` VARCHAR(150) NULL,
    `recommended_quantity` DECIMAL(10,2) NULL,
    `quantity_unit` VARCHAR(40) NULL,
    `application_method` VARCHAR(150) NULL,
    `target_pest_or_disease` VARCHAR(150) NULL,
    `condition_trigger` VARCHAR(255) NULL,
    `pre_harvest_interval_days` INT NULL,
    `safety_precautions` TEXT NULL,
    `advisory_notes` TEXT NULL,
    `weather_advisory_note` VARCHAR(255) NULL,
    `source_citation` VARCHAR(255) NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, COMPLETED, SKIPPED, POSTPONED',
    `actual_completion_date` DATE NULL,
    `farmer_observation` TEXT NULL,
    `linked_activity_id` BIGINT NULL,
    `linked_irrigation_id` BIGINT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_sched_task_schedule`
        FOREIGN KEY (`crop_schedule_id`)
        REFERENCES `crop_schedules` (`id`)
        ON DELETE CASCADE,
    CONSTRAINT `fk_sched_task_template`
        FOREIGN KEY (`template_id`)
        REFERENCES `crop_activity_templates` (`id`)
        ON DELETE SET NULL,
    CONSTRAINT `fk_sched_task_activity`
        FOREIGN KEY (`linked_activity_id`)
        REFERENCES `activities` (`id`)
        ON DELETE SET NULL,
    CONSTRAINT `fk_sched_task_irrigation`
        FOREIGN KEY (`linked_irrigation_id`)
        REFERENCES `irrigation_schedules` (`id`)
        ON DELETE SET NULL,
    INDEX `idx_sched_task_date_status` (`planned_date`, `status`),
    INDEX `idx_sched_task_schedule` (`crop_schedule_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

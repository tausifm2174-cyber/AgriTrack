USE `agritrack_db`;

START TRANSACTION;

-- 1. Align Demo User & Password Hash
-- User 99995: AgriTrack Test User (agritrack.test@example.com)
-- Set password to Tausif123 (hash: $2a$10$.NrldPBHgV1J5fzEt7XNX.Zr/czB0l2gD0S0lZwPhn3bkr3Am1MIe)
UPDATE users 
SET password_hash = '$2a$10$.NrldPBHgV1J5fzEt7XNX.Zr/czB0l2gD0S0lZwPhn3bkr3Am1MIe',
    full_name = 'AgriTrack Test User',
    phone = '+91 98765 43210',
    is_active = 1
WHERE id = 99995;

-- Also update user 99994 (Ramesh Kumar) with same password for safety
UPDATE users 
SET password_hash = '$2a$10$.NrldPBHgV1J5fzEt7XNX.Zr/czB0l2gD0S0lZwPhn3bkr3Am1MIe'
WHERE id = 99994;

-- 2. Align Farms (Maximum 2 Farms, both owned by Demo User 99995)
-- Farm 1: AgriTrack Demo Farm (id 99994)
UPDATE farms 
SET user_id = 99995,
    farm_name = 'AgriTrack Demo Farm',
    location = 'Bengaluru, Karnataka, India',
    total_area = 10.00,
    area_unit = 'Acres',
    description = 'Modern smart farm demonstrating precision agriculture, automated irrigation, and soil monitoring.',
    status = 'Active'
WHERE id = 99994;

-- Farm 2: Green Valley Farm (id 99992)
UPDATE farms 
SET user_id = 99995,
    farm_name = 'Green Valley Farm',
    location = 'Bengaluru, Karnataka',
    total_area = 5.00,
    area_unit = 'Acres',
    description = 'Organic farm holding focused on seasonal horticulture and sustainable crop rotation.',
    status = 'Active'
WHERE id = 99992;

-- 3. Fields (Total 3 clean fields: 2 on Farm 1, 1 on Farm 2)
-- Ensure Field 1: North Field (on Farm 99994)
UPDATE fields 
SET farm_id = 99994,
    field_name = 'North Field',
    area = 5.00,
    area_unit = 'Acres',
    soil_type = 'Alluvial Loam',
    irrigation_type = 'Drip Irrigation',
    status = 'Active',
    description = 'Precision drip-irrigated plot dedicated to seasonal cereal grain production.'
WHERE id = 1;

-- Field 2: East Field (on Farm 99994)
INSERT INTO fields (id, farm_id, field_name, area, area_unit, soil_type, irrigation_type, status, description)
VALUES (2, 99994, 'East Field', 5.00, 'Acres', 'Medium Black Soil', 'Sprinkler Irrigation', 'Active', 'Sprinkler-fitted cultivation parcel prepared for crop rotation.')
ON DUPLICATE KEY UPDATE 
    farm_id = 99994,
    field_name = 'East Field',
    area = 5.00,
    area_unit = 'Acres',
    soil_type = 'Medium Black Soil',
    irrigation_type = 'Sprinkler Irrigation',
    status = 'Active',
    description = 'Sprinkler-fitted cultivation parcel prepared for crop rotation.';

-- Field 3: Main Field (on Farm 99992 - Green Valley Farm)
INSERT INTO fields (id, farm_id, field_name, area, area_unit, soil_type, irrigation_type, status, description)
VALUES (3, 99992, 'Main Field', 5.00, 'Acres', 'Red Sandy Loam', 'Drip Irrigation', 'Active', 'Rich red soil parcel optimized for high-value horticultural crops.')
ON DUPLICATE KEY UPDATE 
    farm_id = 99992,
    field_name = 'Main Field',
    area = 5.00,
    area_unit = 'Acres',
    soil_type = 'Red Sandy Loam',
    irrigation_type = 'Drip Irrigation',
    status = 'Active',
    description = 'Rich red soil parcel optimized for high-value horticultural crops.';

-- 4. Soil Records (1 on Field 1, 1 on Field 3)
-- Soil 1 on Field 1 (North Field)
UPDATE soil_records 
SET field_id = 1,
    soil_type = 'Alluvial Loam',
    ph = 6.80,
    nitrogen = 180.00,
    phosphorus = 45.00,
    potassium = 210.00,
    organic_matter = 1.20,
    moisture = 24.50,
    recorded_at = '2026-10-10',
    notes = 'Soil condition is healthy. Balanced macronutrients suitable for Rabi wheat.'
WHERE id = 1;

-- Soil 2 on Field 3 (Main Field)
INSERT INTO soil_records (id, field_id, soil_type, ph, nitrogen, phosphorus, potassium, organic_matter, moisture, recorded_at, notes)
VALUES (2, 3, 'Red Sandy Loam', 6.50, 160.00, 50.00, 195.00, 0.95, 20.00, '2026-07-28', 'Pre-planting soil analysis before tomato seedling transplantation.')
ON DUPLICATE KEY UPDATE 
    field_id = 3,
    soil_type = 'Red Sandy Loam',
    ph = 6.50,
    nitrogen = 160.00,
    phosphorus = 50.00,
    potassium = 195.00,
    organic_matter = 0.95,
    moisture = 20.00,
    recorded_at = '2026-07-28',
    notes = 'Pre-planting soil analysis before tomato seedling transplantation.';

-- 5. Crop Cycles (1 Active Wheat, 1 Completed Tomato)
-- Crop 1: Wheat on Field 1 (North Field)
UPDATE crop_cycles 
SET field_id = 1,
    crop_name = 'Wheat',
    variety = 'Sonalika',
    season = 'Rabi',
    sowing_date = '2026-10-15',
    expected_harvest_date = '2027-03-25',
    actual_harvest_date = NULL,
    current_stage = 'Vegetative Growth',
    current_stage_step = 2,
    progress_percent = 35,
    status = 'Active',
    notes = 'Sown with certified seed. Good initial germination and uniform stand.'
WHERE id = 1;

-- Crop 2: Tomato on Field 3 (Main Field)
INSERT INTO crop_cycles (id, field_id, crop_name, variety, season, sowing_date, expected_harvest_date, actual_harvest_date, current_stage, current_stage_step, progress_percent, status, notes)
VALUES (2, 3, 'Tomato', 'Pusa Ruby', 'Kharif', '2026-08-01', '2026-11-10', '2026-11-12', 'Harvest Readiness', 5, 100, 'Completed', 'High-yield horticultural cycle; harvest completed and marketed.')
ON DUPLICATE KEY UPDATE 
    field_id = 3,
    crop_name = 'Tomato',
    variety = 'Pusa Ruby',
    season = 'Kharif',
    sowing_date = '2026-08-01',
    expected_harvest_date = '2026-11-10',
    actual_harvest_date = '2026-11-12',
    current_stage = 'Harvest Readiness',
    current_stage_step = 5,
    progress_percent = 100,
    status = 'Completed',
    notes = 'High-yield horticultural cycle; harvest completed and marketed.';

-- 6. Activities (3 realistic records)
DELETE FROM activities WHERE field_id IN (1, 2, 3);

INSERT INTO activities (id, field_id, crop_cycle_id, activity_type, title, status, priority, activity_date, activity_time, duration_hours, operator, quantity, quantity_unit, description, notes)
VALUES 
(1, 1, 1, 'Fertilizer Application', 'Basal Urea & DAP Application', 'Completed', 'Medium', '2026-10-25', '07:00 AM', 3.0, 'Field Operator', 50.0, 'kg', 'Basal fertilizer application across North Field.', 'Applied balanced basal dose alongside irrigation.'),
(2, 1, 1, 'Weeding', 'Inter-row Manual Weeding', 'Pending', 'High', '2026-11-25', '06:30 AM', 4.0, 'Field Team', NULL, NULL, 'Scheduled manual weed eradication before second irrigation.', 'Ensure root zone remains aerated and clean.'),
(3, 3, 2, 'Harvesting', 'Final Batch Picking', 'Completed', 'High', '2026-11-12', '06:00 AM', 5.0, 'Harvest Team', 4800.0, 'kg', 'Picked mature red tomatoes for APMC mandi consignment.', 'Graded and packed in 25kg crates.');

-- 7. Irrigation Schedules (2 realistic records)
DELETE FROM irrigation_schedules WHERE field_id IN (1, 2, 3);

INSERT INTO irrigation_schedules (id, field_id, crop_cycle_id, title, irrigation_method, status, priority, scheduled_date, scheduled_time, duration_minutes, water_volume_litres, soil_moisture, weather_condition, rainfall_expected, completed_at, notes)
VALUES 
(1, 1, 1, 'Crown Root Initiation (CRI) Drip Cycle', 'Drip Irrigation', 'Completed', 'High', '2026-11-05', '06:30 AM', 120, 25000.00, 26.0, 'Clear', 0.0, '2026-11-05 08:30:00', 'First critical irrigation post-germination.'),
(2, 1, 1, 'Tillering Stage Sprinkler Cycle', 'Sprinkler Irrigation', 'Scheduled', 'Medium', '2026-11-26', '07:00 AM', 90, 18000.00, 22.0, 'Partly Cloudy', 0.0, NULL, 'Planned maintenance of soil root zone moisture.');

-- 8. Harvests (1 harvest for completed Tomato crop)
DELETE FROM harvests WHERE crop_cycle_id IN (1, 2);

INSERT INTO harvests (id, crop_cycle_id, harvest_date, expected_yield_kg, harvested_quantity_kg, available_quantity_kg, sold_quantity_kg, quality_grade, quality_score, moisture_percent, status, storage_location, notes)
VALUES 
(1, 2, '2026-11-12', 5000.00, 4800.00, 800.00, 4000.00, 'Grade A', 92, 85.00, 'Completed', 'Farm Cold Storage Unit 1', 'First pick of ripe tomatoes. Excellent color uniformity and firm texture.');

-- 9. Sales (2 sales linked to Harvest 1)
DELETE FROM sales WHERE harvest_id = 1;

INSERT INTO sales (id, harvest_id, buyer_name, sale_date, quantity_kg, price_per_kg, price_per_quintal, total_amount, market, status, payment_status, paid_amount, balance_due, payment_method, invoice_number, reference_market_price_per_q, notes)
VALUES 
(1, 1, 'Bengaluru Fresh Veggie Traders', '2026-11-13', 2500.00, 32.00, 3200.00, 80000.00, 'Yeshwanthpur APMC', 'Completed', 'Paid', 80000.00, 0.00, 'Bank Transfer', 'INV-2026-TOM-001', 3150.00, 'Direct mandi dispatch with prompt full payment settlement.'),
(2, 1, 'GreenGrocer Mart Co-op', '2026-11-15', 1500.00, 30.00, 3000.00, 45000.00, 'K.R. Market Wholesale', 'Completed', 'Partially Paid', 30000.00, 15000.00, 'UPI', 'INV-2026-TOM-002', 2980.00, 'Second delivery consignment with Rs. 15,000 credit terms due in 7 days.');

-- 10. Expenses (3 realistic operational expenses)
DELETE FROM expenses WHERE farm_id IN (99994, 99992);

INSERT INTO expenses (id, farm_id, field_id, crop_cycle_id, category, description, amount, expense_date, vendor_name, payment_method, payment_status, receipt_number, notes)
VALUES 
(1, 99994, 1, 1, 'Seeds', 'Certified Sonalika Wheat Seeds (100 kg)', 4500.00, '2026-10-14', 'Karnataka State Seeds Corp', 'UPI', 'Paid', 'REC-SEED-101', 'Purchased treated foundation seed batch.'),
(2, 99994, 1, 1, 'Fertilizer', 'DAP & Urea Basal Nutrient Packs', 6200.00, '2026-10-24', 'IFFCO Agro Center', 'Debit Card', 'Paid', 'REC-FERT-204', 'Standard basal fertilizer application.'),
(3, 99992, 3, 2, 'Labor', 'Seasonal Harvesting and Crating Labor', 8500.00, '2026-11-12', 'Local Harvester Group', 'Cash', 'Paid', 'REC-LAB-305', 'Harvesting labor expenses for 5 tons of tomato picking.');

-- 11. Notifications (3 useful, realistic notifications for user 99995)
DELETE FROM notifications WHERE user_id = 99995;

INSERT INTO notifications (id, user_id, farm_id, field_id, crop_cycle_id, advisory_id, type, severity, title, message, related_route, action_label, is_read, read_at, dedup_key)
VALUES 
(1, 99995, 99994, 1, 1, NULL, 'CROP', 'INFO', 'Upcoming Activity: Inter-row Weeding', 'Manual weeding is scheduled for North Field (Wheat - Sonalika) on 2026-11-25.', '/activities', 'View Activities', 0, NULL, 'notif-act-2026-11-25'),
(2, 99995, 99992, 3, 2, NULL, 'SALES', 'SUCCESS', 'Sale Payment Received: Rs. 80,000', 'Payment of Rs. 80,000 confirmed from Bengaluru Fresh Veggie Traders for Tomato consignment.', '/sales', 'View Sales', 0, NULL, 'notif-sale-2026-11-13'),
(3, 99995, 99994, 1, NULL, NULL, 'ADVISORY', 'INFO', 'Soil Analysis Available', 'North Field soil parameters (pH 6.8, optimal macronutrients) updated.', '/soil', 'View Soil Health', 1, '2026-10-11 10:00:00', 'notif-soil-2026-10-10');

COMMIT;

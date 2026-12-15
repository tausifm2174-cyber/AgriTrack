-- ==============================================================================
-- AgriTrack: Smart Farm Management System
-- Step 1 (Phase 2 & 4): Authoritative Seed Data for Initial 3 Crops
-- Crops: Tomato, Ragi (Finger Millet), Groundnut
-- Sources: ICAR-IIHR Bengaluru, UAS Bengaluru, ICAR-IIMR, ICAR-DGR, TNAU Agritech
-- Compatible with: MySQL 8.0+
-- ==============================================================================

USE `agritrack_db`;

START TRANSACTION;

-- ==============================================================================
-- 1. Authoritative Recommendation Sources
-- ==============================================================================
INSERT INTO `crop_recommendation_sources`
(`id`, `organization`, `title`, `source_url`, `publication_date`, `region`, `verification_status`, `notes`)
VALUES
(1, 'ICAR-IIHR, Bengaluru', 'Tomato F1 Hybrid Arka Rakshak — Technical Bulletin', 'https://nhfqr.iihr.res.in/TOMATO-HYBRID-ARKA-RAKSHAK.pdf', NULL, 'Karnataka & South India', 'VERIFIED', 'ICAR-Indian Institute of Horticultural Research, Hessaraghatta, Bengaluru.'),
(2, 'TNAU Agritech Portal', 'Crop Production Guide — Horticultural Crops (Tomato)', 'https://agritech.tnau.ac.in/', NULL, 'South India', 'VERIFIED', 'Tamil Nadu Agricultural University Agritech Portal horticultural production guide.'),
(3, 'ICAR-IARI, New Delhi', 'Pusa Ruby Open-Pollinated Tomato Varietal Specification', 'http://ztmbpd.iari.res.in/technologies/varietieshybrids/vegetables/tomato/', NULL, 'Pan-India (including Karnataka Plains)', 'VERIFIED', 'ICAR-Indian Agricultural Research Institute ZTM&BPD varietal bulletin.'),
(4, 'ICAR-IIMR & UAS Bengaluru', 'Recommended Package of Practices — Finger Millet (Ragi - GPU 28)', 'https://www.millets.res.in/technologies/1-Recommended_Package_of_Practices-Finger_Millet.pdf', NULL, 'Karnataka (Eastern, Central & Southern Dry Zones)', 'VERIFIED', 'ICAR-Indian Institute of Millets Research & University of Agricultural Sciences, Bengaluru.'),
(5, 'TNAU Agritech Portal', 'Crop Production Guide — Finger Millet (Ragi) Cultivation', 'https://agritech.tnau.ac.in/', NULL, 'South India', 'VERIFIED', 'TNAU Agritech millet production, NPK, and critical irrigation guidelines.'),
(6, 'ICAR-DGR (Directorate of Groundnut Research) & UAS Bengaluru', 'Package of Practices for Groundnut (TMV 2 & Bunch Varieties)', 'https://icar-iigr.org.in/wp-content/uploads/2018/12/Package-of-Practices.pdf', '2018-12-01', 'Karnataka & South India', 'VERIFIED', 'ICAR Directorate of Groundnut Research & UAS Bengaluru oilseed production guide.')
ON DUPLICATE KEY UPDATE
`organization` = VALUES(`organization`),
`title` = VALUES(`title`),
`source_url` = VALUES(`source_url`),
`region` = VALUES(`region`),
`verification_status` = VALUES(`verification_status`),
`notes` = VALUES(`notes`);

-- ==============================================================================
-- 2. Crop Knowledge Base (3 Verified Crops)
-- ==============================================================================
INSERT INTO `crop_knowledge`
(`id`, `crop_name`, `scientific_name`, `crop_category`, `primary_source_id`, `suitable_regions`, `suitable_seasons`, `reference_event_type`, `nursery_duration_days`, `duration_min_days`, `duration_max_days`, `water_requirement_category`, `water_requirement_mm_min`, `water_requirement_mm_max`, `compatible_irrigation_methods`, `sowing_window_notes`, `harvest_indicators`, `post_harvest_guidance`, `is_active`)
VALUES
(1, 'Tomato', 'Solanum lycopersicum', 'Vegetable', 1, 'Bengaluru, Kolar, Chikkaballapur, Mysuru, Haveri, Belagavi, South India', 'Kharif, Rabi, Summer', 'DAT', 25, 115, 140, 'MEDIUM', NULL, NULL, 'Drip Irrigation,Furrow Irrigation',
 'Transplant 25-30 day old nursery seedlings. Kharif: June-July; Rabi: Oct-Nov; Summer: Jan-Feb.',
 'First picking begins 60-65 DAT (Pusa Ruby) to 70-75 DAT (hybrids). Harvest at breaker stage for distant transport or red-ripe stage for local market.',
 'Grade fruits by size and color, pack in ventilated plastic crates (20-25 kg), store in cool shaded area (12-15 C for breaker stage), and clear crop residue post-harvest.',
 TRUE),

(2, 'Ragi', 'Eleusine coracana', 'Millet', 4, 'Bengaluru, Tumakuru, Kolar, Hassan, Mandya, Mysuru, Chitradurga, Karnataka', 'Kharif, Rabi, Summer', 'DAS', 21, 105, 120, 'LOW', NULL, NULL, 'Rainfed,Sprinkler Irrigation,Furrow Irrigation',
 'Kharif rainfed line sowing: mid-June to July; Transplanted irrigated Ragi: nursery mid-June to mid-July, transplant 21-25 day old seedlings.',
 'Earheads turn brownish-yellow and grains become hard and dry (around 105-115 DAS for GPU 28).',
 'Harvest earheads separately or cut stalks at ground level, sun-dry to <12% grain moisture, thresh cleanly, and store in dry gunny bags.',
 TRUE),

(3, 'Groundnut', 'Arachis hypogaea', 'Oilseed', 6, 'Tumakuru, Chitradurga, Ballari, Raichur, Gadag, Dharwad, Kolar, Karnataka', 'Kharif, Rabi, Summer', 'DAS', NULL, 95, 120, 'MEDIUM', 450, 550, 'Rainfed,Sprinkler Irrigation,Drip Irrigation,Furrow Irrigation',
 'Kharif rainfed: June-July onset of monsoon; Rabi/Summer irrigated: November-January. Stop irrigation 10-15 days before harvest.',
 'Yellowing and shedding of lower leaves, inner shell turns dark brown/black with prominent reticulations, and kernels develop characteristic pink/red testa.',
 'Pull plants cleanly when soil has light moisture, strip pods, sun-dry pods thoroughly to 8-9% moisture to prevent aflatoxin contamination, and store in dry ventilated bags.',
 TRUE)
ON DUPLICATE KEY UPDATE
`scientific_name` = VALUES(`scientific_name`),
`crop_category` = VALUES(`crop_category`),
`primary_source_id` = VALUES(`primary_source_id`),
`suitable_seasons` = VALUES(`suitable_seasons`),
`reference_event_type` = VALUES(`reference_event_type`),
`duration_min_days` = VALUES(`duration_min_days`),
`duration_max_days` = VALUES(`duration_max_days`),
`harvest_indicators` = VALUES(`harvest_indicators`);

-- ==============================================================================
-- 3. Crop Varieties
-- ==============================================================================
INSERT INTO `crop_varieties`
(`id`, `crop_knowledge_id`, `variety_name`, `variety_type`, `developed_by`, `duration_min_days`, `duration_max_days`, `yield_potential_t_per_ha`, `suitable_seasons`, `disease_resistance`, `spacing_cm`, `seed_rate_per_ha`, `npk_recommendation_kg_per_ha`, `source_id`)
VALUES
(1, 1, 'Arka Rakshak', 'F1 Hybrid', 'ICAR-IIHR, Bengaluru', 135, 140, '75-80 t/ha', 'Kharif, Rabi, Summer', 'Triple resistance: ToLCV, Bacterial Wilt, Early Blight', '60 x 45 cm', '400 g/ha', '120:80:60', 1),
(2, 1, 'Pusa Ruby', 'Open-Pollinated', 'ICAR-IARI, New Delhi', 115, 120, '30-33 t/ha', 'Kharif, Rabi, Summer', 'Standard open-field adaptability', '60 x 45 cm', '400-500 g/ha', '75:100:50', 3),
(3, 2, 'GPU 28', 'Medium Duration', 'UAS Bengaluru', 110, 115, '3.5-4.0 t/ha (irrigated)', 'Kharif, Summer', 'Resistant to leaf and finger blast', '22.5 x 10 cm', '8-10 kg/ha (direct) / 5 kg/ha (nursery)', '50:40:25', 4),
(4, 2, 'CO 14', 'Medium Duration', 'TNAU', 110, 115, '3.0-3.5 t/ha', 'Kharif, Rabi', 'Tolerant to blast', '22.5 x 10 cm', '5 kg/ha (nursery)', '60:30:30', 5),
(5, 3, 'TMV 2', 'Spanish Bunch', 'TNAU / UAS Bengaluru', 100, 110, '1.5-2.0 t/ha (rainfed)', 'Kharif, Rabi, Summer', 'Susceptible to Late Leaf Spot (requires monitoring)', '30 x 10 cm (Kharif) / 25 x 10 cm (Rabi)', '100-125 kg kernels/ha', '20:40:50', 6),
(6, 3, 'CO 7', 'Spanish Bunch', 'TNAU', 90, 100, '2.0-2.5 t/ha', 'Kharif, Rabi, Summer', 'Moderately tolerant to rust and leaf spot', '30 x 10 cm', '100-125 kg kernels/ha', '25:50:75', 6)
ON DUPLICATE KEY UPDATE
`duration_min_days` = VALUES(`duration_min_days`),
`duration_max_days` = VALUES(`duration_max_days`),
`npk_recommendation_kg_per_ha` = VALUES(`npk_recommendation_kg_per_ha`);

-- ==============================================================================
-- 4. Crop Suitability Criteria
-- ==============================================================================
INSERT INTO `crop_suitability`
(`id`, `crop_knowledge_id`, `suitable_soil_types`, `ph_min`, `ph_optimal_min`, `ph_optimal_max`, `ph_max`, `temp_min_c`, `temp_optimal_min_c`, `temp_optimal_max_c`, `temp_max_c`, `rainfall_min_mm`, `rainfall_max_mm`, `drainage_requirement`, `nitrogen_low_threshold_kg_ha`, `nitrogen_high_threshold_kg_ha`, `phosphorus_low_threshold_kg_ha`, `phosphorus_high_threshold_kg_ha`, `potassium_low_threshold_kg_ha`, `potassium_high_threshold_kg_ha`, `limitations_notes`)
VALUES
(1, 1, 'Red Sandy Loam,Alluvial Loam,Loamy Soil,Clay Loam', 5.50, 6.00, 7.00, 7.50, 15.00, 21.00, 28.00, 35.00, 400, 1000, 'Good drainage (avoid waterlogging)', 280.00, 560.00, 11.00, 25.00, 120.00, 280.00, 'Highly sensitive to waterlogging, frost, and temperatures above 35 C (causes blossom drop).'),
(2, 2, 'Red Sandy Loam,Alluvial Loam,Loamy Soil,Medium Black Soil', 5.00, 5.50, 7.50, 8.20, 18.00, 24.00, 30.00, 38.00, 350, 900, 'Good to moderate drainage', 280.00, 560.00, 11.00, 25.00, 120.00, 280.00, 'Drought-hardy millet; avoid prolonged standing water during tillering.'),
(3, 3, 'Red Sandy Loam,Sandy Loam,Alluvial Loam,Medium Black Soil', 5.50, 6.00, 6.80, 7.50, 20.00, 25.00, 32.00, 36.00, 450, 800, 'Well-drained friable soil required for pegging', 280.00, 560.00, 11.00, 25.00, 120.00, 280.00, 'Heavy clay or crusted soils hinder peg penetration and pod harvesting.')
ON DUPLICATE KEY UPDATE
`suitable_soil_types` = VALUES(`suitable_soil_types`),
`ph_optimal_min` = VALUES(`ph_optimal_min`),
`ph_optimal_max` = VALUES(`ph_optimal_max`);

-- ==============================================================================
-- 5. Crop Growth Stages (Separate DAT for Tomato, DAS for Ragi & Groundnut)
-- ==============================================================================
INSERT INTO `crop_growth_stages`
(`id`, `crop_knowledge_id`, `stage_order`, `stage_name`, `reference_event`, `start_day`, `end_day`, `description`, `irrigation_sensitivity`)
VALUES
-- Tomato (DAT)
(1, 1, 1, 'Land & Nursery Preparation', 'PRE_PLANTING', -25, -1, 'Ploughing, FYM incorporation, ridge formation, and 25-day nursery seedling raising.', 'MODERATE'),
(2, 1, 2, 'Transplanting & Establishment', 'DAT', 0, 15, 'Transplanting 25-30 day seedlings on ridge sides, life irrigation on day 3, gap filling.', 'CRITICAL'),
(3, 1, 3, 'Vegetative Growth', 'DAT', 16, 35, 'Active stem and foliage growth, weeding, earthing up, and nitrogen top-dressing.', 'MODERATE'),
(4, 1, 4, 'Flowering & Fruit Set', 'DAT', 36, 59, 'Flower cluster emergence and fruit set; moisture stress causes flower drop.', 'CRITICAL'),
(5, 1, 5, 'Fruit Development & Harvesting', 'DAT', 60, 120, 'Fruit enlargement, ripening, multiple pickings from 60-65 DAT onwards.', 'CRITICAL'),

-- Ragi (DAS)
(6, 2, 1, 'Land Preparation & Seed Treatment', 'PRE_PLANTING', -15, -1, 'Fine tilth ploughing, FYM application, and Carbendazim/biofertiliser seed treatment.', 'LOW'),
(7, 2, 2, 'Sowing & Germination', 'DAS', 0, 14, 'Line sowing at 2-3 cm depth and seedling emergence.', 'MODERATE'),
(8, 2, 3, 'Tillering & Inter-cultivation', 'DAS', 15, 35, 'Active tillering, hand weeding, inter-cultivation, and top-dressing N.', 'CRITICAL'),
(9, 2, 4, 'Panicle Initiation & Flowering', 'DAS', 36, 65, 'Earhead emergence and flowering; blast disease monitoring and critical moisture.', 'CRITICAL'),
(10, 2, 5, 'Grain Filling & Harvest', 'DAS', 66, 115, 'Grain hardening, physiological maturity, and earhead harvesting.', 'MODERATE'),

-- Groundnut (DAS)
(11, 3, 1, 'Land Preparation & Seed Treatment', 'PRE_PLANTING', -15, -1, 'Ploughing to fine tilth, FYM incorporation, Carbendazim + Rhizobium/PSB seed treatment.', 'LOW'),
(12, 3, 2, 'Sowing & Emergence', 'DAS', 0, 15, 'Line sowing at 3-5 cm depth and crop establishment.', 'MODERATE'),
(13, 3, 3, 'Vegetative & Weeding', 'DAS', 16, 30, 'Vegetative branching, withholding excess water 20-25 DAS for synchronized flowering, weeding.', 'LOW'),
(14, 3, 4, 'Flowering, Pegging & Gypsum', 'DAS', 31, 60, 'Flowering, peg penetration, gypsum application, and earthing up.', 'CRITICAL'),
(15, 3, 5, 'Pod Development & Harvest', 'DAS', 61, 110, 'Pod filling, stopping irrigation 10-15 days pre-harvest, and pod pulling.', 'CRITICAL')
ON DUPLICATE KEY UPDATE
`stage_name` = VALUES(`stage_name`),
`start_day` = VALUES(`start_day`),
`end_day` = VALUES(`end_day`);

-- ==============================================================================
-- 6. Source-Backed Crop Activity Templates
--    NOTE: Recommended quantities are stored in per-hectare units;
--    backend converts accurately to field acres (1 ha = 2.47105 acres).
--    Chemical sprays are strictly CONDITION_BASED (IPM scouting first).
-- ==============================================================================
INSERT INTO `crop_activity_templates`
(`id`, `crop_knowledge_id`, `variety_id`, `growth_stage_id`, `category`, `activity_type`, `title`, `description`, `reference_event`, `day_offset_start`, `day_offset_end`, `requirement_level`, `recommended_material`, `recommended_quantity_per_ha`, `quantity_unit`, `application_method`, `nutrient_adjust_rule`, `target_pest_or_disease`, `condition_trigger`, `pre_harvest_interval_days`, `safety_precautions`, `completion_criteria`, `advisory_notes`, `weather_rule_tag`, `source_id`)
VALUES
-- --- TOMATO (DAT) ---
(1, 1, NULL, 1, 'LAND_PREP', 'Field Preparation', 'Ploughing & FYM Incorporation', 'Plough field to fine tilth and incorporate well-decomposed Farmyard Manure (FYM).', 'PRE_PLANTING', -7, -2, 'MANDATORY', 'Well-decomposed FYM', 25.00, 't/ha', 'Soil incorporation before ridge formation', 'NONE', NULL, NULL, NULL, NULL, 'FYM uniformly mixed and 60 cm ridges/furrows formed', 'Source: TNAU Agritech Portal.', 'NONE', 2),
(2, 1, NULL, 1, 'SEED_PLANTING', 'Nursery Raising', 'Raise Tomato Nursery Seedlings', 'Sow treated seeds in raised nursery beds or pro-trays 25 days prior to transplanting.', 'PRE_PLANTING', -25, -25, 'MANDATORY', 'Certified Tomato Seed', 0.40, 'kg/ha', 'Raised nursery bed / pro-trays', 'NONE', NULL, NULL, NULL, NULL, 'Healthy 25-day seedlings ready for transplanting', '400 g/ha seed rate per ICAR-IIHR / TNAU.', 'NONE', 1),
(3, 1, NULL, 2, 'SEED_PLANTING', 'Transplanting', 'Transplant Seedlings on Ridge Sides', 'Transplant 25-30 day old healthy seedlings at 60 x 45 cm spacing.', 'DAT', 0, 0, 'MANDATORY', 'Tomato Seedlings (25-30 days old)', NULL, 'Data unavailable', 'Transplant on side of 60 cm ridges', 'NONE', NULL, NULL, NULL, NULL, 'Seedlings transplanted firmly at 60 x 45 cm', 'Irrigate lightly immediately after planting.', 'NONE', 2),
(4, 1, NULL, 2, 'FERTILISER', 'Basal Fertiliser', 'Basal NPK Application (Half N, Full P & K)', 'Apply basal Nitrogen (50%), full Phosphorus, and full Potassium at transplanting (adjusted for soil test).', 'DAT', 0, 0, 'MANDATORY', 'Basal NPK (50% N, 100% P2O5, 100% K2O)', 187.50, 'kg/ha', 'Band placement along ridge before planting', 'BASAL_FERTILISER', NULL, NULL, NULL, 'Avoid direct root contact with concentrated fertiliser granules.', 'Basal nutrients incorporated uniformly', 'Based on 75:100:50 kg/ha OP variety baseline (37.5 N + 100 P2O5 + 50 K2O). Confirm exact dose via soil test.', 'NONE', 2),
(5, 1, NULL, 2, 'IRRIGATION', 'Life Irrigation', 'Life Irrigation for Root Establishment', 'Provide light life irrigation on the 3rd day after transplanting unless rainfall > 25 mm occurred.', 'DAT', 3, 3, 'MANDATORY', 'Irrigation Water', NULL, 'Data unavailable', 'Drip or light furrow irrigation', 'NONE', NULL, NULL, NULL, NULL, 'Root zone uniformly moist without standing water', 'Postpone if heavy rain (>25 mm) or soil moisture is already adequate.', 'IRRIGATION_CHECK', 2),
(6, 1, NULL, 3, 'WEED_MANAGEMENT', 'Manual Weeding', 'First Hand Weeding & Earthing Up', 'Remove early-stage weeds and earth up soil around plant base.', 'DAT', 25, 30, 'MANDATORY', 'Manual labour / hand hoe', NULL, 'Data unavailable', 'Inter-row manual weeding', 'NONE', NULL, NULL, NULL, NULL, 'Plot free of weeds and ridges reshaped', 'Keep field weed-free in initial 45 DAT.', 'NONE', 2),
(7, 1, NULL, 3, 'FERTILISER', 'Top Dressing', 'First Nitrogen Top Dressing (25% N)', 'Apply first split top-dressing of Nitrogen around 30 DAT.', 'DAT', 30, 30, 'MANDATORY', 'Nitrogen (Urea / fertigation N)', 18.75, 'kg/ha', 'Side-dressing or drip fertigation', 'REDUCE_IF_HIGH_N', NULL, NULL, NULL, 'Do not apply if soil test shows high Nitrogen.', 'Nitrogen applied and watered in', '25% N split of 75 kg/ha OP baseline (adjusted up for hybrids if soil test indicates).', 'NONE', 2),
(8, 1, NULL, 3, 'CROP_PROTECTION', 'Pest & Disease Scouting', 'Inspect Foliage for Early Blight & Whitefly/ToLCV', 'Scout lower leaves for Early Blight concentric spots and check leaf undersides for whiteflies.', 'DAT', 32, 35, 'MANDATORY', 'Yellow sticky traps (IPM monitoring)', NULL, 'Data unavailable', 'Visual field scouting across 10 random plants/acre', 'NONE', 'Early Blight / Whitefly (ToLCV vector)', 'Mandatory scouting before any spray decision', NULL, NULL, 'Scouting observation logged', 'High humidity (>85%) increases fungal blight risk. Arka Rakshak carries resistance to ToLCV & Early Blight.', 'FUNGAL_WATCH', 1),
(9, 1, NULL, 4, 'IRRIGATION', 'Flowering Irrigation', 'Critical Flowering & Fruit Set Irrigation', 'Maintain consistent root-zone moisture during flowering to prevent blossom drop.', 'DAT', 40, 45, 'MANDATORY', 'Irrigation Water', NULL, 'Data unavailable', 'Drip or furrow irrigation', 'NONE', NULL, NULL, NULL, NULL, 'No moisture stress symptoms observed', 'Check soil moisture and weather forecast before irrigating.', 'IRRIGATION_CHECK', 2),
(10, 1, NULL, 4, 'FERTILISER', 'Top Dressing', 'Second Nitrogen Top Dressing (25% N)', 'Apply final split top-dressing of Nitrogen at 45 DAT.', 'DAT', 45, 45, 'MANDATORY', 'Nitrogen (Urea / fertigation N)', 18.75, 'kg/ha', 'Side-dressing or drip fertigation', 'REDUCE_IF_HIGH_N', NULL, NULL, NULL, 'Skip or reduce if soil N is high.', 'Final N split completed', 'Source: TNAU Agritech Portal.', 'NONE', 2),
(11, 1, NULL, 4, 'CROP_PROTECTION', 'IPM Spray Check', 'Conditional Fruit Borer / Blight Protection', 'ONLY if pest/disease threshold is observed during scouting, apply recommended IPM/approved protection.', 'DAT', 50, 55, 'CONDITION_BASED', 'Condition-based approved IPM input (consult local KVK for exact dose)', NULL, 'Data unavailable', 'Foliar spray during calm weather (wind < 20 km/h)', 'NONE', 'Fruit Borer / Late Blight', 'Apply ONLY when pest/disease symptoms exceed economic threshold; skip if clean.', NULL, 'Do not spray when wind > 20 km/h or before rain; observe label Pre-Harvest Interval.', 'Pest status verified and action documented', 'Postpone foliar spray if wind speed > 20 km/h.', 'SPRAY_CHECK', 1),
(12, 1, NULL, 5, 'HARVEST', 'Harvest Readiness & Picking', 'Tomato Harvesting Window (Multiple Pickings)', 'Begin harvest at breaker to red-ripe stage (60-65 DAT for Pusa Ruby, 70-75 DAT for hybrids).', 'DAT', 65, 115, 'MANDATORY', 'Ventilated harvest crates', NULL, 'Data unavailable', 'Manual picking at 4-5 day intervals', 'NONE', NULL, NULL, NULL, 'Observe Pre-Harvest Interval if any crop protection spray was used.', 'Harvested lots graded and weighed', 'Harvest window varies by variety (115-140 days total crop duration).', 'NONE', 1),

-- --- RAGI / FINGER MILLET (DAS) ---
(13, 2, NULL, 6, 'LAND_PREP', 'Land Preparation', 'Summer Ploughing & FYM Application', 'Plough to fine tilth and incorporate FYM ~15-30 days before sowing.', 'PRE_PLANTING', -15, -7, 'MANDATORY', 'Well-decomposed FYM / Compost', 7.50, 't/ha', 'Broadcast and incorporate into soil', 'NONE', NULL, NULL, NULL, NULL, 'Soil friable and FYM evenly mixed', 'UAS Bengaluru recommends 5-10 t/ha FYM.', 'NONE', 4),
(14, 2, NULL, 6, 'SEED_PLANTING', 'Seed Treatment', 'Seed Treatment Against Blast & Biofertiliser Inoculation', 'Treat seeds with Carbendazim @ 2 g/kg seed 24 hours before sowing, followed by Azospirillum/PSB.', 'PRE_PLANTING', -1, -1, 'MANDATORY', 'Carbendazim + Azospirillum/PSB', 2.00, 'g/kg seed', 'Dry seed dressing / biofertiliser slurry', 'NONE', 'Seed-borne Blast', NULL, NULL, 'Use gloves when handling treated seed.', 'Seeds uniformly coated and shade-dried', 'Source: UAS Bengaluru / ICAR-IIMR.', 'NONE', 4),
(15, 2, NULL, 7, 'SEED_PLANTING', 'Line Sowing', 'Direct Line Sowing of Ragi', 'Sow treated seeds in lines at 22.5-30 cm row spacing and 2-3 cm shallow depth.', 'DAS', 0, 0, 'MANDATORY', 'Ragi Seed (e.g., GPU 28)', 9.00, 'kg/ha', 'Seed drill / line sowing at 2-3 cm depth', 'NONE', NULL, NULL, NULL, NULL, 'Uniform line sowing at 2-3 cm depth', 'UAS Bengaluru recommends 8-10 kg/ha for direct line sowing.', 'NONE', 4),
(16, 2, NULL, 7, 'FERTILISER', 'Basal Fertiliser', 'Basal NPK Application (50% N, Full P & K)', 'Apply half Nitrogen (25 kg/ha), full Phosphorus (40 kg/ha), and full Potassium (25 kg/ha) at sowing.', 'DAS', 0, 0, 'MANDATORY', 'Basal NPK (25 N + 40 P2O5 + 25 K2O)', 90.00, 'kg/ha', 'Basal placement in furrows', 'BASAL_FERTILISER', NULL, NULL, NULL, 'Adjust based on field soil test report.', 'Basal dose applied at sowing', 'UAS Bengaluru rainfed Ragi baseline: 50:40:25 kg NPK/ha.', 'NONE', 4),
(17, 2, NULL, 8, 'WEED_MANAGEMENT', 'Weeding & Inter-cultivation', 'Inter-cultivation & First Hand Weeding', 'Carry out inter-cultivation and hand weeding to keep field weed-free in first 30-40 days.', 'DAS', 20, 25, 'MANDATORY', 'Inter-cultivator / hand weeding', NULL, 'Data unavailable', 'Inter-row cultivation', 'NONE', NULL, NULL, NULL, NULL, 'Inter-rows loosened and weeds removed', 'Source: ICAR-IIMR / UAS Bengaluru.', 'NONE', 4),
(18, 2, NULL, 8, 'FERTILISER', 'Top Dressing', 'Nitrogen Top Dressing at Tillering (50% N)', 'Top-dress remaining 25 kg/ha Nitrogen after weeding when soil has moisture.', 'DAS', 25, 30, 'MANDATORY', 'Nitrogen (Urea)', 25.00, 'kg/ha', 'Top dressing near root zone', 'REDUCE_IF_HIGH_N', NULL, NULL, NULL, 'Ensure adequate soil moisture before top-dressing.', 'Top-dressing completed', 'Remaining 50% N of 50:40:25 kg/ha UAS Bengaluru recommendation.', 'NONE', 4),
(19, 2, NULL, 9, 'IRRIGATION', 'Critical Stage Irrigation', 'Protective Irrigation at Panicle Initiation', 'Provide protective irrigation at panicle initiation if dry spell occurs.', 'DAS', 45, 50, 'CONDITION_BASED', 'Irrigation Water', NULL, 'Data unavailable', 'Light furrow or sprinkler irrigation', 'NONE', NULL, 'Apply if rainfall is insufficient during dry spell', NULL, NULL, 'Moisture stress prevented during earhead initiation', 'Skip if sufficient rainfall received; suspend if rain > 25 mm.', 'IRRIGATION_CHECK', 4),
(20, 2, NULL, 9, 'CROP_PROTECTION', 'Disease Scouting', 'Finger & Neck Blast Monitoring', 'Inspect leaves and emerging earheads for spindle-shaped blast lesions.', 'DAS', 50, 55, 'MANDATORY', 'Visual crop inspection', NULL, 'Data unavailable', 'Field scouting across plots', 'NONE', 'Leaf & Finger Blast', 'Scout especially when humidity > 85%', NULL, 'Only spray Carbendazim (0.05%) if severe blast appears above threshold and wind < 20 km/h.', 'Blast incidence checked and recorded', 'GPU 28 has strong field tolerance to blast.', 'FUNGAL_WATCH', 4),
(21, 2, NULL, 10, 'IRRIGATION', 'Critical Stage Irrigation', 'Protective Irrigation at Grain Filling', 'Provide protective irrigation at grain filling if prolonged dry spell occurs.', 'DAS', 70, 75, 'CONDITION_BASED', 'Irrigation Water', NULL, 'Data unavailable', 'Light irrigation', 'NONE', NULL, 'Apply only if soil is dry during grain filling', NULL, NULL, 'Adequate moisture during grain filling', 'Source: TNAU Agritech / UAS Bengaluru.', 'IRRIGATION_CHECK', 5),
(22, 2, NULL, 10, 'HARVEST', 'Harvesting', 'Ragi Earhead Harvesting', 'Harvest when earheads turn brownish-yellow and grains are hard (105-115 DAS).', 'DAS', 105, 115, 'MANDATORY', 'Sickle / harvesting tools', NULL, 'Data unavailable', 'Cut earheads or stalks close to ground', 'NONE', NULL, NULL, NULL, NULL, 'Dry earheads, thresh, and dry grain below 12% moisture', 'Source: UAS Bengaluru.', 'NONE', 4),

-- --- GROUNDNUT (DAS) ---
(23, 3, NULL, 11, 'LAND_PREP', 'Land Preparation', 'Fine Tilth Ploughing & FYM Incorporation', 'Plough to fine tilth and incorporate well-decomposed FYM before sowing.', 'PRE_PLANTING', -15, -5, 'MANDATORY', 'Well-decomposed FYM', 10.00, 't/ha', 'Soil incorporation during land preparation', 'NONE', NULL, NULL, NULL, NULL, 'Loose friable seedbed prepared for peg penetration', 'Source: ICAR-DGR / UAS Bengaluru.', 'NONE', 6),
(24, 3, NULL, 11, 'SEED_PLANTING', 'Seed Treatment', 'Fungicide & Rhizobium/PSB Seed Treatment', 'Treat kernels with Carbendazim (2 g/kg), then inoculate with Rhizobium & PSB (25 g/kg).', 'PRE_PLANTING', -1, -1, 'MANDATORY', 'Carbendazim + Rhizobium + PSB', 2.00, 'g/kg seed', 'Seed dressing before sowing', 'NONE', 'Collar rot / seedling blight', NULL, NULL, 'Treat with fungicide first, allow to dry, then coat biofertiliser.', 'Kernels treated and shade-dried', 'Source: ICAR-DGR / TNAU.', 'NONE', 6),
(25, 3, NULL, 12, 'SEED_PLANTING', 'Line Sowing', 'Groundnut Kernel Sowing', 'Sow treated kernels at 30 x 10 cm spacing (3-5 cm depth).', 'DAS', 0, 0, 'MANDATORY', 'Groundnut Kernels (e.g., TMV 2 / CO 7)', 110.00, 'kg/ha', 'Line sowing / seed drill at 3-5 cm depth', 'NONE', NULL, NULL, NULL, NULL, 'Uniform germination and plant stand', 'ICAR-DGR / UAS Bengaluru recommends 100-125 kg/ha kernels.', 'NONE', 6),
(26, 3, NULL, 12, 'FERTILISER', 'Basal Fertiliser', 'Basal NPK Application (via SSP for Sulfur)', 'Apply basal 20:40:50 kg N:P2O5:K2O per ha (Phosphorus via Single Super Phosphate).', 'DAS', 0, 0, 'MANDATORY', 'Basal NPK (20 N + 40 P2O5 via SSP + 50 K2O)', 110.00, 'kg/ha', 'Basal placement at sowing', 'BASAL_FERTILISER', NULL, NULL, NULL, 'Use SSP to supply sulfur; verify with soil test.', 'Basal nutrients applied', 'Source: ICAR-DGR / UAS Bengaluru.', 'NONE', 6),
(27, 3, NULL, 13, 'WEED_MANAGEMENT', 'Weeding & Inter-cultivation', 'Hand Weeding & Inter-cultivation', 'Perform inter-cultivation and hand weeding before pegging begins.', 'DAS', 25, 30, 'MANDATORY', 'Manual weeding / blade harrow', NULL, 'Data unavailable', 'Shallow inter-cultivation', 'NONE', NULL, NULL, NULL, 'Do not disturb soil deeply once pegging starts (40+ DAS).', 'Field weed-free before pegging', 'Source: ICAR-DGR.', 'NONE', 6),
(28, 3, NULL, 14, 'FERTILISER', 'Gypsum & Earthing Up', 'Gypsum Application & Earthing Up at Pegging', 'Apply Gypsum @ 500 kg/ha (UASB) along plant rows and earth up lightly for peg penetration.', 'DAS', 35, 40, 'MANDATORY', 'Gypsum (Calcium Sulfate)', 500.00, 'kg/ha', 'Band application + light earthing up', 'NONE', NULL, NULL, NULL, NULL, 'Gypsum incorporated and soil loosened around pegs', 'Essential Calcium & Sulfur prevent hollow pods ("pops").', 'NONE', 6),
(29, 3, NULL, 14, 'IRRIGATION', 'Critical Stage Irrigation', 'Flowering & Pegging Moisture Check', 'Ensure adequate moisture during flowering and peg penetration (critical phase).', 'DAS', 35, 45, 'MANDATORY', 'Irrigation Water', NULL, 'Data unavailable', 'Sprinkler or drip irrigation', 'NONE', NULL, NULL, NULL, NULL, 'Soil moist for peg entry without crusting', 'Check rainfall/moisture first; postpone if rain > 25 mm.', 'IRRIGATION_CHECK', 6),
(30, 3, NULL, 14, 'CROP_PROTECTION', 'Disease Scouting', 'Late Leaf Spot (LLS) & Rust Monitoring', 'Scout lower leaves for dark brown spots (LLS) and orange pustules (rust), especially on TMV 2.', 'DAS', 45, 50, 'MANDATORY', 'Visual crop scouting', NULL, 'Data unavailable', 'Random inspection across field', 'NONE', 'Late Leaf Spot / Rust', 'Apply fungicide ONLY if disease severity crosses threshold', NULL, 'Avoid spraying if wind > 20 km/h.', 'Disease incidence logged', 'High humidity (>85%) triggers rapid spread of leaf spot.', 'FUNGAL_WATCH', 6),
(31, 3, NULL, 15, 'IRRIGATION', 'Pre-Harvest Water Stop', 'Withhold Irrigation Before Harvest', 'Stop irrigation 10-15 days before expected harvest to ease pod pulling.', 'DAS', 90, 95, 'MANDATORY', 'Irrigation Control', NULL, 'Data unavailable', 'Cease irrigation', 'NONE', NULL, NULL, NULL, NULL, 'Soil drying gradually for clean pod harvest', 'Source: TNAU / ICAR-DGR.', 'NONE', 6),
(32, 3, NULL, 15, 'HARVEST', 'Harvesting', 'Groundnut Pod Harvesting & Drying', 'Pull plants when inner shells turn dark brown (100-110 DAS for TMV 2) and sun-dry pods to 8-9% moisture.', 'DAS', 100, 110, 'MANDATORY', 'Manual / digger', NULL, 'Data unavailable', 'Pull plants, strip pods, sun-dry to 8-9% moisture', 'NONE', NULL, NULL, NULL, NULL, 'Pods dried to <9% moisture to prevent aflatoxin', 'Source: ICAR-DGR / UAS Bengaluru.', 'NONE', 6)
ON DUPLICATE KEY UPDATE
`title` = VALUES(`title`),
`recommended_quantity_per_ha` = VALUES(`recommended_quantity_per_ha`),
`quantity_unit` = VALUES(`quantity_unit`);

COMMIT;

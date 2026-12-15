package com.agritrack.service;

import com.agritrack.dto.CropActivityTemplateRequest;
import com.agritrack.dto.CropKnowledgeResponse;
import com.agritrack.dto.CropRecommendationRequest;
import com.agritrack.dto.CropRecommendationResponse;
import com.agritrack.entity.*;
import com.agritrack.exception.ResourceNotFoundException;
import com.agritrack.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Source-backed Smart Crop Recommendation Engine and Agronomic Knowledge Service.
 * Evaluates soil type, pH, NPK, drainage, season, water/irrigation, and farm weather
 * transparently without fabricating missing data.
 */
@Service
public class CropRecommendationService {

    private final CropKnowledgeRepository cropKnowledgeRepository;
    private final CropVarietyRepository cropVarietyRepository;
    private final CropSuitabilityRepository cropSuitabilityRepository;
    private final CropGrowthStageRepository cropGrowthStageRepository;
    private final CropActivityTemplateRepository cropActivityTemplateRepository;
    private final CropRecommendationSourceRepository sourceRepository;
    private final FieldRepository fieldRepository;
    private final SoilRecordRepository soilRecordRepository;
    private final WeatherSnapshotRepository weatherSnapshotRepository;
    private final UserRepository userRepository;

    public CropRecommendationService(
            CropKnowledgeRepository cropKnowledgeRepository,
            CropVarietyRepository cropVarietyRepository,
            CropSuitabilityRepository cropSuitabilityRepository,
            CropGrowthStageRepository cropGrowthStageRepository,
            CropActivityTemplateRepository cropActivityTemplateRepository,
            CropRecommendationSourceRepository sourceRepository,
            FieldRepository fieldRepository,
            SoilRecordRepository soilRecordRepository,
            WeatherSnapshotRepository weatherSnapshotRepository,
            UserRepository userRepository) {
        this.cropKnowledgeRepository = cropKnowledgeRepository;
        this.cropVarietyRepository = cropVarietyRepository;
        this.cropSuitabilityRepository = cropSuitabilityRepository;
        this.cropGrowthStageRepository = cropGrowthStageRepository;
        this.cropActivityTemplateRepository = cropActivityTemplateRepository;
        this.sourceRepository = sourceRepository;
        this.fieldRepository = fieldRepository;
        this.soilRecordRepository = soilRecordRepository;
        this.weatherSnapshotRepository = weatherSnapshotRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CropRecommendationResponse> evaluateRecommendations(CropRecommendationRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Field field = fieldRepository.findByIdAndFarmUserId(request.getFieldId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Field not found with id: " + request.getFieldId()));

        List<SoilRecord> soilRecords = soilRecordRepository.findAllByFieldIdAndFieldFarmUserId(field.getId(), user.getId());
        SoilRecord latestSoil = soilRecords.stream()
                .max(Comparator.comparing(s -> s.getRecordedAt() != null ? s.getRecordedAt() : java.time.LocalDate.MIN))
                .orElse(null);

        WeatherSnapshot latestWeather = weatherSnapshotRepository
                .findFirstByFarmIdAndFarmUserIdOrderByObservedAtDesc(field.getFarm().getId(), user.getId())
                .orElse(null);

        String effectiveSoilType = firstNonBlank(request.getSoilTypeOverride(),
                latestSoil != null ? latestSoil.getSoilType() : null,
                field.getSoilType());
        BigDecimal effectivePh = request.getPhOverride() != null ? request.getPhOverride()
                : (latestSoil != null ? latestSoil.getPh() : null);
        BigDecimal effectiveN = request.getNitrogenOverride() != null ? request.getNitrogenOverride()
                : (latestSoil != null ? latestSoil.getNitrogen() : null);
        BigDecimal effectiveP = request.getPhosphorusOverride() != null ? request.getPhosphorusOverride()
                : (latestSoil != null ? latestSoil.getPhosphorus() : null);
        BigDecimal effectiveK = request.getPotassiumOverride() != null ? request.getPotassiumOverride()
                : (latestSoil != null ? latestSoil.getPotassium() : null);
        String effectiveIrrigation = firstNonBlank(request.getIrrigationMethod(), field.getIrrigationType());
        String effectiveSeason = firstNonBlank(request.getSeason(), deriveSeasonFromDate(request.getExpectedPlantingDate()));
        String drainage = extractDrainage(latestSoil);

        List<CropKnowledge> activeCrops = cropKnowledgeRepository.findByIsActiveTrueOrderByCropNameAsc();
        List<CropRecommendationResponse> results = new ArrayList<>();

        for (CropKnowledge crop : activeCrops) {
            if (request.getPreferredCategory() != null && !request.getPreferredCategory().isBlank()
                    && !"ALL".equalsIgnoreCase(request.getPreferredCategory())
                    && !crop.getCropCategory().equalsIgnoreCase(request.getPreferredCategory().trim())) {
                continue;
            }
            CropSuitability suit = cropSuitabilityRepository.findByCropKnowledgeId(crop.getId()).orElse(null);
            List<CropVariety> varieties = cropVarietyRepository.findByCropKnowledgeIdOrderByVarietyNameAsc(crop.getId());
            results.add(scoreCrop(crop, suit, varieties, effectiveSoilType, effectivePh, effectiveN, effectiveP, effectiveK,
                    drainage, effectiveSeason, effectiveIrrigation, request.getIrrigationAvailable(), latestWeather));
        }

        results.sort(Comparator.comparingInt(CropRecommendationResponse::getSuitabilityScore).reversed()
                .thenComparing(CropRecommendationResponse::getCropName));
        return results;
    }

    private CropRecommendationResponse scoreCrop(
            CropKnowledge crop,
            CropSuitability suit,
            List<CropVariety> varieties,
            String soilType,
            BigDecimal ph,
            BigDecimal nitrogen,
            BigDecimal phosphorus,
            BigDecimal potassium,
            String drainage,
            String season,
            String irrigationMethod,
            Boolean irrigationAvailable,
            WeatherSnapshot weather) {

        int score = 0;
        List<String> missing = new ArrayList<>();
        Map<String, String> evaluated = new LinkedHashMap<>();
        List<String> reasonsFor = new ArrayList<>();
        List<String> warnings = new ArrayList<>();

        // 1. Soil Type (20 pts)
        if (soilType == null || soilType.isBlank() || "Unknown".equalsIgnoreCase(soilType)) {
            score += 8;
            missing.add("Soil Type");
            evaluated.put("Soil Type", "Missing");
            warnings.add("Soil type is not recorded; suitability confidence is reduced.");
        } else if (suit != null) {
            List<String> allowed = splitCsv(suit.getSuitableSoilTypes());
            boolean exact = allowed.stream().anyMatch(s -> s.equalsIgnoreCase(soilType.trim()));
            boolean familyMatch = !exact && allowed.stream().anyMatch(s -> sharesTextureFamily(s, soilType));
            evaluated.put("Soil Type", soilType);
            if (exact) {
                score += 20;
                reasonsFor.add("Soil type (" + soilType + ") matches verified suitability profile.");
            } else if (familyMatch) {
                score += 13;
                reasonsFor.add("Soil type (" + soilType + ") is moderately compatible with " + crop.getCropName() + ".");
            } else {
                score += 4;
                warnings.add("Recorded soil (" + soilType + ") differs from preferred soils (" + suit.getSuitableSoilTypes() + ").");
            }
        }

        // 2. Soil pH (20 pts)
        if (ph == null) {
            score += 8;
            missing.add("Soil pH");
            evaluated.put("Soil pH", "Missing");
        } else if (suit != null) {
            evaluated.put("Soil pH", ph.toPlainString());
            if (ph.compareTo(suit.getPhOptimalMin()) >= 0 && ph.compareTo(suit.getPhOptimalMax()) <= 0) {
                score += 20;
                reasonsFor.add("Soil pH (" + ph + ") is within the optimal range (" + suit.getPhOptimalMin() + "–" + suit.getPhOptimalMax() + ").");
            } else if (ph.compareTo(suit.getPhMin()) >= 0 && ph.compareTo(suit.getPhMax()) <= 0) {
                score += 12;
                reasonsFor.add("Soil pH (" + ph + ") is within tolerable bounds (" + suit.getPhMin() + "–" + suit.getPhMax() + "), though outside optimal.");
            } else {
                score += 3;
                warnings.add("Soil pH (" + ph + ") is outside recommended bounds (" + suit.getPhMin() + "–" + suit.getPhMax() + "); soil amendment may be needed.");
            }
        }

        // 3. NPK Soil-Test Status (15 pts: 5 pts each)
        score += evaluateNutrient("Nitrogen (N)", nitrogen,
                suit != null ? suit.getNitrogenLowThresholdKgHa() : null,
                suit != null ? suit.getNitrogenHighThresholdKgHa() : null,
                missing, evaluated, reasonsFor, warnings);
        score += evaluateNutrient("Phosphorus (P)", phosphorus,
                suit != null ? suit.getPhosphorusLowThresholdKgHa() : null,
                suit != null ? suit.getPhosphorusHighThresholdKgHa() : null,
                missing, evaluated, reasonsFor, warnings);
        score += evaluateNutrient("Potassium (K)", potassium,
                suit != null ? suit.getPotassiumLowThresholdKgHa() : null,
                suit != null ? suit.getPotassiumHighThresholdKgHa() : null,
                missing, evaluated, reasonsFor, warnings);

        // 4. Drainage (10 pts)
        if (drainage == null || drainage.isBlank() || "Unknown".equalsIgnoreCase(drainage)) {
            score += 4;
            missing.add("Drainage");
            evaluated.put("Drainage", "Missing");
        } else {
            evaluated.put("Drainage", drainage);
            String dLower = drainage.toLowerCase();
            if (dLower.contains("good")) {
                score += 10;
                reasonsFor.add("Good field drainage supports healthy root development.");
            } else if (dLower.contains("moderate")) {
                score += 7;
            } else {
                score += 2;
                warnings.add("Poor field drainage poses waterlogging risk for " + crop.getCropName() + ".");
            }
        }

        // 5. Season (15 pts)
        if (season == null || season.isBlank()) {
            score += 7;
            missing.add("Season");
            evaluated.put("Season", "Not specified");
        } else {
            evaluated.put("Season", season);
            List<String> seasons = splitCsv(crop.getSuitableSeasons());
            boolean seasonMatch = seasons.stream().anyMatch(s -> s.equalsIgnoreCase(season.trim()));
            if (seasonMatch) {
                score += 15;
                reasonsFor.add("Suitable for " + season + " season subject to local sowing window.");
            } else {
                score += 3;
                warnings.add("Selected season (" + season + ") is outside primary recommended seasons (" + crop.getSuitableSeasons() + ").");
            }
        }

        // 6. Water & Irrigation Compatibility (10 pts)
        boolean isRainfedOnly = (irrigationAvailable != null && !irrigationAvailable)
                || (irrigationMethod != null && irrigationMethod.toLowerCase().contains("rainfed"));
        if (irrigationMethod == null || irrigationMethod.isBlank()) {
            score += 5;
            missing.add("Irrigation Method");
            evaluated.put("Irrigation", "Not specified");
        } else {
            evaluated.put("Irrigation", irrigationMethod);
            List<String> compatibleMethods = splitCsv(crop.getCompatibleIrrigationMethods());
            boolean methodCompatible = compatibleMethods.stream().anyMatch(m ->
                    m.equalsIgnoreCase(irrigationMethod.trim())
                            || irrigationMethod.toLowerCase().contains(m.toLowerCase().split(" ")[0]));
            if (methodCompatible) {
                score += 10;
                reasonsFor.add(irrigationMethod + " is compatible with " + crop.getCropName() + " cultivation.");
            } else if (isRainfedOnly && "LOW".equalsIgnoreCase(crop.getWaterRequirementCategory())) {
                score += 9;
                reasonsFor.add("Low water requirement crop suitable for rainfed cultivation.");
            } else if (isRainfedOnly) {
                score += 3;
                warnings.add(crop.getCropName() + " has " + crop.getWaterRequirementCategory() + " water needs; supplemental irrigation is advised.");
            } else {
                score += 6;
            }
        }

        // 7. Weather / Temperature (10 pts)
        if (weather == null || weather.getTemperature() == null) {
            score += 5;
            missing.add("Local Weather Snapshot");
            evaluated.put("Temperature", "Unavailable");
        } else if (suit != null && suit.getTempMinC() != null && suit.getTempMaxC() != null) {
            BigDecimal temp = weather.getTemperature();
            evaluated.put("Temperature", temp + " °C");
            if (suit.getTempOptimalMinC() != null && suit.getTempOptimalMaxC() != null
                    && temp.compareTo(suit.getTempOptimalMinC()) >= 0 && temp.compareTo(suit.getTempOptimalMaxC()) <= 0) {
                score += 10;
                reasonsFor.add("Current farm temperature (" + temp + " °C) is within optimal range.");
            } else if (temp.compareTo(suit.getTempMinC()) >= 0 && temp.compareTo(suit.getTempMaxC()) <= 0) {
                score += 6;
            } else {
                score += 2;
                warnings.add("Current farm temperature (" + temp + " °C) is outside optimal thermal tolerance ("
                        + suit.getTempMinC() + "–" + suit.getTempMaxC() + " °C).");
            }
        }

        score = Math.min(100, Math.max(0, score));

        int missingSoilCount = (int) missing.stream()
                .filter(m -> m.startsWith("Soil") || m.startsWith("Nitrogen") || m.startsWith("Phosphorus") || m.startsWith("Potassium") || m.equals("Drainage"))
                .count();
        boolean soilTestRecommended = missingSoilCount >= 2;
        String confidenceLevel = missingSoilCount >= 3 ? "LOW" : (missingSoilCount >= 1 ? "MODERATE" : "HIGH");
        if (soilTestRecommended) {
            warnings.add("Soil test data is incomplete (" + missingSoilCount + " soil parameters missing). Conduct a laboratory soil test for higher accuracy.");
        }

        String suitabilityLabel = score >= 75 ? "HIGH" : (score >= 55 ? "MODERATE" : (score >= 35 ? "LOW" : "UNSUITABLE"));

        CropRecommendationResponse resp = new CropRecommendationResponse();
        resp.setCropKnowledgeId(crop.getId());
        resp.setCropName(crop.getCropName());
        resp.setScientificName(crop.getScientificName());
        resp.setCropCategory(crop.getCropCategory());
        resp.setSuitabilityScore(score);
        resp.setSuitabilityLabel(suitabilityLabel);
        resp.setConfidenceLevel(confidenceLevel);
        resp.setSoilTestRecommended(soilTestRecommended);
        resp.setMissingParameters(missing);
        resp.setSoilFactorsEvaluated(evaluated);
        resp.setReasonsFor(reasonsFor);
        resp.setReasonsAgainstOrWarnings(warnings);
        resp.setSuitableSeasons(crop.getSuitableSeasons());
        resp.setReferenceEventType(crop.getReferenceEventType());
        resp.setDurationMinDays(crop.getDurationMinDays());
        resp.setDurationMaxDays(crop.getDurationMaxDays());
        resp.setWaterRequirementCategory(crop.getWaterRequirementCategory());
        resp.setSowingWindowNotes(crop.getSowingWindowNotes());
        resp.setLimitationsNotes(suit != null ? suit.getLimitationsNotes() : null);
        resp.setRecommendedVarieties(varieties.stream().map(this::toVarietySummary).collect(Collectors.toList()));
        resp.setSources(collectSources(crop, varieties));
        return resp;
    }

    private int evaluateNutrient(String label, BigDecimal val, BigDecimal low, BigDecimal high,
                                 List<String> missing, Map<String, String> evaluated,
                                 List<String> reasonsFor, List<String> warnings) {
        if (val == null) {
            missing.add(label);
            evaluated.put(label, "Missing");
            return 2; // Never silently award full points for missing soil test
        }
        evaluated.put(label, val.toPlainString() + " kg/ha");
        if (low != null && val.compareTo(low) < 0) {
            warnings.add(label + " (" + val + " kg/ha) is below low threshold (" + low + " kg/ha); basal supplementation advised.");
            return 3;
        }
        if (high != null && val.compareTo(high) > 0) {
            reasonsFor.add(label + " (" + val + " kg/ha) is high; avoid excess application.");
            return 4;
        }
        reasonsFor.add(label + " (" + val + " kg/ha) is in balanced range.");
        return 5;
    }

    @Transactional(readOnly = true)
    public List<CropKnowledgeResponse> getAllCropKnowledge() {
        return cropKnowledgeRepository.findByIsActiveTrueOrderByCropNameAsc()
                .stream()
                .map(this::toCropKnowledgeResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CropKnowledgeResponse getCropKnowledgeById(Long id) {
        CropKnowledge crop = cropKnowledgeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Crop knowledge not found with id: " + id));
        return toCropKnowledgeResponse(crop);
    }

    @Transactional
    public CropKnowledgeResponse.ActivityTemplateDto createActivityTemplate(CropActivityTemplateRequest req) {
        CropKnowledge crop = cropKnowledgeRepository.findById(req.getCropKnowledgeId())
                .orElseThrow(() -> new ResourceNotFoundException("Crop knowledge not found with id: " + req.getCropKnowledgeId()));
        CropGrowthStage stage = cropGrowthStageRepository.findById(req.getGrowthStageId())
                .orElseThrow(() -> new ResourceNotFoundException("Growth stage not found with id: " + req.getGrowthStageId()));
        CropRecommendationSource source = sourceRepository.findById(req.getSourceId())
                .orElseThrow(() -> new ResourceNotFoundException("Source not found with id: " + req.getSourceId()));
        CropVariety variety = req.getVarietyId() != null
                ? cropVarietyRepository.findById(req.getVarietyId()).orElse(null)
                : null;

        CropActivityTemplate tpl = new CropActivityTemplate();
        tpl.setCropKnowledge(crop);
        tpl.setGrowthStage(stage);
        tpl.setVariety(variety);
        tpl.setSource(source);
        tpl.setCategory(req.getCategory().trim().toUpperCase());
        tpl.setActivityType(req.getActivityType().trim());
        tpl.setTitle(req.getTitle().trim());
        tpl.setDescription(req.getDescription().trim());
        tpl.setReferenceEvent(req.getReferenceEvent().trim().toUpperCase());
        tpl.setDayOffsetStart(req.getDayOffsetStart());
        tpl.setDayOffsetEnd(req.getDayOffsetEnd());
        tpl.setRequirementLevel(req.getRequirementLevel() != null ? req.getRequirementLevel().trim().toUpperCase() : "MANDATORY");
        tpl.setRecommendedMaterial(req.getRecommendedMaterial());
        tpl.setRecommendedQuantityPerHa(req.getRecommendedQuantityPerHa());
        tpl.setQuantityUnit(req.getQuantityUnit());
        tpl.setApplicationMethod(req.getApplicationMethod());
        tpl.setNutrientAdjustRule(req.getNutrientAdjustRule() != null ? req.getNutrientAdjustRule() : "NONE");
        tpl.setTargetPestOrDisease(req.getTargetPestOrDisease());
        tpl.setConditionTrigger(req.getConditionTrigger());
        tpl.setPreHarvestIntervalDays(req.getPreHarvestIntervalDays());
        tpl.setSafetyPrecautions(req.getSafetyPrecautions());
        tpl.setAdvisoryNotes(req.getAdvisoryNotes());
        tpl.setWeatherRuleTag(req.getWeatherRuleTag() != null ? req.getWeatherRuleTag() : "NONE");

        CropActivityTemplate saved = cropActivityTemplateRepository.save(tpl);
        return toTemplateDto(saved);
    }

    private CropKnowledgeResponse toCropKnowledgeResponse(CropKnowledge crop) {
        List<CropVariety> varieties = cropVarietyRepository.findByCropKnowledgeIdOrderByVarietyNameAsc(crop.getId());
        List<CropGrowthStage> stages = cropGrowthStageRepository.findByCropKnowledgeIdOrderByStageOrderAsc(crop.getId());
        List<CropActivityTemplate> templates = cropActivityTemplateRepository.findByCropKnowledgeIdOrderByDayOffsetStartAsc(crop.getId());

        CropKnowledgeResponse resp = new CropKnowledgeResponse();
        resp.setId(crop.getId());
        resp.setCropName(crop.getCropName());
        resp.setScientificName(crop.getScientificName());
        resp.setCropCategory(crop.getCropCategory());
        resp.setSuitableRegions(crop.getSuitableRegions());
        resp.setSuitableSeasons(crop.getSuitableSeasons());
        resp.setReferenceEventType(crop.getReferenceEventType());
        resp.setNurseryDurationDays(crop.getNurseryDurationDays());
        resp.setDurationMinDays(crop.getDurationMinDays());
        resp.setDurationMaxDays(crop.getDurationMaxDays());
        resp.setWaterRequirementCategory(crop.getWaterRequirementCategory());
        resp.setCompatibleIrrigationMethods(crop.getCompatibleIrrigationMethods());
        resp.setSowingWindowNotes(crop.getSowingWindowNotes());
        resp.setHarvestIndicators(crop.getHarvestIndicators());
        resp.setPostHarvestGuidance(crop.getPostHarvestGuidance());
        resp.setPrimarySource(toSourceSummary(crop.getPrimarySource()));
        resp.setVarieties(varieties.stream().map(this::toVarietySummary).collect(Collectors.toList()));
        resp.setGrowthStages(stages.stream().map(this::toStageDto).collect(Collectors.toList()));
        resp.setActivityTemplates(templates.stream().map(this::toTemplateDto).collect(Collectors.toList()));
        return resp;
    }

    private CropRecommendationResponse.VarietySummary toVarietySummary(CropVariety v) {
        CropRecommendationResponse.VarietySummary dto = new CropRecommendationResponse.VarietySummary();
        dto.setId(v.getId());
        dto.setVarietyName(v.getVarietyName());
        dto.setVarietyType(v.getVarietyType());
        dto.setDevelopedBy(v.getDevelopedBy());
        dto.setDurationMinDays(v.getDurationMinDays());
        dto.setDurationMaxDays(v.getDurationMaxDays());
        dto.setYieldPotentialTPerHa(v.getYieldPotentialTPerHa());
        dto.setDiseaseResistance(v.getDiseaseResistance());
        dto.setNpkRecommendationKgPerHa(v.getNpkRecommendationKgPerHa());
        return dto;
    }

    private CropRecommendationResponse.SourceSummary toSourceSummary(CropRecommendationSource s) {
        CropRecommendationResponse.SourceSummary dto = new CropRecommendationResponse.SourceSummary();
        dto.setId(s.getId());
        dto.setOrganization(s.getOrganization());
        dto.setTitle(s.getTitle());
        dto.setSourceUrl(s.getSourceUrl());
        dto.setPublicationDate(s.getPublicationDate());
        dto.setRegion(s.getRegion());
        dto.setVerificationStatus(s.getVerificationStatus());
        return dto;
    }

    private List<CropRecommendationResponse.SourceSummary> collectSources(CropKnowledge crop, List<CropVariety> varieties) {
        Map<Long, CropRecommendationSource> map = new LinkedHashMap<>();
        if (crop.getPrimarySource() != null) map.put(crop.getPrimarySource().getId(), crop.getPrimarySource());
        for (CropVariety v : varieties) {
            if (v.getSource() != null) map.put(v.getSource().getId(), v.getSource());
        }
        return map.values().stream().map(this::toSourceSummary).collect(Collectors.toList());
    }

    private CropKnowledgeResponse.GrowthStageDto toStageDto(CropGrowthStage s) {
        CropKnowledgeResponse.GrowthStageDto dto = new CropKnowledgeResponse.GrowthStageDto();
        dto.setId(s.getId());
        dto.setStageOrder(s.getStageOrder());
        dto.setStageName(s.getStageName());
        dto.setReferenceEvent(s.getReferenceEvent());
        dto.setStartDay(s.getStartDay());
        dto.setEndDay(s.getEndDay());
        dto.setDescription(s.getDescription());
        dto.setIrrigationSensitivity(s.getIrrigationSensitivity());
        return dto;
    }

    private CropKnowledgeResponse.ActivityTemplateDto toTemplateDto(CropActivityTemplate t) {
        CropKnowledgeResponse.ActivityTemplateDto dto = new CropKnowledgeResponse.ActivityTemplateDto();
        dto.setId(t.getId());
        dto.setCategory(t.getCategory());
        dto.setActivityType(t.getActivityType());
        dto.setTitle(t.getTitle());
        dto.setDescription(t.getDescription());
        dto.setReferenceEvent(t.getReferenceEvent());
        dto.setDayOffsetStart(t.getDayOffsetStart());
        dto.setDayOffsetEnd(t.getDayOffsetEnd());
        dto.setRequirementLevel(t.getRequirementLevel());
        dto.setRecommendedMaterial(t.getRecommendedMaterial());
        dto.setRecommendedQuantityPerHa(t.getRecommendedQuantityPerHa());
        dto.setQuantityUnit(t.getQuantityUnit());
        dto.setApplicationMethod(t.getApplicationMethod());
        dto.setTargetPestOrDisease(t.getTargetPestOrDisease());
        dto.setConditionTrigger(t.getConditionTrigger());
        dto.setPreHarvestIntervalDays(t.getPreHarvestIntervalDays());
        dto.setSafetyPrecautions(t.getSafetyPrecautions());
        dto.setAdvisoryNotes(t.getAdvisoryNotes());
        dto.setSourceCitation(t.getSource().getOrganization() + " — " + t.getSource().getTitle());
        return dto;
    }

    private String extractDrainage(SoilRecord soil) {
        if (soil == null || soil.getNotes() == null) return null;
        String notes = soil.getNotes();
        int idx = notes.indexOf("[Drainage:");
        if (idx >= 0) {
            int end = notes.indexOf(']', idx);
            if (end > idx) {
                return notes.substring(idx + 10, end).trim();
            }
        }
        return null;
    }

    private List<String> splitCsv(String csv) {
        if (csv == null || csv.isBlank()) return List.of();
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    private boolean sharesTextureFamily(String a, String b) {
        String al = a.toLowerCase();
        String bl = b.toLowerCase();
        return (al.contains("loam") && bl.contains("loam"))
                || (al.contains("black") && bl.contains("black"))
                || (al.contains("red") && bl.contains("red"))
                || (al.contains("sandy") && bl.contains("sandy"));
    }

    private String deriveSeasonFromDate(java.time.LocalDate date) {
        if (date == null) return null;
        int m = date.getMonthValue();
        if (m >= 6 && m <= 10) return "Kharif";
        if (m >= 11 || m <= 2) return "Rabi";
        return "Summer";
    }

    private String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.trim();
        }
        return null;
    }
}

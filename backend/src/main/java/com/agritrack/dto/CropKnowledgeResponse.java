package com.agritrack.dto;

import java.math.BigDecimal;
import java.util.List;

public class CropKnowledgeResponse {

    private Long id;
    private String cropName;
    private String scientificName;
    private String cropCategory;
    private String suitableRegions;
    private String suitableSeasons;
    private String referenceEventType;
    private Integer nurseryDurationDays;
    private Integer durationMinDays;
    private Integer durationMaxDays;
    private String waterRequirementCategory;
    private String compatibleIrrigationMethods;
    private String sowingWindowNotes;
    private String harvestIndicators;
    private String postHarvestGuidance;
    private CropRecommendationResponse.SourceSummary primarySource;
    private List<CropRecommendationResponse.VarietySummary> varieties;
    private List<GrowthStageDto> growthStages;
    private List<ActivityTemplateDto> activityTemplates;

    public static class GrowthStageDto {
        private Long id;
        private Integer stageOrder;
        private String stageName;
        private String referenceEvent;
        private Integer startDay;
        private Integer endDay;
        private String description;
        private String irrigationSensitivity;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Integer getStageOrder() { return stageOrder; }
        public void setStageOrder(Integer stageOrder) { this.stageOrder = stageOrder; }
        public String getStageName() { return stageName; }
        public void setStageName(String stageName) { this.stageName = stageName; }
        public String getReferenceEvent() { return referenceEvent; }
        public void setReferenceEvent(String referenceEvent) { this.referenceEvent = referenceEvent; }
        public Integer getStartDay() { return startDay; }
        public void setStartDay(Integer startDay) { this.startDay = startDay; }
        public Integer getEndDay() { return endDay; }
        public void setEndDay(Integer endDay) { this.endDay = endDay; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getIrrigationSensitivity() { return irrigationSensitivity; }
        public void setIrrigationSensitivity(String irrigationSensitivity) { this.irrigationSensitivity = irrigationSensitivity; }
    }

    public static class ActivityTemplateDto {
        private Long id;
        private String category;
        private String activityType;
        private String title;
        private String description;
        private String referenceEvent;
        private Integer dayOffsetStart;
        private Integer dayOffsetEnd;
        private String requirementLevel;
        private String recommendedMaterial;
        private BigDecimal recommendedQuantityPerHa;
        private String quantityUnit;
        private String applicationMethod;
        private String targetPestOrDisease;
        private String conditionTrigger;
        private Integer preHarvestIntervalDays;
        private String safetyPrecautions;
        private String advisoryNotes;
        private String sourceCitation;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getActivityType() { return activityType; }
        public void setActivityType(String activityType) { this.activityType = activityType; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getReferenceEvent() { return referenceEvent; }
        public void setReferenceEvent(String referenceEvent) { this.referenceEvent = referenceEvent; }
        public Integer getDayOffsetStart() { return dayOffsetStart; }
        public void setDayOffsetStart(Integer dayOffsetStart) { this.dayOffsetStart = dayOffsetStart; }
        public Integer getDayOffsetEnd() { return dayOffsetEnd; }
        public void setDayOffsetEnd(Integer dayOffsetEnd) { this.dayOffsetEnd = dayOffsetEnd; }
        public String getRequirementLevel() { return requirementLevel; }
        public void setRequirementLevel(String requirementLevel) { this.requirementLevel = requirementLevel; }
        public String getRecommendedMaterial() { return recommendedMaterial; }
        public void setRecommendedMaterial(String recommendedMaterial) { this.recommendedMaterial = recommendedMaterial; }
        public BigDecimal getRecommendedQuantityPerHa() { return recommendedQuantityPerHa; }
        public void setRecommendedQuantityPerHa(BigDecimal recommendedQuantityPerHa) { this.recommendedQuantityPerHa = recommendedQuantityPerHa; }
        public String getQuantityUnit() { return quantityUnit; }
        public void setQuantityUnit(String quantityUnit) { this.quantityUnit = quantityUnit; }
        public String getApplicationMethod() { return applicationMethod; }
        public void setApplicationMethod(String applicationMethod) { this.applicationMethod = applicationMethod; }
        public String getTargetPestOrDisease() { return targetPestOrDisease; }
        public void setTargetPestOrDisease(String targetPestOrDisease) { this.targetPestOrDisease = targetPestOrDisease; }
        public String getConditionTrigger() { return conditionTrigger; }
        public void setConditionTrigger(String conditionTrigger) { this.conditionTrigger = conditionTrigger; }
        public Integer getPreHarvestIntervalDays() { return preHarvestIntervalDays; }
        public void setPreHarvestIntervalDays(Integer preHarvestIntervalDays) { this.preHarvestIntervalDays = preHarvestIntervalDays; }
        public String getSafetyPrecautions() { return safetyPrecautions; }
        public void setSafetyPrecautions(String safetyPrecautions) { this.safetyPrecautions = safetyPrecautions; }
        public String getAdvisoryNotes() { return advisoryNotes; }
        public void setAdvisoryNotes(String advisoryNotes) { this.advisoryNotes = advisoryNotes; }
        public String getSourceCitation() { return sourceCitation; }
        public void setSourceCitation(String sourceCitation) { this.sourceCitation = sourceCitation; }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public String getScientificName() { return scientificName; }
    public void setScientificName(String scientificName) { this.scientificName = scientificName; }
    public String getCropCategory() { return cropCategory; }
    public void setCropCategory(String cropCategory) { this.cropCategory = cropCategory; }
    public String getSuitableRegions() { return suitableRegions; }
    public void setSuitableRegions(String suitableRegions) { this.suitableRegions = suitableRegions; }
    public String getSuitableSeasons() { return suitableSeasons; }
    public void setSuitableSeasons(String suitableSeasons) { this.suitableSeasons = suitableSeasons; }
    public String getReferenceEventType() { return referenceEventType; }
    public void setReferenceEventType(String referenceEventType) { this.referenceEventType = referenceEventType; }
    public Integer getNurseryDurationDays() { return nurseryDurationDays; }
    public void setNurseryDurationDays(Integer nurseryDurationDays) { this.nurseryDurationDays = nurseryDurationDays; }
    public Integer getDurationMinDays() { return durationMinDays; }
    public void setDurationMinDays(Integer durationMinDays) { this.durationMinDays = durationMinDays; }
    public Integer getDurationMaxDays() { return durationMaxDays; }
    public void setDurationMaxDays(Integer durationMaxDays) { this.durationMaxDays = durationMaxDays; }
    public String getWaterRequirementCategory() { return waterRequirementCategory; }
    public void setWaterRequirementCategory(String waterRequirementCategory) { this.waterRequirementCategory = waterRequirementCategory; }
    public String getCompatibleIrrigationMethods() { return compatibleIrrigationMethods; }
    public void setCompatibleIrrigationMethods(String compatibleIrrigationMethods) { this.compatibleIrrigationMethods = compatibleIrrigationMethods; }
    public String getSowingWindowNotes() { return sowingWindowNotes; }
    public void setSowingWindowNotes(String sowingWindowNotes) { this.sowingWindowNotes = sowingWindowNotes; }
    public String getHarvestIndicators() { return harvestIndicators; }
    public void setHarvestIndicators(String harvestIndicators) { this.harvestIndicators = harvestIndicators; }
    public String getPostHarvestGuidance() { return postHarvestGuidance; }
    public void setPostHarvestGuidance(String postHarvestGuidance) { this.postHarvestGuidance = postHarvestGuidance; }
    public CropRecommendationResponse.SourceSummary getPrimarySource() { return primarySource; }
    public void setPrimarySource(CropRecommendationResponse.SourceSummary primarySource) { this.primarySource = primarySource; }
    public List<CropRecommendationResponse.VarietySummary> getVarieties() { return varieties; }
    public void setVarieties(List<CropRecommendationResponse.VarietySummary> varieties) { this.varieties = varieties; }
    public List<GrowthStageDto> getGrowthStages() { return growthStages; }
    public void setGrowthStages(List<GrowthStageDto> growthStages) { this.growthStages = growthStages; }
    public List<ActivityTemplateDto> getActivityTemplates() { return activityTemplates; }
    public void setActivityTemplates(List<ActivityTemplateDto> activityTemplates) { this.activityTemplates = activityTemplates; }
}

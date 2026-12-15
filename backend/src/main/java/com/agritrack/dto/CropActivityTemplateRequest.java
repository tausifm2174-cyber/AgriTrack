package com.agritrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class CropActivityTemplateRequest {

    @NotNull(message = "cropKnowledgeId is required")
    private Long cropKnowledgeId;

    @NotNull(message = "growthStageId is required")
    private Long growthStageId;

    private Long varietyId;

    @NotNull(message = "sourceId is required")
    private Long sourceId;

    @NotBlank(message = "category is required")
    private String category;

    @NotBlank(message = "activityType is required")
    private String activityType;

    @NotBlank(message = "title is required")
    private String title;

    @NotBlank(message = "description is required")
    private String description;

    @NotBlank(message = "referenceEvent is required")
    private String referenceEvent;

    @NotNull(message = "dayOffsetStart is required")
    private Integer dayOffsetStart;

    private Integer dayOffsetEnd;
    private String requirementLevel = "MANDATORY";
    private String recommendedMaterial;
    private BigDecimal recommendedQuantityPerHa;
    private String quantityUnit;
    private String applicationMethod;
    private String nutrientAdjustRule = "NONE";
    private String targetPestOrDisease;
    private String conditionTrigger;
    private Integer preHarvestIntervalDays;
    private String safetyPrecautions;
    private String advisoryNotes;
    private String weatherRuleTag = "NONE";

    public Long getCropKnowledgeId() { return cropKnowledgeId; }
    public void setCropKnowledgeId(Long cropKnowledgeId) { this.cropKnowledgeId = cropKnowledgeId; }
    public Long getGrowthStageId() { return growthStageId; }
    public void setGrowthStageId(Long growthStageId) { this.growthStageId = growthStageId; }
    public Long getVarietyId() { return varietyId; }
    public void setVarietyId(Long varietyId) { this.varietyId = varietyId; }
    public Long getSourceId() { return sourceId; }
    public void setSourceId(Long sourceId) { this.sourceId = sourceId; }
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
    public String getNutrientAdjustRule() { return nutrientAdjustRule; }
    public void setNutrientAdjustRule(String nutrientAdjustRule) { this.nutrientAdjustRule = nutrientAdjustRule; }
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
    public String getWeatherRuleTag() { return weatherRuleTag; }
    public void setWeatherRuleTag(String weatherRuleTag) { this.weatherRuleTag = weatherRuleTag; }
}

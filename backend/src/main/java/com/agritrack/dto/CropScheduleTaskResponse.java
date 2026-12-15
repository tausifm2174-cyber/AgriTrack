package com.agritrack.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class CropScheduleTaskResponse {

    private Long id;
    private Long cropScheduleId;
    private Long cropCycleId;
    private String cropName;
    private String varietyName;
    private Long farmId;
    private String farmName;
    private Long fieldId;
    private String fieldName;
    private String growthStageName;
    private String category;
    private String activityType;
    private String title;
    private String description;
    private String referenceEvent;
    private Integer dayOffset;
    private LocalDate plannedDate;
    private LocalDate plannedEndDate;
    private String requirementLevel;
    private String recommendedMaterial;
    private BigDecimal recommendedQuantity;
    private String quantityUnit;
    private String applicationMethod;
    private String targetPestOrDisease;
    private String conditionTrigger;
    private Integer preHarvestIntervalDays;
    private String safetyPrecautions;
    private String advisoryNotes;
    private String weatherAdvisoryNote;
    private String sourceCitation;
    private String status;
    private LocalDate actualCompletionDate;
    private String farmerObservation;
    private Long linkedActivityId;
    private Long linkedIrrigationId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getCropScheduleId() { return cropScheduleId; }
    public void setCropScheduleId(Long cropScheduleId) { this.cropScheduleId = cropScheduleId; }
    public Long getCropCycleId() { return cropCycleId; }
    public void setCropCycleId(Long cropCycleId) { this.cropCycleId = cropCycleId; }
    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public String getVarietyName() { return varietyName; }
    public void setVarietyName(String varietyName) { this.varietyName = varietyName; }
    public Long getFarmId() { return farmId; }
    public void setFarmId(Long farmId) { this.farmId = farmId; }
    public String getFarmName() { return farmName; }
    public void setFarmName(String farmName) { this.farmName = farmName; }
    public Long getFieldId() { return fieldId; }
    public void setFieldId(Long fieldId) { this.fieldId = fieldId; }
    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }
    public String getGrowthStageName() { return growthStageName; }
    public void setGrowthStageName(String growthStageName) { this.growthStageName = growthStageName; }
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
    public Integer getDayOffset() { return dayOffset; }
    public void setDayOffset(Integer dayOffset) { this.dayOffset = dayOffset; }
    public LocalDate getPlannedDate() { return plannedDate; }
    public void setPlannedDate(LocalDate plannedDate) { this.plannedDate = plannedDate; }
    public LocalDate getPlannedEndDate() { return plannedEndDate; }
    public void setPlannedEndDate(LocalDate plannedEndDate) { this.plannedEndDate = plannedEndDate; }
    public String getRequirementLevel() { return requirementLevel; }
    public void setRequirementLevel(String requirementLevel) { this.requirementLevel = requirementLevel; }
    public String getRecommendedMaterial() { return recommendedMaterial; }
    public void setRecommendedMaterial(String recommendedMaterial) { this.recommendedMaterial = recommendedMaterial; }
    public BigDecimal getRecommendedQuantity() { return recommendedQuantity; }
    public void setRecommendedQuantity(BigDecimal recommendedQuantity) { this.recommendedQuantity = recommendedQuantity; }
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
    public String getWeatherAdvisoryNote() { return weatherAdvisoryNote; }
    public void setWeatherAdvisoryNote(String weatherAdvisoryNote) { this.weatherAdvisoryNote = weatherAdvisoryNote; }
    public String getSourceCitation() { return sourceCitation; }
    public void setSourceCitation(String sourceCitation) { this.sourceCitation = sourceCitation; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDate getActualCompletionDate() { return actualCompletionDate; }
    public void setActualCompletionDate(LocalDate actualCompletionDate) { this.actualCompletionDate = actualCompletionDate; }
    public String getFarmerObservation() { return farmerObservation; }
    public void setFarmerObservation(String farmerObservation) { this.farmerObservation = farmerObservation; }
    public Long getLinkedActivityId() { return linkedActivityId; }
    public void setLinkedActivityId(Long linkedActivityId) { this.linkedActivityId = linkedActivityId; }
    public Long getLinkedIrrigationId() { return linkedIrrigationId; }
    public void setLinkedIrrigationId(Long linkedIrrigationId) { this.linkedIrrigationId = linkedIrrigationId; }
}

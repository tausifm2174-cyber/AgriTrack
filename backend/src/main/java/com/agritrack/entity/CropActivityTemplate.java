package com.agritrack.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_activity_templates")
public class CropActivityTemplate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "crop_knowledge_id", nullable = false)
    private CropKnowledge cropKnowledge;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "variety_id")
    private CropVariety variety;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "growth_stage_id", nullable = false)
    private CropGrowthStage growthStage;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(name = "activity_type", nullable = false, length = 60)
    private String activityType;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "reference_event", nullable = false, length = 20)
    private String referenceEvent;

    @Column(name = "day_offset_start", nullable = false)
    private Integer dayOffsetStart;

    @Column(name = "day_offset_end")
    private Integer dayOffsetEnd;

    @Column(name = "requirement_level", nullable = false, length = 30)
    private String requirementLevel = "MANDATORY";

    @Column(name = "recommended_material", length = 150)
    private String recommendedMaterial;

    @Column(name = "recommended_quantity_per_ha", precision = 10, scale = 2)
    private BigDecimal recommendedQuantityPerHa;

    @Column(name = "quantity_unit", length = 40)
    private String quantityUnit;

    @Column(name = "application_method", length = 150)
    private String applicationMethod;

    @Column(name = "nutrient_adjust_rule", nullable = false, length = 50)
    private String nutrientAdjustRule = "NONE";

    @Column(name = "target_pest_or_disease", length = 150)
    private String targetPestOrDisease;

    @Column(name = "condition_trigger", length = 255)
    private String conditionTrigger;

    @Column(name = "pre_harvest_interval_days")
    private Integer preHarvestIntervalDays;

    @Column(name = "safety_precautions", columnDefinition = "TEXT")
    private String safetyPrecautions;

    @Column(name = "completion_criteria", length = 255)
    private String completionCriteria;

    @Column(name = "advisory_notes", columnDefinition = "TEXT")
    private String advisoryNotes;

    @Column(name = "weather_rule_tag", nullable = false, length = 50)
    private String weatherRuleTag = "NONE";

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "source_id", nullable = false)
    private CropRecommendationSource source;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public CropKnowledge getCropKnowledge() { return cropKnowledge; }
    public void setCropKnowledge(CropKnowledge cropKnowledge) { this.cropKnowledge = cropKnowledge; }
    public CropVariety getVariety() { return variety; }
    public void setVariety(CropVariety variety) { this.variety = variety; }
    public CropGrowthStage getGrowthStage() { return growthStage; }
    public void setGrowthStage(CropGrowthStage growthStage) { this.growthStage = growthStage; }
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
    public String getCompletionCriteria() { return completionCriteria; }
    public void setCompletionCriteria(String completionCriteria) { this.completionCriteria = completionCriteria; }
    public String getAdvisoryNotes() { return advisoryNotes; }
    public void setAdvisoryNotes(String advisoryNotes) { this.advisoryNotes = advisoryNotes; }
    public String getWeatherRuleTag() { return weatherRuleTag; }
    public void setWeatherRuleTag(String weatherRuleTag) { this.weatherRuleTag = weatherRuleTag; }
    public CropRecommendationSource getSource() { return source; }
    public void setSource(CropRecommendationSource source) { this.source = source; }
}

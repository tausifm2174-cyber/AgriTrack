package com.agritrack.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_schedule_tasks")
public class CropScheduleTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "crop_schedule_id", nullable = false)
    private CropSchedule cropSchedule;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id")
    private CropActivityTemplate template;

    @Column(name = "growth_stage_name", nullable = false, length = 100)
    private String growthStageName;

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

    @Column(name = "day_offset", nullable = false)
    private Integer dayOffset;

    @Column(name = "planned_date", nullable = false)
    private LocalDate plannedDate;

    @Column(name = "planned_end_date")
    private LocalDate plannedEndDate;

    @Column(name = "requirement_level", nullable = false, length = 30)
    private String requirementLevel = "MANDATORY";

    @Column(name = "recommended_material", length = 150)
    private String recommendedMaterial;

    @Column(name = "recommended_quantity", precision = 10, scale = 2)
    private BigDecimal recommendedQuantity;

    @Column(name = "quantity_unit", length = 40)
    private String quantityUnit;

    @Column(name = "application_method", length = 150)
    private String applicationMethod;

    @Column(name = "target_pest_or_disease", length = 150)
    private String targetPestOrDisease;

    @Column(name = "condition_trigger", length = 255)
    private String conditionTrigger;

    @Column(name = "pre_harvest_interval_days")
    private Integer preHarvestIntervalDays;

    @Column(name = "safety_precautions", columnDefinition = "TEXT")
    private String safetyPrecautions;

    @Column(name = "advisory_notes", columnDefinition = "TEXT")
    private String advisoryNotes;

    @Column(name = "weather_advisory_note", length = 255)
    private String weatherAdvisoryNote;

    @Column(name = "source_citation", nullable = false, length = 255)
    private String sourceCitation;

    @Column(nullable = false, length = 30)
    private String status = "PENDING";

    @Column(name = "actual_completion_date")
    private LocalDate actualCompletionDate;

    @Column(name = "farmer_observation", columnDefinition = "TEXT")
    private String farmerObservation;

    @Column(name = "linked_activity_id")
    private Long linkedActivityId;

    @Column(name = "linked_irrigation_id")
    private Long linkedIrrigationId;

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
    public CropSchedule getCropSchedule() { return cropSchedule; }
    public void setCropSchedule(CropSchedule cropSchedule) { this.cropSchedule = cropSchedule; }
    public CropActivityTemplate getTemplate() { return template; }
    public void setTemplate(CropActivityTemplate template) { this.template = template; }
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

package com.agritrack.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_knowledge")
public class CropKnowledge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "crop_name", nullable = false, unique = true, length = 100)
    private String cropName;

    @Column(name = "scientific_name", length = 150)
    private String scientificName;

    @Column(name = "crop_category", nullable = false, length = 50)
    private String cropCategory;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "primary_source_id", nullable = false)
    private CropRecommendationSource primarySource;

    @Column(name = "suitable_regions", nullable = false, length = 255)
    private String suitableRegions;

    @Column(name = "suitable_seasons", nullable = false, length = 150)
    private String suitableSeasons;

    @Column(name = "reference_event_type", nullable = false, length = 20)
    private String referenceEventType;

    @Column(name = "nursery_duration_days")
    private Integer nurseryDurationDays;

    @Column(name = "duration_min_days", nullable = false)
    private Integer durationMinDays;

    @Column(name = "duration_max_days", nullable = false)
    private Integer durationMaxDays;

    @Column(name = "water_requirement_category", nullable = false, length = 30)
    private String waterRequirementCategory;

    @Column(name = "water_requirement_mm_min")
    private Integer waterRequirementMmMin;

    @Column(name = "water_requirement_mm_max")
    private Integer waterRequirementMmMax;

    @Column(name = "compatible_irrigation_methods", nullable = false, length = 255)
    private String compatibleIrrigationMethods;

    @Column(name = "sowing_window_notes", nullable = false, columnDefinition = "TEXT")
    private String sowingWindowNotes;

    @Column(name = "harvest_indicators", nullable = false, columnDefinition = "TEXT")
    private String harvestIndicators;

    @Column(name = "post_harvest_guidance", nullable = false, columnDefinition = "TEXT")
    private String postHarvestGuidance;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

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
    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public String getScientificName() { return scientificName; }
    public void setScientificName(String scientificName) { this.scientificName = scientificName; }
    public String getCropCategory() { return cropCategory; }
    public void setCropCategory(String cropCategory) { this.cropCategory = cropCategory; }
    public CropRecommendationSource getPrimarySource() { return primarySource; }
    public void setPrimarySource(CropRecommendationSource primarySource) { this.primarySource = primarySource; }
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
    public Integer getWaterRequirementMmMin() { return waterRequirementMmMin; }
    public void setWaterRequirementMmMin(Integer waterRequirementMmMin) { this.waterRequirementMmMin = waterRequirementMmMin; }
    public Integer getWaterRequirementMmMax() { return waterRequirementMmMax; }
    public void setWaterRequirementMmMax(Integer waterRequirementMmMax) { this.waterRequirementMmMax = waterRequirementMmMax; }
    public String getCompatibleIrrigationMethods() { return compatibleIrrigationMethods; }
    public void setCompatibleIrrigationMethods(String compatibleIrrigationMethods) { this.compatibleIrrigationMethods = compatibleIrrigationMethods; }
    public String getSowingWindowNotes() { return sowingWindowNotes; }
    public void setSowingWindowNotes(String sowingWindowNotes) { this.sowingWindowNotes = sowingWindowNotes; }
    public String getHarvestIndicators() { return harvestIndicators; }
    public void setHarvestIndicators(String harvestIndicators) { this.harvestIndicators = harvestIndicators; }
    public String getPostHarvestGuidance() { return postHarvestGuidance; }
    public void setPostHarvestGuidance(String postHarvestGuidance) { this.postHarvestGuidance = postHarvestGuidance; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}

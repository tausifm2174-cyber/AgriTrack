package com.agritrack.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_schedules")
public class CropSchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "crop_cycle_id", nullable = false, unique = true)
    private CropCycle cropCycle;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "crop_knowledge_id", nullable = false)
    private CropKnowledge cropKnowledge;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "variety_id")
    private CropVariety variety;

    @Column(name = "planting_date", nullable = false)
    private LocalDate plantingDate;

    @Column(name = "reference_event_type", nullable = false, length = 20)
    private String referenceEventType;

    @Column(name = "field_area_acres", nullable = false, precision = 10, scale = 2)
    private BigDecimal fieldAreaAcres;

    @Column(name = "irrigation_method", length = 50)
    private String irrigationMethod;

    @Column(nullable = false, length = 30)
    private String season;

    @Column(name = "expected_harvest_start", nullable = false)
    private LocalDate expectedHarvestStart;

    @Column(name = "expected_harvest_end", nullable = false)
    private LocalDate expectedHarvestEnd;

    @Column(name = "soil_test_available", nullable = false)
    private Boolean soilTestAvailable = false;

    @Column(nullable = false, length = 30)
    private String status = "ACTIVE";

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
    public CropCycle getCropCycle() { return cropCycle; }
    public void setCropCycle(CropCycle cropCycle) { this.cropCycle = cropCycle; }
    public CropKnowledge getCropKnowledge() { return cropKnowledge; }
    public void setCropKnowledge(CropKnowledge cropKnowledge) { this.cropKnowledge = cropKnowledge; }
    public CropVariety getVariety() { return variety; }
    public void setVariety(CropVariety variety) { this.variety = variety; }
    public LocalDate getPlantingDate() { return plantingDate; }
    public void setPlantingDate(LocalDate plantingDate) { this.plantingDate = plantingDate; }
    public String getReferenceEventType() { return referenceEventType; }
    public void setReferenceEventType(String referenceEventType) { this.referenceEventType = referenceEventType; }
    public BigDecimal getFieldAreaAcres() { return fieldAreaAcres; }
    public void setFieldAreaAcres(BigDecimal fieldAreaAcres) { this.fieldAreaAcres = fieldAreaAcres; }
    public String getIrrigationMethod() { return irrigationMethod; }
    public void setIrrigationMethod(String irrigationMethod) { this.irrigationMethod = irrigationMethod; }
    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }
    public LocalDate getExpectedHarvestStart() { return expectedHarvestStart; }
    public void setExpectedHarvestStart(LocalDate expectedHarvestStart) { this.expectedHarvestStart = expectedHarvestStart; }
    public LocalDate getExpectedHarvestEnd() { return expectedHarvestEnd; }
    public void setExpectedHarvestEnd(LocalDate expectedHarvestEnd) { this.expectedHarvestEnd = expectedHarvestEnd; }
    public Boolean getSoilTestAvailable() { return soilTestAvailable; }
    public void setSoilTestAvailable(Boolean soilTestAvailable) { this.soilTestAvailable = soilTestAvailable; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

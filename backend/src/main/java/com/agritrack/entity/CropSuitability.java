package com.agritrack.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_suitability")
public class CropSuitability {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "crop_knowledge_id", nullable = false, unique = true)
    private CropKnowledge cropKnowledge;

    @Column(name = "suitable_soil_types", nullable = false, length = 255)
    private String suitableSoilTypes;

    @Column(name = "ph_min", nullable = false, precision = 4, scale = 2)
    private BigDecimal phMin;

    @Column(name = "ph_optimal_min", nullable = false, precision = 4, scale = 2)
    private BigDecimal phOptimalMin;

    @Column(name = "ph_optimal_max", nullable = false, precision = 4, scale = 2)
    private BigDecimal phOptimalMax;

    @Column(name = "ph_max", nullable = false, precision = 4, scale = 2)
    private BigDecimal phMax;

    @Column(name = "temp_min_c", precision = 5, scale = 2)
    private BigDecimal tempMinC;

    @Column(name = "temp_optimal_min_c", precision = 5, scale = 2)
    private BigDecimal tempOptimalMinC;

    @Column(name = "temp_optimal_max_c", precision = 5, scale = 2)
    private BigDecimal tempOptimalMaxC;

    @Column(name = "temp_max_c", precision = 5, scale = 2)
    private BigDecimal tempMaxC;

    @Column(name = "rainfall_min_mm")
    private Integer rainfallMinMm;

    @Column(name = "rainfall_max_mm")
    private Integer rainfallMaxMm;

    @Column(name = "drainage_requirement", nullable = false, length = 100)
    private String drainageRequirement;

    @Column(name = "nitrogen_low_threshold_kg_ha", precision = 7, scale = 2)
    private BigDecimal nitrogenLowThresholdKgHa;

    @Column(name = "nitrogen_high_threshold_kg_ha", precision = 7, scale = 2)
    private BigDecimal nitrogenHighThresholdKgHa;

    @Column(name = "phosphorus_low_threshold_kg_ha", precision = 7, scale = 2)
    private BigDecimal phosphorusLowThresholdKgHa;

    @Column(name = "phosphorus_high_threshold_kg_ha", precision = 7, scale = 2)
    private BigDecimal phosphorusHighThresholdKgHa;

    @Column(name = "potassium_low_threshold_kg_ha", precision = 7, scale = 2)
    private BigDecimal potassiumLowThresholdKgHa;

    @Column(name = "potassium_high_threshold_kg_ha", precision = 7, scale = 2)
    private BigDecimal potassiumHighThresholdKgHa;

    @Column(name = "limitations_notes", columnDefinition = "TEXT")
    private String limitationsNotes;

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
    public String getSuitableSoilTypes() { return suitableSoilTypes; }
    public void setSuitableSoilTypes(String suitableSoilTypes) { this.suitableSoilTypes = suitableSoilTypes; }
    public BigDecimal getPhMin() { return phMin; }
    public void setPhMin(BigDecimal phMin) { this.phMin = phMin; }
    public BigDecimal getPhOptimalMin() { return phOptimalMin; }
    public void setPhOptimalMin(BigDecimal phOptimalMin) { this.phOptimalMin = phOptimalMin; }
    public BigDecimal getPhOptimalMax() { return phOptimalMax; }
    public void setPhOptimalMax(BigDecimal phOptimalMax) { this.phOptimalMax = phOptimalMax; }
    public BigDecimal getPhMax() { return phMax; }
    public void setPhMax(BigDecimal phMax) { this.phMax = phMax; }
    public BigDecimal getTempMinC() { return tempMinC; }
    public void setTempMinC(BigDecimal tempMinC) { this.tempMinC = tempMinC; }
    public BigDecimal getTempOptimalMinC() { return tempOptimalMinC; }
    public void setTempOptimalMinC(BigDecimal tempOptimalMinC) { this.tempOptimalMinC = tempOptimalMinC; }
    public BigDecimal getTempOptimalMaxC() { return tempOptimalMaxC; }
    public void setTempOptimalMaxC(BigDecimal tempOptimalMaxC) { this.tempOptimalMaxC = tempOptimalMaxC; }
    public BigDecimal getTempMaxC() { return tempMaxC; }
    public void setTempMaxC(BigDecimal tempMaxC) { this.tempMaxC = tempMaxC; }
    public Integer getRainfallMinMm() { return rainfallMinMm; }
    public void setRainfallMinMm(Integer rainfallMinMm) { this.rainfallMinMm = rainfallMinMm; }
    public Integer getRainfallMaxMm() { return rainfallMaxMm; }
    public void setRainfallMaxMm(Integer rainfallMaxMm) { this.rainfallMaxMm = rainfallMaxMm; }
    public String getDrainageRequirement() { return drainageRequirement; }
    public void setDrainageRequirement(String drainageRequirement) { this.drainageRequirement = drainageRequirement; }
    public BigDecimal getNitrogenLowThresholdKgHa() { return nitrogenLowThresholdKgHa; }
    public void setNitrogenLowThresholdKgHa(BigDecimal nitrogenLowThresholdKgHa) { this.nitrogenLowThresholdKgHa = nitrogenLowThresholdKgHa; }
    public BigDecimal getNitrogenHighThresholdKgHa() { return nitrogenHighThresholdKgHa; }
    public void setNitrogenHighThresholdKgHa(BigDecimal nitrogenHighThresholdKgHa) { this.nitrogenHighThresholdKgHa = nitrogenHighThresholdKgHa; }
    public BigDecimal getPhosphorusLowThresholdKgHa() { return phosphorusLowThresholdKgHa; }
    public void setPhosphorusLowThresholdKgHa(BigDecimal phosphorusLowThresholdKgHa) { this.phosphorusLowThresholdKgHa = phosphorusLowThresholdKgHa; }
    public BigDecimal getPhosphorusHighThresholdKgHa() { return phosphorusHighThresholdKgHa; }
    public void setPhosphorusHighThresholdKgHa(BigDecimal phosphorusHighThresholdKgHa) { this.phosphorusHighThresholdKgHa = phosphorusHighThresholdKgHa; }
    public BigDecimal getPotassiumLowThresholdKgHa() { return potassiumLowThresholdKgHa; }
    public void setPotassiumLowThresholdKgHa(BigDecimal potassiumLowThresholdKgHa) { this.potassiumLowThresholdKgHa = potassiumLowThresholdKgHa; }
    public BigDecimal getPotassiumHighThresholdKgHa() { return potassiumHighThresholdKgHa; }
    public void setPotassiumHighThresholdKgHa(BigDecimal potassiumHighThresholdKgHa) { this.potassiumHighThresholdKgHa = potassiumHighThresholdKgHa; }
    public String getLimitationsNotes() { return limitationsNotes; }
    public void setLimitationsNotes(String limitationsNotes) { this.limitationsNotes = limitationsNotes; }
}

package com.agritrack.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_varieties")
public class CropVariety {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "crop_knowledge_id", nullable = false)
    private CropKnowledge cropKnowledge;

    @Column(name = "variety_name", nullable = false, length = 100)
    private String varietyName;

    @Column(name = "variety_type", nullable = false, length = 50)
    private String varietyType;

    @Column(name = "developed_by", length = 150)
    private String developedBy;

    @Column(name = "duration_min_days", nullable = false)
    private Integer durationMinDays;

    @Column(name = "duration_max_days", nullable = false)
    private Integer durationMaxDays;

    @Column(name = "yield_potential_t_per_ha", length = 50)
    private String yieldPotentialTPerHa;

    @Column(name = "suitable_seasons", nullable = false, length = 150)
    private String suitableSeasons;

    @Column(name = "disease_resistance", length = 255)
    private String diseaseResistance;

    @Column(name = "spacing_cm", length = 50)
    private String spacingCm;

    @Column(name = "seed_rate_per_ha", length = 80)
    private String seedRatePerHa;

    @Column(name = "npk_recommendation_kg_per_ha", length = 80)
    private String npkRecommendationKgPerHa;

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
    public String getVarietyName() { return varietyName; }
    public void setVarietyName(String varietyName) { this.varietyName = varietyName; }
    public String getVarietyType() { return varietyType; }
    public void setVarietyType(String varietyType) { this.varietyType = varietyType; }
    public String getDevelopedBy() { return developedBy; }
    public void setDevelopedBy(String developedBy) { this.developedBy = developedBy; }
    public Integer getDurationMinDays() { return durationMinDays; }
    public void setDurationMinDays(Integer durationMinDays) { this.durationMinDays = durationMinDays; }
    public Integer getDurationMaxDays() { return durationMaxDays; }
    public void setDurationMaxDays(Integer durationMaxDays) { this.durationMaxDays = durationMaxDays; }
    public String getYieldPotentialTPerHa() { return yieldPotentialTPerHa; }
    public void setYieldPotentialTPerHa(String yieldPotentialTPerHa) { this.yieldPotentialTPerHa = yieldPotentialTPerHa; }
    public String getSuitableSeasons() { return suitableSeasons; }
    public void setSuitableSeasons(String suitableSeasons) { this.suitableSeasons = suitableSeasons; }
    public String getDiseaseResistance() { return diseaseResistance; }
    public void setDiseaseResistance(String diseaseResistance) { this.diseaseResistance = diseaseResistance; }
    public String getSpacingCm() { return spacingCm; }
    public void setSpacingCm(String spacingCm) { this.spacingCm = spacingCm; }
    public String getSeedRatePerHa() { return seedRatePerHa; }
    public void setSeedRatePerHa(String seedRatePerHa) { this.seedRatePerHa = seedRatePerHa; }
    public String getNpkRecommendationKgPerHa() { return npkRecommendationKgPerHa; }
    public void setNpkRecommendationKgPerHa(String npkRecommendationKgPerHa) { this.npkRecommendationKgPerHa = npkRecommendationKgPerHa; }
    public CropRecommendationSource getSource() { return source; }
    public void setSource(CropRecommendationSource source) { this.source = source; }
}

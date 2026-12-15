package com.agritrack.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_growth_stages")
public class CropGrowthStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "crop_knowledge_id", nullable = false)
    private CropKnowledge cropKnowledge;

    @Column(name = "stage_order", nullable = false)
    private Integer stageOrder;

    @Column(name = "stage_name", nullable = false, length = 100)
    private String stageName;

    @Column(name = "reference_event", nullable = false, length = 20)
    private String referenceEvent;

    @Column(name = "start_day", nullable = false)
    private Integer startDay;

    @Column(name = "end_day", nullable = false)
    private Integer endDay;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "irrigation_sensitivity", nullable = false, length = 30)
    private String irrigationSensitivity = "MODERATE";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public CropKnowledge getCropKnowledge() { return cropKnowledge; }
    public void setCropKnowledge(CropKnowledge cropKnowledge) { this.cropKnowledge = cropKnowledge; }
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

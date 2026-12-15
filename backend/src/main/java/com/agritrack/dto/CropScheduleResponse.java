package com.agritrack.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class CropScheduleResponse {

    private Long id;
    private Long cropCycleId;
    private Long farmId;
    private String farmName;
    private Long fieldId;
    private String fieldName;
    private BigDecimal fieldAreaAcres;
    private Long cropKnowledgeId;
    private String cropName;
    private Long varietyId;
    private String varietyName;
    private LocalDate plantingDate;
    private String referenceEventType;
    private String irrigationMethod;
    private String season;
    private LocalDate expectedHarvestStart;
    private LocalDate expectedHarvestEnd;
    private Boolean soilTestAvailable;
    private String status;
    private Integer totalTasks;
    private Integer completedTasks;
    private Integer plannedProgressPercent;
    private List<CropScheduleTaskResponse> tasks;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getCropCycleId() { return cropCycleId; }
    public void setCropCycleId(Long cropCycleId) { this.cropCycleId = cropCycleId; }
    public Long getFarmId() { return farmId; }
    public void setFarmId(Long farmId) { this.farmId = farmId; }
    public String getFarmName() { return farmName; }
    public void setFarmName(String farmName) { this.farmName = farmName; }
    public Long getFieldId() { return fieldId; }
    public void setFieldId(Long fieldId) { this.fieldId = fieldId; }
    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }
    public BigDecimal getFieldAreaAcres() { return fieldAreaAcres; }
    public void setFieldAreaAcres(BigDecimal fieldAreaAcres) { this.fieldAreaAcres = fieldAreaAcres; }
    public Long getCropKnowledgeId() { return cropKnowledgeId; }
    public void setCropKnowledgeId(Long cropKnowledgeId) { this.cropKnowledgeId = cropKnowledgeId; }
    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public Long getVarietyId() { return varietyId; }
    public void setVarietyId(Long varietyId) { this.varietyId = varietyId; }
    public String getVarietyName() { return varietyName; }
    public void setVarietyName(String varietyName) { this.varietyName = varietyName; }
    public LocalDate getPlantingDate() { return plantingDate; }
    public void setPlantingDate(LocalDate plantingDate) { this.plantingDate = plantingDate; }
    public String getReferenceEventType() { return referenceEventType; }
    public void setReferenceEventType(String referenceEventType) { this.referenceEventType = referenceEventType; }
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
    public Integer getTotalTasks() { return totalTasks; }
    public void setTotalTasks(Integer totalTasks) { this.totalTasks = totalTasks; }
    public Integer getCompletedTasks() { return completedTasks; }
    public void setCompletedTasks(Integer completedTasks) { this.completedTasks = completedTasks; }
    public Integer getPlannedProgressPercent() { return plannedProgressPercent; }
    public void setPlannedProgressPercent(Integer plannedProgressPercent) { this.plannedProgressPercent = plannedProgressPercent; }
    public List<CropScheduleTaskResponse> getTasks() { return tasks; }
    public void setTasks(List<CropScheduleTaskResponse> tasks) { this.tasks = tasks; }
}

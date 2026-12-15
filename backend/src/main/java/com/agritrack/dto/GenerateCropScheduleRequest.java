package com.agritrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class GenerateCropScheduleRequest {

    @NotNull(message = "fieldId is required")
    private Long fieldId;

    @NotNull(message = "cropKnowledgeId is required")
    private Long cropKnowledgeId;

    private Long varietyId;

    @NotNull(message = "plantingDate is required")
    private LocalDate plantingDate;

    @NotBlank(message = "season is required")
    private String season;

    private String irrigationMethod;

    // Optional: attach to an existing active CropCycle rather than creating a new one
    private Long existingCropCycleId;

    public Long getFieldId() { return fieldId; }
    public void setFieldId(Long fieldId) { this.fieldId = fieldId; }
    public Long getCropKnowledgeId() { return cropKnowledgeId; }
    public void setCropKnowledgeId(Long cropKnowledgeId) { this.cropKnowledgeId = cropKnowledgeId; }
    public Long getVarietyId() { return varietyId; }
    public void setVarietyId(Long varietyId) { this.varietyId = varietyId; }
    public LocalDate getPlantingDate() { return plantingDate; }
    public void setPlantingDate(LocalDate plantingDate) { this.plantingDate = plantingDate; }
    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }
    public String getIrrigationMethod() { return irrigationMethod; }
    public void setIrrigationMethod(String irrigationMethod) { this.irrigationMethod = irrigationMethod; }
    public Long getExistingCropCycleId() { return existingCropCycleId; }
    public void setExistingCropCycleId(Long existingCropCycleId) { this.existingCropCycleId = existingCropCycleId; }
}

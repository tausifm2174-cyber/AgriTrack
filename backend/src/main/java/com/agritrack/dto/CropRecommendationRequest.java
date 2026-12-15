package com.agritrack.dto;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public class CropRecommendationRequest {

    @NotNull(message = "fieldId is required")
    private Long fieldId;

    private String season;
    private String waterSource;
    private Boolean irrigationAvailable;
    private String irrigationMethod;
    private String preferredCategory;
    private LocalDate expectedPlantingDate;
    private String farmingObjective;

    // Optional overrides if soil record is missing/outdated
    private String soilTypeOverride;
    private BigDecimal phOverride;
    private BigDecimal nitrogenOverride;
    private BigDecimal phosphorusOverride;
    private BigDecimal potassiumOverride;

    public Long getFieldId() { return fieldId; }
    public void setFieldId(Long fieldId) { this.fieldId = fieldId; }
    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }
    public String getWaterSource() { return waterSource; }
    public void setWaterSource(String waterSource) { this.waterSource = waterSource; }
    public Boolean getIrrigationAvailable() { return irrigationAvailable; }
    public void setIrrigationAvailable(Boolean irrigationAvailable) { this.irrigationAvailable = irrigationAvailable; }
    public String getIrrigationMethod() { return irrigationMethod; }
    public void setIrrigationMethod(String irrigationMethod) { this.irrigationMethod = irrigationMethod; }
    public String getPreferredCategory() { return preferredCategory; }
    public void setPreferredCategory(String preferredCategory) { this.preferredCategory = preferredCategory; }
    public LocalDate getExpectedPlantingDate() { return expectedPlantingDate; }
    public void setExpectedPlantingDate(LocalDate expectedPlantingDate) { this.expectedPlantingDate = expectedPlantingDate; }
    public String getFarmingObjective() { return farmingObjective; }
    public void setFarmingObjective(String farmingObjective) { this.farmingObjective = farmingObjective; }
    public String getSoilTypeOverride() { return soilTypeOverride; }
    public void setSoilTypeOverride(String soilTypeOverride) { this.soilTypeOverride = soilTypeOverride; }
    public BigDecimal getPhOverride() { return phOverride; }
    public void setPhOverride(BigDecimal phOverride) { this.phOverride = phOverride; }
    public BigDecimal getNitrogenOverride() { return nitrogenOverride; }
    public void setNitrogenOverride(BigDecimal nitrogenOverride) { this.nitrogenOverride = nitrogenOverride; }
    public BigDecimal getPhosphorusOverride() { return phosphorusOverride; }
    public void setPhosphorusOverride(BigDecimal phosphorusOverride) { this.phosphorusOverride = phosphorusOverride; }
    public BigDecimal getPotassiumOverride() { return potassiumOverride; }
    public void setPotassiumOverride(BigDecimal potassiumOverride) { this.potassiumOverride = potassiumOverride; }
}

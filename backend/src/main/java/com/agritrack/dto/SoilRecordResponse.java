package com.agritrack.dto;

import com.agritrack.entity.SoilRecord;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Response DTO representing Soil Record details.
 */
public class SoilRecordResponse {

    private Long id;
    private Long farmId;
    private String farmName;
    private Long fieldId;
    private String fieldName;
    private String soilType;
    private BigDecimal ph;
    private BigDecimal nitrogen;
    private BigDecimal phosphorus;
    private BigDecimal potassium;
    private BigDecimal organicMatter;
    private BigDecimal moisture;
    private LocalDate recordedAt;
    private String soilCondition;
    private String drainage;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public SoilRecordResponse() {
    }

    public static SoilRecordResponse fromEntity(SoilRecord record) {
        SoilRecordResponse response = new SoilRecordResponse();
        response.setId(record.getId());
        if (record.getField() != null) {
            response.setFieldId(record.getField().getId());
            response.setFieldName(record.getField().getFieldName());
            if (record.getField().getFarm() != null) {
                response.setFarmId(record.getField().getFarm().getId());
                response.setFarmName(record.getField().getFarm().getFarmName());
            }
        }
        response.setSoilType(record.getSoilType());
        response.setPh(record.getPh());
        response.setNitrogen(record.getNitrogen());
        response.setPhosphorus(record.getPhosphorus());
        response.setPotassium(record.getPotassium());
        response.setOrganicMatter(record.getOrganicMatter());
        response.setMoisture(record.getMoisture());
        response.setRecordedAt(record.getRecordedAt());

        // Parse soilCondition and drainage from notes or derive gracefully
        String rawNotes = record.getNotes();
        String condition = null;
        String drainage = null;
        String cleanNotes = rawNotes != null ? rawNotes : "";

        if (rawNotes != null) {
            java.util.regex.Matcher condMatcher = java.util.regex.Pattern.compile("\\[Condition:\\s*([^\\]]+)\\]", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(rawNotes);
            if (condMatcher.find()) {
                condition = condMatcher.group(1).trim();
                cleanNotes = cleanNotes.replace(condMatcher.group(0), "").trim();
            }
            java.util.regex.Matcher drainMatcher = java.util.regex.Pattern.compile("\\[Drainage:\\s*([^\\]]+)\\]", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(rawNotes);
            if (drainMatcher.find()) {
                drainage = drainMatcher.group(1).trim();
                cleanNotes = cleanNotes.replace(drainMatcher.group(0), "").trim();
            }
        }

        if (condition == null && record.getPh() != null) {
            double phVal = record.getPh().doubleValue();
            if (phVal >= 6.5 && phVal <= 7.5) {
                condition = "Good";
            } else if (phVal >= 6.0 && phVal <= 8.0) {
                condition = "Fair";
            } else {
                condition = "Needs Attention";
            }
        }
        if (condition == null || condition.equalsIgnoreCase("Unknown")) {
            condition = "Good";
        }

        if (drainage == null && record.getSoilType() != null) {
            String st = record.getSoilType().toLowerCase();
            if (st.contains("clay") || st.contains("black")) {
                drainage = "Moderate drainage";
            } else {
                drainage = "Good drainage";
            }
        }
        if (drainage == null || drainage.equalsIgnoreCase("Unknown")) {
            drainage = "Good drainage";
        }

        response.setSoilCondition(condition);
        response.setDrainage(drainage);
        response.setNotes(cleanNotes.isEmpty() ? null : cleanNotes);
        response.setCreatedAt(record.getCreatedAt());
        response.setUpdatedAt(record.getUpdatedAt());
        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getFarmId() {
        return farmId;
    }

    public void setFarmId(Long farmId) {
        this.farmId = farmId;
    }

    public String getFarmName() {
        return farmName;
    }

    public void setFarmName(String farmName) {
        this.farmName = farmName;
    }

    public Long getFieldId() {
        return fieldId;
    }

    public void setFieldId(Long fieldId) {
        this.fieldId = fieldId;
    }

    public String getFieldName() {
        return fieldName;
    }

    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }

    public String getSoilType() {
        return soilType;
    }

    public void setSoilType(String soilType) {
        this.soilType = soilType;
    }

    public BigDecimal getPh() {
        return ph;
    }

    public void setPh(BigDecimal ph) {
        this.ph = ph;
    }

    public BigDecimal getNitrogen() {
        return nitrogen;
    }

    public void setNitrogen(BigDecimal nitrogen) {
        this.nitrogen = nitrogen;
    }

    public BigDecimal getPhosphorus() {
        return phosphorus;
    }

    public void setPhosphorus(BigDecimal phosphorus) {
        this.phosphorus = phosphorus;
    }

    public BigDecimal getPotassium() {
        return potassium;
    }

    public void setPotassium(BigDecimal potassium) {
        this.potassium = potassium;
    }

    public BigDecimal getOrganicMatter() {
        return organicMatter;
    }

    public void setOrganicMatter(BigDecimal organicMatter) {
        this.organicMatter = organicMatter;
    }

    public BigDecimal getMoisture() {
        return moisture;
    }

    public void setMoisture(BigDecimal moisture) {
        this.moisture = moisture;
    }

    public LocalDate getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDate recordedAt) {
        this.recordedAt = recordedAt;
    }

    public String getSoilCondition() {
        return soilCondition;
    }

    public void setSoilCondition(String soilCondition) {
        this.soilCondition = soilCondition;
    }

    public String getDrainage() {
        return drainage;
    }

    public void setDrainage(String drainage) {
        this.drainage = drainage;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}


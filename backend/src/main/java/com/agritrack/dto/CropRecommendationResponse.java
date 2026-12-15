package com.agritrack.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class CropRecommendationResponse {

    private Long cropKnowledgeId;
    private String cropName;
    private String scientificName;
    private String cropCategory;
    private Integer suitabilityScore;
    private String suitabilityLabel; // HIGH, MODERATE, LOW, UNSUITABLE
    private String confidenceLevel;  // HIGH, MODERATE, LOW
    private Boolean soilTestRecommended;
    private List<String> missingParameters;
    private Map<String, String> soilFactorsEvaluated;
    private List<String> reasonsFor;
    private List<String> reasonsAgainstOrWarnings;
    private String suitableSeasons;
    private String referenceEventType;
    private Integer durationMinDays;
    private Integer durationMaxDays;
    private String waterRequirementCategory;
    private String sowingWindowNotes;
    private String limitationsNotes;
    private List<VarietySummary> recommendedVarieties;
    private List<SourceSummary> sources;

    public static class VarietySummary {
        private Long id;
        private String varietyName;
        private String varietyType;
        private String developedBy;
        private Integer durationMinDays;
        private Integer durationMaxDays;
        private String yieldPotentialTPerHa;
        private String diseaseResistance;
        private String npkRecommendationKgPerHa;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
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
        public String getDiseaseResistance() { return diseaseResistance; }
        public void setDiseaseResistance(String diseaseResistance) { this.diseaseResistance = diseaseResistance; }
        public String getNpkRecommendationKgPerHa() { return npkRecommendationKgPerHa; }
        public void setNpkRecommendationKgPerHa(String npkRecommendationKgPerHa) { this.npkRecommendationKgPerHa = npkRecommendationKgPerHa; }
    }

    public static class SourceSummary {
        private Long id;
        private String organization;
        private String title;
        private String sourceUrl;
        private LocalDate publicationDate;
        private String region;
        private String verificationStatus;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getOrganization() { return organization; }
        public void setOrganization(String organization) { this.organization = organization; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getSourceUrl() { return sourceUrl; }
        public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }
        public LocalDate getPublicationDate() { return publicationDate; }
        public void setPublicationDate(LocalDate publicationDate) { this.publicationDate = publicationDate; }
        public String getRegion() { return region; }
        public void setRegion(String region) { this.region = region; }
        public String getVerificationStatus() { return verificationStatus; }
        public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    }

    public Long getCropKnowledgeId() { return cropKnowledgeId; }
    public void setCropKnowledgeId(Long cropKnowledgeId) { this.cropKnowledgeId = cropKnowledgeId; }
    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public String getScientificName() { return scientificName; }
    public void setScientificName(String scientificName) { this.scientificName = scientificName; }
    public String getCropCategory() { return cropCategory; }
    public void setCropCategory(String cropCategory) { this.cropCategory = cropCategory; }
    public Integer getSuitabilityScore() { return suitabilityScore; }
    public void setSuitabilityScore(Integer suitabilityScore) { this.suitabilityScore = suitabilityScore; }
    public String getSuitabilityLabel() { return suitabilityLabel; }
    public void setSuitabilityLabel(String suitabilityLabel) { this.suitabilityLabel = suitabilityLabel; }
    public String getConfidenceLevel() { return confidenceLevel; }
    public void setConfidenceLevel(String confidenceLevel) { this.confidenceLevel = confidenceLevel; }
    public Boolean getSoilTestRecommended() { return soilTestRecommended; }
    public void setSoilTestRecommended(Boolean soilTestRecommended) { this.soilTestRecommended = soilTestRecommended; }
    public List<String> getMissingParameters() { return missingParameters; }
    public void setMissingParameters(List<String> missingParameters) { this.missingParameters = missingParameters; }
    public Map<String, String> getSoilFactorsEvaluated() { return soilFactorsEvaluated; }
    public void setSoilFactorsEvaluated(Map<String, String> soilFactorsEvaluated) { this.soilFactorsEvaluated = soilFactorsEvaluated; }
    public List<String> getReasonsFor() { return reasonsFor; }
    public void setReasonsFor(List<String> reasonsFor) { this.reasonsFor = reasonsFor; }
    public List<String> getReasonsAgainstOrWarnings() { return reasonsAgainstOrWarnings; }
    public void setReasonsAgainstOrWarnings(List<String> reasonsAgainstOrWarnings) { this.reasonsAgainstOrWarnings = reasonsAgainstOrWarnings; }
    public String getSuitableSeasons() { return suitableSeasons; }
    public void setSuitableSeasons(String suitableSeasons) { this.suitableSeasons = suitableSeasons; }
    public String getReferenceEventType() { return referenceEventType; }
    public void setReferenceEventType(String referenceEventType) { this.referenceEventType = referenceEventType; }
    public Integer getDurationMinDays() { return durationMinDays; }
    public void setDurationMinDays(Integer durationMinDays) { this.durationMinDays = durationMinDays; }
    public Integer getDurationMaxDays() { return durationMaxDays; }
    public void setDurationMaxDays(Integer durationMaxDays) { this.durationMaxDays = durationMaxDays; }
    public String getWaterRequirementCategory() { return waterRequirementCategory; }
    public void setWaterRequirementCategory(String waterRequirementCategory) { this.waterRequirementCategory = waterRequirementCategory; }
    public String getSowingWindowNotes() { return sowingWindowNotes; }
    public void setSowingWindowNotes(String sowingWindowNotes) { this.sowingWindowNotes = sowingWindowNotes; }
    public String getLimitationsNotes() { return limitationsNotes; }
    public void setLimitationsNotes(String limitationsNotes) { this.limitationsNotes = limitationsNotes; }
    public List<VarietySummary> getRecommendedVarieties() { return recommendedVarieties; }
    public void setRecommendedVarieties(List<VarietySummary> recommendedVarieties) { this.recommendedVarieties = recommendedVarieties; }
    public List<SourceSummary> getSources() { return sources; }
    public void setSources(List<SourceSummary> sources) { this.sources = sources; }
}

package com.agritrack;

import com.agritrack.dto.CropRecommendationRequest;
import com.agritrack.dto.CropRecommendationResponse;
import com.agritrack.entity.*;
import com.agritrack.exception.ResourceNotFoundException;
import com.agritrack.repository.*;
import com.agritrack.service.CropRecommendationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("CropRecommendationService Unit Tests")
class CropRecommendationServiceTest {

    @Mock private CropKnowledgeRepository cropKnowledgeRepository;
    @Mock private CropVarietyRepository cropVarietyRepository;
    @Mock private CropSuitabilityRepository cropSuitabilityRepository;
    @Mock private CropGrowthStageRepository cropGrowthStageRepository;
    @Mock private CropActivityTemplateRepository cropActivityTemplateRepository;
    @Mock private CropRecommendationSourceRepository sourceRepository;
    @Mock private FieldRepository fieldRepository;
    @Mock private SoilRecordRepository soilRecordRepository;
    @Mock private WeatherSnapshotRepository weatherSnapshotRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks
    private CropRecommendationService recommendationService;

    private User farmer;
    private Farm farm;
    private Field field;
    private CropKnowledge tomato;
    private CropSuitability tomatoSuit;

    @BeforeEach
    void setUp() {
        farmer = new User();
        farmer.setId(10L);
        farmer.setEmail("farmer@example.com");

        farm = new Farm();
        farm.setId(100L);
        farm.setUser(farmer);
        farm.setFarmName("Green Valley Farm");

        field = new Field();
        field.setId(500L);
        field.setFarm(farm);
        field.setFieldName("North Field");
        field.setSoilType("Red Sandy Loam");
        field.setIrrigationType("Drip Irrigation");
        field.setArea(new BigDecimal("5.00"));
        field.setAreaUnit("Acres");

        CropRecommendationSource src = new CropRecommendationSource();
        src.setId(1L);
        src.setOrganization("ICAR-IIHR");
        src.setTitle("Arka Rakshak Bulletin");
        src.setSourceUrl("https://nhfqr.iihr.res.in/TOMATO-HYBRID-ARKA-RAKSHAK.pdf");

        tomato = new CropKnowledge();
        tomato.setId(1L);
        tomato.setCropName("Tomato");
        tomato.setCropCategory("Vegetable");
        tomato.setPrimarySource(src);
        tomato.setSuitableSeasons("Kharif, Rabi, Summer");
        tomato.setReferenceEventType("DAT");
        tomato.setDurationMinDays(115);
        tomato.setDurationMaxDays(140);
        tomato.setWaterRequirementCategory("MEDIUM");
        tomato.setCompatibleIrrigationMethods("Drip Irrigation,Furrow Irrigation");
        tomato.setSowingWindowNotes("Transplant 25-30 day seedlings");

        tomatoSuit = new CropSuitability();
        tomatoSuit.setCropKnowledge(tomato);
        tomatoSuit.setSuitableSoilTypes("Red Sandy Loam,Alluvial Loam");
        tomatoSuit.setPhMin(new BigDecimal("5.50"));
        tomatoSuit.setPhOptimalMin(new BigDecimal("6.00"));
        tomatoSuit.setPhOptimalMax(new BigDecimal("7.00"));
        tomatoSuit.setPhMax(new BigDecimal("7.50"));
        tomatoSuit.setTempMinC(new BigDecimal("15.0"));
        tomatoSuit.setTempOptimalMinC(new BigDecimal("21.0"));
        tomatoSuit.setTempOptimalMaxC(new BigDecimal("28.0"));
        tomatoSuit.setTempMaxC(new BigDecimal("35.0"));
        tomatoSuit.setNitrogenLowThresholdKgHa(new BigDecimal("280.0"));
        tomatoSuit.setNitrogenHighThresholdKgHa(new BigDecimal("560.0"));
        tomatoSuit.setPhosphorusLowThresholdKgHa(new BigDecimal("11.0"));
        tomatoSuit.setPhosphorusHighThresholdKgHa(new BigDecimal("25.0"));
        tomatoSuit.setPotassiumLowThresholdKgHa(new BigDecimal("120.0"));
        tomatoSuit.setPotassiumHighThresholdKgHa(new BigDecimal("280.0"));
    }

    @Test
    @DisplayName("Should evaluate high suitability when soil, pH, NPK, season, and weather match")
    void shouldScoreHighWithCompleteMatchingData() {
        SoilRecord soil = new SoilRecord();
        soil.setSoilType("Red Sandy Loam");
        soil.setPh(new BigDecimal("6.50"));
        soil.setNitrogen(new BigDecimal("320.0"));
        soil.setPhosphorus(new BigDecimal("18.0"));
        soil.setPotassium(new BigDecimal("200.0"));
        soil.setRecordedAt(LocalDate.now());
        soil.setNotes("[Drainage: Good drainage]");

        WeatherSnapshot weather = new WeatherSnapshot();
        weather.setTemperature(new BigDecimal("25.0"));

        when(userRepository.findByEmail("farmer@example.com")).thenReturn(Optional.of(farmer));
        when(fieldRepository.findByIdAndFarmUserId(500L, 10L)).thenReturn(Optional.of(field));
        when(soilRecordRepository.findAllByFieldIdAndFieldFarmUserId(500L, 10L)).thenReturn(List.of(soil));
        when(weatherSnapshotRepository.findFirstByFarmIdAndFarmUserIdOrderByObservedAtDesc(100L, 10L)).thenReturn(Optional.of(weather));
        when(cropKnowledgeRepository.findByIsActiveTrueOrderByCropNameAsc()).thenReturn(List.of(tomato));
        when(cropSuitabilityRepository.findByCropKnowledgeId(1L)).thenReturn(Optional.of(tomatoSuit));
        when(cropVarietyRepository.findByCropKnowledgeIdOrderByVarietyNameAsc(1L)).thenReturn(List.of());

        CropRecommendationRequest req = new CropRecommendationRequest();
        req.setFieldId(500L);
        req.setSeason("Rabi");

        List<CropRecommendationResponse> res = recommendationService.evaluateRecommendations(req, "farmer@example.com");
        assertThat(res).hasSize(1);
        CropRecommendationResponse rec = res.get(0);
        assertThat(rec.getSuitabilityScore()).isEqualTo(100);
        assertThat(rec.getSuitabilityLabel()).isEqualTo("HIGH");
        assertThat(rec.getConfidenceLevel()).isEqualTo("HIGH");
        assertThat(rec.getSoilTestRecommended()).isFalse();
        assertThat(rec.getMissingParameters()).isEmpty();
    }

    @Test
    @DisplayName("Missing soil test data must reduce confidence and flag soilTestRecommended")
    void shouldReduceConfidenceWhenSoilDataMissing() {
        when(userRepository.findByEmail("farmer@example.com")).thenReturn(Optional.of(farmer));
        when(fieldRepository.findByIdAndFarmUserId(500L, 10L)).thenReturn(Optional.of(field));
        when(soilRecordRepository.findAllByFieldIdAndFieldFarmUserId(500L, 10L)).thenReturn(List.of());
        when(weatherSnapshotRepository.findFirstByFarmIdAndFarmUserIdOrderByObservedAtDesc(100L, 10L)).thenReturn(Optional.empty());
        when(cropKnowledgeRepository.findByIsActiveTrueOrderByCropNameAsc()).thenReturn(List.of(tomato));
        when(cropSuitabilityRepository.findByCropKnowledgeId(1L)).thenReturn(Optional.of(tomatoSuit));
        when(cropVarietyRepository.findByCropKnowledgeIdOrderByVarietyNameAsc(1L)).thenReturn(List.of());

        CropRecommendationRequest req = new CropRecommendationRequest();
        req.setFieldId(500L);
        req.setSeason("Rabi");

        List<CropRecommendationResponse> res = recommendationService.evaluateRecommendations(req, "farmer@example.com");
        CropRecommendationResponse rec = res.get(0);
        assertThat(rec.getConfidenceLevel()).isEqualTo("LOW");
        assertThat(rec.getSoilTestRecommended()).isTrue();
        assertThat(rec.getMissingParameters()).contains("Soil pH", "Nitrogen (N)", "Phosphorus (P)", "Potassium (K)", "Drainage");
        assertThat(rec.getSuitabilityScore()).isLessThan(75);
    }

    @Test
    @DisplayName("Should reject recommendation evaluation for unowned field")
    void shouldRejectUnownedField() {
        when(userRepository.findByEmail("farmer@example.com")).thenReturn(Optional.of(farmer));
        when(fieldRepository.findByIdAndFarmUserId(999L, 10L)).thenReturn(Optional.empty());

        CropRecommendationRequest req = new CropRecommendationRequest();
        req.setFieldId(999L);

        assertThatThrownBy(() -> recommendationService.evaluateRecommendations(req, "farmer@example.com"))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}

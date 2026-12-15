package com.agritrack;

import com.agritrack.dto.CropScheduleResponse;
import com.agritrack.dto.CropScheduleTaskResponse;
import com.agritrack.dto.GenerateCropScheduleRequest;
import com.agritrack.dto.ScheduleTaskActionRequest;
import com.agritrack.entity.*;
import com.agritrack.exception.ResourceNotFoundException;
import com.agritrack.repository.*;
import com.agritrack.service.CropScheduleService;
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
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("CropScheduleService Unit Tests")
class CropScheduleServiceTest {

    @Mock private CropScheduleRepository cropScheduleRepository;
    @Mock private CropScheduleTaskRepository cropScheduleTaskRepository;
    @Mock private CropKnowledgeRepository cropKnowledgeRepository;
    @Mock private CropVarietyRepository cropVarietyRepository;
    @Mock private CropSuitabilityRepository cropSuitabilityRepository;
    @Mock private CropActivityTemplateRepository templateRepository;
    @Mock private CropCycleRepository cropCycleRepository;
    @Mock private FieldRepository fieldRepository;
    @Mock private SoilRecordRepository soilRecordRepository;
    @Mock private WeatherSnapshotRepository weatherSnapshotRepository;
    @Mock private ActivityRepository activityRepository;
    @Mock private IrrigationScheduleRepository irrigationScheduleRepository;
    @Mock private NotificationRepository notificationRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks
    private CropScheduleService scheduleService;

    private User farmer;
    private Farm farm;
    private Field field;
    private CropKnowledge tomato;
    private CropGrowthStage stagePrep;
    private CropGrowthStage stageVeg;
    private CropRecommendationSource source;

    @BeforeEach
    void setUp() {
        farmer = new User();
        farmer.setId(10L);
        farmer.setEmail("farmer@example.com");
        farmer.setFullName("Ramesh");

        farm = new Farm();
        farm.setId(100L);
        farm.setUser(farmer);
        farm.setFarmName("Demo Farm");

        field = new Field();
        field.setId(500L);
        field.setFarm(farm);
        field.setFieldName("North Field");
        field.setArea(new BigDecimal("2.47105")); // Exactly 1 hectare
        field.setAreaUnit("Acres");
        field.setIrrigationType("Drip Irrigation");

        source = new CropRecommendationSource();
        source.setId(1L);
        source.setOrganization("TNAU");
        source.setTitle("Tomato Guide");
        source.setSourceUrl("https://agritech.tnau.ac.in/");

        tomato = new CropKnowledge();
        tomato.setId(1L);
        tomato.setCropName("Tomato");
        tomato.setReferenceEventType("DAT");
        tomato.setDurationMinDays(115);
        tomato.setDurationMaxDays(140);

        stagePrep = new CropGrowthStage();
        stagePrep.setId(1L);
        stagePrep.setStageName("Land & Nursery Preparation");

        stageVeg = new CropGrowthStage();
        stageVeg.setId(3L);
        stageVeg.setStageName("Vegetative Growth");
    }

    @Test
    @DisplayName("Hectare to acre conversion must be accurate (1 ha = 2.47105 acres)")
    void shouldConvertPerHectareToAcresAccurately() {
        BigDecimal converted = CropScheduleService.convertPerHectareToAcres(
                new BigDecimal("100.00"), new BigDecimal("2.47105"));
        assertThat(converted).isEqualByComparingTo(new BigDecimal("100.00"));

        BigDecimal fiveAcres = CropScheduleService.convertPerHectareToAcres(
                new BigDecimal("25.00"), new BigDecimal("5.00"));
        assertThat(fiveAcres).isEqualByComparingTo(new BigDecimal("50.59"));
    }

    @Test
    @DisplayName("Should generate PRE_PLANTING and DAT dates and attach weather alerts")
    void shouldGenerateScheduleWithAccurateDatesAndWeatherAlerts() {
        CropActivityTemplate nurseryTpl = new CropActivityTemplate();
        nurseryTpl.setId(2L);
        nurseryTpl.setGrowthStage(stagePrep);
        nurseryTpl.setCategory("SEED_PLANTING");
        nurseryTpl.setActivityType("Nursery Raising");
        nurseryTpl.setTitle("Raise Nursery");
        nurseryTpl.setDescription("Sow nursery");
        nurseryTpl.setReferenceEvent("PRE_PLANTING");
        nurseryTpl.setDayOffsetStart(-25);
        nurseryTpl.setRequirementLevel("MANDATORY");
        nurseryTpl.setRecommendedQuantityPerHa(new BigDecimal("0.40"));
        nurseryTpl.setQuantityUnit("kg/ha");
        nurseryTpl.setWeatherRuleTag("NONE");
        nurseryTpl.setSource(source);

        CropActivityTemplate sprayTpl = new CropActivityTemplate();
        sprayTpl.setId(11L);
        sprayTpl.setGrowthStage(stageVeg);
        sprayTpl.setCategory("CROP_PROTECTION");
        sprayTpl.setActivityType("IPM Spray Check");
        sprayTpl.setTitle("Conditional Spray");
        sprayTpl.setDescription("Scout first");
        sprayTpl.setReferenceEvent("DAT");
        sprayTpl.setDayOffsetStart(30);
        sprayTpl.setRequirementLevel("CONDITION_BASED");
        sprayTpl.setWeatherRuleTag("SPRAY_CHECK");
        sprayTpl.setSource(source);

        WeatherSnapshot windy = new WeatherSnapshot();
        windy.setWindSpeedKmh(new BigDecimal("24.0"));

        when(userRepository.findByEmail("farmer@example.com")).thenReturn(Optional.of(farmer));
        when(fieldRepository.findByIdAndFarmUserId(500L, 10L)).thenReturn(Optional.of(field));
        when(cropKnowledgeRepository.findById(1L)).thenReturn(Optional.of(tomato));
        when(cropCycleRepository.save(any(CropCycle.class))).thenAnswer(inv -> {
            CropCycle c = inv.getArgument(0);
            c.setId(77L);
            return c;
        });
        when(soilRecordRepository.findAllByFieldIdAndFieldFarmUserId(500L, 10L)).thenReturn(List.of());
        when(cropScheduleRepository.save(any(CropSchedule.class))).thenAnswer(inv -> {
            CropSchedule s = inv.getArgument(0);
            s.setId(88L);
            return s;
        });
        when(cropSuitabilityRepository.findByCropKnowledgeId(1L)).thenReturn(Optional.empty());
        when(weatherSnapshotRepository.findFirstByFarmIdAndFarmUserIdOrderByObservedAtDesc(100L, 10L)).thenReturn(Optional.of(windy));
        when(templateRepository.findByCropKnowledgeIdOrderByDayOffsetStartAsc(1L)).thenReturn(List.of(nurseryTpl, sprayTpl));
        when(cropScheduleTaskRepository.saveAll(anyList())).thenAnswer(inv -> {
            List<CropScheduleTask> list = inv.getArgument(0);
            long id = 1;
            for (CropScheduleTask t : list) t.setId(id++);
            return list;
        });
        when(cropScheduleTaskRepository.findByCropScheduleIdOrderByPlannedDateAscIdAsc(88L)).thenAnswer(inv -> List.of());

        GenerateCropScheduleRequest req = new GenerateCropScheduleRequest();
        req.setFieldId(500L);
        req.setCropKnowledgeId(1L);
        req.setPlantingDate(LocalDate.of(2026, 6, 15));
        req.setSeason("Kharif");

        CropScheduleResponse resp = scheduleService.generateSchedule(req, "farmer@example.com");
        assertThat(resp.getReferenceEventType()).isEqualTo("DAT");
        assertThat(resp.getExpectedHarvestStart()).isEqualTo(LocalDate.of(2026, 6, 15).plusDays(115));

        verify(cropScheduleTaskRepository).saveAll(argThat(tasks -> {
            List<CropScheduleTask> list = (List<CropScheduleTask>) tasks;
            return list.get(0).getPlannedDate().equals(LocalDate.of(2026, 5, 21))
                    && list.get(0).getRecommendedQuantity().compareTo(new BigDecimal("0.40")) == 0
                    && list.get(1).getPlannedDate().equals(LocalDate.of(2026, 7, 15))
                    && list.get(1).getWeatherAdvisoryNote().contains("Wind speed");
        }));
    }

    @Test
    @DisplayName("Idempotency: existing schedule for cropCycleId is returned without duplicates")
    void shouldReturnExistingScheduleIdempotently() {
        CropCycle cycle = new CropCycle();
        cycle.setId(77L);
        cycle.setField(field);
        cycle.setVariety("Pusa Ruby");

        CropSchedule existing = new CropSchedule();
        existing.setId(88L);
        existing.setCropCycle(cycle);
        existing.setCropKnowledge(tomato);
        existing.setPlantingDate(LocalDate.of(2026, 6, 15));

        when(userRepository.findByEmail("farmer@example.com")).thenReturn(Optional.of(farmer));
        when(fieldRepository.findByIdAndFarmUserId(500L, 10L)).thenReturn(Optional.of(field));
        when(cropKnowledgeRepository.findById(1L)).thenReturn(Optional.of(tomato));
        when(cropCycleRepository.findByIdAndFieldFarmUserId(77L, 10L)).thenReturn(Optional.of(cycle));
        when(cropScheduleRepository.findByCropCycleId(77L)).thenReturn(Optional.of(existing));
        when(cropScheduleTaskRepository.findByCropScheduleIdOrderByPlannedDateAscIdAsc(88L)).thenReturn(List.of());

        GenerateCropScheduleRequest req = new GenerateCropScheduleRequest();
        req.setFieldId(500L);
        req.setCropKnowledgeId(1L);
        req.setExistingCropCycleId(77L);
        req.setPlantingDate(LocalDate.of(2026, 6, 15));
        req.setSeason("Kharif");

        CropScheduleResponse resp = scheduleService.generateSchedule(req, "farmer@example.com");
        assertThat(resp.getId()).isEqualTo(88L);
        verify(cropScheduleRepository, never()).save(any());
        verify(cropScheduleTaskRepository, never()).saveAll(anyList());
    }

    @Test
    @DisplayName("Rescheduling planting date preserves COMPLETED tasks and shifts PENDING tasks")
    void shouldPreserveCompletedTasksWhenReschedulingPlantingDate() {
        CropCycle cycle = new CropCycle();
        cycle.setId(77L);
        cycle.setField(field);

        CropSchedule schedule = new CropSchedule();
        schedule.setId(88L);
        schedule.setCropCycle(cycle);
        schedule.setCropKnowledge(tomato);
        schedule.setPlantingDate(LocalDate.of(2026, 6, 1));

        CropScheduleTask completedTask = new CropScheduleTask();
        completedTask.setId(1L);
        completedTask.setCropSchedule(schedule);
        completedTask.setDayOffset(0);
        completedTask.setPlannedDate(LocalDate.of(2026, 6, 1));
        completedTask.setStatus("COMPLETED");

        CropScheduleTask pendingTask = new CropScheduleTask();
        pendingTask.setId(2L);
        pendingTask.setCropSchedule(schedule);
        pendingTask.setDayOffset(30);
        pendingTask.setPlannedDate(LocalDate.of(2026, 7, 1));
        pendingTask.setStatus("PENDING");

        when(userRepository.findByEmail("farmer@example.com")).thenReturn(Optional.of(farmer));
        when(cropScheduleRepository.findByIdAndCropCycleFieldFarmUserId(88L, 10L)).thenReturn(Optional.of(schedule));
        when(cropScheduleTaskRepository.findByCropScheduleIdOrderByPlannedDateAscIdAsc(88L))
                .thenReturn(List.of(completedTask, pendingTask));
        when(cropCycleRepository.save(any())).thenReturn(cycle);
        when(cropScheduleRepository.save(any())).thenReturn(schedule);

        ScheduleTaskActionRequest req = new ScheduleTaskActionRequest();
        req.setDate(LocalDate.of(2026, 6, 10));

        scheduleService.reschedulePlantingDate(88L, req, "farmer@example.com");

        assertThat(completedTask.getPlannedDate()).isEqualTo(LocalDate.of(2026, 6, 1));
        assertThat(pendingTask.getPlannedDate()).isEqualTo(LocalDate.of(2026, 7, 10));
    }

    @Test
    @DisplayName("Completing irrigation task creates IrrigationSchedule without duplicates")
    void shouldSyncIrrigationOnTaskCompletion() {
        CropCycle cycle = new CropCycle();
        cycle.setId(77L);
        cycle.setField(field);

        CropSchedule schedule = new CropSchedule();
        schedule.setId(88L);
        schedule.setCropCycle(cycle);
        schedule.setCropKnowledge(tomato);
        schedule.setIrrigationMethod("Drip Irrigation");

        CropScheduleTask irrTask = new CropScheduleTask();
        irrTask.setId(5L);
        irrTask.setCropSchedule(schedule);
        irrTask.setCategory("IRRIGATION");
        irrTask.setTitle("Life Irrigation");
        irrTask.setStatus("PENDING");

        when(userRepository.findByEmail("farmer@example.com")).thenReturn(Optional.of(farmer));
        when(cropScheduleTaskRepository.findByIdAndCropScheduleCropCycleFieldFarmUserId(5L, 10L))
                .thenReturn(Optional.of(irrTask));
        when(irrigationScheduleRepository.save(any(IrrigationSchedule.class))).thenAnswer(inv -> {
            IrrigationSchedule is = inv.getArgument(0);
            is.setId(999L);
            return is;
        });
        when(cropScheduleTaskRepository.save(any(CropScheduleTask.class))).thenAnswer(inv -> inv.getArgument(0));

        ScheduleTaskActionRequest req = new ScheduleTaskActionRequest();
        req.setDate(LocalDate.of(2026, 6, 18));
        req.setObservation("Soil moistened evenly");

        CropScheduleTaskResponse resp = scheduleService.completeTask(5L, req, "farmer@example.com");
        assertThat(resp.getStatus()).isEqualTo("COMPLETED");
        assertThat(resp.getLinkedIrrigationId()).isEqualTo(999L);
        verify(irrigationScheduleRepository, times(1)).save(any(IrrigationSchedule.class));
    }

    @Test
    @DisplayName("Cross-user access to task must throw ResourceNotFoundException")
    void shouldRejectCrossUserTaskAccess() {
        when(userRepository.findByEmail("farmer@example.com")).thenReturn(Optional.of(farmer));
        when(cropScheduleTaskRepository.findByIdAndCropScheduleCropCycleFieldFarmUserId(404L, 10L))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> scheduleService.skipTask(404L, new ScheduleTaskActionRequest(), "farmer@example.com"))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}

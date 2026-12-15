package com.agritrack.service;

import com.agritrack.dto.CropScheduleResponse;
import com.agritrack.dto.CropScheduleTaskResponse;
import com.agritrack.dto.GenerateCropScheduleRequest;
import com.agritrack.dto.ScheduleTaskActionRequest;
import com.agritrack.entity.*;
import com.agritrack.exception.ResourceNotFoundException;
import com.agritrack.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Generates and manages date-accurate Crop Lifecycle Calendars from verified agronomic templates.
 * Enforces ownership, idempotency, DAS/DAT separation, hectare-to-acre conversion,
 * weather-rule advisories, and synchronization with Activity, Irrigation, and Notification modules.
 */
@Service
public class CropScheduleService {

    public static final BigDecimal ACRES_PER_HECTARE = new BigDecimal("2.47105");
    private static final BigDecimal RAIN_THRESHOLD_MM = new BigDecimal("25.0");
    private static final int HUMIDITY_THRESHOLD_PCT = 85;
    private static final BigDecimal WIND_THRESHOLD_KMH = new BigDecimal("20.0");
    private static final BigDecimal TEMP_THRESHOLD_C = new BigDecimal("35.0");

    private final CropScheduleRepository cropScheduleRepository;
    private final CropScheduleTaskRepository cropScheduleTaskRepository;
    private final CropKnowledgeRepository cropKnowledgeRepository;
    private final CropVarietyRepository cropVarietyRepository;
    private final CropSuitabilityRepository cropSuitabilityRepository;
    private final CropActivityTemplateRepository templateRepository;
    private final CropCycleRepository cropCycleRepository;
    private final FieldRepository fieldRepository;
    private final SoilRecordRepository soilRecordRepository;
    private final WeatherSnapshotRepository weatherSnapshotRepository;
    private final ActivityRepository activityRepository;
    private final IrrigationScheduleRepository irrigationScheduleRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public CropScheduleService(
            CropScheduleRepository cropScheduleRepository,
            CropScheduleTaskRepository cropScheduleTaskRepository,
            CropKnowledgeRepository cropKnowledgeRepository,
            CropVarietyRepository cropVarietyRepository,
            CropSuitabilityRepository cropSuitabilityRepository,
            CropActivityTemplateRepository templateRepository,
            CropCycleRepository cropCycleRepository,
            FieldRepository fieldRepository,
            SoilRecordRepository soilRecordRepository,
            WeatherSnapshotRepository weatherSnapshotRepository,
            ActivityRepository activityRepository,
            IrrigationScheduleRepository irrigationScheduleRepository,
            NotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.cropScheduleRepository = cropScheduleRepository;
        this.cropScheduleTaskRepository = cropScheduleTaskRepository;
        this.cropKnowledgeRepository = cropKnowledgeRepository;
        this.cropVarietyRepository = cropVarietyRepository;
        this.cropSuitabilityRepository = cropSuitabilityRepository;
        this.templateRepository = templateRepository;
        this.cropCycleRepository = cropCycleRepository;
        this.fieldRepository = fieldRepository;
        this.soilRecordRepository = soilRecordRepository;
        this.weatherSnapshotRepository = weatherSnapshotRepository;
        this.activityRepository = activityRepository;
        this.irrigationScheduleRepository = irrigationScheduleRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CropScheduleResponse generateSchedule(GenerateCropScheduleRequest request, String userEmail) {
        User user = getUser(userEmail);

        Field field = fieldRepository.findByIdAndFarmUserId(request.getFieldId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Field not found with id: " + request.getFieldId()));

        CropKnowledge crop = cropKnowledgeRepository.findById(request.getCropKnowledgeId())
                .orElseThrow(() -> new ResourceNotFoundException("Crop knowledge not found with id: " + request.getCropKnowledgeId()));

        CropVariety variety = null;
        if (request.getVarietyId() != null) {
            variety = cropVarietyRepository.findById(request.getVarietyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Crop variety not found with id: " + request.getVarietyId()));
            if (!variety.getCropKnowledge().getId().equals(crop.getId())) {
                throw new IllegalArgumentException("Variety " + variety.getId() + " does not belong to crop " + crop.getCropName());
            }
        }

        // Resolve or create CropCycle
        CropCycle cropCycle;
        if (request.getExistingCropCycleId() != null) {
            cropCycle = cropCycleRepository.findByIdAndFieldFarmUserId(request.getExistingCropCycleId(), user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Crop cycle not found with id: " + request.getExistingCropCycleId()));
            if (!cropCycle.getField().getId().equals(field.getId())) {
                throw new IllegalArgumentException("Crop cycle does not belong to the selected field");
            }
            // Idempotency check: if schedule already exists for this crop cycle, return it cleanly
            Optional<CropSchedule> existing = cropScheduleRepository.findByCropCycleId(cropCycle.getId());
            if (existing.isPresent()) {
                return toScheduleResponse(existing.get());
            }
        } else {
            int durMin = variety != null ? variety.getDurationMinDays() : crop.getDurationMinDays();
            int durMax = variety != null ? variety.getDurationMaxDays() : crop.getDurationMaxDays();
            LocalDate expectedHarvest = request.getPlantingDate().plusDays(durMax);
            String varietyName = variety != null ? variety.getVarietyName() : "Standard";
            cropCycle = new CropCycle(
                    field,
                    crop.getCropName(),
                    varietyName,
                    request.getSeason().trim(),
                    request.getPlantingDate(),
                    expectedHarvest,
                    null,
                    "Sowing",
                    1,
                    0,
                    "Active",
                    "Generated with source-backed lifecycle schedule (" + crop.getReferenceEventType() + ")."
            );
            cropCycle = cropCycleRepository.save(cropCycle);
        }

        BigDecimal areaAcres = convertFieldAreaToAcres(field.getArea(), field.getAreaUnit());
        int durMin = variety != null ? variety.getDurationMinDays() : crop.getDurationMinDays();
        int durMax = variety != null ? variety.getDurationMaxDays() : crop.getDurationMaxDays();

        List<SoilRecord> soilRecords = soilRecordRepository.findAllByFieldIdAndFieldFarmUserId(field.getId(), user.getId());
        SoilRecord latestSoil = soilRecords.stream()
                .max(Comparator.comparing(s -> s.getRecordedAt() != null ? s.getRecordedAt() : LocalDate.MIN))
                .orElse(null);

        CropSchedule schedule = new CropSchedule();
        schedule.setCropCycle(cropCycle);
        schedule.setCropKnowledge(crop);
        schedule.setVariety(variety);
        schedule.setPlantingDate(request.getPlantingDate());
        schedule.setReferenceEventType(crop.getReferenceEventType());
        schedule.setFieldAreaAcres(areaAcres);
        schedule.setIrrigationMethod(request.getIrrigationMethod() != null && !request.getIrrigationMethod().isBlank()
                ? request.getIrrigationMethod().trim() : field.getIrrigationType());
        schedule.setSeason(request.getSeason().trim());
        schedule.setExpectedHarvestStart(request.getPlantingDate().plusDays(durMin));
        schedule.setExpectedHarvestEnd(request.getPlantingDate().plusDays(durMax));
        schedule.setSoilTestAvailable(latestSoil != null && latestSoil.getPh() != null);
        schedule.setStatus("ACTIVE");
        schedule = cropScheduleRepository.save(schedule);

        CropSuitability suit = cropSuitabilityRepository.findByCropKnowledgeId(crop.getId()).orElse(null);
        WeatherSnapshot latestWeather = weatherSnapshotRepository
                .findFirstByFarmIdAndFarmUserIdOrderByObservedAtDesc(field.getFarm().getId(), user.getId())
                .orElse(null);

        List<CropActivityTemplate> templates = templateRepository.findByCropKnowledgeIdOrderByDayOffsetStartAsc(crop.getId());
        List<CropScheduleTask> tasksToSave = new ArrayList<>();
        for (CropActivityTemplate tpl : templates) {
            if (tpl.getVariety() != null && (variety == null || !tpl.getVariety().getId().equals(variety.getId()))) {
                continue;
            }
            tasksToSave.add(buildTaskFromTemplate(schedule, tpl, areaAcres, latestSoil, suit, latestWeather));
        }
        cropScheduleTaskRepository.saveAll(tasksToSave);
        generateDueNotifications(user, field, cropCycle, tasksToSave);

        return toScheduleResponse(schedule);
    }

    @Transactional(readOnly = true)
    public List<CropScheduleResponse> getUserSchedules(String userEmail) {
        User user = getUser(userEmail);
        return cropScheduleRepository.findByCropCycleFieldFarmUserIdOrderByPlantingDateDesc(user.getId())
                .stream()
                .map(this::toScheduleResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CropScheduleResponse getScheduleByCropCycle(Long cropCycleId, String userEmail) {
        User user = getUser(userEmail);
        CropSchedule schedule = cropScheduleRepository.findByCropCycleIdAndCropCycleFieldFarmUserId(cropCycleId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Crop schedule not found for crop cycle: " + cropCycleId));
        return toScheduleResponse(schedule);
    }

    @Transactional(readOnly = true)
    public List<CropScheduleTaskResponse> getUpcomingTasks(int daysAhead, String userEmail) {
        User user = getUser(userEmail);
        LocalDate until = LocalDate.now().plusDays(Math.max(0, daysAhead));
        return cropScheduleTaskRepository.findUpcomingTasksForUser(user.getId(), until)
                .stream()
                .map(this::toTaskResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CropScheduleTaskResponse completeTask(Long taskId, ScheduleTaskActionRequest req, String userEmail) {
        User user = getUser(userEmail);
        CropScheduleTask task = cropScheduleTaskRepository
                .findByIdAndCropScheduleCropCycleFieldFarmUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Schedule task not found with id: " + taskId));

        LocalDate completionDate = (req != null && req.getDate() != null) ? req.getDate() : LocalDate.now();
        String observation = req != null ? req.getObservation() : null;

        task.setStatus("COMPLETED");
        task.setActualCompletionDate(completionDate);
        if (observation != null && !observation.isBlank()) {
            task.setFarmerObservation(observation.trim());
        }

        CropCycle cycle = task.getCropSchedule().getCropCycle();
        Field field = cycle.getField();

        // Sync with existing Irrigation or Activity module (preventing duplicates)
        if ("IRRIGATION".equalsIgnoreCase(task.getCategory())) {
            if (task.getLinkedIrrigationId() == null) {
                IrrigationSchedule irr = new IrrigationSchedule(
                        field,
                        cycle,
                        task.getTitle(),
                        task.getCropSchedule().getIrrigationMethod() != null ? task.getCropSchedule().getIrrigationMethod() : field.getIrrigationType(),
                        "Completed",
                        "Medium",
                        completionDate,
                        "07:00 AM",
                        req != null && req.getDurationMinutes() != null ? req.getDurationMinutes() : 45,
                        req != null ? req.getWaterVolumeLitres() : null,
                        null,
                        null,
                        BigDecimal.ZERO,
                        LocalDateTime.now(),
                        observation != null ? observation : task.getDescription()
                );
                irr = irrigationScheduleRepository.save(irr);
                task.setLinkedIrrigationId(irr.getId());
            }
        } else {
            if (task.getLinkedActivityId() == null) {
                Activity act = new Activity(
                        field,
                        cycle,
                        task.getActivityType(),
                        task.getTitle(),
                        "Completed",
                        "Medium",
                        completionDate,
                        "08:00 AM",
                        null,
                        user.getFullName(),
                        task.getRecommendedQuantity(),
                        task.getQuantityUnit(),
                        task.getDescription(),
                        observation
                );
                act = activityRepository.save(act);
                task.setLinkedActivityId(act.getId());
            }
        }

        CropScheduleTask saved = cropScheduleTaskRepository.save(task);
        return toTaskResponse(saved);
    }

    @Transactional
    public CropScheduleTaskResponse rescheduleTask(Long taskId, ScheduleTaskActionRequest req, String userEmail) {
        User user = getUser(userEmail);
        CropScheduleTask task = cropScheduleTaskRepository
                .findByIdAndCropScheduleCropCycleFieldFarmUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Schedule task not found with id: " + taskId));

        if (req == null || req.getDate() == null) {
            throw new IllegalArgumentException("New planned date is required");
        }
        if ("COMPLETED".equalsIgnoreCase(task.getStatus())) {
            throw new IllegalArgumentException("Completed tasks cannot be rescheduled");
        }

        task.setPlannedDate(req.getDate());
        task.setStatus("POSTPONED");
        if (req.getReason() != null && !req.getReason().isBlank()) {
            task.setFarmerObservation("Rescheduled: " + req.getReason().trim());
        }
        return toTaskResponse(cropScheduleTaskRepository.save(task));
    }

    @Transactional
    public CropScheduleTaskResponse skipTask(Long taskId, ScheduleTaskActionRequest req, String userEmail) {
        User user = getUser(userEmail);
        CropScheduleTask task = cropScheduleTaskRepository
                .findByIdAndCropScheduleCropCycleFieldFarmUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Schedule task not found with id: " + taskId));

        task.setStatus("SKIPPED");
        if (req != null && req.getReason() != null && !req.getReason().isBlank()) {
            task.setFarmerObservation("Skipped: " + req.getReason().trim());
        }
        return toTaskResponse(cropScheduleTaskRepository.save(task));
    }

    @Transactional
    public CropScheduleTaskResponse addObservation(Long taskId, ScheduleTaskActionRequest req, String userEmail) {
        User user = getUser(userEmail);
        CropScheduleTask task = cropScheduleTaskRepository
                .findByIdAndCropScheduleCropCycleFieldFarmUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Schedule task not found with id: " + taskId));

        if (req == null || req.getObservation() == null || req.getObservation().isBlank()) {
            throw new IllegalArgumentException("Observation text is required");
        }
        task.setFarmerObservation(req.getObservation().trim());
        return toTaskResponse(cropScheduleTaskRepository.save(task));
    }

    @Transactional
    public CropScheduleResponse reschedulePlantingDate(Long scheduleId, ScheduleTaskActionRequest req, String userEmail) {
        User user = getUser(userEmail);
        CropSchedule schedule = cropScheduleRepository.findByIdAndCropCycleFieldFarmUserId(scheduleId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Crop schedule not found with id: " + scheduleId));

        if (req == null || req.getDate() == null) {
            throw new IllegalArgumentException("New planting date is required");
        }

        LocalDate newPlantingDate = req.getDate();
        schedule.setPlantingDate(newPlantingDate);

        int durMin = schedule.getVariety() != null ? schedule.getVariety().getDurationMinDays() : schedule.getCropKnowledge().getDurationMinDays();
        int durMax = schedule.getVariety() != null ? schedule.getVariety().getDurationMaxDays() : schedule.getCropKnowledge().getDurationMaxDays();
        schedule.setExpectedHarvestStart(newPlantingDate.plusDays(durMin));
        schedule.setExpectedHarvestEnd(newPlantingDate.plusDays(durMax));

        CropCycle cycle = schedule.getCropCycle();
        cycle.setSowingDate(newPlantingDate);
        cycle.setExpectedHarvestDate(newPlantingDate.plusDays(durMax));
        cropCycleRepository.save(cycle);

        List<CropScheduleTask> tasks = cropScheduleTaskRepository.findByCropScheduleIdOrderByPlannedDateAscIdAsc(schedule.getId());
        for (CropScheduleTask t : tasks) {
            // Preserve COMPLETED and SKIPPED tasks untouched
            if ("COMPLETED".equalsIgnoreCase(t.getStatus()) || "SKIPPED".equalsIgnoreCase(t.getStatus())) {
                continue;
            }
            t.setPlannedDate(newPlantingDate.plusDays(t.getDayOffset()));
            if (t.getTemplate() != null && t.getTemplate().getDayOffsetEnd() != null) {
                t.setPlannedEndDate(newPlantingDate.plusDays(t.getTemplate().getDayOffsetEnd()));
            }
        }
        cropScheduleTaskRepository.saveAll(tasks);
        cropScheduleRepository.save(schedule);
        return toScheduleResponse(schedule);
    }

    private CropScheduleTask buildTaskFromTemplate(
            CropSchedule schedule,
            CropActivityTemplate tpl,
            BigDecimal areaAcres,
            SoilRecord soil,
            CropSuitability suit,
            WeatherSnapshot weather) {

        CropScheduleTask task = new CropScheduleTask();
        task.setCropSchedule(schedule);
        task.setTemplate(tpl);
        task.setGrowthStageName(tpl.getGrowthStage().getStageName());
        task.setCategory(tpl.getCategory());
        task.setActivityType(tpl.getActivityType());
        task.setTitle(tpl.getTitle());
        task.setDescription(tpl.getDescription());
        task.setReferenceEvent(tpl.getReferenceEvent());
        task.setDayOffset(tpl.getDayOffsetStart());
        task.setPlannedDate(schedule.getPlantingDate().plusDays(tpl.getDayOffsetStart()));
        task.setPlannedEndDate(tpl.getDayOffsetEnd() != null ? schedule.getPlantingDate().plusDays(tpl.getDayOffsetEnd()) : null);
        task.setRequirementLevel(tpl.getRequirementLevel());
        task.setRecommendedMaterial(tpl.getRecommendedMaterial());
        task.setApplicationMethod(tpl.getApplicationMethod());
        task.setTargetPestOrDisease(tpl.getTargetPestOrDisease());
        task.setConditionTrigger(tpl.getConditionTrigger());
        task.setPreHarvestIntervalDays(tpl.getPreHarvestIntervalDays());
        task.setSafetyPrecautions(tpl.getSafetyPrecautions());
        task.setSourceCitation(tpl.getSource().getOrganization() + " — " + tpl.getSource().getTitle() + " (" + tpl.getSource().getSourceUrl() + ")");
        task.setStatus("PENDING");

        // Area conversion & transparent nutrient note
        StringBuilder advisory = new StringBuilder();
        if (tpl.getAdvisoryNotes() != null) {
            advisory.append(tpl.getAdvisoryNotes());
        }

        if (tpl.getRecommendedQuantityPerHa() != null && tpl.getQuantityUnit() != null) {
            String unit = tpl.getQuantityUnit().trim();
            if (unit.endsWith("/ha")) {
                BigDecimal converted = convertPerHectareToAcres(tpl.getRecommendedQuantityPerHa(), areaAcres);
                String fieldUnit = unit.replace("/ha", "").trim();
                if ("t".equalsIgnoreCase(fieldUnit)) fieldUnit = "tonnes";

                if ("REDUCE_IF_HIGH_N".equalsIgnoreCase(tpl.getNutrientAdjustRule())
                        && soil != null && soil.getNitrogen() != null
                        && suit != null && suit.getNitrogenHighThresholdKgHa() != null
                        && soil.getNitrogen().compareTo(suit.getNitrogenHighThresholdKgHa()) > 0) {
                    converted = converted.multiply(new BigDecimal("0.75")).setScale(2, RoundingMode.HALF_UP);
                    advisory.append(" [Soil-test adjusted: reduced by 25% due to high soil N (").append(soil.getNitrogen()).append(" kg/ha).]");
                } else {
                    advisory.append(" [Baseline rate converted from ").append(tpl.getRecommendedQuantityPerHa())
                            .append(" ").append(unit).append(" for ").append(areaAcres).append(" acres.]");
                }
                task.setRecommendedQuantity(converted);
                task.setQuantityUnit(fieldUnit);
            } else {
                task.setRecommendedQuantity(tpl.getRecommendedQuantityPerHa());
                task.setQuantityUnit(unit);
            }
        } else {
            task.setRecommendedQuantity(null);
            task.setQuantityUnit(tpl.getQuantityUnit());
        }

        task.setAdvisoryNotes(advisory.toString().trim());
        task.setWeatherAdvisoryNote(evaluateWeatherNote(tpl.getWeatherRuleTag(), weather));
        return task;
    }

    public static BigDecimal convertPerHectareToAcres(BigDecimal perHaQuantity, BigDecimal areaAcres) {
        if (perHaQuantity == null || areaAcres == null) return null;
        return perHaQuantity
                .multiply(areaAcres)
                .divide(ACRES_PER_HECTARE, 2, RoundingMode.HALF_UP);
    }

    public static BigDecimal convertFieldAreaToAcres(BigDecimal area, String unit) {
        if (area == null) return BigDecimal.ONE;
        if (unit != null && unit.toLowerCase().contains("hectare")) {
            return area.multiply(ACRES_PER_HECTARE).setScale(2, RoundingMode.HALF_UP);
        }
        return area.setScale(2, RoundingMode.HALF_UP);
    }

    private String evaluateWeatherNote(String tag, WeatherSnapshot weather) {
        if (weather == null || tag == null || "NONE".equalsIgnoreCase(tag)) return null;
        if ("IRRIGATION_CHECK".equalsIgnoreCase(tag)
                && weather.getRainfallMm() != null
                && weather.getRainfallMm().compareTo(RAIN_THRESHOLD_MM) > 0) {
            return "Weather Alert: Rainfall (" + weather.getRainfallMm() + " mm) exceeds 25 mm. Review or postpone irrigation.";
        }
        if ("FUNGAL_WATCH".equalsIgnoreCase(tag)
                && weather.getHumidity() != null
                && weather.getHumidity() > HUMIDITY_THRESHOLD_PCT) {
            return "Weather Alert: High humidity (" + weather.getHumidity() + "%) > 85% increases fungal blight risk. Prioritize scouting.";
        }
        if ("SPRAY_CHECK".equalsIgnoreCase(tag)
                && weather.getWindSpeedKmh() != null
                && weather.getWindSpeedKmh().compareTo(WIND_THRESHOLD_KMH) > 0) {
            return "Weather Alert: Wind speed (" + weather.getWindSpeedKmh() + " km/h) > 20 km/h. Postpone any foliar spray.";
        }
        if (weather.getTemperature() != null && weather.getTemperature().compareTo(TEMP_THRESHOLD_C) > 0) {
            return "Weather Alert: Heat stress risk (" + weather.getTemperature() + " °C > 35 °C).";
        }
        return null;
    }

    private void generateDueNotifications(User user, Field field, CropCycle cycle, List<CropScheduleTask> tasks) {
        LocalDate horizon = LocalDate.now().plusDays(3);
        for (CropScheduleTask task : tasks) {
            if (!"PENDING".equalsIgnoreCase(task.getStatus()) || task.getPlannedDate().isAfter(horizon)) {
                continue;
            }
            String dedupKey = "SCHED_TASK_" + task.getId();
            if (notificationRepository.findByUserIdAndDedupKey(user.getId(), dedupKey).isPresent()) {
                continue;
            }
            String type = "IRRIGATION".equalsIgnoreCase(task.getCategory()) ? "IRRIGATION" : "CROP";
            Notification n = new Notification(
                    user,
                    field.getFarm(),
                    field,
                    cycle,
                    null,
                    type,
                    "INFO",
                    "Upcoming Task: " + task.getTitle(),
                    cycle.getCropName() + " (" + field.getFieldName() + ") — planned for " + task.getPlannedDate() + ".",
                    "/crop-calendar",
                    "Open Calendar",
                    dedupKey
            );
            notificationRepository.save(n);
        }
    }

    private CropScheduleResponse toScheduleResponse(CropSchedule s) {
        List<CropScheduleTask> tasks = cropScheduleTaskRepository.findByCropScheduleIdOrderByPlannedDateAscIdAsc(s.getId());
        int total = tasks.size();
        int completed = (int) tasks.stream().filter(t -> "COMPLETED".equalsIgnoreCase(t.getStatus())).count();
        int pct = total > 0 ? Math.round((completed * 100.0f) / total) : 0;

        CropCycle cycle = s.getCropCycle();
        Field field = cycle.getField();
        Farm farm = field.getFarm();

        CropScheduleResponse resp = new CropScheduleResponse();
        resp.setId(s.getId());
        resp.setCropCycleId(cycle.getId());
        resp.setFarmId(farm.getId());
        resp.setFarmName(farm.getFarmName());
        resp.setFieldId(field.getId());
        resp.setFieldName(field.getFieldName());
        resp.setFieldAreaAcres(s.getFieldAreaAcres());
        resp.setCropKnowledgeId(s.getCropKnowledge().getId());
        resp.setCropName(s.getCropKnowledge().getCropName());
        resp.setVarietyId(s.getVariety() != null ? s.getVariety().getId() : null);
        resp.setVarietyName(s.getVariety() != null ? s.getVariety().getVarietyName() : cycle.getVariety());
        resp.setPlantingDate(s.getPlantingDate());
        resp.setReferenceEventType(s.getReferenceEventType());
        resp.setIrrigationMethod(s.getIrrigationMethod());
        resp.setSeason(s.getSeason());
        resp.setExpectedHarvestStart(s.getExpectedHarvestStart());
        resp.setExpectedHarvestEnd(s.getExpectedHarvestEnd());
        resp.setSoilTestAvailable(s.getSoilTestAvailable());
        resp.setStatus(s.getStatus());
        resp.setTotalTasks(total);
        resp.setCompletedTasks(completed);
        resp.setPlannedProgressPercent(pct);
        resp.setTasks(tasks.stream().map(this::toTaskResponse).collect(Collectors.toList()));
        return resp;
    }

    private CropScheduleTaskResponse toTaskResponse(CropScheduleTask t) {
        CropSchedule s = t.getCropSchedule();
        CropCycle cycle = s.getCropCycle();
        Field field = cycle.getField();
        Farm farm = field.getFarm();

        CropScheduleTaskResponse dto = new CropScheduleTaskResponse();
        dto.setId(t.getId());
        dto.setCropScheduleId(s.getId());
        dto.setCropCycleId(cycle.getId());
        dto.setCropName(s.getCropKnowledge().getCropName());
        dto.setVarietyName(s.getVariety() != null ? s.getVariety().getVarietyName() : cycle.getVariety());
        dto.setFarmId(farm.getId());
        dto.setFarmName(farm.getFarmName());
        dto.setFieldId(field.getId());
        dto.setFieldName(field.getFieldName());
        dto.setGrowthStageName(t.getGrowthStageName());
        dto.setCategory(t.getCategory());
        dto.setActivityType(t.getActivityType());
        dto.setTitle(t.getTitle());
        dto.setDescription(t.getDescription());
        dto.setReferenceEvent(t.getReferenceEvent());
        dto.setDayOffset(t.getDayOffset());
        dto.setPlannedDate(t.getPlannedDate());
        dto.setPlannedEndDate(t.getPlannedEndDate());
        dto.setRequirementLevel(t.getRequirementLevel());
        dto.setRecommendedMaterial(t.getRecommendedMaterial());
        dto.setRecommendedQuantity(t.getRecommendedQuantity());
        dto.setQuantityUnit(t.getQuantityUnit());
        dto.setApplicationMethod(t.getApplicationMethod());
        dto.setTargetPestOrDisease(t.getTargetPestOrDisease());
        dto.setConditionTrigger(t.getConditionTrigger());
        dto.setPreHarvestIntervalDays(t.getPreHarvestIntervalDays());
        dto.setSafetyPrecautions(t.getSafetyPrecautions());
        dto.setAdvisoryNotes(t.getAdvisoryNotes());
        dto.setWeatherAdvisoryNote(t.getWeatherAdvisoryNote());
        dto.setSourceCitation(t.getSourceCitation());
        dto.setStatus(t.getStatus());
        dto.setActualCompletionDate(t.getActualCompletionDate());
        dto.setFarmerObservation(t.getFarmerObservation());
        dto.setLinkedActivityId(t.getLinkedActivityId());
        dto.setLinkedIrrigationId(t.getLinkedIrrigationId());
        return dto;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }
}

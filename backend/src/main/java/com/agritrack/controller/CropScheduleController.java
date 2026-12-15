package com.agritrack.controller;

import com.agritrack.dto.*;
import com.agritrack.service.CropScheduleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/crop-schedules")
public class CropScheduleController {

    private final CropScheduleService scheduleService;

    public CropScheduleController(CropScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<CropScheduleResponse>> generateSchedule(
            @Valid @RequestBody GenerateCropScheduleRequest request,
            Authentication authentication) {
        CropScheduleResponse response = scheduleService.generateSchedule(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Crop lifecycle schedule generated successfully"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CropScheduleResponse>>> getUserSchedules(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(scheduleService.getUserSchedules(authentication.getName()), "Crop schedules retrieved successfully"));
    }

    @GetMapping("/crop-cycle/{cropCycleId}")
    public ResponseEntity<ApiResponse<CropScheduleResponse>> getScheduleByCropCycle(
            @PathVariable Long cropCycleId,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(scheduleService.getScheduleByCropCycle(cropCycleId, authentication.getName()), "Crop schedule retrieved successfully"));
    }

    @GetMapping("/today")
    public ResponseEntity<ApiResponse<List<CropScheduleTaskResponse>>> getUpcomingTasks(
            @RequestParam(defaultValue = "7") int daysAhead,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(scheduleService.getUpcomingTasks(daysAhead, authentication.getName()), "Upcoming farm tasks retrieved successfully"));
    }

    @PostMapping("/tasks/{taskId}/complete")
    public ResponseEntity<ApiResponse<CropScheduleTaskResponse>> completeTask(
            @PathVariable Long taskId,
            @RequestBody(required = false) ScheduleTaskActionRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(scheduleService.completeTask(taskId, request, authentication.getName()), "Task marked as completed"));
    }

    @PutMapping("/tasks/{taskId}/reschedule")
    public ResponseEntity<ApiResponse<CropScheduleTaskResponse>> rescheduleTask(
            @PathVariable Long taskId,
            @RequestBody ScheduleTaskActionRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(scheduleService.rescheduleTask(taskId, request, authentication.getName()), "Task rescheduled successfully"));
    }

    @PostMapping("/tasks/{taskId}/skip")
    public ResponseEntity<ApiResponse<CropScheduleTaskResponse>> skipTask(
            @PathVariable Long taskId,
            @RequestBody(required = false) ScheduleTaskActionRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(scheduleService.skipTask(taskId, request, authentication.getName()), "Task skipped"));
    }

    @PostMapping("/tasks/{taskId}/observation")
    public ResponseEntity<ApiResponse<CropScheduleTaskResponse>> addObservation(
            @PathVariable Long taskId,
            @RequestBody ScheduleTaskActionRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(scheduleService.addObservation(taskId, request, authentication.getName()), "Observation saved"));
    }

    @PutMapping("/{scheduleId}/planting-date")
    public ResponseEntity<ApiResponse<CropScheduleResponse>> reschedulePlantingDate(
            @PathVariable Long scheduleId,
            @RequestBody ScheduleTaskActionRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(scheduleService.reschedulePlantingDate(scheduleId, request, authentication.getName()), "Planting date updated and future tasks recalculated"));
    }
}

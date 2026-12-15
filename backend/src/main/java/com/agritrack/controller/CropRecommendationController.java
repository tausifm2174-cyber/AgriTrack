package com.agritrack.controller;

import com.agritrack.dto.*;
import com.agritrack.service.CropRecommendationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class CropRecommendationController {

    private final CropRecommendationService recommendationService;

    public CropRecommendationController(CropRecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @PostMapping("/crop-recommendations/evaluate")
    public ResponseEntity<ApiResponse<List<CropRecommendationResponse>>> evaluate(
            @Valid @RequestBody CropRecommendationRequest request,
            Authentication authentication) {
        List<CropRecommendationResponse> results = recommendationService.evaluateRecommendations(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success(results, "Crop recommendations evaluated successfully"));
    }

    @GetMapping("/crop-knowledge")
    public ResponseEntity<ApiResponse<List<CropKnowledgeResponse>>> getAllKnowledge() {
        return ResponseEntity.ok(ApiResponse.success(recommendationService.getAllCropKnowledge(), "Crop knowledge retrieved successfully"));
    }

    @GetMapping("/crop-knowledge/{id}")
    public ResponseEntity<ApiResponse<CropKnowledgeResponse>> getKnowledgeById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(recommendationService.getCropKnowledgeById(id), "Crop knowledge retrieved successfully"));
    }

    @PostMapping("/crop-knowledge/templates")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CropKnowledgeResponse.ActivityTemplateDto>> createTemplate(
            @Valid @RequestBody CropActivityTemplateRequest request) {
        CropKnowledgeResponse.ActivityTemplateDto created = recommendationService.createActivityTemplate(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(created, "Crop activity template created successfully"));
    }
}

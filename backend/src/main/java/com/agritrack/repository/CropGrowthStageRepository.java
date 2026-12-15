package com.agritrack.repository;

import com.agritrack.entity.CropGrowthStage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropGrowthStageRepository extends JpaRepository<CropGrowthStage, Long> {
    List<CropGrowthStage> findByCropKnowledgeIdOrderByStageOrderAsc(Long cropKnowledgeId);
}

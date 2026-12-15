package com.agritrack.repository;

import com.agritrack.entity.CropSuitability;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CropSuitabilityRepository extends JpaRepository<CropSuitability, Long> {
    Optional<CropSuitability> findByCropKnowledgeId(Long cropKnowledgeId);
}

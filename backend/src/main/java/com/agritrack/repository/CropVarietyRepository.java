package com.agritrack.repository;

import com.agritrack.entity.CropVariety;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropVarietyRepository extends JpaRepository<CropVariety, Long> {
    List<CropVariety> findByCropKnowledgeIdOrderByVarietyNameAsc(Long cropKnowledgeId);
}

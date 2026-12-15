package com.agritrack.repository;

import com.agritrack.entity.CropKnowledge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CropKnowledgeRepository extends JpaRepository<CropKnowledge, Long> {
    List<CropKnowledge> findByIsActiveTrueOrderByCropNameAsc();
    Optional<CropKnowledge> findByCropNameIgnoreCase(String cropName);
}

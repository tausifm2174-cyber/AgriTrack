package com.agritrack.repository;

import com.agritrack.entity.CropActivityTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropActivityTemplateRepository extends JpaRepository<CropActivityTemplate, Long> {
    List<CropActivityTemplate> findByCropKnowledgeIdOrderByDayOffsetStartAsc(Long cropKnowledgeId);
}

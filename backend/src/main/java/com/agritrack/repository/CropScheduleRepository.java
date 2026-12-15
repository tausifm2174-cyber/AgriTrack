package com.agritrack.repository;

import com.agritrack.entity.CropSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CropScheduleRepository extends JpaRepository<CropSchedule, Long> {
    Optional<CropSchedule> findByCropCycleId(Long cropCycleId);
    Optional<CropSchedule> findByCropCycleIdAndCropCycleFieldFarmUserId(Long cropCycleId, Long userId);
    Optional<CropSchedule> findByIdAndCropCycleFieldFarmUserId(Long id, Long userId);
    List<CropSchedule> findByCropCycleFieldFarmUserIdOrderByPlantingDateDesc(Long userId);
}

package com.agritrack.repository;

import com.agritrack.entity.CropScheduleTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CropScheduleTaskRepository extends JpaRepository<CropScheduleTask, Long> {
    List<CropScheduleTask> findByCropScheduleIdOrderByPlannedDateAscIdAsc(Long cropScheduleId);

    Optional<CropScheduleTask> findByIdAndCropScheduleCropCycleFieldFarmUserId(Long id, Long userId);

    @Query("SELECT t FROM CropScheduleTask t " +
           "WHERE t.cropSchedule.cropCycle.field.farm.user.id = :userId " +
           "AND t.status IN ('PENDING', 'POSTPONED') " +
           "AND t.plannedDate <= :untilDate " +
           "ORDER BY t.plannedDate ASC, t.id ASC")
    List<CropScheduleTask> findUpcomingTasksForUser(@Param("userId") Long userId, @Param("untilDate") LocalDate untilDate);
}

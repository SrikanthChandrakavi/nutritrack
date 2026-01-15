package com.nutritrack.repository;

import com.nutritrack.model.NutritionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface NutritionLogRepository extends JpaRepository<NutritionLog, Long> {
    List<NutritionLog> findByUserId(Long userId);

    List<NutritionLog> findByUserIdAndConsumedAtBetween(Long userId, LocalDateTime start, LocalDateTime end);
}

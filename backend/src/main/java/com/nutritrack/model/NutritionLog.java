package com.nutritrack.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "nutrition_logs")
@Data
public class NutritionLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "meal_id", nullable = true)
    private Meal meal;

    private LocalDateTime consumedAt;

    private Double portionSize; // multiplier, default 1.0

    // Direct Quick-Log Fields (optional, overrides meal if present)
    private Integer calories;
    private Integer protein;
    private Integer carbs;
    private Integer fat;
}

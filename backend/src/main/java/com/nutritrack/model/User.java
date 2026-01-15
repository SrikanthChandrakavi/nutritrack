package com.nutritrack.model;

import jakarta.persistence.*;
import lombok.Data;
import java.util.Set;

@Entity
@Data
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    private String email;

    private String profilePicture;

    @Enumerated(EnumType.STRING)
    private Role role;

    // Health Goals & Metrics
    private Integer targetCalories;
    private Integer targetProtein;
    private Integer targetCarbs;
    private Integer targetFat;

    // Daily Activity
    private Integer dailySteps = 0;
    private Integer burnedCalories = 0;

    // Advanced Profile Data
    private Integer age;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    private Double height; // in cm
    private Double weight; // in kg

    @Enumerated(EnumType.STRING)
    private ActivityLevel activityLevel;

    @Enumerated(EnumType.STRING)
    private FitnessGoal fitnessGoal;

    @Enumerated(EnumType.STRING)
    private DietPreference dietPreference;

    @Enumerated(EnumType.STRING)
    private HealthCondition healthCondition;

    public enum Role {
        USER, ADMIN
    }

    public enum Gender {
        MALE, FEMALE
    }

    public enum ActivityLevel {
        SEDENTARY, LIGHTLY_ACTIVE, MODERATELY_ACTIVE, VERY_ACTIVE
    }

    public enum FitnessGoal {
        FAT_LOSS, WEIGHT_LOSS, MUSCLE_GAIN, MAINTENANCE
    }

    public enum DietPreference {
        NORMAL, HIGH_PROTEIN, LOW_CARB, VEGETARIAN
    }

    public enum HealthCondition {
        NONE, DIABETIC, CARDIAC
    }
}

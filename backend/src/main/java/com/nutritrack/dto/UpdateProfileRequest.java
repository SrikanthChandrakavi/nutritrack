package com.nutritrack.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    // Manual overrides (optional)
    private Integer targetCalories;

    // Core Metrics
    private Integer age;
    private String gender; // MALE, FEMALE
    private Double height;
    private Double weight;
    private String activityLevel;
    private String fitnessGoal;
    private String dietPreference;
    private String healthCondition;
    private String profilePicture;
}

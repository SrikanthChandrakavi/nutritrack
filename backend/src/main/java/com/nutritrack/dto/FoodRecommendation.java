package com.nutritrack.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.List;

@Data
@AllArgsConstructor
public class FoodRecommendation {
    private String name;
    private int calories;
    private int protein;
    private int carbs;
    private int fat;
    private List<String> tags;
    private String imageEmoji;
    private String description;
    private String mealType;
    private String imageUrl;
}

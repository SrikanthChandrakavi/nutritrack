package com.nutritrack.controller;

import com.nutritrack.model.NutritionLog;
import com.nutritrack.service.NutritionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/nutrition")
@CrossOrigin(origins = "http://localhost:5173")
public class NutritionController {

    @Autowired
    private NutritionService nutritionService;

    @GetMapping("/logs/{userId}")
    public List<NutritionLog> getUserLogs(@PathVariable Long userId) {
        return nutritionService.getUserLogs(userId);
    }

    @PostMapping("/log")
    public NutritionLog logMeal(@RequestBody NutritionLog log) {
        nutritionService.logMeal(log);
        return log;
    }

    @GetMapping("/daily/{userId}")
    public com.nutritrack.dto.DailyNutritionSummary getDailySummary(@PathVariable Long userId) {
        return nutritionService.getDailySummary(userId);
    }

    @GetMapping("/recommendations/{userId}")
    public List<com.nutritrack.dto.FoodRecommendation> getRecommendations(
            @PathVariable Long userId,
            @RequestParam(required = false) String date) {
        return nutritionService.getRecommendations(userId, date);
    }
}

package com.nutritrack.service;

import com.nutritrack.model.NutritionLog;
import com.nutritrack.model.User;
import com.nutritrack.repository.NutritionLogRepository;
import com.nutritrack.repository.UserRepository;
import com.nutritrack.dto.FoodRecommendation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.ArrayList;
import java.util.Collections;
import java.util.stream.Collectors;

@Service
public class NutritionService {

        @Autowired
        private NutritionLogRepository logRepository;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private com.nutritrack.repository.MealRepository mealRepository;

        public List<NutritionLog> getUserLogs(Long userId) {
                return logRepository.findByUserId(userId);
        }

        // Additional logic for calculating daily totals could go here
        public void logMeal(NutritionLog log) {
                // If a meal object is provided but not saved (no ID), handling it.
                if (log.getMeal() != null && log.getMeal().getId() == null) {
                        String mealName = log.getMeal().getName();
                        // Try to find existing meal by exact name match (using the list search)
                        // This uses the existing repository method to avoid changing repository
                        // interface if not needed
                        // Ideally we'd add findByName, but findByNameContainingIgnoreCase works if we
                        // filter exact.
                        List<com.nutritrack.model.Meal> existing = mealRepository
                                        .findByNameContainingIgnoreCase(mealName);

                        com.nutritrack.model.Meal match = existing.stream()
                                        .filter(m -> m.getName().equalsIgnoreCase(mealName))
                                        .findFirst()
                                        .orElse(null);

                        if (match != null) {
                                log.setMeal(match);
                        } else {
                                // Save the new meal
                                mealRepository.save(log.getMeal());
                        }
                }
                // Fallback: If no meal is attached at all, attach a placeholder
                else if (log.getMeal() == null) {
                        com.nutritrack.model.Meal placeholder = mealRepository
                                        .findByNameContainingIgnoreCase("Quick Entry")
                                        .stream().findFirst().orElse(null);

                        if (placeholder == null) {
                                placeholder = new com.nutritrack.model.Meal();
                                placeholder.setName("Quick Entry");
                                placeholder.setDescription("Placeholder for quick logs");
                                placeholder.setCalories(0);
                                placeholder.setProtein(0);
                                placeholder.setCarbs(0);
                                placeholder.setFat(0);
                                placeholder = mealRepository.save(placeholder);
                        }
                        log.setMeal(placeholder);
                }
                logRepository.save(log);
        }

        public com.nutritrack.dto.DailyNutritionSummary getDailySummary(Long userId) {
                java.time.LocalDateTime startOfDay = java.time.LocalDate.now().atStartOfDay();
                java.time.LocalDateTime endOfDay = java.time.LocalDate.now().plusDays(1).atStartOfDay();

                List<NutritionLog> logs = logRepository.findByUserIdAndConsumedAtBetween(userId, startOfDay, endOfDay);

                int calories = 0, protein = 0, carbs = 0, fat = 0;

                for (NutritionLog log : logs) {
                        // Assuming portionSize is a multiplier. If null, default to 1.0.
                        double portion = log.getPortionSize() != null ? log.getPortionSize() : 1.0;

                        // We need to fetch the Meal details for each log.
                        // Ideally NutritionLog should have a Meal entity reference actively fetched.
                        // Let's assume NutritionLog has a getMeal() method that works (JPA mapping).
                        // 1. Prioritize Direct Quick-Log Values
                        if (log.getCalories() != null) {
                                calories += (int) (log.getCalories() * portion);
                                protein += (int) ((log.getProtein() != null ? log.getProtein() : 0) * portion);
                                carbs += (int) ((log.getCarbs() != null ? log.getCarbs() : 0) * portion);
                                fat += (int) ((log.getFat() != null ? log.getFat() : 0) * portion);
                        }
                        // 2. Fallback to Meal Entity
                        else if (log.getMeal() != null) {
                                calories += (int) (log.getMeal().getCalories() * portion);
                                protein += (int) (log.getMeal().getProtein() * portion);
                                carbs += (int) (log.getMeal().getCarbs() * portion);
                                fat += (int) (log.getMeal().getFat() * portion);
                        }
                }

                return new com.nutritrack.dto.DailyNutritionSummary(calories, protein, carbs, fat);
        }

        public List<FoodRecommendation> getRecommendations(Long userId, String dateStr) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                // Determine date for menu rotation
                java.time.LocalDate date = (dateStr != null) ? java.time.LocalDate.parse(dateStr)
                                : java.time.LocalDate.now();
                long seed = date.toEpochDay(); // Unique seed per day

                // Use Static Logic directly
                List<FoodRecommendation> allFoods = getStaticFoodDatabase();

                // Filter based on Diet
                if (user.getDietPreference() == User.DietPreference.VEGETARIAN) {
                        allFoods.removeIf(f -> f.getTags().contains("Meat") || f.getTags().contains("Fish"));
                } else if (user.getDietPreference() == User.DietPreference.LOW_CARB) {
                        allFoods.removeIf(f -> f.getCarbs() > 30);
                }

                // Filter based on Health
                if (user.getHealthCondition() == User.HealthCondition.DIABETIC) {
                        allFoods.removeIf(f -> f.getCarbs() > 45 || f.getTags().contains("Sugary"));
                }

                // Score items first to know what's best
                allFoods.sort((f1, f2) -> calculateScore(f2, user) - calculateScore(f1, user)); // Descending score

                // 2024 UPDATE: All Mondays Same, Weekly Rotation
                // Group by Type
                java.util.Map<String, List<FoodRecommendation>> byType = allFoods.stream()
                                .collect(java.util.stream.Collectors.groupingBy(FoodRecommendation::getMealType));

                List<FoodRecommendation> weeklyMenu = new ArrayList<>();
                // Seed based on DayOfWeek (1=Mon, 7=Sun). Ensures consistent menu for each
                // weekday.
                long daySeed = date.getDayOfWeek().getValue();
                java.util.Random rng = new java.util.Random(daySeed);

                for (String type : List.of("Breakfast", "Lunch", "Dinner", "Snack")) {
                        List<FoodRecommendation> candidates = byType.getOrDefault(type, new ArrayList<>());

                        // Shuffle this category deterministically for the day
                        Collections.shuffle(candidates, rng);

                        // Pick top 2 items
                        // This ensures variety (different shuffle per day)
                        // and non-repetition (picking subset)
                        weeklyMenu.addAll(candidates.stream().limit(2).collect(java.util.stream.Collectors.toList()));
                }

                // Sort fallback? No, keep grouped by meal type?
                // Frontend might expect specific order, but usually renders by map.
                // Let's sort final list by MealType order for cleaner JSON response?
                // Currently frontend filters by active tab, so order doesn't strictly matter.

                return weeklyMenu;
        }

        private void ensureMealTypePresent(List<FoodRecommendation> menu, List<FoodRecommendation> allFoods,
                        String type) {
                boolean hasType = menu.stream().anyMatch(f -> f.getMealType().equalsIgnoreCase(type));
                if (!hasType) {
                        // Find best fit from allFoods that matches type
                        allFoods.stream()
                                        .filter(f -> f.getMealType().equalsIgnoreCase(type))
                                        .findFirst()
                                        .ifPresent(menu::add);
                }
        }

        private int calculateScore(FoodRecommendation food, User user) {
                int score = 0;

                // Base score priority on Goal
                if (user.getFitnessGoal() == User.FitnessGoal.MUSCLE_GAIN) {
                        score += food.getProtein() * 3; // Heavily favor protein
                        if (food.getCalories() > 400)
                                score += 20; // Surplus needed
                } else if (user.getFitnessGoal() == User.FitnessGoal.WEIGHT_LOSS) {
                        score += (500 - food.getCalories()) / 5; // Favor lower calories
                        score += food.getProtein() * 2; // Protein keeps full
                } else if (user.getFitnessGoal() == User.FitnessGoal.FAT_LOSS) {
                        score += (400 - food.getCalories()) / 4; // Stricter calorie control
                        if (food.getCarbs() < 20)
                                score += 30; // Keto/Low Carb favor
                        score += food.getProtein() * 2;
                } else { // MAINTENANCE
                        score += food.getProtein() + food.getTags().size() * 5; // Balanced
                        if (food.getCalories() > 300 && food.getCalories() < 600)
                                score += 20; // Moderate calories
                }

                // Health Condition Penalties/Bonuses
                if (user.getHealthCondition() == User.HealthCondition.DIABETIC) {
                        if (food.getTags().contains("Sugary") || food.getCarbs() > 50)
                                score -= 100; // Avoid sugar/high carb
                        if (food.getTags().contains("Low GI") || food.getTags().contains("High Fiber"))
                                score += 50;
                }

                if (user.getHealthCondition() == User.HealthCondition.CARDIAC) {
                        if (food.getTags().contains("High Sodium") || food.getTags().contains("Processed"))
                                score -= 100;
                        if (food.getTags().contains("Heart Healthy") || food.getTags().contains("Low Sodium"))
                                score += 50;
                }

                // Diet Preference Penalties/Bonuses
                if (user.getDietPreference() == User.DietPreference.VEGETARIAN) {
                        if (food.getTags().contains("Meat") || food.getTags().contains("Fish"))
                                score -= 1000;
                        if (food.getTags().contains("Vegetarian"))
                                score += 100;
                } else if (user.getDietPreference() == User.DietPreference.LOW_CARB) {
                        if (food.getCarbs() > 30)
                                score -= 50;
                } else if (user.getDietPreference() == User.DietPreference.HIGH_PROTEIN) {
                        score += food.getProtein();
                }

                return score;
        }

        private List<FoodRecommendation> getStaticFoodDatabase() {
                List<FoodRecommendation> foods = new ArrayList<>();

                // ================= BREAKFAST =================
                foods.add(new FoodRecommendation("Chia Seed Pudding", 200, 8, 15, 12,
                                List.of("Vegetarian", "High Fiber", "Low GI", "Diabetic Friendly"), "🍮",
                                "Stable blood sugar start.", "Breakfast"));
                foods.add(new FoodRecommendation("Steel Cut Oats w/ Flax", 250, 8, 40, 6,
                                List.of("Vegetarian", "Heart Healthy", "High Fiber", "Low Sodium"), "🥣",
                                "Lowers cholesterol naturally.", "Breakfast"));
                foods.add(new FoodRecommendation("Egg & Turkey Bacon Burrito", 450, 35, 30, 20,
                                List.of("High Protein", "Meat"), "🌯", "High calorie start for growth.", "Breakfast"));
                foods.add(new FoodRecommendation("Egg White Spinach Frittata", 180, 20, 5, 5,
                                List.of("Vegetarian", "Low Carb", "Low Calorie"), "🍳",
                                "Volume eating with low calories.", "Breakfast"));
                foods.add(new FoodRecommendation("Avocado Toast with Egg", 350, 15, 25, 20,
                                List.of("Vegetarian", "Healthy Fat", "Balanced"), "🥑", "Classic balanced breakfast.",
                                "Breakfast"));
                foods.add(new FoodRecommendation("Greek Yogurt Parfait", 200, 20, 15, 5,
                                List.of("Vegetarian", "High Protein", "Probiotic"), "🥣", "Great for digestion.",
                                "Breakfast"));
                // NEW
                foods.add(new FoodRecommendation("Blueberry Protein Pancakes", 350, 25, 40, 8,
                                List.of("Vegetarian", "High Protein"), "🥞", "Delicious muscle fuel.", "Breakfast"));
                foods.add(new FoodRecommendation("Mushroom Omelette", 280, 18, 5, 20,
                                List.of("Vegetarian", "Low Carb", "Keto"), "🍳", "Savory start.", "Breakfast"));
                foods.add(new FoodRecommendation("Overnight Oats w/ Berries", 300, 10, 45, 6,
                                List.of("Vegetarian", "Meal Prep"), "🥣", "Ready when you wake up.", "Breakfast"));
                // MORE VARIETY
                foods.add(new FoodRecommendation("Smoked Salmon Bagel", 400, 25, 45, 12, List.of("Fish", "Healthy Fat"),
                                "🥯", "Omega-3 rich start.", "Breakfast"));
                foods.add(new FoodRecommendation("Tofu Scramble", 220, 18, 8, 12,
                                List.of("Vegetarian", "Vegan", "High Protein"), "🥘", "Plant based egg alternative.",
                                "Breakfast"));
                foods.add(new FoodRecommendation("Acai Bowl", 350, 8, 55, 10,
                                List.of("Vegetarian", "Antioxidant", "Fruit"), "🥣", "Refreshing energy boost.",
                                "Breakfast"));
                foods.add(new FoodRecommendation("Breakfast Quinoa Bowl", 300, 12, 40, 8,
                                List.of("Vegetarian", "High Fiber", "Gluten Free"), "🥣", "Power grain start.",
                                "Breakfast"));

                // ================= LUNCH =================
                foods.add(new FoodRecommendation("Grilled Chicken Caesar Salad", 320, 35, 8, 15,
                                List.of("Meat", "Low Carb", "Diabetic Friendly"), "🥗",
                                "Protein rich greens without croutons.", "Lunch"));
                foods.add(new FoodRecommendation("Barley & Vegetable Soup", 220, 8, 40, 2,
                                List.of("Vegetarian", "Heart Healthy", "Low Sodium"), "🍲", "Hearty and heart-safe.",
                                "Lunch"));
                foods.add(new FoodRecommendation("Beef Burrito Bowl", 600, 45, 60, 20,
                                List.of("Meat", "High Protein", "High Calorie"), "🍚", "Post-workout refusal.",
                                "Lunch"));
                foods.add(new FoodRecommendation("Tuna Lettuce Wraps", 250, 30, 5, 10,
                                List.of("Fish", "Low Carb", "High Protein"), "🥬", "Light and protein packed.",
                                "Lunch"));
                foods.add(new FoodRecommendation("Quinoa Chickpea Salad", 350, 15, 45, 10,
                                List.of("Vegetarian", "High Fiber", "Vegan"), "🥗", "Plant power lunch.", "Lunch"));
                foods.add(new FoodRecommendation("Lentil Soup", 250, 18, 35, 3,
                                List.of("Vegetarian", "High Fiber", "Low Fat"), "🍲",
                                "Heart-hardy and blood sugar friendly.", "Lunch"));
                // NEW
                foods.add(new FoodRecommendation("Turkey & Cheese Wrap", 400, 30, 35, 15, List.of("Meat", "Balanced"),
                                "🌯", "Simple and effective.", "Lunch"));
                foods.add(new FoodRecommendation("Poke Bowl (Tuna)", 500, 35, 50, 12, List.of("Fish", "Healthy Fat"),
                                "🥗", "Fresh and filling.", "Lunch"));
                foods.add(new FoodRecommendation("Stuffed Bell Peppers", 320, 20, 25, 10, List.of("Meat", "Low Carb"),
                                "🫑", "Flavor packet.", "Lunch"));
                // MORE VARIETY
                foods.add(new FoodRecommendation("Caprese Salad", 280, 12, 5, 20, List.of("Vegetarian", "Low Carb"),
                                "🥗", "Fresh mozzarella and tomato.", "Lunch"));
                foods.add(new FoodRecommendation("Spicy Black Bean Burger", 350, 15, 40, 12,
                                List.of("Vegetarian", "High Fiber"), "🍔", "Meatless favorite.", "Lunch"));
                foods.add(new FoodRecommendation("Sushi Roll (California)", 300, 8, 45, 8, List.of("Fish", "Light"),
                                "🍣", "Quick and tasty.", "Lunch"));
                foods.add(new FoodRecommendation("Chicken Pesto Sandwich", 450, 35, 30, 20,
                                List.of("Meat", "High Protein"), "🥪", "Flavorful lunch.", "Lunch"));

                // ================= DINNER =================
                foods.add(new FoodRecommendation("Lemon Herb Grilled Chicken", 300, 40, 2, 12,
                                List.of("Meat", "Low Carb", "Diabetic Friendly"), "🍗", "Zero sugar seasoning.",
                                "Dinner"));
                foods.add(new FoodRecommendation("Baked Mackerel", 350, 25, 0, 28,
                                List.of("Fish", "Heart Healthy", "Omega-3", "Low Sodium"), "🐟",
                                "Best intake of healthy fats.", "Dinner"));
                foods.add(new FoodRecommendation("Spaghetti Carbonara (High Protein)", 700, 40, 80, 25,
                                List.of("Meat", "High Calorie", "High Carb"), "🍝", "Carb load for recovery.",
                                "Dinner"));
                foods.add(new FoodRecommendation("Zucchini Noodles with Shrimp", 280, 25, 10, 12,
                                List.of("Fish", "Low Carb", "Keto"), "🍤", "Pasta feel without the calories.",
                                "Dinner"));
                foods.add(new FoodRecommendation("Tofu & Broccoli Stir-fry", 320, 20, 25, 15,
                                List.of("Vegetarian", "Vegan"), "🥘", "Light flavorful dinner.", "Dinner"));
                foods.add(new FoodRecommendation("Grilled Salmon", 450, 40, 0, 25,
                                List.of("Fish", "High Protein", "Omega-3", "Healthy Fat"), "🐟",
                                "Rich in Omega-3s, great for heart health.", "Dinner"));
                // NEW
                foods.add(new FoodRecommendation("Lean Beef Steak & Asparagus", 500, 50, 5, 25,
                                List.of("Meat", "High Protein", "Keto"), "🥩", "Classic bodybuilder dinner.",
                                "Dinner"));
                foods.add(new FoodRecommendation("Chicken Tikka Masala (Light)", 450, 35, 20, 15,
                                List.of("Meat", "Spicy"), "🥘", "Flavor without the guilt.", "Dinner"));
                foods.add(new FoodRecommendation("Sweet Potato & Black Bean Tacos", 350, 12, 50, 8,
                                List.of("Vegetarian", "Vegan"), "🌮", "Fiber rich goodness.", "Dinner"));
                // MORE VARIETY FOR ROTATION
                foods.add(new FoodRecommendation("Eggplant Parmesan", 380, 18, 25, 20, List.of("Vegetarian", "Italian"),
                                "🍆", "Comfort food made lighter.", "Dinner"));
                foods.add(new FoodRecommendation("Shrimp Stir Fry", 300, 25, 10, 8, List.of("Fish", "Low Carb"), "🍤",
                                "Quick and light.", "Dinner"));
                foods.add(new FoodRecommendation("Lentil Shepherd's Pie", 400, 15, 45, 10,
                                List.of("Vegetarian", "Vegan", "Comfort"), "🥧", "Plant-based comfort.", "Dinner"));
                foods.add(new FoodRecommendation("Turkey Meatballs & Zoodles", 350, 35, 10, 15,
                                List.of("Meat", "Low Carb"), "🍝", "Lean protein pasta night.", "Dinner"));
                foods.add(new FoodRecommendation("Miso Glazed Cod", 300, 25, 10, 8, List.of("Fish", "Heart Healthy"),
                                "🐟", "Umami bomb.", "Dinner"));
                foods.add(new FoodRecommendation("Quinoa Stuffed Peppers", 320, 12, 40, 8,
                                List.of("Vegetarian", "Vegan", "Gluten Free"), "🫑", "Colorful and filling.",
                                "Dinner"));

                // ================= SNACK =================
                foods.add(new FoodRecommendation("Handful of Almonds", 160, 6, 6, 14,
                                List.of("Vegetarian", "Low Carb", "Diabetic Friendly", "Healthy Fat"), "🌰",
                                "Stabilizes blood sugar.", "Snack"));
                foods.add(new FoodRecommendation("Edamame", 120, 11, 10, 5,
                                List.of("Vegetarian", "Heart Healthy", "Low Sodium"), "🫛", "Soy protein snack.",
                                "Snack"));
                foods.add(new FoodRecommendation("Greek Yogurt & Honey", 250, 20, 30, 0,
                                List.of("Vegetarian", "High Protein"), "🥣", "Casein protein for night.", "Snack"));
                foods.add(new FoodRecommendation("Celery & Peanut Butter", 150, 5, 8, 12,
                                List.of("Vegetarian", "Low Carb"), "🥜", "Crunchy and satisfying.", "Snack"));
                foods.add(new FoodRecommendation("Protein Shake", 150, 25, 5, 2, List.of("High Protein", "Quick"), "🥤",
                                "Quick refuel.", "Snack"));
                foods.add(new FoodRecommendation("Apple", 80, 0, 20, 0, List.of("Vegetarian", "Fruit"), "🍎",
                                "Simple nature snack.", "Snack"));
                // NEW
                foods.add(new FoodRecommendation("Cottage Cheese w/ Pineapple", 180, 22, 15, 4,
                                List.of("Vegetarian", "High Protein"), "🥣", "Sweet and protein packed.", "Snack"));
                foods.add(new FoodRecommendation("Hard Boiled Eggs (2)", 140, 12, 1, 10, List.of("Vegetarian", "Keto"),
                                "🥚", "Portable protein.", "Snack"));
                // MORE VARIETY
                foods.add(new FoodRecommendation("Dark Chocolate (2 squares)", 120, 2, 12, 8,
                                List.of("Vegetarian", "Sweet"), "🍫", "Antioxidant treat.", "Snack"));
                foods.add(new FoodRecommendation("Carrot Sticks & Hummus", 150, 4, 15, 8,
                                List.of("Vegetarian", "Vegan", "High Fiber"), "🥕", "Crunchy healthy snack.", "Snack"));
                foods.add(new FoodRecommendation("Trail Mix", 200, 6, 15, 12, List.of("Vegetarian", "High Energy"),
                                "🥜", "Energy on the go.", "Snack"));
                foods.add(new FoodRecommendation("Rice Cakes with Avocado", 180, 4, 25, 8,
                                List.of("Vegetarian", "Gluten Free"), "🍘", "Crispy and creamy.", "Snack"));

                return foods;
        }
}

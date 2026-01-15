package com.nutritrack.service;

import com.nutritrack.dto.LoginRequest;
import com.nutritrack.dto.SignupRequest;
import com.nutritrack.model.User;
import com.nutritrack.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @org.springframework.scheduling.annotation.Scheduled(cron = "0 0 0 * * ?") // Midnight
    public void resetDailyStats() {
        java.util.List<User> users = userRepository.findAll();
        for (User user : users) {
            user.setDailySteps(0);
            user.setBurnedCalories(0);
            userRepository.save(user);
        }
        System.out.println("Daily stats reset for all users.");
    }

    public User registerUser(SignupRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new RuntimeException("Username already exists");
        }

        if (request.getEmail() == null || !request.getEmail().endsWith("@gmail.com")) {
            throw new RuntimeException("Email must be a valid @gmail.com address");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(User.Role.USER);

        return userRepository.save(user);
    }

    public User authenticateUser(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                return user;
            }
        }
        throw new RuntimeException("Invalid username or password");
    }

    public User updateUserProfile(Long userId, com.nutritrack.dto.UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Update fields
        if (request.getAge() != null)
            user.setAge(request.getAge());
        if (request.getHeight() != null)
            user.setHeight(request.getHeight());
        if (request.getWeight() != null)
            user.setWeight(request.getWeight());
        if (request.getGender() != null)
            user.setGender(User.Gender.valueOf(request.getGender()));
        if (request.getActivityLevel() != null)
            user.setActivityLevel(User.ActivityLevel.valueOf(request.getActivityLevel()));
        if (request.getFitnessGoal() != null)
            user.setFitnessGoal(User.FitnessGoal.valueOf(request.getFitnessGoal()));
        if (request.getDietPreference() != null)
            user.setDietPreference(User.DietPreference.valueOf(request.getDietPreference()));
        if (request.getHealthCondition() != null)
            user.setHealthCondition(User.HealthCondition.valueOf(request.getHealthCondition()));
        if (request.getProfilePicture() != null && !request.getProfilePicture().isEmpty())
            user.setProfilePicture(request.getProfilePicture());

        // Auto-calculate if sufficient data is present
        if (user.getAge() != null && user.getHeight() != null && user.getWeight() != null && user.getGender() != null
                && user.getActivityLevel() != null) {
            calculateNutritionTargets(user);
        }

        // Allow manual override if specific values provided (optional)
        if (request.getTargetCalories() != null && request.getTargetCalories() > 0) {
            user.setTargetCalories(request.getTargetCalories());
        }

        return userRepository.save(user);
    }

    private void calculateNutritionTargets(User user) {
        // 1. Calculate BMR (Mifflin-St Jeor)
        double bmr;
        if (user.getGender() == User.Gender.MALE) {
            bmr = (10 * user.getWeight()) + (6.25 * user.getHeight()) - (5 * user.getAge()) + 5;
        } else {
            bmr = (10 * user.getWeight()) + (6.25 * user.getHeight()) - (5 * user.getAge()) - 161;
        }

        // 2. TDEE (Activity Level)
        double tdee;
        switch (user.getActivityLevel()) {
            case SEDENTARY:
                tdee = bmr * 1.2;
                break;
            case LIGHTLY_ACTIVE:
                tdee = bmr * 1.375;
                break;
            case MODERATELY_ACTIVE:
                tdee = bmr * 1.55;
                break;
            case VERY_ACTIVE:
                tdee = bmr * 1.725;
                break;
            default:
                tdee = bmr * 1.2;
        }

        // 3. Goal Adjustment
        double targetCals = tdee;
        switch (user.getFitnessGoal()) {
            case FAT_LOSS:
                targetCals -= 500;
                break;
            case WEIGHT_LOSS:
                targetCals -= 300;
                break;
            case MUSCLE_GAIN:
                targetCals += 300;
                break;
            case MAINTENANCE:
                break;
        }

        // Ensure safety limits
        if (targetCals < 1200)
            targetCals = 1200; // Minimum safe limit

        user.setTargetCalories((int) Math.round(targetCals));

        // 4. Macro Distribution (Based on Diet Preference)
        // Default: 30% Protein, 35% Carbs, 35% Fat
        double pRatio = 0.30, cRatio = 0.35, fRatio = 0.35;

        if (user.getDietPreference() == User.DietPreference.HIGH_PROTEIN) {
            pRatio = 0.40;
            cRatio = 0.30;
            fRatio = 0.30;
        } else if (user.getDietPreference() == User.DietPreference.LOW_CARB) {
            pRatio = 0.40;
            cRatio = 0.20;
            fRatio = 0.40;
        } else if (user.getDietPreference() == User.DietPreference.VEGETARIAN) {
            pRatio = 0.25;
            cRatio = 0.50;
            fRatio = 0.25;
        }

        // Adjust for Medical Conditions
        if (user.getHealthCondition() == User.HealthCondition.DIABETIC) {
            // Lower carb, higher protein/fat
            if (cRatio > 0.40)
                cRatio = 0.40;
            // Logic can be refined
        } else if (user.getHealthCondition() == User.HealthCondition.CARDIAC) {
            // Lower fat
            if (fRatio > 0.30)
                fRatio = 0.25;
            // Rebalance remainder to carbs
            cRatio = 1.0 - pRatio - fRatio;
        }

        user.setTargetProtein((int) Math.round((targetCals * pRatio) / 4));
        user.setTargetCarbs((int) Math.round((targetCals * cRatio) / 4));
        user.setTargetFat((int) Math.round((targetCals * fRatio) / 9));
    }

    public User updateDailySteps(Long userId, int steps, int calories) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setDailySteps(steps);
        user.setBurnedCalories(calories);

        return userRepository.save(user);
    }
}

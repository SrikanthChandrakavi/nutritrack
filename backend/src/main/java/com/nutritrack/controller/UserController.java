package com.nutritrack.controller;

import com.nutritrack.dto.UpdateProfileRequest;
import com.nutritrack.model.User;
import com.nutritrack.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*") // Allow all for debugging
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private com.nutritrack.repository.UserRepository userRepository; // Direct access for simple fetch

    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/profile")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody UpdateProfileRequest request) {
        try {
            User updatedUser = userService.updateUserProfile(id, request);
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}/steps")
    public ResponseEntity<?> updateSteps(@PathVariable Long id, @RequestParam int steps, @RequestParam int calories) {
        try {
            User updatedUser = userService.updateDailySteps(id, steps, calories);
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}

package com.nutritrack.dto;

import com.nutritrack.model.User;
import lombok.Data;

@Data
public class AuthResponse {
    private String message;
    private User user;

    public AuthResponse(String message, User user) {
        this.message = message;
        this.user = user;
    }
}

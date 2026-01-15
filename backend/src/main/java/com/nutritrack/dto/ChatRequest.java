package com.nutritrack.dto;

import lombok.Data;

@Data
public class ChatRequest {
    private Long userId;
    private String message;
    private String history; // Holds previous conversation context

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getHistory() {
        return history;
    }

    public void setHistory(String history) {
        this.history = history;
    }
}

package com.nutritrack.service;

import com.nutritrack.dto.FoodRecommendation;
import com.nutritrack.model.User;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AIService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<FoodRecommendation> generateMealPlan(User user) {
        if (apiKey == null || apiKey.contains("YOUR_API_KEY") || apiKey.trim().isEmpty()) {
            System.out.println("No API Key found. Using Static Database.");
            return null; // Signal to fallback
        }

        String prompt = createPrompt(user);

        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key="
                    + apiKey;

            Map<String, Object> requestBody = new HashMap<>();
            Map<String, Object> content = new HashMap<>();
            Map<String, Object> part = new HashMap<>();

            part.put("text", prompt);
            content.put("parts", List.of(part));
            requestBody.put("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            // Extract JSON text from Gemini response structure
            String responseBody = response.getBody();
            // This is a simplified extraction. In production, use a full DTO structure for
            // the Gemini response.
            // Gemini returns: { candidates: [ { content: { parts: [ { text: "RAW JSON HERE"
            // } ] } } ] }

            int startIndex = responseBody.indexOf("```json");
            if (startIndex == -1)
                startIndex = responseBody.indexOf("[");
            else
                startIndex += 7; // Skip ```json

            int endIndex = responseBody.lastIndexOf("]");

            if (startIndex != -1 && endIndex != -1) {
                String jsonText = responseBody.substring(startIndex, endIndex + 1);
                return objectMapper.readValue(jsonText, new TypeReference<List<FoodRecommendation>>() {
                });
            }

        } catch (Exception e) {
            System.err.println("AI Generation Failed: " + e.getMessage());
            e.printStackTrace();
        }

        return null; // Fallback on error
    }

    private String createPrompt(User user) {
        return String.format(
                "Generate 4 distinct daily meal recommendations (Breakfast, Lunch, Dinner, Snack) for a user with the following profile:\n"
                        +
                        "- Goal: %s\n" +
                        "- Diet: %s\n" +
                        "- Health Condition: %s\n" +
                        "- Age: %d\n\n" +
                        "Return ONLY a valid JSON array. Do not include markdown formatting or explanation. format:\n" +
                        "[\n" +
                        "  {\n" +
                        "    \"name\": \"Meal Name\",\n" +
                        "    \"calories\": 123,\n" +
                        "    \"protein\": 12,\n" +
                        "    \"carbs\": 34,\n" +
                        "    \"fat\": 56,\n" +
                        "    \"tags\": [\"High Protein\", \"Vegetarian\", \"Diet-Specific Tag\"],\n" +
                        "    \"imageEmoji\": \"🥗\",\n" +
                        "    \"description\": \"Short appetizing description explaining why it fits their profile.\"\n"
                        +
                        "  }\n" +
                        "]",
                user.getFitnessGoal(), user.getDietPreference(), user.getHealthCondition(),
                user.getAge() != null ? user.getAge() : 25);
    }

    public String getChatResponse(User user, String userMessage, String history) {
        if (apiKey == null || apiKey.contains("YOUR_API_KEY") || apiKey.trim().isEmpty()) {
            return "I'm sorry, my brain hasn't been connected yet! Please add a valid Gemini API Key to utilize the chat.";
        }

        String prompt = String.format(
                "System: You are an expert AI Nutritionist assistant for an application called NutriTrack. " +
                        "You are talking to a user with these details:\n" +
                        "- Age: %d\n" +
                        "- Goal: %s\n" +
                        "- Diet Preference: %s\n" +
                        "- Health Condition: %s\n\n" +
                        "Conversation History:\n%s\n\n" +
                        "User: \"%s\"\n\n" +
                        "Response (Keep it concise, friendly, and helpful. Use emojis):",
                user.getAge() != null ? user.getAge() : 25,
                user.getFitnessGoal(),
                user.getDietPreference(),
                user.getHealthCondition(),
                history != null ? history : "No previous history.",
                userMessage);

        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key="
                    + apiKey;

            Map<String, Object> requestBody = new HashMap<>();
            Map<String, Object> content = new HashMap<>();
            Map<String, Object> part = new HashMap<>();

            part.put("text", prompt);
            content.put("parts", List.of(part));
            requestBody.put("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            // Simplified parsing
            String responseBody = response.getBody();
            if (responseBody != null) {
                // Creating a quick parser for the "text" field inside standard Gemini JSON
                // structure
                // { "candidates": [ { "content": { "parts": [ { "text": "RESPONSE HERE" } ] } }
                // ] }
                int start = responseBody.indexOf("\"text\": \"");
                if (start != -1) {
                    start += 9;
                    int end = responseBody.indexOf("\"", start);
                    String rawText = responseBody.substring(start, end);
                    return rawText.replace("\\n", "\n").replace("\\\"", "\"");
                }
            }

            return "Thinking...";

        } catch (Exception e) {
            e.printStackTrace();
            return "AI Error: " + e.getMessage();
        }
    }
}

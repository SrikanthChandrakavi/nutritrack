---
description: How to add a new food item with a static image
---

# Adding a New Food Item

When adding a new food recommendation to `NutritionService.java`, you **MUST** also add its corresponding high-quality image to the static assets.

## Steps

1.  **Update `NutritionService.java`**:
    *   Add the `FoodRecommendation` entry.
    *   Set the image URL to a local path: `/food-images/your_food_item.jpg`.

2.  **Update `download_food_images.ps1`**:
    *   Add the filename and search query to the `$foods` hash map:
        ```powershell
        "your_food_item.jpg" = "Food Name high quality"
        ```

3.  **Run the Download Script**:
    *   Execute the script to fetch the new image:
        ```powershell
        powershell -ExecutionPolicy Bypass -File d:\NutriTrack\download_food_images.ps1
        ```
    *   **Verify** the image downloaded successfully to `d:\NutriTrack\frontend\public\food-images\your_food_item.jpg`.

4.  **Restart Backend**:
    *   Restart the Spring Boot application if hot-reloading is not active for the service logic.

## Important
*   **Do not use external URLs** (Pollinations, Unsplash direct links) in production code. Use the local `/food-images/` path.
*   **Verify Image Quality**: Ensure the downloaded image is not corrupt (size > 20KB).

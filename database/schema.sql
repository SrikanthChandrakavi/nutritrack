CREATE DATABASE IF NOT EXISTS nutritrack;
USE nutritrack;
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    role ENUM('USER', 'ADMIN') DEFAULT 'USER',
    target_calories INT,
    target_protein INT,
    target_carbs INT,
    target_fat INT,
    age INT,
    gender VARCHAR(20),
    height DOUBLE,
    weight DOUBLE,
    activity_level VARCHAR(50),
    fitness_goal VARCHAR(50),
    diet_preference VARCHAR(50),
    health_condition VARCHAR(50),
    daily_steps INT DEFAULT 0,
    burned_calories INT DEFAULT 0
);
CREATE TABLE IF NOT EXISTS meals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    calories INT NOT NULL,
    protein INT NOT NULL,
    carbs INT NOT NULL,
    fat INT NOT NULL,
    image_url VARCHAR(500),
    description TEXT
);
CREATE TABLE IF NOT EXISTS nutrition_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    meal_id BIGINT NOT NULL,
    consumed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    portion_size DOUBLE DEFAULT 1.0,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (meal_id) REFERENCES meals(id)
);
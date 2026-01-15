package com.nutritrack.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "meals")
public class Meal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Integer calories;
    private Integer protein;
    private Integer carbs;
    private Integer fat;
    
    private String imageUrl;
    
    @Column(columnDefinition = "TEXT")
    private String description;
}

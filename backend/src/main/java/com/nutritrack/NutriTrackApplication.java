package com.nutritrack;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableScheduling
public class NutriTrackApplication {

    public static void main(String[] args) {
        SpringApplication.run(NutriTrackApplication.class, args);
    }

}

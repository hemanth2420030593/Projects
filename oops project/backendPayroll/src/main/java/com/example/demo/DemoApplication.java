package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan; // <<< NEW IMPORT
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@SpringBootApplication
// Force Spring to scan the 'model' package where PayrollRecord lives
@EntityScan("com.example.demo.model") 
public class DemoApplication {

    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}

@Configuration
class WebConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        // Allow common dev origins on any port during development
                        .allowedOriginPatterns(
                              "http://localhost:*",
                              "http://127.0.0.1:*",
                              "http://192.168.*:*",
                              "http://172.*:*",
                              "http://10.*:*"
                         )
                        .allowedMethods("*")
                        .allowedHeaders("*");
            }
        };
    }
}
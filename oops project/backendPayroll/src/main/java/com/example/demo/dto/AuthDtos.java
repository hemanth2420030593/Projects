package com.example.demo.dto;

import lombok.Data;

public class AuthDtos {

    // Mirrors LoginCredentials interface
    @Data
    public static class LoginCredentials {
        private String email;
        private String password;
    }

    // Mirrors AuthResponse interface
    @Data
    public static class AuthResponse {
        private String token;
        private String role; // EMPLOYEE or HR
        private Long userId; // The ID used for fetching data (Employee ID)
        private String email;
        private String name;
    }
}
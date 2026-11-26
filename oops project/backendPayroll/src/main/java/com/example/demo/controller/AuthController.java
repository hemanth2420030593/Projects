package com.example.demo.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.AuthDtos.AuthResponse;
import com.example.demo.dto.AuthDtos.LoginCredentials;
import com.example.demo.service.AuthService;

@RestController
@RequestMapping("/api/auth")
// CORS handled globally in DemoApplication.java - no need for annotation here
public class AuthController {

    private final AuthService authService; 

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginCredentials credentials) {
        try {
            AuthResponse response = authService.authenticate(credentials);
            return ResponseEntity.ok(response);
        } catch (ResponseStatusException e) {
            // Returns 401 Unauthorized if authentication fails
            // NOTE: Returning build() here prevents sending the detailed error message to the client
            return ResponseEntity.status(e.getStatusCode()).build(); 
        }
    }
}
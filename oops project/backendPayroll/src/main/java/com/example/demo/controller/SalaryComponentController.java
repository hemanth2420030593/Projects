package com.example.demo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping; // NEW IMPORT
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.SalaryComponent;
import com.example.demo.service.SalaryComponentService;

import jakarta.persistence.EntityNotFoundException;

@RestController
@RequestMapping("/api/components")
// CORS handled globally in DemoApplication.java
public class SalaryComponentController {

    private final SalaryComponentService service;

    public SalaryComponentController(SalaryComponentService service) {
        this.service = service;
    }

    // NEW POST MAPPING: Accepts the employeeId in the URL path
    @PostMapping("/employee/{employeeId}")
    public ResponseEntity<?> createComponent(
            @PathVariable Long employeeId,
            @RequestBody SalaryComponent newComponent) {
        try {
            SalaryComponent savedComponent = service.saveComponent(newComponent, employeeId);
            // Returns 201 CREATED status
            return ResponseEntity.status(HttpStatus.CREATED).body(savedComponent); 
        } catch (EntityNotFoundException e) {
            // Return 404 NOT FOUND if the employeeId is invalid
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    // ... existing @GetMapping remains the same ...
    @GetMapping
    public ResponseEntity<List<SalaryComponent>> getAllComponents() {
        List<SalaryComponent> components = service.findAllComponents();
        // Returns 200 OK status
        return ResponseEntity.ok(components); 
    }
}
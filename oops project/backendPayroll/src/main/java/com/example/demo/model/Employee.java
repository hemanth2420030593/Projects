package com.example.demo.model;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

@Entity
@Data
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String firstName;
    
    @Column(nullable = false, length = 255)
    private String lastName;

    @Column(unique = true, nullable = false, length = 50)
    private String employeeCode; 
    
    @Column(length = 255)
    private String designation; 
    private double salary;
    
   @Column(columnDefinition = "DATE") 
   private LocalDate joiningDate; 
    
    @Column(length = 255)
    private String email;

    @Column(length = 255)
    private String position; 
}
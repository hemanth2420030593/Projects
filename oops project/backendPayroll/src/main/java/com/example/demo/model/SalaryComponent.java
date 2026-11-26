package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data; 

@Entity
@Data 
public class SalaryComponent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String componentType; 

    @Column(nullable = false)
    private Double amount;
    
    private String category;

    // Many SalaryComponents belong to One Employee
    @ManyToOne
    @JoinColumn(name = "employee_id") 
    @JsonIgnore 
    private Employee employee; 
}
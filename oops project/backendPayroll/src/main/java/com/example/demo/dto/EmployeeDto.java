package com.example.demo.dto;
import java.time.LocalDate;

import lombok.Data;

@Data
public class EmployeeDto {
    private String firstName;
    private String lastName;
    private String employeeCode;
    private String position;
    private String designation;
    private double salary;
    private LocalDate joiningDate; 
    private String email;
}
package com.example.demo.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;

@Entity
@Data
public class PayrollRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Link to the Employee
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id", nullable = false)
    @JsonIgnore  // Prevent circular reference during JSON serialization
    private Employee employee;

    // Period data (used for frontend filtering and display)
    @jakarta.persistence.Column(name = "`month`")
    private int month; // 1 to 12
    @jakarta.persistence.Column(name = "`year`")
    private int year;
    private LocalDate payDate;

    // Amounts (matching frontend structure)
    private double basicSalary;
    private double allowances;
    private double deductions;
    private double netSalary; // The final calculated amount

    // Audit data
    private LocalDateTime generatedDate;
    private String generatedBy;

    // Transient fields for JSON serialization (not stored in DB)
    @jakarta.persistence.Transient
    public Long getEmployeeId() {
        return employee != null ? employee.getId() : null;
    }

    @jakarta.persistence.Transient
    public String getEmployeeName() {
        return employee != null ? employee.getFirstName() + " " + employee.getLastName() : null;
    } // e.g., "SYSTEM" or "Admin ID"
}
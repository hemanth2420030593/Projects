package com.example.demo.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.PayrollRunRequest;
import com.example.demo.model.Employee;
import com.example.demo.model.PayrollRecord;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.PayrollRecordRepository;
import com.example.demo.service.PayrollService;

@RestController
@RequestMapping("/api/payroll")
// CORS handled globally in DemoApplication.java  
public class PayrollController {

    private final PayrollService payrollService;
    private final EmployeeRepository employeeRepository; // Inject Repository
    private final PayrollRecordRepository payrollRecordRepository; // Inject Repository

    public PayrollController(
        PayrollService payrollService,
        EmployeeRepository employeeRepository,
        PayrollRecordRepository payrollRecordRepository) 
    {
        this.payrollService = payrollService;
        this.employeeRepository = employeeRepository;
        this.payrollRecordRepository = payrollRecordRepository;
    }

    // NEW ENDPOINT: http://localhost:8080/api/payroll/seed
    @PostMapping("/seed")
    public ResponseEntity<String> seedTestData() {
        if (employeeRepository.count() > 0) {
            return ResponseEntity.ok("Data already seeded. Count: " + employeeRepository.count());
        }

        // 1. Create Test Employee (This generates ID 1 in the working context)
        Employee employee = new Employee();
        employee.setFirstName("Live");
        employee.setLastName("Test");
        employee.setEmployeeCode("USR127");
        employee.setPosition("Analyst");
        employee.setDesignation("Analyst"); 
        employee.setSalary(70000.00); 
        employee.setJoiningDate(LocalDate.of(2024, 5, 1));
        employee.setEmail("live@test.com");
        employee = employeeRepository.save(employee); 

        // 2. Create Payroll Records for Employee ID 1
        createPayrollRecord(payrollRecordRepository, employee, 10, 2024, 75000.00, 5000.00, 10000.00, 70000.00); 
        createPayrollRecord(payrollRecordRepository, employee, 9, 2024, 75000.00, 5000.00, 9500.00, 70500.00);  
        
        return ResponseEntity.ok("Seeding complete. Employee ID 1 created.");
    }
    
    private void createPayrollRecord(
        PayrollRecordRepository repo, 
        Employee emp, 
        int month, 
        int year, 
        double basic, 
        double allowances, 
        double deductions, 
        double net) 
    {
        PayrollRecord record = new PayrollRecord();
        record.setEmployee(emp);
        record.setMonth(month);
        record.setYear(year);
        record.setBasicSalary(basic);
        record.setAllowances(allowances);
        record.setDeductions(deductions);
        record.setNetSalary(net);
        record.setPayDate(LocalDate.now());
        record.setGeneratedDate(LocalDateTime.now());
        record.setGeneratedBy("SYSTEM_SEEDED");
        repo.save(record);
    }
    
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<?> getEmployeePayrollHistory(@PathVariable Long employeeId) {
        try {
            List<PayrollRecord> records = payrollService.getPayrollRecordsForEmployee(employeeId);
            return ResponseEntity.ok(records);
        } catch (Exception e) {
            System.err.println("Error getting payroll records for employee " + employeeId + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                .body("{\"error\": \"Failed to get payroll records\", \"message\": \"" + e.getMessage() + "\"}");
        }
    }

    @PostMapping("/run")
    public ResponseEntity<?> runPayroll(@RequestBody PayrollRunRequest request) {
        try {
            List<PayrollRecord> generatedRecords = payrollService.runPayrollForEmployees(
                request.getEmployeeIds(), 
                request.getMonth(), 
                request.getYear()
            );
            return ResponseEntity.ok(generatedRecords);
        } catch (Exception e) {
            System.err.println("Error running payroll: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                .body("{\"error\": \"Failed to run payroll\", \"message\": \"" + e.getMessage() + "\"}");
        }
    }
}
package com.example.demo.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.model.Employee;
import com.example.demo.model.PayrollRecord;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.PayrollRecordRepository;

@Service
public class PayrollService {

    private final PayrollRecordRepository repository;
    private final EmployeeRepository employeeRepository;
    private final EmailService emailService;

    public PayrollService(PayrollRecordRepository repository, EmployeeRepository employeeRepository, EmailService emailService) {
        this.repository = repository;
        this.employeeRepository = employeeRepository;
        this.emailService = emailService;
    }

    // Method to get all payroll records for an employee (corrected implementation)
    public List<PayrollRecord> getPayrollRecordsForEmployee(Long employeeId) {
        return repository.findByEmployee_IdOrderByYearDescMonthDesc(employeeId);
    }

    // Method to run payroll for multiple employees
    public List<PayrollRecord> runPayrollForEmployees(List<Long> employeeIds, int month, int year) {
        List<PayrollRecord> generatedRecords = new ArrayList<>();
        
        for (Long employeeId : employeeIds) {
            Employee employee = employeeRepository.findById(employeeId).orElse(null);
            if (employee != null) {
                // Check if payroll already exists for this employee, month, and year
                boolean exists = repository.existsByEmployee_IdAndMonthAndYear(employeeId, month, year);
                if (!exists) {
                    PayrollRecord record = generatePayrollRecord(employee, month, year);
                    PayrollRecord savedRecord = repository.save(record);
                    generatedRecords.add(savedRecord);
                    // send payroll email
                    emailService.sendPayrollEmail(employee, savedRecord);
                }
            }
        }
        
        return generatedRecords;
    }
    
    private PayrollRecord generatePayrollRecord(Employee employee, int month, int year) {
        PayrollRecord record = new PayrollRecord();
        record.setEmployee(employee);
        record.setMonth(month);
        record.setYear(year);
        record.setBasicSalary(employee.getSalary());
        
        // Simple payroll calculation (you can make this more complex)
        double allowances = employee.getSalary() * 0.1; // 10% allowances
        double deductions = employee.getSalary() * 0.15; // 15% deductions (tax, etc.)
        double netSalary = employee.getSalary() + allowances - deductions;
        
        record.setAllowances(allowances);
        record.setDeductions(deductions);
        record.setNetSalary(netSalary);
        record.setPayDate(LocalDate.now());
        record.setGeneratedDate(LocalDateTime.now());
        record.setGeneratedBy("SYSTEM");
        
        return record;
    }
}
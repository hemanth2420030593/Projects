package com.example.demo.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.demo.model.Employee;
import com.example.demo.model.PayrollRecord;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.PayrollRecordRepository;

import jakarta.transaction.Transactional;

@Service
public class EmployeeService {

    private final EmployeeRepository repository;
    private final AppUserRepository appUserRepository;
    private final PayrollRecordRepository payrollRecordRepository;

    public EmployeeService(EmployeeRepository repository, AppUserRepository appUserRepository, PayrollRecordRepository payrollRecordRepository) {
        this.repository = repository;
        this.appUserRepository = appUserRepository;
        this.payrollRecordRepository = payrollRecordRepository;
    }

    // *** CRITICAL FIX: Ensures save operation is atomic, preventing database locks/crashes ***
    @Transactional 
    public Employee saveEmployee(Employee employee) {
        return repository.save(employee);
    }

    public List<Employee> findAllEmployees() {
        return repository.findAll();
    }

    public Employee findEmployeeById(Long id) {
        Optional<Employee> employee = repository.findById(id);
        return employee.orElse(null);
    }

    @Transactional
    public void deleteEmployee(Long id) {
        // First delete all payroll records for this employee
        List<PayrollRecord> payrollRecords = payrollRecordRepository.findAll().stream()
            .filter(record -> record.getEmployee().getId().equals(id))
            .collect(java.util.stream.Collectors.toList());
        payrollRecordRepository.deleteAll(payrollRecords);
        
        // Then delete the associated AppUser
        appUserRepository.deleteByEmployeeId(id);
        
        // Finally delete the employee
        repository.deleteById(id);
    }
}
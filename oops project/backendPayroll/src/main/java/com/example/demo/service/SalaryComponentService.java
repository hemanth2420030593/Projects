package com.example.demo.service;

import com.example.demo.model.SalaryComponent;
import com.example.demo.model.Employee; // NEW IMPORT
import com.example.demo.repository.SalaryComponentRepository;
import com.example.demo.repository.EmployeeRepository; // NEW IMPORT
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional; // NEW IMPORT
import jakarta.persistence.EntityNotFoundException; // NEW IMPORT

@Service
public class SalaryComponentService {

    private final SalaryComponentRepository componentRepository;
    private final EmployeeRepository employeeRepository; // NEW REPOSITORY

    // Update the constructor to accept the new repository
    public SalaryComponentService(SalaryComponentRepository componentRepository, EmployeeRepository employeeRepository) {
        this.componentRepository = componentRepository;
        this.employeeRepository = employeeRepository;
    }

    // NEW METHOD SIGNATURE: Now accepts the employee ID to link the component
    public SalaryComponent saveComponent(SalaryComponent component, Long employeeId) {

        // 1. Find the Employee
        Optional<Employee> employeeOpt = employeeRepository.findById(employeeId);

        if (employeeOpt.isEmpty()) {
            // Throw an exception if the employee doesn't exist (prevents 500 error)
            throw new EntityNotFoundException("Employee with ID " + employeeId + " not found.");
        }

        Employee employee = employeeOpt.get();

        // 2. Link the Component to the Employee
        component.setEmployee(employee);

        // 3. Save the Component (which now includes the employee_id foreign key)
        return componentRepository.save(component);
    }

    public List<SalaryComponent> findAllComponents() {
        return componentRepository.findAll();
    }
}
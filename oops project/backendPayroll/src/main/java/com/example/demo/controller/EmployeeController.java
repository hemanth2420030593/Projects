package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.EmployeeDto;
import com.example.demo.model.AppUser;
import com.example.demo.model.Employee;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.service.EmployeeService;

@RestController
@RequestMapping("/api/employees")
// CORS handled globally in DemoApplication.java 
public class EmployeeController {

    private final EmployeeService service;
    private final AppUserRepository appUserRepository;

    public EmployeeController(EmployeeService service, AppUserRepository appUserRepository) {
        this.service = service;
        this.appUserRepository = appUserRepository;
    }

    @PostMapping
    public ResponseEntity<?> createEmployee(@RequestBody EmployeeDto employeeDto) {
        try {
            Employee newEmployee = new Employee();
            newEmployee.setFirstName(employeeDto.getFirstName());
            newEmployee.setLastName(employeeDto.getLastName());
            newEmployee.setEmployeeCode(employeeDto.getEmployeeCode());
            newEmployee.setPosition(employeeDto.getPosition());
            newEmployee.setDesignation(employeeDto.getDesignation());
            newEmployee.setSalary(employeeDto.getSalary());
            newEmployee.setJoiningDate(employeeDto.getJoiningDate());
            newEmployee.setEmail(employeeDto.getEmail());
            
            Employee savedEmployee = service.saveEmployee(newEmployee);
            
            // Automatically create login credentials for the new employee
            createEmployeeCredentials(savedEmployee);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(savedEmployee);
        } catch (Exception e) {
            // Log the error for debugging
            System.err.println("Error creating employee: " + e.getMessage());
            e.printStackTrace();
            
            // Return a proper error response
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("{\"error\": \"Failed to create employee\", \"message\": \"" + e.getMessage() + "\"}");
        }
    }
    
    private void createEmployeeCredentials(Employee employee) {
        try {
            // Generate unique email and password for the employee
            String employeeEmail = employee.getEmail();
            String employeePassword = generatePassword(employee.getEmployeeCode());
            
            // Check if user already exists
            if (appUserRepository.findByEmail(employeeEmail).isEmpty()) {
                AppUser appUser = new AppUser();
                appUser.setEmail(employeeEmail);
                appUser.setPassword(employeePassword);
                appUser.setRole("EMPLOYEE");
                appUser.setName(employee.getFirstName() + " " + employee.getLastName());
                appUser.setEmployee(employee);
                appUserRepository.save(appUser);
                
                System.out.println(">>> Employee credentials created:");
                System.out.println("    Email: " + employeeEmail);
                System.out.println("    Password: " + employeePassword);
            }
        } catch (Exception e) {
            System.err.println("Error creating employee credentials: " + e.getMessage());
        }
    }
    
    private String generatePassword(String employeeCode) {
        // Generate a simple password based on employee code
        return employeeCode.toLowerCase() + "123";
    }

    @GetMapping
    public ResponseEntity<List<Employee>> getAllEmployees() {
        List<Employee> employees = service.findAllEmployees();
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/{id}/credentials")
    public ResponseEntity<?> getEmployeeCredentials(@PathVariable Long id) {
        try {
            Employee employee = service.findEmployeeById(id);
            if (employee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("{\"error\": \"Employee not found\", \"message\": \"Employee with ID " + id + " not found\"}");
            }

            // Get the associated AppUser
            AppUser appUser = appUserRepository.findByEmployeeId(id).orElse(null);
            if (appUser == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("{\"error\": \"Credentials not found\", \"message\": \"No credentials found for employee with ID " + id + "\"}");
            }

            // Return credentials (password is included for HR to see)
            return ResponseEntity.ok(Map.of(
                "email", appUser.getEmail(),
                "password", appUser.getPassword(),
                "role", appUser.getRole(),
                "employeeName", appUser.getName()
            ));
        } catch (Exception e) {
            System.err.println("Error getting employee credentials: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("{\"error\": \"Failed to get employee credentials\", \"message\": \"" + e.getMessage() + "\"}");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateEmployee(@PathVariable Long id, @RequestBody EmployeeDto employeeDto) {
        try {
            Employee existingEmployee = service.findEmployeeById(id);
            if (existingEmployee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("{\"error\": \"Employee not found\", \"message\": \"Employee with ID " + id + " not found\"}");
            }

            // Update the existing employee with new data
            existingEmployee.setFirstName(employeeDto.getFirstName());
            existingEmployee.setLastName(employeeDto.getLastName());
            existingEmployee.setEmployeeCode(employeeDto.getEmployeeCode());
            existingEmployee.setPosition(employeeDto.getPosition());
            existingEmployee.setDesignation(employeeDto.getDesignation());
            existingEmployee.setSalary(employeeDto.getSalary());
            existingEmployee.setJoiningDate(employeeDto.getJoiningDate());
            existingEmployee.setEmail(employeeDto.getEmail());

            Employee updatedEmployee = service.saveEmployee(existingEmployee);
            return ResponseEntity.ok(updatedEmployee);
        } catch (Exception e) {
            System.err.println("Error updating employee: " + e.getMessage());
            e.printStackTrace();
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("{\"error\": \"Failed to update employee\", \"message\": \"" + e.getMessage() + "\"}");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEmployee(@PathVariable Long id) {
        try {
            Employee existingEmployee = service.findEmployeeById(id);
            if (existingEmployee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("{\"error\": \"Employee not found\", \"message\": \"Employee with ID " + id + " not found\"}");
            }

            service.deleteEmployee(id);
            return ResponseEntity.ok("{\"message\": \"Employee deleted successfully\"}");
        } catch (Exception e) {
            System.err.println("Error deleting employee: " + e.getMessage());
            e.printStackTrace();
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("{\"error\": \"Failed to delete employee\", \"message\": \"" + e.getMessage() + "\"}");
        }
    }
}
package com.example.demo.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.AuthDtos.AuthResponse;
import com.example.demo.dto.AuthDtos.LoginCredentials;
import com.example.demo.model.AppUser;
import com.example.demo.model.Employee;
import com.example.demo.repository.AppUserRepository;

@Service
public class AuthService {

    private final AppUserRepository userRepository;
    private final EmployeeService employeeService; 

    public AuthService(AppUserRepository userRepository, EmployeeService employeeService) {
        this.userRepository = userRepository;
        this.employeeService = employeeService;
    }

    public AuthResponse authenticate(LoginCredentials credentials) {
        
        // 1. Find user by email
        AppUser user = userRepository.findByEmail(credentials.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        // 2. Verify password (DANGER: Hardcoded check for demo purposes only)
        if (!credentials.getPassword().equals(user.getPassword())) { 
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        
        // 3. Prepare response
        AuthResponse response = new AuthResponse();
        response.setToken("mock-jwt-token-" + user.getId()); 
        response.setRole(user.getRole());
        response.setUserId(user.getId()); 
        response.setEmail(user.getEmail());
        response.setName(user.getName());
        
        // Link to employee data if role is EMPLOYEE (IMPORTANT: Returns the Employee ID, not AppUser ID)
        if ("EMPLOYEE".equals(user.getRole()) && user.getEmployee() != null) {
            response.setUserId(user.getEmployee().getId()); 
        }
        
        return response;
    }
    
    // Method to seed the test user we need for login
    public void seedTestUser(Employee employee1) {
        // Find employee 1 (which we insert automatically)
        if (employee1 == null) return;
        
        // Create AppUser for testing login
        if (userRepository.findByEmail("live@test.com").isEmpty()) {
            AppUser user = new AppUser();
            user.setEmail("live@test.com");
            user.setPassword("password"); // Hardcoded password
            user.setRole("EMPLOYEE");
            user.setName("Live Test User");
            user.setEmployee(employee1); // Link to employee ID 1
            userRepository.save(user);
        }
    }
}
package com.example.demo; 

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.example.demo.model.AppUser;
import com.example.demo.model.Employee;
import com.example.demo.model.PayrollRecord;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.PayrollRecordRepository;
import com.example.demo.service.AuthService;

import jakarta.transaction.Transactional;

@Configuration
public class TestDataSeeder {
    
    @Bean
    @Transactional 
    public CommandLineRunner initDatabase(
        EmployeeRepository employeeRepository, 
        PayrollRecordRepository payrollRecordRepository,
        AuthService authService,
        AppUserRepository appUserRepository
    ) {
        
        return args -> {
            if (employeeRepository.count() == 0) {
                System.out.println(">>> Seeding Test Employee and Auth Users <<<");

                // 1. Create Test Employee
                Employee employee = new Employee();
                employee.setFirstName("John");
                employee.setLastName("Doe");
                employee.setEmployeeCode("EMP001");
                employee.setPosition("Software Developer");
                employee.setDesignation("Software Developer"); 
                employee.setSalary(60000.00); 
                employee.setJoiningDate(LocalDate.of(2024, 1, 1));
                employee.setEmail("john.doe@company.com");
                employee = employeeRepository.save(employee); 

                // Seed payroll records for the employee (April and May 2024)
                PayrollRecord payroll1 = new PayrollRecord();
                payroll1.setEmployee(employee);
                payroll1.setMonth(5);
                payroll1.setYear(2024);
                payroll1.setBasicSalary(60000.0);
                payroll1.setAllowances(6000.0);
                payroll1.setDeductions(9000.0);
                payroll1.setNetSalary(57000.0);
                payroll1.setPayDate(LocalDate.of(2024, 5, 31));
                payroll1.setGeneratedDate(LocalDateTime.now());
                payroll1.setGeneratedBy("SYSTEM_SEEDED");
                payrollRecordRepository.save(payroll1);

                PayrollRecord payroll2 = new PayrollRecord();
                payroll2.setEmployee(employee);
                payroll2.setMonth(4);
                payroll2.setYear(2024);
                payroll2.setBasicSalary(60000.0);
                payroll2.setAllowances(6000.0);
                payroll2.setDeductions(7000.0);
                payroll2.setNetSalary(59000.0);
                payroll2.setPayDate(LocalDate.of(2024, 4, 30));
                payroll2.setGeneratedDate(LocalDateTime.now());
                payroll2.setGeneratedBy("SYSTEM_SEEDED");
                payrollRecordRepository.save(payroll2);

                PayrollRecord payroll3 = new PayrollRecord();
                payroll3.setEmployee(employee);
                payroll3.setMonth(3);
                payroll3.setYear(2024);
                payroll3.setBasicSalary(60000.0);
                payroll3.setAllowances(6000.0);
                payroll3.setDeductions(8000.0);
                payroll3.setNetSalary(58000.0);
                payroll3.setPayDate(LocalDate.of(2024, 3, 31));
                payroll3.setGeneratedDate(LocalDateTime.now());
                payroll3.setGeneratedBy("SYSTEM_SEEDED");
                payrollRecordRepository.save(payroll3);

                System.out.println(">>> Payroll records seeded for John Doe (3 records: Mar, Apr, May 2024)");

                // 2. Create EMPLOYEE User Credentials (manually for seeded employee)
                if (appUserRepository.findByEmail("john.doe@company.com").isEmpty()) {
                    AppUser employeeUser = new AppUser();
                    employeeUser.setEmail("john.doe@company.com");
                    employeeUser.setPassword("emp001123"); // Generated password: emp001 + 123
                    employeeUser.setRole("EMPLOYEE");
                    employeeUser.setName("John Doe");
                    employeeUser.setEmployee(employee);
                    appUserRepository.save(employeeUser);
                    System.out.println(">>> Employee User seeded: john.doe@company.com");
                }

                // 3. Create HR User Credentials
                if (appUserRepository.findByEmail("hr@company.com").isEmpty()) {
                    AppUser hrUser = new AppUser();
                    hrUser.setEmail("hr@company.com");
                    hrUser.setPassword("admin123");
                    hrUser.setRole("HR");
                    hrUser.setName("HR Manager");
                    // No employee link for HR user
                    appUserRepository.save(hrUser);
                    System.out.println(">>> HR User seeded: hr@company.com");
                }

                System.out.println(">>> Seeding Complete. Employee ID: " + employee.getId());
            }
        };
    }
}
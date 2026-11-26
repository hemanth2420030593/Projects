package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.model.AppUser;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    // Required for checking login credentials
    Optional<AppUser> findByEmail(String email);
    
    // Method to find AppUser by employee ID
    Optional<AppUser> findByEmployeeId(Long employeeId);
    
    // Method to delete AppUser by employee ID
    @Modifying
    @Query("DELETE FROM AppUser a WHERE a.employee.id = :employeeId")
    void deleteByEmployeeId(@Param("employeeId") Long employeeId);
}
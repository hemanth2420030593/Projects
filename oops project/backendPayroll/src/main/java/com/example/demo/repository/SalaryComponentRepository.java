package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.model.SalaryComponent;

@Repository
// JpaRepository requires the Entity type (SalaryComponent) and the ID type (Long)
public interface SalaryComponentRepository extends JpaRepository<SalaryComponent, Long> {
    // Spring Data JPA automatically provides methods like save(), findAll(), findById(), etc.
}
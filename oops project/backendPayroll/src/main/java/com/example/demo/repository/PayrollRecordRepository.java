package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.model.PayrollRecord;

@Repository
public interface PayrollRecordRepository extends JpaRepository<PayrollRecord, Long> {
    // Custom finder method required by the frontend's logic
    @Query("SELECT pr FROM PayrollRecord pr WHERE pr.employee.id = :employeeId ORDER BY pr.year DESC, pr.month DESC")
    List<PayrollRecord> findByEmployee_IdOrderByYearDescMonthDesc(@Param("employeeId") Long employeeId);
    
    // Method to check if payroll already exists for an employee in a specific month/year
    @Query("SELECT COUNT(pr) > 0 FROM PayrollRecord pr WHERE pr.employee.id = :employeeId AND pr.month = :month AND pr.year = :year")
    boolean existsByEmployee_IdAndMonthAndYear(@Param("employeeId") Long employeeId, @Param("month") int month, @Param("year") int year);
    
    // Method to delete payroll records by employee ID
    @Modifying
    @Transactional
    @Query("DELETE FROM PayrollRecord pr WHERE pr.employee.id = :employeeId")
    void deleteByEmployee_Id(@Param("employeeId") Long employeeId);
}
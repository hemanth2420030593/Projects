package com.example.demo.dto;

import java.util.List;

import lombok.Data;

@Data
public class PayrollRunRequest {
    private List<Long> employeeIds;
    private int month;
    private int year;
}

#!/bin/bash

echo "================================================"
echo "  PayFlow - Starting Backend Server"
echo "================================================"
echo ""
echo "Navigating to backend directory..."
cd backendPayroll
echo ""
echo "Starting Spring Boot application..."
echo "Please wait, this may take 30-60 seconds..."
echo ""
./mvnw spring-boot:run


import axios from 'axios';
import { authService } from './authService';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = authService.getToken();
  console.log('API Request:', config.url, 'Token:', token ? 'Present' : 'Missing');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.config?.url, error.message);
    if (error.response?.status === 401) {
      authService.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  employeeCode: string;
  email: string;
  designation: string;
  position: string;
  salary: number;
  joiningDate: string;
}

export interface PayrollRecord {
  id: number;
  employeeId: number;
  employeeName: string;
  month: number;
  year: number;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  payDate: string;
  generatedDate: string;
  generatedBy: string;
}

export interface PayrollRunRequest {
  employeeIds: number[];
  month: number;
  year: number;
}

export const apiService = {
  // Test connection
  testConnection: async (): Promise<boolean> => {
    try {
      console.log('Testing backend connection...');
      const response = await api.get('/employees');
      console.log('Backend connection successful:', response.status);
      return true;
    } catch (error: any) {
      console.error('Backend connection failed:', error.message);
      return false;
    }
  },

  // Employee APIs
  getAllEmployees: async (): Promise<Employee[]> => {
    const response = await api.get('/employees');
    return response.data;
  },

  getEmployee: async (id: number): Promise<Employee> => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  },

  createEmployee: async (employee: Omit<Employee, 'id'>): Promise<Employee> => {
    const response = await api.post('/employees', employee);
    return response.data;
  },

  updateEmployee: async (id: number, employee: Partial<Employee>): Promise<Employee> => {
    const response = await api.put(`/employees/${id}`, employee);
    return response.data;
  },

  deleteEmployee: async (id: number): Promise<void> => {
    await api.delete(`/employees/${id}`);
  },

  getEmployeeCredentials: async (id: number): Promise<{email: string, password: string, role: string, employeeName: string}> => {
    const response = await api.get(`/employees/${id}/credentials`);
    return response.data;
  },

  // Payroll APIs
  getEmployeePayroll: async (employeeId: number): Promise<PayrollRecord[]> => {
    const response = await api.get(`/payroll/employee/${employeeId}`);
    return response.data;
  },

  runPayroll: async (request: PayrollRunRequest): Promise<PayrollRecord[]> => {
    const response = await api.post('/payroll/run', request);
    return response.data;
  },
};

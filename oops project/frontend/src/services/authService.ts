import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  role: 'EMPLOYEE' | 'HR' | 'ADMIN';
  userId: number;
  email: string;
  name: string;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
      const data = response.data;
      
      // Store token and user info in localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('userId', String(data.userId));
      localStorage.setItem('userEmail', data.email);
      localStorage.setItem('userName', data.name);
      
      return data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
  },

  getToken: (): string | null => {
    return localStorage.getItem('token');
  },

  getRole: (): string | null => {
    return localStorage.getItem('role');
  },

  getUserId: (): string | null => {
    return localStorage.getItem('userId');
  },

  getUserEmail: (): string | null => {
    return localStorage.getItem('userEmail');
  },

  getUserName: (): string | null => {
    return localStorage.getItem('userName');
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token');
  },

  isHR: (): boolean => {
    const role = localStorage.getItem('role');
    return role === 'HR' || role === 'ADMIN';
  },

  isEmployee: (): boolean => {
    return localStorage.getItem('role') === 'EMPLOYEE';
  }
};

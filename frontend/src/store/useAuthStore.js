import { create } from 'zustand';
import { axiosInstance } from '../lib/axios';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isCheckingAuth: true,
  isLoggingIn: false,
  isSigningUp: false,

  checkAuth: async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      set({ user: null, isAuthenticated: false, isCheckingAuth: false });
      return;
    }

    try {
      const res = await axiosInstance.get('/me');
      set({ user: res.data, isAuthenticated: true });
    } catch (error) {
      localStorage.removeItem('auth_token');
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      // Sanctum CSRF for cookies (still good to have for extra security)
      await axiosInstance.get('/sanctum/csrf-cookie', { baseURL: 'http://localhost:8000' });
      const res = await axiosInstance.post('/login', data);
      
      const { access_token, user } = res.data;
      localStorage.setItem('auth_token', access_token);
      
      set({ user, isAuthenticated: true });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    } finally {
      set({ isLoggingIn: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      await axiosInstance.get('/sanctum/csrf-cookie', { baseURL: 'http://localhost:8000' });
      const res = await axiosInstance.post('/register', data);
      
      const { access_token, user } = res.data;
      localStorage.setItem('auth_token', access_token);
      
      set({ user, isAuthenticated: true });
      return { success: true };
    } catch (error) {
       return { success: false, message: error.response?.data?.message || 'Signup failed' };
    } finally {
      set({ isSigningUp: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('auth_token');
      set({ user: null, isAuthenticated: false });
    }
  }
}));

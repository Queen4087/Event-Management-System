import { create } from 'zustand';
import { axiosInstance } from '../lib/axios';

export const useEventStore = create((set) => ({
  events: [],
  isLoading: false,
  error: null,

  fetchEvents: async () => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get('/events');
      set({ events: res.data, error: null });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  }
}));

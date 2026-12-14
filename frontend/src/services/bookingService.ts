
import api from './api';

export interface BookingData {
  doctor: number;
  requested_date: string;
  requested_time: string;
  reason: string;
}

export interface Appointment {
  id: number;
  requested_date: string;
  requested_time: string;
  reason: string;
  status: string;
  created_at: string;
  patient: number;
  doctor: number | {
    id: number;
    full_name?: string;
    specialization?: string;
  };
}

const bookingService = {
  create: async (booking: BookingData) => {
    const response = await api.post('/bookings/', booking);
    return response.data;
  },

  getAll: async (): Promise<Appointment[]> => {
    const response = await api.get('/bookings/');

    return Array.isArray(response.data)
      ? response.data
      : response.data.results || [];
  },
};

export default bookingService;

import api from './api';

export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';

export interface Appointment {
  id: number;
  booking: number;
  patient: number;
  doctor: number;
  appointment_date: string;
  appointment_time: string;
  diagnosis: string;
  notes: string;
  status: AppointmentStatus;
  created_at: string;
}

export interface UpdateAppointmentData {
  appointment_date?: string;
  appointment_time?: string;
  diagnosis?: string;
  notes?: string;
  status?: AppointmentStatus;
}

const appointmentService = {
  getAll: async (): Promise<Appointment[]> => {
    const response = await api.get('/appointments/');

    return Array.isArray(response.data)
      ? response.data
      : response.data.results || [];
  },

  getById: async (id: number): Promise<Appointment> => {
    const response = await api.get(`/appointments/${id}/`);
    return response.data;
  },

  update: async (
    id: number,
    data: UpdateAppointmentData,
  ): Promise<Appointment> => {
    const response = await api.patch(`/appointments/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/appointments/${id}/`);
  },
};

export default appointmentService;
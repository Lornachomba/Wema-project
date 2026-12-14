
import api from './api';

export interface Doctor {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  experience_years: number;
  available: boolean;
}

export interface CreateDoctorData {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  specialization: string;
  qualification: string;
  experience_years: number;
}

export interface CreateDoctorResponse {
  message: string;
  user_id: number;
  email: string;
  role: string;
}

const doctorService = {
  getAll: async (): Promise<Doctor[]> => {
    const response = await api.get('/doctors/');

    return Array.isArray(response.data)
      ? response.data
      : response.data.results || [];
  },

  getById: async (id: number): Promise<Doctor> => {
    const response = await api.get(`/doctors/${id}/`);
    return response.data;
  },

  getMyProfile: async (): Promise<Doctor> => {
    const response = await api.get('/doctors/me/');
    return response.data;
  },

  updateAvailability: async (available: boolean): Promise<Doctor> => {
    const response = await api.patch('/doctors/me/', {
      available,
    });

    return response.data;
  },

  create: async (doctorData: CreateDoctorData): Promise<CreateDoctorResponse> => {
    const response = await api.post('/admin/doctors/', doctorData);
    return response.data;
  },
};

export default doctorService;

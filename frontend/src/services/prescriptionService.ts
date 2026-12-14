
import api from './api';

export interface Prescription {
  id: number;
  appointment: number;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  prescribed_at: string;
}

export interface CreatePrescriptionData {
  appointment: number;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

const prescriptionService = {
  getAll: async (): Promise<Prescription[]> => {
    const response = await api.get('/prescriptions/');

    return Array.isArray(response.data)
      ? response.data
      : response.data.results || [];
  },

  getById: async (id: number): Promise<Prescription> => {
    const response = await api.get(`/prescriptions/${id}/`);
    return response.data;
  },

  create: async (
    data: CreatePrescriptionData,
  ): Promise<Prescription> => {
    const response = await api.post('/prescriptions/', data);
    return response.data;
  },

  update: async (
    id: number,
    data: Partial<CreatePrescriptionData>,
  ): Promise<Prescription> => {
    const response = await api.patch(`/prescriptions/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/prescriptions/${id}/`);
  },
};

export default prescriptionService;

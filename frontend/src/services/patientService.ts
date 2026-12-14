
import api from './api';

export interface Patient {
  id: number;
  user: number | null;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  address: string;
}

const patientService = {
  getAll: async (): Promise<Patient[]> => {
    const response = await api.get('/patients/');

    return Array.isArray(response.data)
      ? response.data
      : response.data.results || [];
  },

  getById: async (id: number): Promise<Patient> => {
    const response = await api.get(`/patients/${id}/`);
    return response.data;
  },
};

export default patientService;

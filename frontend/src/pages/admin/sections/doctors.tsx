
import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import doctorService, {
  type Doctor,
  type CreateDoctorData,
} from '../../../services/doctorService';

function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<CreateDoctorData>({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    specialization: '',
    qualification: '',
    experience_years: 0,
  });

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await doctorService.getAll();
      setDoctors(data);
    } catch (err) {
      console.error('Failed to fetch doctors:', err);
      setError('Failed to load doctors. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === 'experience_years' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      await doctorService.create(formData);

      setSuccess('Doctor registered successfully!');

      setFormData({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        specialization: '',
        qualification: '',
        experience_years: 0,
      });

      await fetchDoctors();
    } catch (err) {
      console.error('Failed to register doctor:', err);
      setError('Failed to register doctor. Please check the details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Doctors
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage and monitor doctors at Wema Healthcare Center.
        </p>
      </div>

      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">Total Registered Doctors</p>
        <h2 className="mt-2 text-3xl font-bold text-gray-800">
          {doctors.length}
        </h2>
      </div>

      <div className="mb-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-800">
            Registered Doctors
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Doctors registered in the healthcare system
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Loading doctors...
          </div>
        ) : error && doctors.length === 0 ? (
          <div className="p-8 text-center text-sm text-red-600">
            {error}
          </div>
        ) : doctors.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            No doctors found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500">
                  <th className="px-5 py-4 font-medium">Doctor</th>
                  <th className="px-5 py-4 font-medium">Specialization</th>
                  <th className="px-5 py-4 font-medium">Qualification</th>
                  <th className="px-5 py-4 font-medium">Experience</th>
                  <th className="px-5 py-4 font-medium">Phone</th>
                  <th className="px-5 py-4 font-medium">Availability</th>
                </tr>
              </thead>

              <tbody>
                {doctors.map((doctor) => (
                  <tr
                    key={doctor.id}
                    className="border-b border-gray-50 text-sm last:border-0"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {doctor.full_name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {doctor.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {doctor.specialization}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {doctor.qualification}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {doctor.experience_years} years
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {doctor.phone}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          doctor.available
                            ? 'bg-green-50 text-green-700'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {doctor.available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-800">
            Register New Doctor
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Create a doctor account and add their professional details.
          </p>
        </div>

        {success && (
          <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
                placeholder="Enter doctor's full name"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="doctor@example.com"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="Enter phone number"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Specialization
              </label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                required
                placeholder="e.g. Cardiology"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Qualification
              </label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                required
                placeholder="e.g. MBChB"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Years of Experience
              </label>
              <input
                type="number"
                name="experience_years"
                value={formData.experience_years}
                onChange={handleChange}
                required
                min="0"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
              />
            </div>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Registering Doctor...' : 'Register Doctor'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Doctors;

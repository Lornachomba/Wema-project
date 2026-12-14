
import { useEffect, useMemo, useState } from 'react';
import { Eye, Search, Users, X } from 'lucide-react';
import patientService, {
  type Patient,
} from '../../../services/patientService';

function Patients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] =
    useState<Patient | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await patientService.getAll();
      setPatients(data);
    } catch (error) {
      console.error('Failed to fetch patients:', error);
      setError('Unable to load patients. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return patients.filter(
      (patient) =>
        patient.full_name.toLowerCase().includes(search) ||
        patient.email.toLowerCase().includes(search) ||
        patient.phone.toLowerCase().includes(search),
    );
  }, [patients, searchTerm]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Patients
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage registered patients at Wema Healthcare Center.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <Users size={23} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Total Patients
              </p>
              <h2 className="mt-1 text-2xl font-bold text-gray-800">
                {loading ? '...' : patients.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Patients Displayed
          </p>
          <h2 className="mt-1 text-2xl font-bold text-gray-800">
            {loading ? '...' : filteredPatients.length}
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Based on your current search
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Patient Records
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              List of registered patients
            </p>
          </div>

          <div className="flex w-full items-center rounded-xl border border-gray-200 px-3 py-2.5 sm:w-72">
            <Search size={18} className="shrink-0 text-gray-400" />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search patients..."
              className="ml-2 w-full border-none bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-green-100 border-t-green-600" />
            <p className="text-sm text-gray-500">
              Loading registered patients...
            </p>
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchPatients}
              className="mt-4 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                    <th className="px-4 py-4 font-semibold">
                      Patient Name
                    </th>
                    <th className="px-4 py-4 font-semibold">
                      Email Address
                    </th>
                    <th className="px-4 py-4 font-semibold">
                      Phone Number
                    </th>
                    <th className="px-4 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPatients.length > 0 ? (
                    filteredPatients.map((patient) => (
                      <tr
                        key={patient.id}
                        className="border-b border-gray-50 text-sm transition hover:bg-gray-50 last:border-0"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-semibold text-green-700">
                              {patient.full_name.charAt(0)}
                            </div>

                            <span className="font-semibold text-gray-700">
                              {patient.full_name}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-gray-500">
                          {patient.email}
                        </td>

                        <td className="px-4 py-4 text-gray-500">
                          {patient.phone}
                        </td>

                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedPatient(patient)}
                            className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-12 text-center"
                      >
                        <Users
                          size={30}
                          className="mx-auto mb-3 text-gray-300"
                        />
                        <p className="font-semibold text-gray-700">
                          No patients found
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          Try searching with a different name, email or phone number.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-5 border-t border-gray-100 pt-4">
              <p className="text-xs text-gray-400">
                Showing {filteredPatients.length} of {patients.length} registered patients
              </p>
            </div>
          </>
        )}
      </div>

      {selectedPatient && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                Patient Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
                aria-label="Close patient details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-xl font-bold text-green-700">
                {selectedPatient.full_name.charAt(0)}
              </div>

              <div>
                <h3 className="font-bold text-gray-800">
                  {selectedPatient.full_name}
                </h3>
                <p className="text-sm text-gray-500">
                  Patient ID: {selectedPatient.id}
                </p>
              </div>
            </div>

            <div className="space-y-4 rounded-xl bg-gray-50 p-4">
              <div>
                <p className="text-xs font-medium text-gray-400">
                  Full Name
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-700">
                  {selectedPatient.full_name}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">
                  Email Address
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-gray-700">
                  {selectedPatient.email}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">
                  Phone Number
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-700">
                  {selectedPatient.phone}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedPatient(null)}
              className="mt-6 w-full rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Patients;
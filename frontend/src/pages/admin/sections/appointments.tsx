
import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Save,
} from 'lucide-react';

import api from '../../../services/api';
import doctorService, { type Doctor } from '../../../services/doctorService';
import appointmentService, {
  type Appointment,
  type AppointmentStatus,
} from '../../../services/appointmentsService';

interface Patient {
  id: number;
  full_name: string;
  email: string;
  phone: string;
}

type StatusFilter = 'all' | AppointmentStatus;

function getList<T>(data: unknown): T[] {
  if (Array.isArray(data)) {
    return data as T[];
  }

  if (
    data &&
    typeof data === 'object' &&
    'results' in data &&
    Array.isArray((data as { results: unknown }).results)
  ) {
    return (data as { results: T[] }).results;
  }

  return [];
}

function formatDate(date: string) {
  if (!date) return 'Not specified';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(time: string) {
  if (!time) return 'Not specified';

  const [hours, minutes] = time.split(':');
  const date = new Date();

  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString('en-KE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function getStatusStyle(status: AppointmentStatus) {
  switch (status) {
    case 'scheduled':
      return 'bg-blue-50 text-blue-700';

    case 'completed':
      return 'bg-green-50 text-green-700';

    case 'cancelled':
      return 'bg-red-50 text-red-600';

    default:
      return 'bg-gray-100 text-gray-600';
  }
}

function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  const [draftStatuses, setDraftStatuses] = useState<
    Record<number, AppointmentStatus>
  >({});

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const appointmentData = await appointmentService.getAll();

      setAppointments(appointmentData);

      setDraftStatuses(
        Object.fromEntries(
          appointmentData.map((appointment) => [
            appointment.id,
            appointment.status,
          ]),
        ),
      );

      const [patientResult, doctorResult] = await Promise.allSettled([
        api.get('/patients/'),
        doctorService.getAll(),
      ]);

      if (patientResult.status === 'fulfilled') {
        setPatients(getList<Patient>(patientResult.value.data));
      }

      if (doctorResult.status === 'fulfilled') {
        setDoctors(doctorResult.value);
      }
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
      setError('Unable to load appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const getPatientName = (patientId: number) => {
    return (
      patients.find((patient) => patient.id === patientId)?.full_name ||
      `Patient #${patientId}`
    );
  };

  const getDoctorName = (doctorId: number) => {
    return (
      doctors.find((doctor) => doctor.id === doctorId)?.full_name ||
      `Doctor #${doctorId}`
    );
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const patientName = getPatientName(appointment.patient).toLowerCase();
      const doctorName = getDoctorName(appointment.doctor).toLowerCase();

      const searchMatch =
        patientName.includes(search.toLowerCase()) ||
        doctorName.includes(search.toLowerCase()) ||
        String(appointment.id).includes(search);

      const statusMatch =
        statusFilter === 'all' || appointment.status === statusFilter;

      return searchMatch && statusMatch;
    });
  }, [appointments, patients, doctors, search, statusFilter]);

  const handleStatusChange = (
    id: number,
    status: AppointmentStatus,
  ) => {
    setDraftStatuses((previous) => ({
      ...previous,
      [id]: status,
    }));
  };

  const saveStatus = async (appointment: Appointment) => {
    const newStatus = draftStatuses[appointment.id];

    if (!newStatus || newStatus === appointment.status) {
      return;
    }

    setSavingId(appointment.id);
    setError('');
    setMessage('');

    try {
      const updatedAppointment = await appointmentService.update(
        appointment.id,
        { status: newStatus },
      );

      setAppointments((previous) =>
        previous.map((item) =>
          item.id === appointment.id ? updatedAppointment : item,
        ),
      );

      setDraftStatuses((previous) => ({
        ...previous,
        [appointment.id]: updatedAppointment.status,
      }));

      setMessage(`Appointment #${appointment.id} updated successfully.`);
    } catch (err) {
      console.error('Failed to update appointment:', err);
      setError(
        `Unable to update appointment #${appointment.id}. Please try again.`,
      );
    } finally {
      setSavingId(null);
    }
  };

  const scheduledCount = appointments.filter(
    (item) => item.status === 'scheduled',
  ).length;

  const completedCount = appointments.filter(
    (item) => item.status === 'completed',
  ).length;

  const cancelledCount = appointments.filter(
    (item) => item.status === 'cancelled',
  ).length;

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Appointments
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and manage patient appointments.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAppointments}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Scheduled"
          value={scheduledCount}
          icon={CalendarDays}
          color="blue"
        />

        <SummaryCard
          title="Completed"
          value={completedCount}
          icon={CheckCircle2}
          color="green"
        />

        <SummaryCard
          title="Cancelled"
          value={cancelledCount}
          icon={XCircle}
          color="red"
        />
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row">
        <div className="flex flex-1 items-center rounded-xl border border-gray-200 px-3 py-2">
          <Search size={18} className="text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search patient, doctor or appointment ID..."
            className="ml-2 w-full border-none bg-transparent text-sm outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as StatusFilter)
          }
          className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 outline-none focus:border-green-500"
        >
          <option value="all">All statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-5">
          <h2 className="font-bold text-gray-800">
            Appointment Records
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {filteredAppointments.length} appointment(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <RefreshCw size={28} className="animate-spin text-green-600" />
            <p className="mt-3 text-sm text-gray-500">
              Loading appointments...
            </p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <CalendarDays size={36} className="text-gray-300" />

            <h3 className="mt-4 font-semibold text-gray-700">
              No appointments found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              There are no appointments matching your search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs text-gray-500">
                  <th className="px-5 py-4 font-semibold">
                    Appointment
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Patient
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Doctor
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Date & Time
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Status
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Update Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.map((appointment) => {
                  const selectedStatus =
                    draftStatuses[appointment.id] || appointment.status;

                  const hasChanged =
                    selectedStatus !== appointment.status;

                  return (
                    <tr
                      key={appointment.id}
                      className="border-t border-gray-50 text-sm hover:bg-gray-50/70"
                    >
                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-800">
                          #{appointment.id}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Booking #{appointment.booking}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-700">
                          {getPatientName(appointment.patient)}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-700">
                          {getDoctorName(appointment.doctor)}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <div className="flex items-center gap-2 text-gray-700">
                          <CalendarDays
                            size={15}
                            className="text-gray-400"
                          />
                          {formatDate(appointment.appointment_date)}
                        </div>

                        <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                          <Clock3 size={14} />
                          {formatTime(appointment.appointment_time)}
                        </div>
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                            appointment.status,
                          )}`}
                        >
                          {appointment.status}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <div className="flex items-center gap-2">
                          <select
                            value={selectedStatus}
                            onChange={(event) =>
                              handleStatusChange(
                                appointment.id,
                                event.target.value as AppointmentStatus,
                              )
                            }
                            className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-green-500"
                          >
                            <option value="scheduled">Scheduled</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => saveStatus(appointment)}
                            disabled={!hasChanged || savingId === appointment.id}
                            title="Save status"
                            className="flex items-center justify-center rounded-lg bg-green-600 p-2 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                          >
                            {savingId === appointment.id ? (
                              <RefreshCw size={15} className="animate-spin" />
                            ) : (
                              <Save size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: typeof CalendarDays;
  color: 'blue' | 'green' | 'red';
}) {
  const styles = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <h3 className="mt-2 text-2xl font-bold text-gray-800">
            {value}
          </h3>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles[color]}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

export default Appointments;
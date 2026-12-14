
import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  Stethoscope,
  RefreshCw,
  LoaderCircle,
  ClipboardList,
  CheckCircle2,
  XCircle,
  AlertCircle,
  UserRound,
} from 'lucide-react';

import bookingService, {
  type Appointment,
} from '../../../services/bookingService';

import doctorService, {
  type Doctor,
} from '../../../services/doctorService';
console.log('Booking service:', bookingService);
console.log('GetAll function:', bookingService.getAll);

function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');

    //   const [appointmentData, doctorData] = await Promise.all([
    //     bookingService.getAll(),
    //     doctorService.getAll(),
    //   ]);
    const appointmentData = await bookingService.getAll();

console.log('Appointments received:', appointmentData);

setAppointments(appointmentData);

const doctorData = await doctorService.getAll();
setDoctors(doctorData);

      setAppointments(appointmentData);
      setDoctors(doctorData);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
      setError('Unable to load your appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const getDoctor = (appointment: Appointment) => {
    if (typeof appointment.doctor === 'object') {
      return appointment.doctor;
    }

    return doctors.find(
      (doctor) => doctor.id === appointment.doctor,
    );
  };

  const formatDate = (date: string) => {
    if (!date) return 'Date not provided';

    const [year, month, day] = date.split('-');
    const formattedDate = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
    );

    return formattedDate.toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (time: string) => {
    if (!time) return 'Time not provided';

    const [hours, minutes] = time.split(':');
    const formattedTime = new Date();

    formattedTime.setHours(Number(hours), Number(minutes), 0, 0);

    return formattedTime.toLocaleTimeString('en-KE', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'confirmed':
        return {
          style: 'bg-green-50 text-green-700',
          icon: <CheckCircle2 size={15} />,
        };

      case 'completed':
        return {
          style: 'bg-blue-50 text-blue-700',
          icon: <CheckCircle2 size={15} />,
        };

      case 'cancelled':
      case 'rejected':
        return {
          style: 'bg-red-50 text-red-700',
          icon: <XCircle size={15} />,
        };

      default:
        return {
          style: 'bg-orange-50 text-orange-700',
          icon: <AlertCircle size={15} />,
        };
    }
  };

  const pendingCount = appointments.filter(
    (appointment) => appointment.status.toLowerCase() === 'pending',
  ).length;

  const approvedCount = appointments.filter(
    (appointment) =>
      ['approved', 'confirmed'].includes(
        appointment.status.toLowerCase(),
      ),
  ).length;

  const completedCount = appointments.filter(
    (appointment) => appointment.status.toLowerCase() === 'completed',
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            My Appointments
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            View and keep track of your appointment requests.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-green-50 p-3 text-green-700">
              <CalendarDays size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Appointments</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {appointments.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-orange-50 p-3 text-orange-700">
              <Clock3 size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {pendingCount}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Approved</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {approvedCount}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-100 bg-white py-16">
          <LoaderCircle
            size={32}
            className="animate-spin text-green-700"
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading your appointments...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 px-6 py-10 text-center">
          <p className="font-medium text-red-700">{error}</p>
          <button
            onClick={fetchAppointments}
            className="mt-4 rounded-lg bg-green-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-800"
          >
            Try Again
          </button>
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-xl border border-gray-100 bg-white px-6 py-16 text-center">
          <ClipboardList
            size={42}
            className="mx-auto text-gray-300"
          />
          <h3 className="mt-4 text-lg font-semibold text-gray-800">
            No appointments yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Your appointment requests will appear here once you book a doctor.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => {
            const doctor = getDoctor(appointment);
            const status = getStatusStyle(appointment.status);

            return (
              <div
                key={appointment.id}
                className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                      <Stethoscope size={27} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {doctor?.full_name
                          ? `Dr. ${doctor.full_name}`
                          : 'Doctor information unavailable'}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-green-700">
                        {doctor?.specialization || 'Healthcare Professional'}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        Appointment #{appointment.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${status.style}`}
                  >
                    {status.icon}
                    {appointment.status}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-gray-50 p-2.5 text-gray-500">
                      <CalendarDays size={19} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">
                        Appointment Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {formatDate(appointment.requested_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-gray-50 p-2.5 text-gray-500">
                      <Clock3 size={19} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">
                        Appointment Time
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {formatTime(appointment.requested_time)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:col-span-2">
                    <div className="rounded-lg bg-gray-50 p-2.5 text-gray-500">
                      <UserRound size={19} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">
                        Reason for Appointment
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {appointment.reason}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Appointments;
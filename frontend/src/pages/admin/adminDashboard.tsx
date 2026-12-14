
import { useEffect, useState, type ElementType } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  LayoutDashboard,
  Menu,
  Stethoscope,
  Users,
  X,
  UserRound,
  LogOut,
} from 'lucide-react';

import Patients from './sections/patients';
import Doctors from './sections/doctors';
import Payments from './sections/payments';

import appointmentService, {
  type Appointment,
} from '../../services/appointmentsService';

import doctorService, {
  type Doctor,
} from '../../services/doctorService';

import api from '../../services/api';

type SectionName =
  | 'Dashboard'
  | 'Patients'
  | 'Doctors'
  | 'Appointments'
  | 'Payments';

interface Patient {
  id: number;
  full_name: string;
  created_at?: string;
}

interface Booking {
  id: number;
  patient: number;
  doctor: number;
  requested_date: string;
  requested_time: string;
  status: string;
  created_at: string;
}

interface Payment {
  id: number;
  appointment: number;
  amount: string | number;
  payment_method: string;
  status: string;
  payment_date: string;
}

interface Feedback {
  id: number;
  patient: number;
  doctor: number | null;
  rating: number;
  comment: string;
  created_at: string;
}

interface ActivityRecord {
  id: string;
  title: string;
  description: string;
  time: string;
  icon: ElementType;
  timestamp: number;
}

const navigationItems = [
  { name: 'Dashboard' as SectionName, icon: LayoutDashboard },
  { name: 'Patients' as SectionName, icon: Users },
  { name: 'Doctors' as SectionName, icon: Stethoscope },
  { name: 'Appointments' as SectionName, icon: CalendarDays },
  { name: 'Payments' as SectionName, icon: CreditCard },
];

function getList<T>(data: any): T[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  const difference = Date.now() - date.getTime();
  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] =
    useState<SectionName>('Dashboard');

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);

  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const handleNavigation = (section: SectionName) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);

      const requests = await Promise.allSettled([
        appointmentService.getAll(),
        doctorService.getAll(),
        api.get('/patients/'),
        api.get('/bookings/'),
        api.get('/payments/'),
        api.get('/feedback/'),
      ]);

      const [
        appointmentResult,
        doctorResult,
        patientResult,
        bookingResult,
        paymentResult,
        feedbackResult,
      ] = requests;

      if (appointmentResult.status === 'fulfilled') {
        setAppointments(appointmentResult.value);
      } else {
        console.error('Failed to fetch appointments:', appointmentResult.reason);
      }

      if (doctorResult.status === 'fulfilled') {
        setDoctors(doctorResult.value);
      } else {
        console.error('Failed to fetch doctors:', doctorResult.reason);
      }

      if (patientResult.status === 'fulfilled') {
        setPatients(getList<Patient>(patientResult.value.data));
      } else {
        console.error('Failed to fetch patients:', patientResult.reason);
      }

      if (bookingResult.status === 'fulfilled') {
        setBookings(getList<Booking>(bookingResult.value.data));
      } else {
        console.error('Failed to fetch bookings:', bookingResult.reason);
      }

      if (paymentResult.status === 'fulfilled') {
        setPayments(getList<Payment>(paymentResult.value.data));
      } else {
        console.error('Failed to fetch payments:', paymentResult.reason);
      }

      if (feedbackResult.status === 'fulfilled') {
        setFeedback(getList<Feedback>(feedbackResult.value.data));
      } else {
        console.error('Failed to fetch feedback:', feedbackResult.reason);
      }

      setLoading(false);
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-gray-100 px-6">
          <div>
            <h1 className="text-2xl font-bold text-green-700">
              Wema
            </h1>
            <p className="text-xs text-gray-500">
              Healthcare Center
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.name;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleNavigation(item.name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    isActive
                      ? 'bg-green-50 text-green-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-green-700'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {activeSection}
              </h2>
              <p className="hidden text-xs text-gray-500 sm:block">
                Wema Healthcare Center Administration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center rounded-xl border border-gray-200 px-3 py-2 md:flex">
              <input
                type="text"
                placeholder="Search..."
                className="w-36 border-none text-sm outline-none"
              />
            </div>

            <button
              type="button"
              className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100"
            >
              <Bell size={21} />
            </button>

            <Link
              to="/admin/profile"
              aria-label="Open administrator profile"
              className="flex items-center gap-2 rounded-xl p-2 transition hover:bg-green-50"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                <UserRound size={19} />
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-800">
                  Admin
                </p>
                <p className="text-xs text-gray-500">
                  Administrator
                </p>
              </div>

              <ChevronDown
                size={16}
                className="hidden text-gray-400 sm:block"
              />
            </Link>
          </div>
        </header>

        <main className="p-5 pb-24 sm:p-8 sm:pb-24">
          {activeSection === 'Dashboard' ? (
            <DashboardOverview
              appointments={appointments}
              patients={patients}
              doctors={doctors}
              bookings={bookings}
              payments={payments}
              feedback={feedback}
              loading={loading}
            />
          ) : activeSection === 'Patients' ? (
            <Patients />
          ) : activeSection === 'Doctors' ? (
            <Doctors />
          ) : activeSection === 'Appointments' ? (
            <Appointments
              appointments={appointments}
              patients={patients}
              doctors={doctors}
              loading={loading}
            />
          ) : activeSection === 'Payments' ? (
            <Payments />
          ) : null}
        </main>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-green-700 hover:to-blue-700 hover:shadow-xl"
      >
        <LogOut size={19} />
        Logout
      </button>
    </div>
  );
}

function DashboardOverview({
  appointments,
  patients,
  doctors,
  bookings,
  payments,
  feedback,
  loading,
}: {
  appointments: Appointment[];
  patients: Patient[];
  doctors: Doctor[];
  bookings: Booking[];
  payments: Payment[];
  feedback: Feedback[];
  loading: boolean;
}) {
  const today = new Date();

  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const todayAppointments = appointments.filter(
    (appointment) => appointment.appointment_date === todayDate,
  );

  const availableDoctors = doctors.filter(
    (doctor) => doctor.available,
  );

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === 'completed',
  );

  const appointmentCompletion = appointments.length
    ? Math.round(
        (completedAppointments.length / appointments.length) * 100,
      )
    : 0;

  const doctorAvailability = doctors.length
    ? Math.round((availableDoctors.length / doctors.length) * 100)
    : 0;

  const averageRating = feedback.length
    ? feedback.reduce((total, item) => total + item.rating, 0) /
      feedback.length
    : null;

  const patientSatisfaction =
    averageRating === null
      ? null
      : Math.round((averageRating / 5) * 100);

  const activities: ActivityRecord[] = [
    ...patients
      .filter((patient) => patient.created_at)
      .map((patient) => ({
        id: `patient-${patient.id}`,
        title: 'New patient registered',
        description: `${patient.full_name} registered with Wema.`,
        time: getRelativeTime(patient.created_at!),
        icon: UserRound,
        timestamp: new Date(patient.created_at!).getTime(),
      })),

    ...bookings.map((booking) => ({
      id: `booking-${booking.id}`,
      title: 'New booking received',
      description: `Booking #${booking.id} is ${booking.status}.`,
      time: getRelativeTime(booking.created_at),
      icon: CalendarDays,
      timestamp: new Date(booking.created_at).getTime(),
    })),

    ...payments.map((payment) => ({
      id: `payment-${payment.id}`,
      title: 'Payment recorded',
      description: `Payment of KSh ${Number(payment.amount).toLocaleString()} is ${payment.status}.`,
      time: getRelativeTime(payment.payment_date),
      icon: CreditCard,
      timestamp: new Date(payment.payment_date).getTime(),
    })),

    ...appointments.map((appointment) => ({
      id: `appointment-${appointment.id}`,
      title: 'Appointment recorded',
      description: `Appointment #${appointment.id} is ${appointment.status}.`,
      time: getRelativeTime(appointment.created_at),
      icon: CheckCircle2,
      timestamp: new Date(appointment.created_at).getTime(),
    })),
  ]
    .filter((activity) => !Number.isNaN(activity.timestamp))
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 4);

  const recentAppointments = [...appointments]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime(),
    )
    .slice(0, 4);

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Welcome back, Admin
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Here is what is happening at Wema Healthcare Center today.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={loading ? '...' : patients.length.toLocaleString()}
          change="Registered patients"
          icon={Users}
        />

        <StatCard
          title="Total Doctors"
          value={loading ? '...' : doctors.length.toLocaleString()}
          change="Registered doctors"
          icon={Stethoscope}
        />

        <StatCard
          title="Appointments Today"
          value={loading ? '...' : todayAppointments.length.toString()}
          change="Today's appointments"
          icon={CalendarDays}
        />

        <StatCard
          title="Available Doctors"
          value={loading ? '...' : availableDoctors.length.toString()}
          change="Currently available"
          icon={CheckCircle2}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-gray-800">
                Recent Appointments
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Overview of recent patient appointments
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.dispatchEvent(
                new CustomEvent('wema-admin-navigation', {
                  detail: 'Appointments',
                }),
              )}
              className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700"
            >
              View All
            </button>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-gray-500">
              Loading appointments...
            </div>
          ) : recentAppointments.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-500">
              No appointments found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-gray-400">
                    <th className="pb-4 font-medium">Patient</th>
                    <th className="pb-4 font-medium">Doctor</th>
                    <th className="pb-4 font-medium">Date & Time</th>
                    <th className="pb-4 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentAppointments.map((appointment) => {
                    const patient = patients.find(
                      (item) => item.id === appointment.patient,
                    );

                    const doctor = doctors.find(
                      (item) => item.id === appointment.doctor,
                    );

                    return (
                      <tr
                        key={appointment.id}
                        className="border-b border-gray-50 text-sm last:border-0"
                      >
                        <td className="py-4 font-semibold text-gray-700">
                          {patient?.full_name || 'Patient unavailable'}
                        </td>

                        <td className="py-4 text-gray-600">
                          {doctor?.full_name || 'Doctor unavailable'}
                        </td>

                        <td className="py-4 text-gray-600">
                          {appointment.appointment_date}

                          <p className="mt-1 text-xs text-gray-400">
                            {appointment.appointment_time}
                          </p>
                        </td>

                        <td className="py-4">
                          <StatusBadge status={appointment.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-gray-800">
            Recent Activity
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Latest recorded activities
          </p>

          <div className="mt-6 space-y-6">
            {loading ? (
              <p className="py-8 text-center text-sm text-gray-500">
                Loading activity...
              </p>
            ) : activities.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                No recent activity found.
              </p>
            ) : (
              activities.map((activity) => (
                <ActivityItem
                  key={activity.id}
                  icon={activity.icon}
                  title={activity.title}
                  description={activity.description}
                  time={activity.time}
                />
              ))
            )}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-800">
              Healthcare Center Overview
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Statistics calculated from actual records
            </p>
          </div>

          <Activity size={21} className="text-green-600" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <ProgressRow
            title="Appointments Completed"
            value={loading ? '...' : `${appointmentCompletion}%`}
            progress={appointmentCompletion}
          />

          <ProgressRow
            title="Doctor Availability"
            value={loading ? '...' : `${doctorAvailability}%`}
            progress={doctorAvailability}
          />

          <ProgressRow
            title="Patient Satisfaction"
            value={
              loading
                ? '...'
                : patientSatisfaction === null
                  ? 'No feedback'
                  : `${patientSatisfaction}%`
            }
            progress={patientSatisfaction ?? 0}
          />
        </div>
      </section>

      <p className="mt-8 text-center text-xs text-gray-400">
        © 2026 Wema Healthcare Center. All rights reserved.
      </p>
    </>
  );
}

function Appointments({
  appointments,
  patients,
  doctors,
  loading,
}: {
  appointments: Appointment[];
  patients: Patient[];
  doctors: Doctor[];
  loading: boolean;
}) {
  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Appointments
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View and monitor all patient appointments at Wema Healthcare Center.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-800">
              All Appointments
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {appointments.length} appointments recorded
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">
            Loading appointments...
          </div>
        ) : appointments.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500">
            No appointments found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-400">
                  <th className="pb-4 font-medium">Patient</th>
                  <th className="pb-4 font-medium">Doctor</th>
                  <th className="pb-4 font-medium">Date</th>
                  <th className="pb-4 font-medium">Time</th>
                  <th className="pb-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => {
                  const patient = patients.find(
                    (item) => item.id === appointment.patient,
                  );

                  const doctor = doctors.find(
                    (item) => item.id === appointment.doctor,
                  );

                  return (
                    <tr
                      key={appointment.id}
                      className="border-b border-gray-50 text-sm last:border-0"
                    >
                      <td className="py-4 font-semibold text-gray-700">
                        {patient?.full_name || 'Patient unavailable'}
                      </td>

                      <td className="py-4 text-gray-600">
                        {doctor?.full_name || 'Doctor unavailable'}
                      </td>

                      <td className="py-4 text-gray-600">
                        {appointment.appointment_date}
                      </td>

                      <td className="py-4 text-gray-600">
                        {appointment.appointment_time}
                      </td>

                      <td className="py-4">
                        <StatusBadge status={appointment.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function StatCard({
  title,
  value,
  change,
  icon: Icon,
}: {
  title: string;
  value: string;
  change: string;
  icon: ElementType;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
          <Icon size={22} />
        </div>

        <span className="flex items-center text-xs font-semibold text-green-600">
          {change}
        </span>
      </div>

      <p className="mt-5 text-sm text-gray-500">{title}</p>

      <h3 className="mt-1 text-2xl font-bold text-gray-800">
        {value}
      </h3>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    scheduled: 'bg-green-50 text-green-700',
    completed: 'bg-blue-50 text-blue-700',
    cancelled: 'bg-red-50 text-red-600',
  };

  const labels: Record<string, string> = {
    scheduled: 'Scheduled',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

function ActivityItem({
  icon: Icon,
  title,
  description,
  time,
}: {
  icon: ElementType;
  title: string;
  description: string;
  time: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-800">
          {title}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          {description}
        </p>

        <p className="mt-1 text-xs text-gray-400">{time}</p>
      </div>
    </div>
  );
}

function ProgressRow({
  title,
  value,
  progress,
}: {
  title: string;
  value: string;
  progress: number;
}) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="text-gray-600">{title}</span>
        <span className="font-semibold text-gray-800">{value}</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-green-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default AdminDashboard;

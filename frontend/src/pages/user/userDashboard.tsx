
import { useEffect, useState, type ElementType, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  FileText,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  UserRound,
  Users,
  X,
} from 'lucide-react';

import api from '../../services/api';
import bookingService, {
  type Appointment,
} from '../../services/bookingService';
import doctorService from '../../services/doctorService';

import Doctors from './sections/doctors';
import Appointments from './sections/appointments';

type Section =
  | 'Overview'
  | 'My Appointments'
  | 'Find Doctors'
  | 'Prescriptions'
  | 'Medical Records'
  | 'Profile';

interface Doctor {
  id: number;
  full_name: string;
  specialization: string;
  email?: string;
  phone?: string;
  available?: boolean;
}

interface Prescription {
  id: number;
  appointment: number;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  prescribed_at: string;
}

interface Patient {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
}

interface Stat {
  title: string;
  value: string;
  detail: string;
  icon: ElementType;
  color: string;
}

const navigation: { name: Section; icon: ElementType }[] = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My Appointments', icon: CalendarDays },
  { name: 'Find Doctors', icon: Stethoscope },
  { name: 'Prescriptions', icon: ClipboardList },
  { name: 'Medical Records', icon: FileText },
  { name: 'Profile', icon: UserRound },
];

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

  if (data && typeof data === 'object') {
    return [data as T];
  }

  return [];
}

function formatDate(date: string) {
  if (!date) return 'Date unavailable';

  const [year, month, day] = date.slice(0, 10).split('-');

  const parsedDate = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  );

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(time: string) {
  if (!time) return 'Time unavailable';

  const [hours, minutes] = time.split(':');
  const parsedHours = Number(hours);

  if (Number.isNaN(parsedHours)) return time;

  const period = parsedHours >= 12 ? 'PM' : 'AM';
  const formattedHours = parsedHours % 12 || 12;

  return `${formattedHours}:${minutes || '00'} ${period}`;
}

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function UserDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<Section>('Overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);

  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);

  const [appointmentsError, setAppointmentsError] = useState(false);
  const [prescriptionsError, setPrescriptionsError] = useState(false);
  const [profileError, setProfileError] = useState(false);

  const userName =
    patient?.full_name ||
    localStorage.getItem('full_name') ||
    'User';

  const userEmail =
    patient?.email ||
    localStorage.getItem('email') ||
    'Not available';

  useEffect(() => {
    let mounted = true;

    const loadDashboardData = async () => {
      const results = await Promise.allSettled([
        bookingService.getAll(),
        doctorService.getAll(),
        api.get('/prescriptions/'),
        api.get('/patients/'),
      ]);

      if (!mounted) return;

      const [
        appointmentsResult,
        doctorsResult,
        prescriptionsResult,
        patientResult,
      ] = results;

      if (appointmentsResult.status === 'fulfilled') {
        setAppointments(appointmentsResult.value);
        setAppointmentsError(false);
      } else {
        setAppointmentsError(true);
        console.error(
          'Failed to load bookings:',
          appointmentsResult.reason,
        );
      }

      setAppointmentsLoading(false);

      if (doctorsResult.status === 'fulfilled') {
        setDoctors(getList<Doctor>(doctorsResult.value));
      } else {
        console.error(
          'Failed to load doctors:',
          doctorsResult.reason,
        );
      }

      if (prescriptionsResult.status === 'fulfilled') {
        setPrescriptions(
          getList<Prescription>(prescriptionsResult.value.data),
        );
        setPrescriptionsError(false);
      } else {
        setPrescriptionsError(true);
        console.error(
          'Failed to load prescriptions:',
          prescriptionsResult.reason,
        );
      }

      setPrescriptionsLoading(false);

      if (patientResult.status === 'fulfilled') {
        const patients = getList<Patient>(patientResult.value.data);
        setPatient(patients[0] || null);
        setProfileError(false);
      } else {
        setProfileError(true);
        console.error(
          'Failed to load patient profile:',
          patientResult.reason,
        );
      }

      setProfileLoading(false);
    };

    loadDashboardData();

    return () => {
      mounted = false;
    };
  }, []);

  const handleNavigation = (section: Section) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('full_name');
    localStorage.removeItem('email');
    localStorage.removeItem('wema_user');
    localStorage.removeItem('wema_token');

    navigate('/login', { replace: true });
  };

  const today = getTodayDate();

  const upcomingAppointments = appointments
    .filter((appointment) => {
      const appointmentDate = appointment.requested_date?.slice(0, 10);
      const status = appointment.status?.toLowerCase();

      return (
        appointmentDate >= today &&
        status !== 'rejected' &&
        status !== 'cancelled'
      );
    })
    .sort((a, b) => {
      const dateComparison = a.requested_date.localeCompare(
        b.requested_date,
      );

      if (dateComparison !== 0) return dateComparison;

      return a.requested_time.localeCompare(b.requested_time);
    });

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 text-gray-800">
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-gray-100 px-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white">
            <HeartPulse size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              WEMA
            </h1>
            <p className="text-xs font-medium text-green-600">
              Healthcare Center
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pt-7 pb-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            User Menu
          </p>
        </div>

        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 pb-5">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.name;

            return (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  isActive
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
                }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 p-5">
          <div className="rounded-xl bg-green-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-green-700">
              <Activity size={18} />
              <span className="text-sm font-semibold">
                Your Health Matters
              </span>
            </div>

            <p className="text-xs leading-5 text-gray-600">
              Stay informed and keep track of your healthcare journey with Wema.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="mt-5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>

          <p className="mt-4 text-center text-xs text-gray-400">
            © 2026 Wema Healthcare Center
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                User Dashboard
              </h2>
              <p className="hidden text-xs text-gray-500 sm:block">
                Manage your healthcare in one place
              </p>
            </div>
          </div>

          <button
            onClick={() => handleNavigation('Profile')}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-gray-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-sm font-semibold text-gray-800">
                {userName}
              </p>
              <p className="text-xs text-gray-500">Patient</p>
            </div>

            <ChevronDown
              size={16}
              className="hidden text-gray-400 sm:block"
            />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activeSection === 'Overview' && (
            <Overview
              userName={userName}
              appointments={appointments}
              doctors={doctors}
              prescriptions={prescriptions}
              appointmentsLoading={appointmentsLoading}
              prescriptionsLoading={prescriptionsLoading}
              appointmentsError={appointmentsError}
              prescriptionsError={prescriptionsError}
              upcomingAppointments={upcomingAppointments}
              onNavigate={handleNavigation}
            />
          )}

          {activeSection === 'My Appointments' && <Appointments />}

          {activeSection === 'Find Doctors' && <Doctors />}

          {activeSection === 'Prescriptions' && (
            <SectionContainer
              title="My Prescriptions"
              description="Access prescriptions issued by your doctors."
              icon={ClipboardList}
            >
              {prescriptionsLoading ? (
                <LoadingState />
              ) : prescriptionsError ? (
                <ErrorState message="Prescriptions could not be loaded. Please try again later." />
              ) : prescriptions.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No prescriptions available"
                  description="Prescriptions issued during your consultations will appear here."
                />
              ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {prescriptions.map((prescription) => (
                    <div
                      key={prescription.id}
                      className="rounded-2xl border border-gray-200 bg-white p-6"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                          <ClipboardList size={22} />
                        </div>

                        <div>
                          <h3 className="font-bold text-gray-900">
                            {prescription.medication_name}
                          </h3>
                          <p className="text-xs text-gray-500">
                            Prescribed {formatDate(prescription.prescribed_at)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-4">
                        <PrescriptionField
                          label="Dosage"
                          value={prescription.dosage}
                        />
                        <PrescriptionField
                          label="Frequency"
                          value={prescription.frequency}
                        />
                        <PrescriptionField
                          label="Duration"
                          value={prescription.duration}
                        />
                        <PrescriptionField
                          label="Prescription ID"
                          value={String(prescription.id)}
                        />
                      </div>

                      {prescription.instructions && (
                        <div className="mt-5 rounded-xl bg-gray-50 p-4">
                          <p className="text-xs font-semibold text-gray-500">
                            Instructions
                          </p>
                          <p className="mt-1 text-sm text-gray-700">
                            {prescription.instructions}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </SectionContainer>
          )}

          {activeSection === 'Medical Records' && (
            <SectionContainer
              title="Medical Records"
              description="Your healthcare history and medical documents."
              icon={FileText}
            >
              <EmptyState
                icon={FileText}
                title="Medical records are not available yet"
                description="The current Wema backend does not yet provide a medical records service."
              />
            </SectionContainer>
          )}

          {activeSection === 'Profile' && (
            <SectionContainer
              title="My Profile"
              description="Your personal account information."
              icon={UserRound}
            >
              <div className="max-w-2xl rounded-2xl border border-gray-200 bg-white p-6">
                {profileLoading ? (
                  <LoadingState />
                ) : (
                  <>
                    {profileError && (
                      <p className="mb-5 rounded-xl bg-orange-50 p-3 text-sm text-orange-700">
                        Your profile could not be refreshed from the server. Showing available account information.
                      </p>
                    )}

                    <div className="mb-6 flex items-center gap-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-700">
                        {userName.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {userName}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Patient Account
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <ProfileField label="Full Name" value={userName} />
                      <ProfileField label="Email Address" value={userEmail} />
                      <ProfileField
                        label="Phone Number"
                        value={patient?.phone || 'Not available'}
                      />
                      <ProfileField
                        label="Date of Birth"
                        value={
                          patient?.date_of_birth
                            ? formatDate(patient.date_of_birth)
                            : 'Not available'
                        }
                      />
                      <ProfileField
                        label="Gender"
                        value={patient?.gender || 'Not available'}
                      />
                      <ProfileField
                        label="Address"
                        value={patient?.address || 'Not available'}
                      />
                    </div>
                  </>
                )}
              </div>
            </SectionContainer>
          )}
        </main>
      </div>
    </div>
  );
}

function Overview({
  userName,
  appointments,
  doctors,
  prescriptions,
  appointmentsLoading,
  prescriptionsLoading,
  appointmentsError,
  prescriptionsError,
  upcomingAppointments,
  onNavigate,
}: {
  userName: string;
  appointments: Appointment[];
  doctors: Doctor[];
  prescriptions: Prescription[];
  appointmentsLoading: boolean;
  prescriptionsLoading: boolean;
  appointmentsError: boolean;
  prescriptionsError: boolean;
  upcomingAppointments: Appointment[];
  onNavigate: (section: Section) => void;
}) {
  const stats: Stat[] = [
    {
      title: 'Total Appointments',
      value: appointmentsLoading
        ? '...'
        : appointmentsError
          ? '—'
          : String(appointments.length),
      detail: 'All your appointment requests',
      icon: CalendarDays,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Upcoming Appointments',
      value: appointmentsLoading
        ? '...'
        : appointmentsError
          ? '—'
          : String(upcomingAppointments.length),
      detail: 'Future appointment requests',
      icon: Clock3,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      title: 'Prescriptions',
      value: prescriptionsLoading
        ? '...'
        : prescriptionsError
          ? '—'
          : String(prescriptions.length),
      detail: 'Issued prescriptions',
      icon: ClipboardList,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Medical Records',
      value: '—',
      detail: 'Not available yet',
      icon: FileText,
      color: 'bg-green-50 text-green-600',
    },
  ];

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Welcome back, {userName}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Here is an overview of your healthcare activity.
        </p>
      </div>

      <div className="rounded-2xl bg-green-600 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-green-100">
              Wema Healthcare Center
            </p>
            <h3 className="mt-2 text-2xl font-bold sm:text-3xl">
              Take charge of your health.
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-6 text-green-50">
              Book appointments, connect with doctors and keep your medical
              information organised.
            </p>
            <button
              onClick={() => onNavigate('Find Doctors')}
              className="mt-5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50"
            >
              Find a Doctor
            </button>
          </div>

          <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:flex">
            <HeartPulse size={65} strokeWidth={1.4} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>
                  <h3 className="mt-3 text-3xl font-bold text-gray-900">
                    {stat.value}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={23} />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-400">{stat.detail}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900">
                Upcoming Appointments
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Your scheduled consultations
              </p>
            </div>

            <button
              onClick={() => onNavigate('My Appointments')}
              className="text-sm font-semibold text-green-600 hover:text-green-700"
            >
              View all
            </button>
          </div>

          {appointmentsLoading ? (
            <LoadingState />
          ) : appointmentsError ? (
            <ErrorState message="Your appointments could not be loaded." />
          ) : upcomingAppointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl bg-gray-50 px-4 py-10 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CalendarDays size={26} />
              </div>

              <h4 className="font-semibold text-gray-800">
                No upcoming appointments
              </h4>

              <p className="mt-1 text-sm text-gray-500">
                You currently have no future appointment requests.
              </p>

              <button
                onClick={() => onNavigate('Find Doctors')}
                className="mt-4 text-sm font-semibold text-green-600 hover:underline"
              >
                Find a doctor
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.slice(0, 4).map((appointment) => {
                const doctor =
                  typeof appointment.doctor === 'object'
                    ? appointment.doctor
                    : doctors.find(
                        (item) => item.id === appointment.doctor,
                      );

                return (
                  <div
                    key={appointment.id}
                    className="flex flex-col gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                        <Stethoscope size={21} />
                      </div>

                      <div>
                        <p className="font-semibold text-gray-800">
                          {doctor?.full_name
                            ? `Dr. ${doctor.full_name}`
                            : 'Doctor information unavailable'}
                        </p>

                        <p className="text-xs text-gray-500">
                          {doctor?.specialization ||
                            'Specialization unavailable'}
                        </p>

                        <p className="mt-1 text-xs capitalize text-orange-600">
                          {appointment.status}
                        </p>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-sm font-semibold text-gray-800">
                        {formatDate(appointment.requested_date)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatTime(appointment.requested_time)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h3 className="font-bold text-gray-900">Quick Access</h3>
          <p className="mt-1 text-xs text-gray-500">
            Healthcare services
          </p>

          <div className="mt-5 space-y-3">
            <QuickAction
              icon={Stethoscope}
              title="Find Doctors"
              onClick={() => onNavigate('Find Doctors')}
            />
            <QuickAction
              icon={CalendarDays}
              title="My Appointments"
              onClick={() => onNavigate('My Appointments')}
            />
            <QuickAction
              icon={ClipboardList}
              title="Prescriptions"
              onClick={() => onNavigate('Prescriptions')}
            />
            <QuickAction
              icon={FileText}
              title="Medical Records"
              onClick={() => onNavigate('Medical Records')}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <h3 className="font-bold text-gray-900">
              Your Healthcare Summary
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Your healthcare information at a glance.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-gray-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
              <Users size={17} />
              Healthcare Team
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Browse doctors and find the right healthcare professional.
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
              <Activity size={17} />
              Prescriptions
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {prescriptionsLoading
                ? 'Loading prescriptions...'
                : prescriptionsError
                  ? 'Prescription information unavailable.'
                  : `${prescriptions.length} prescription${prescriptions.length === 1 ? '' : 's'} currently loaded.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  title,
  onClick,
}: {
  icon: ElementType;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-gray-100 p-3 text-left transition hover:border-green-200 hover:bg-green-50"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-600">
        <Icon size={19} />
      </div>

      <span className="flex-1 text-sm font-medium text-gray-700">
        {title}
      </span>

      <ChevronDown className="-rotate-90 text-gray-400" size={16} />
    </button>
  );
}

function SectionContainer({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: ElementType;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
          <Icon size={24} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
      </div>

      {children}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
        <Icon size={30} />
      </div>

      <h3 className="text-lg font-bold text-gray-900">{title}</h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
        {description}
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-32 items-center justify-center rounded-xl bg-gray-50">
      <p className="text-sm text-gray-500">Loading information...</p>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex min-h-32 items-center justify-center rounded-xl bg-red-50 px-5 text-center">
      <p className="text-sm text-red-600">{message}</p>
    </div>
  );
}

function ProfileField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border-b border-gray-100 pb-3">
      <p className="text-xs font-medium text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-gray-800">
        {value || 'Not available'}
      </p>
    </div>
  );
}

function PrescriptionField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-gray-800">
        {value || 'Not available'}
      </p>
    </div>
  );
}


import { useEffect, useState, type ElementType, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Stethoscope,
  Users,
  UserRound,
  X,
  Plus,
  RefreshCw,
} from 'lucide-react';

import doctorService, { type Doctor } from '../../services/doctorService';
import bookingService, { type Appointment as Booking } from '../../services/bookingService';
import appointmentService, {
  type Appointment,
  type AppointmentStatus,
} from '../../services/appointmentsService';
import patientService, { type Patient } from '../../services/patientService';
import prescriptionService, {
  type Prescription,
  type CreatePrescriptionData,
} from '../../services/prescriptionService';

type SectionName =
  | 'Overview'
  | 'My Appointments'
  | 'My Patients'
  | 'Prescriptions'
  | 'Availability'
  | 'Profile';

const navigationItems = [
  { name: 'Overview' as SectionName, icon: LayoutDashboard },
  { name: 'My Appointments' as SectionName, icon: CalendarDays },
  { name: 'My Patients' as SectionName, icon: Users },
  { name: 'Prescriptions' as SectionName, icon: FileText },
  { name: 'Availability' as SectionName, icon: Clock3 },
];

const formatDate = (date: string) => {
  if (!date) return 'Not available';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (time: string) => {
  if (!time) return 'Not available';

  const [hours, minutes] = time.split(':');
  const hour = Number(hours);
  const period = hour >= 12 ? 'PM' : 'AM';

  return `${hour % 12 || 12}:${minutes} ${period}`;
};

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-700';
    case 'approved':
    case 'scheduled':
      return 'bg-blue-100 text-blue-700';
    case 'completed':
      return 'bg-green-100 text-green-700';
    case 'rejected':
    case 'cancelled':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

function DoctorDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] =
    useState<SectionName>('Overview');

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [doctor, setDoctor] = useState<Doctor | null>(null);

  useEffect(() => {
    doctorService.getMyProfile()
      .then(setDoctor)
      .catch((error) => {
        console.error('Failed to load doctor profile:', error);
      });
  }, []);

  const handleNavigation = (section: SectionName) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('email');
    navigate('/login', { replace: true });
  };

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
            Doctor Menu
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
                Wema Healthcare Center Doctor Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center rounded-xl border border-gray-200 px-3 py-2 md:flex">
              <Search size={17} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="ml-2 w-36 border-none text-sm outline-none"
              />
            </div>

            <button
              type="button"
              className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100"
              aria-label="Notifications"
            >
              <Bell size={21} />
            </button>

            <button
              type="button"
              onClick={() => handleNavigation('Profile')}
              aria-label="Open doctor profile"
              className={`flex items-center gap-2 rounded-xl p-2 transition hover:bg-green-50 ${
                activeSection === 'Profile' ? 'bg-green-50' : ''
              }`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                <UserRound size={19} />
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold text-gray-800">
                  {doctor?.full_name || 'Doctor'}
                </p>
                <p className="text-xs text-gray-500">
                  {doctor?.specialization || 'Medical Practitioner'}
                </p>
              </div>

              <ChevronDown
                size={16}
                className="hidden text-gray-400 sm:block"
              />
            </button>
          </div>
        </header>

        <main className="p-5 pb-24 sm:p-8 sm:pb-24">
          {activeSection === 'Overview' && <DashboardOverview />}

          {activeSection === 'My Appointments' && (
            <AppointmentsSection />
          )}

          {activeSection === 'My Patients' && (
            <PatientsSection />
          )}

          {activeSection === 'Prescriptions' && (
            <PrescriptionsSection />
          )}

          {activeSection === 'Availability' && (
            <AvailabilitySection />
          )}

          {activeSection === 'Profile' && (
            <ProfileSection />
          )}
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

function DashboardOverview() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patientMap, setPatientMap] = useState<Map<number, Patient>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const [appointmentData, patientData, prescriptionData] =
        await Promise.all([
          appointmentService.getAll(),
          patientService.getAll(),
          prescriptionService.getAll(),
        ]);

      setAppointments(appointmentData);
      setPatients(patientData);
      setPrescriptions(prescriptionData);

      setPatientMap(
        new Map(patientData.map((patient) => [patient.id, patient]))
      );
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError('Unable to load your dashboard information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const today = getToday();

  const todayAppointments = appointments.filter(
    (appointment) =>
      appointment.appointment_date === today &&
      appointment.status === 'scheduled'
  );

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === 'completed'
  );

  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        appointment.status === 'scheduled' &&
        appointment.appointment_date >= today
    )
    .sort((a, b) => {
      const first = `${a.appointment_date} ${a.appointment_time}`;
      const second = `${b.appointment_date} ${b.appointment_time}`;
      return first.localeCompare(second);
    })
    .slice(0, 5);

  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Welcome back, Doctor
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Here is your practice overview at Wema Healthcare Center.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Appointments"
          value={loading ? '...' : String(todayAppointments.length)}
          icon={CalendarDays}
        />

        <StatCard
          title="My Patients"
          value={loading ? '...' : String(patients.length)}
          icon={Users}
        />

        <StatCard
          title="Prescriptions Issued"
          value={loading ? '...' : String(prescriptions.length)}
          icon={FileText}
        />

        <StatCard
          title="Completed Appointments"
          value={loading ? '...' : String(completedAppointments.length)}
          icon={CheckCircle2}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-gray-800">
                Upcoming Appointments
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Your upcoming patient consultations
              </p>
            </div>

            <span className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
              {upcomingAppointments.length} Upcoming
            </span>
          </div>

          {loading ? (
            <LoadingState message="Loading upcoming appointments..." />
          ) : upcomingAppointments.length === 0 ? (
            <EmptyState
              title="No upcoming appointments"
              description="Your scheduled consultations will appear here."
            />
          ) : (
            <div className="space-y-4">
              {upcomingAppointments.map((appointment) => {
                const patient = patientMap.get(appointment.patient);

                return (
                  <div
                    key={appointment.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
                        <UserRound size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {patient?.full_name || `Patient #${appointment.patient}`}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {formatDate(appointment.appointment_date)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock3 size={16} />
                      {formatTime(appointment.appointment_time)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-gray-800">
            Quick Overview
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Your medical practice
          </p>

          <div className="mt-6 space-y-6">
            <OverviewItem
              icon={CalendarDays}
              title="Appointments"
              description="Review your assigned consultations."
            />

            <OverviewItem
              icon={Users}
              title="Patients"
              description="Access your patient records."
            />

            <OverviewItem
              icon={FileText}
              title="Prescriptions"
              description="Manage patient prescriptions."
            />

            <OverviewItem
              icon={Clock3}
              title="Availability"
              description="Review your availability status."
            />
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-800">
              Practice Summary
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Your activity at Wema Healthcare Center
            </p>
          </div>

          <Activity size={21} className="text-green-600" />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <SummaryItem
            title="Appointment Management"
            description="Review your scheduled consultations and their progress."
          />

          <SummaryItem
            title="Patient Management"
            description="Access patient information related to your consultations."
          />

          <SummaryItem
            title="Prescription Management"
            description="Create and review prescriptions for your patients."
          />
        </div>
      </section>

      <Footer />
    </>
  );
}

function AppointmentsSection() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const patientMap = new Map(
    patients.map((patient) => [patient.id, patient])
  );

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');

      const [bookingData, appointmentData, patientData] =
        await Promise.all([
          bookingService.getAll(),
          appointmentService.getAll(),
          patientService.getAll(),
        ]);

      setBookings(bookingData);
      setAppointments(appointmentData);
      setPatients(patientData);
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

  const updateAppointmentStatus = async (
    id: number,
    status: AppointmentStatus
  ) => {
    try {
      setUpdatingId(id);
      setError('');

      const updated = await appointmentService.update(id, { status });

      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment.id === id ? updated : appointment
        )
      );
    } catch (err) {
      console.error('Failed to update appointment:', err);
      setError('Unable to update this appointment. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <SectionContainer
      title="My Appointments"
      description="View your patient booking requests and scheduled consultations."
      icon={CalendarDays}
    >
      {loading ? (
        <LoadingState message="Loading your appointments..." />
      ) : error && bookings.length === 0 && appointments.length === 0 ? (
        <ErrorState message={error} onRetry={fetchAppointments} />
      ) : (
        <>
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mb-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-800">
                  Scheduled Consultations
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Appointments created from patient bookings
                </p>
              </div>

              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                {appointments.length} {appointments.length === 1 ? 'Appointment' : 'Appointments'}
              </span>
            </div>

            {appointments.length === 0 ? (
              <EmptyState
                title="No scheduled consultations"
                description="Consultations created for you will appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400">
                      <th className="px-3 pb-4 font-medium">Appointment</th>
                      <th className="px-3 pb-4 font-medium">Patient</th>
                      <th className="px-3 pb-4 font-medium">Date</th>
                      <th className="px-3 pb-4 font-medium">Time</th>
                      <th className="px-3 pb-4 font-medium">Status</th>
                      <th className="px-3 pb-4 font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {appointments.map((appointment) => {
                      const patient = patientMap.get(appointment.patient);

                      return (
                        <tr
                          key={appointment.id}
                          className="border-b border-gray-50 transition hover:bg-gray-50"
                        >
                          <td className="px-3 py-5 text-sm font-semibold text-gray-700">
                            #{appointment.id}
                          </td>

                          <td className="px-3 py-5 text-sm font-medium text-gray-800">
                            {patient?.full_name || `Patient #${appointment.patient}`}
                          </td>

                          <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-600">
                            {formatDate(appointment.appointment_date)}
                          </td>

                          <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-600">
                            {formatTime(appointment.appointment_time)}
                          </td>

                          <td className="px-3 py-5">
                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(appointment.status)}`}>
                              {appointment.status}
                            </span>
                          </td>

                          <td className="px-3 py-5">
                            {appointment.status === 'scheduled' ? (
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={updatingId === appointment.id}
                                  onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                                  className="whitespace-nowrap rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50"
                                >
                                  {updatingId === appointment.id ? 'Saving...' : 'Complete'}
                                </button>

                                <button
                                  type="button"
                                  disabled={updatingId === appointment.id}
                                  onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                                  className="whitespace-nowrap rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">
                                No actions
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 pt-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-800">
                  Patient Booking Requests
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Requests submitted by patients for your services
                </p>
              </div>

              <span className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700">
                {bookings.length} {bookings.length === 1 ? 'Request' : 'Requests'}
              </span>
            </div>

            {bookings.length === 0 ? (
              <EmptyState
                title="No booking requests"
                description="New patient booking requests will appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400">
                      <th className="px-3 pb-4 font-medium">Booking</th>
                      <th className="px-3 pb-4 font-medium">Patient</th>
                      <th className="px-3 pb-4 font-medium">Requested Date</th>
                      <th className="px-3 pb-4 font-medium">Time</th>
                      <th className="px-3 pb-4 font-medium">Reason</th>
                      <th className="px-3 pb-4 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => {
                      const patient = patientMap.get(booking.patient);

                      return (
                        <tr
                          key={booking.id}
                          className="border-b border-gray-50 transition hover:bg-gray-50"
                        >
                          <td className="px-3 py-5 text-sm font-semibold text-gray-700">
                            #{booking.id}
                          </td>

                          <td className="px-3 py-5 text-sm font-medium text-gray-800">
                            {patient?.full_name || `Patient #${booking.patient}`}
                          </td>

                          <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-600">
                            {formatDate(booking.requested_date)}
                          </td>

                          <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-600">
                            {formatTime(booking.requested_time)}
                          </td>

                          <td className="px-3 py-5 text-sm text-gray-600">
                            {booking.reason}
                          </td>

                          <td className="px-3 py-5">
                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(booking.status)}`}>
                              {booking.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </SectionContainer>
  );
}

function PatientsSection() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await patientService.getAll();
      setPatients(data);
    } catch (err) {
      console.error('Failed to fetch patients:', err);
      setError('Unable to load your patients. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = patients.filter((patient) => {
    const search = searchTerm.toLowerCase();

    return (
      patient.full_name.toLowerCase().includes(search) ||
      patient.email.toLowerCase().includes(search) ||
      patient.phone.toLowerCase().includes(search)
    );
  });

  return (
    <SectionContainer
      title="My Patients"
      description="View patients associated with your appointments."
      icon={Users}
    >
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <span className="rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
          {patients.length} {patients.length === 1 ? 'Patient' : 'Patients'}
        </span>

        <div className="flex items-center rounded-xl border border-gray-200 px-3 py-2">
          <Search size={17} className="text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search patients..."
            className="ml-2 w-full text-sm outline-none sm:w-56"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading your patients..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPatients} />
      ) : filteredPatients.length === 0 ? (
        <EmptyState
          title={searchTerm ? 'No matching patients' : 'No patients found'}
          description={
            searchTerm
              ? 'Try searching with a different name, email or phone number.'
              : 'Patients associated with your appointments will appear here.'
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400">
                <th className="px-3 pb-4 font-medium">Patient Name</th>
                <th className="px-3 pb-4 font-medium">Email</th>
                <th className="px-3 pb-4 font-medium">Phone</th>
                <th className="px-3 pb-4 font-medium">Gender</th>
                <th className="px-3 pb-4 font-medium">Date of Birth</th>
                <th className="px-3 pb-4 font-medium">Patient ID</th>
              </tr>
            </thead>

            <tbody>
              {filteredPatients.map((patient) => (
                <tr
                  key={patient.id}
                  className="border-b border-gray-50 transition hover:bg-gray-50"
                >
                  <td className="px-3 py-5 text-sm font-semibold text-gray-800">
                    {patient.full_name}
                  </td>

                  <td className="px-3 py-5 text-sm text-gray-600">
                    {patient.email}
                  </td>

                  <td className="px-3 py-5 text-sm text-gray-600">
                    {patient.phone}
                  </td>

                  <td className="px-3 py-5 text-sm capitalize text-gray-600">
                    {patient.gender || 'Not provided'}
                  </td>

                  <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-600">
                    {formatDate(patient.date_of_birth)}
                  </td>

                  <td className="px-3 py-5 text-sm font-medium text-green-700">
                    #{patient.id}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionContainer>
  );
}

function PrescriptionsSection() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState<CreatePrescriptionData>({
    appointment: 0,
    medication_name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  });

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      setError('');

      const [prescriptionData, appointmentData, patientData] =
        await Promise.all([
          prescriptionService.getAll(),
          appointmentService.getAll(),
          patientService.getAll(),
        ]);

      setPrescriptions(prescriptionData);
      setAppointments(appointmentData);
      setPatients(patientData);
    } catch (err) {
      console.error('Failed to fetch prescriptions:', err);
      setError('Unable to load prescriptions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const patientMap = new Map(
    patients.map((patient) => [patient.id, patient])
  );

  const appointmentMap = new Map(
    appointments.map((appointment) => [appointment.id, appointment])
  );

  const availableAppointments = appointments.filter(
    (appointment) => appointment.status !== 'cancelled'
  );

  const handleFormChange = (
    field: keyof CreatePrescriptionData,
    value: string | number
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCreatePrescription = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!formData.appointment) {
      setError('Please select an appointment.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const created = await prescriptionService.create(formData);

      setPrescriptions((previous) => [created, ...previous]);

      setFormData({
        appointment: 0,
        medication_name: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: '',
      });

      setShowForm(false);
      setSuccess('Prescription created successfully.');
    } catch (err) {
      console.error('Failed to create prescription:', err);
      setError('Unable to create prescription. Please check the information and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionContainer
      title="Prescriptions"
      description="Create and manage prescriptions for your patients."
      icon={FileText}
    >
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-bold text-gray-800">
            Prescription Records
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Prescriptions issued during your consultations
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((previous) => !previous);
            setError('');
            setSuccess('');
          }}
          className="flex w-fit items-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? 'Close Form' : 'New Prescription'}
        </button>
      </div>

      {success && (
        <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm font-medium text-green-700">
          {success}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreatePrescription}
          className="mb-8 rounded-xl border border-gray-100 bg-gray-50 p-5"
        >
          <h3 className="mb-5 font-bold text-gray-800">
            Create New Prescription
          </h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField label="Appointment">
              <select
                required
                value={formData.appointment || ''}
                onChange={(event) =>
                  handleFormChange('appointment', Number(event.target.value))
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-500"
              >
                <option value="">Select an appointment</option>
                {availableAppointments.map((appointment) => {
                  const patient = patientMap.get(appointment.patient);

                  return (
                    <option key={appointment.id} value={appointment.id}>
                      Appointment #{appointment.id} - {patient?.full_name || `Patient #${appointment.patient}`}
                    </option>
                  );
                })}
              </select>
            </FormField>

            <FormField label="Medication Name">
              <input
                required
                type="text"
                value={formData.medication_name}
                onChange={(event) =>
                  handleFormChange('medication_name', event.target.value)
                }
                placeholder="Enter medication name"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-500"
              />
            </FormField>

            <FormField label="Dosage">
              <input
                required
                type="text"
                value={formData.dosage}
                onChange={(event) =>
                  handleFormChange('dosage', event.target.value)
                }
                placeholder="e.g. 500mg"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-500"
              />
            </FormField>

            <FormField label="Frequency">
              <input
                required
                type="text"
                value={formData.frequency}
                onChange={(event) =>
                  handleFormChange('frequency', event.target.value)
                }
                placeholder="e.g. Twice daily"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-500"
              />
            </FormField>

            <FormField label="Duration">
              <input
                required
                type="text"
                value={formData.duration}
                onChange={(event) =>
                  handleFormChange('duration', event.target.value)
                }
                placeholder="e.g. 7 days"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-500"
              />
            </FormField>

            <FormField label="Instructions">
              <input
                type="text"
                value={formData.instructions}
                onChange={(event) =>
                  handleFormChange('instructions', event.target.value)
                }
                placeholder="Additional instructions"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-500"
              />
            </FormField>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || availableAppointments.length === 0}
              className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create Prescription'}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>
          </div>

          {availableAppointments.length === 0 && (
            <p className="mt-4 text-xs text-amber-700">
              You need an appointment before you can issue a prescription.
            </p>
          )}
        </form>
      )}

      {loading ? (
        <LoadingState message="Loading prescriptions..." />
      ) : prescriptions.length === 0 ? (
        <EmptyState
          title="No prescriptions found"
          description="Prescriptions you issue will appear here."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400">
                <th className="px-3 pb-4 font-medium">Patient</th>
                <th className="px-3 pb-4 font-medium">Medication</th>
                <th className="px-3 pb-4 font-medium">Dosage</th>
                <th className="px-3 pb-4 font-medium">Frequency</th>
                <th className="px-3 pb-4 font-medium">Duration</th>
                <th className="px-3 pb-4 font-medium">Appointment</th>
              </tr>
            </thead>

            <tbody>
              {prescriptions.map((prescription) => {
                const appointment = appointmentMap.get(prescription.appointment);
                const patient = appointment
                  ? patientMap.get(appointment.patient)
                  : undefined;

                return (
                  <tr
                    key={prescription.id}
                    className="border-b border-gray-50 transition hover:bg-gray-50"
                  >
                    <td className="px-3 py-5 text-sm font-semibold text-gray-800">
                      {patient?.full_name || 'Patient unavailable'}
                    </td>

                    <td className="px-3 py-5 text-sm font-medium text-gray-800">
                      {prescription.medication_name}
                    </td>

                    <td className="px-3 py-5 text-sm text-gray-600">
                      {prescription.dosage}
                    </td>

                    <td className="px-3 py-5 text-sm text-gray-600">
                      {prescription.frequency}
                    </td>

                    <td className="px-3 py-5 text-sm text-gray-600">
                      {prescription.duration}
                    </td>

                    <td className="px-3 py-5 text-sm text-gray-600">
                      #{prescription.appointment}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </SectionContainer>
  );
}

function AvailabilitySection() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDoctorProfile = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await doctorService.getMyProfile();
      setDoctor(response);
    } catch (err) {
      console.error('Failed to fetch doctor profile:', err);
      setError('Unable to load your availability. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorProfile();
  }, []);

  const handleAvailabilityChange = async () => {
    if (!doctor) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const updatedDoctor = await doctorService.updateAvailability(
        !doctor.available
      );

      setDoctor(updatedDoctor);

      setSuccess(
        updatedDoctor.available
          ? 'You are now marked as available.'
          : 'You are now marked as unavailable.'
      );
    } catch (err) {
      console.error('Failed to update availability:', err);
      setError('Unable to update your availability. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionContainer
      title="Availability"
      description="Manage your availability at Wema Healthcare Center."
      icon={Clock3}
    >
      <div className="max-w-2xl rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <Clock3 size={24} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-800">
              Doctor Availability
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Control whether patients can find you as an available doctor.
            </p>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading your availability..." />
        ) : error && !doctor ? (
          <ErrorState message={error} onRetry={fetchDoctorProfile} />
        ) : doctor ? (
          <>
            <div className="mt-6 rounded-xl border border-gray-100 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Current Status
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`h-3 w-3 rounded-full ${
                        doctor.available ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    />

                    <span
                      className={`text-lg font-bold ${
                        doctor.available ? 'text-green-700' : 'text-red-600'
                      }`}
                    >
                      {doctor.available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${
                    doctor.available
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {doctor.available
                    ? 'Visible as available'
                    : 'Not available for bookings'}
                </span>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-5">
                <p className="text-sm text-gray-600">
                  {doctor.available
                    ? 'Patients can see that you are available. You can change your status whenever you need to.'
                    : 'You are currently marked as unavailable. Change your status when you are ready to receive patients.'}
                </p>

                <button
                  type="button"
                  onClick={handleAvailabilityChange}
                  disabled={saving}
                  className={`mt-5 w-full rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
                    doctor.available
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  {saving
                    ? 'Updating...'
                    : doctor.available
                      ? 'Set Unavailable'
                      : 'Make Available'}
                </button>
              </div>
            </div>

            {success && (
              <div className="mt-4 rounded-lg bg-green-50 p-4">
                <p className="text-sm font-medium text-green-700">
                  {success}
                </p>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-lg bg-red-50 p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
          </>
        ) : null}
      </div>
    </SectionContainer>
  );
}

function ProfileSection() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDoctorProfile = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await doctorService.getMyProfile();
      setDoctor(response);
    } catch (err) {
      console.error('Failed to fetch doctor profile:', err);
      setError('Unable to load your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorProfile();
  }, []);

  return (
    <SectionContainer
      title="My Profile"
      description="View your professional account information."
      icon={UserRound}
    >
      {loading ? (
        <LoadingState message="Loading your profile..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDoctorProfile} />
      ) : doctor ? (
        <div className="max-w-2xl">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Stethoscope size={30} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-800">
                {doctor.full_name}
              </h3>
              <p className="text-sm text-gray-500">
                {doctor.specialization}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <ProfileField label="Full Name" value={doctor.full_name} />
            <ProfileField label="Email Address" value={doctor.email} />
            <ProfileField label="Phone Number" value={doctor.phone} />
            <ProfileField label="Specialization" value={doctor.specialization} />
            <ProfileField label="Qualification" value={doctor.qualification} />
            <ProfileField
              label="Experience"
              value={`${doctor.experience_years} years`}
            />
            <ProfileField
              label="Availability"
              value={doctor.available ? 'Available' : 'Unavailable'}
            />
            <ProfileField
              label="Doctor ID"
              value={`#${doctor.id}`}
            />
          </div>
        </div>
      ) : null}
    </SectionContainer>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: ElementType;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
        <Icon size={22} />
      </div>

      <p className="mt-5 text-sm text-gray-500">{title}</p>

      <h3 className="mt-1 text-2xl font-bold text-gray-800">
        {value}
      </h3>
    </div>
  );
}

function OverviewItem({
  icon: Icon,
  title,
  description,
}: {
  icon: ElementType;
  title: string;
  description: string;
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

        <p className="mt-1 text-xs leading-5 text-gray-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function SummaryItem({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl bg-gray-50 p-4">
      <h3 className="text-sm font-semibold text-gray-800">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-5 text-gray-500">
        {description}
      </p>
    </div>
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
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          {title}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {description}
        </p>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <Icon size={22} />
          </div>

          <div>
            <h2 className="font-bold text-gray-800">{title}</h2>
            <p className="text-xs text-gray-500">
              Wema Healthcare Center
            </p>
          </div>
        </div>

        {children}
      </section>

      <Footer />
    </>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
        <ClipboardList size={23} />
      </div>

      <p className="font-semibold text-gray-800">{title}</p>

      <p className="mt-1 max-w-sm text-sm text-gray-500">
        {description}
      </p>
    </div>
  );
}

function LoadingState({ message }: { message: string }) {
  return (
    <div className="py-12 text-center">
      <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-xl bg-red-50 p-6 text-center">
      <p className="text-sm text-red-700">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700"
      >
        Try Again
      </button>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </span>
      {children}
    </label>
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
    <div className="rounded-xl border border-gray-100 p-4">
      <p className="text-xs font-medium text-gray-400">{label}</p>
      <p className="mt-2 break-words text-sm font-semibold text-gray-700">
        {value || 'Not available'}
      </p>
    </div>
  );
}

function Footer() {
  return (
    <p className="mt-8 text-center text-xs text-gray-400">
      © {new Date().getFullYear()} Wema Healthcare Center. All rights reserved.
    </p>
  );
}

export default DoctorDashboard;
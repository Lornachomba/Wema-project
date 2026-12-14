
import { useEffect, useState, type FormEvent } from 'react';
import {
  Stethoscope,
  Search,
  Mail,
  Phone,
  BriefcaseMedical,
  RefreshCw,
  Users,
  LoaderCircle,
  CalendarDays,
  Clock3,
  X,
} from 'lucide-react';

import doctorService, { type Doctor } from '../../../services/doctorService';
import bookingService from '../../../services/bookingService';

function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [reason, setReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');

  const today = new Date();
  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await doctorService.getAll();
      setDoctors(data);
    } catch (err) {
      console.error('Failed to fetch doctors:', err);
      setError('Unable to load doctors. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const filteredDoctors = doctors.filter((doctor) => {
    const search = searchTerm.toLowerCase();

    return (
      doctor.full_name?.toLowerCase().includes(search) ||
      doctor.specialization?.toLowerCase().includes(search) ||
      doctor.qualification?.toLowerCase().includes(search)
    );
  });

  const openBookingForm = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setBookingDate('');
    setBookingTime('');
    setReason('');
    setBookingMessage('');
    setBookingError('');
  };

  const closeBookingForm = () => {
    if (bookingLoading) return;

    setSelectedDoctor(null);
    setBookingMessage('');
    setBookingError('');
  };

  const handleBooking = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedDoctor) return;

    try {
      setBookingLoading(true);
      setBookingError('');
      setBookingMessage('');

      await bookingService.create({
        doctor: selectedDoctor.id,
        requested_date: bookingDate,
        requested_time: `${bookingTime}:00`,
        reason: reason.trim(),
      });

      setBookingMessage(
        'Your appointment request has been submitted successfully.',
      );

      setBookingDate('');
      setBookingTime('');
      setReason('');
    } catch (err) {
      console.error('Failed to create booking:', err);

      const axiosError = err as {
        response?: {
          data?: {
            detail?: string;
            error?: string;
            message?: string;
          };
        };
      };

      setBookingError(
        axiosError.response?.data?.detail ||
          axiosError.response?.data?.error ||
          axiosError.response?.data?.message ||
          'Unable to submit your appointment request. Please try again.',
      );
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Find Doctors
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Browse healthcare professionals and find the right specialist for you.
          </p>
        </div>

        <button
          onClick={fetchDoctors}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-green-50 p-3 text-green-700">
              <Users size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Doctors</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {doctors.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
              <Stethoscope size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Available Doctors</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {doctors.filter((doctor) => doctor.available).length}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Search by doctor name, specialization or qualification..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-100 bg-white py-16">
          <LoaderCircle size={32} className="animate-spin text-green-700" />
          <p className="mt-3 text-sm text-gray-500">Loading doctors...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 px-6 py-10 text-center">
          <p className="font-medium text-red-700">{error}</p>
          <button
            onClick={fetchDoctors}
            className="mt-4 rounded-lg bg-green-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-800"
          >
            Try Again
          </button>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="rounded-xl border border-gray-100 bg-white px-6 py-16 text-center">
          <Stethoscope size={40} className="mx-auto text-gray-300" />
          <h3 className="mt-4 text-lg font-semibold text-gray-800">
            {searchTerm ? 'No matching doctors found' : 'No doctors available'}
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            {searchTerm
              ? 'Try searching with a different name or specialization.'
              : 'Doctors registered in the system will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredDoctors.map((doctor) => (
            <div
              key={doctor.id}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <Stethoscope size={27} />
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    doctor.available
                      ? 'bg-green-50 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {doctor.available ? 'Available' : 'Unavailable'}
                </span>
              </div>

              <div className="mt-5">
                <h3 className="text-lg font-bold text-gray-900">
                  Dr. {doctor.full_name}
                </h3>
                <p className="mt-1 text-sm font-medium text-green-700">
                  {doctor.specialization || 'General Practitioner'}
                </p>
              </div>

              <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <BriefcaseMedical size={17} className="shrink-0 text-gray-400" />
                  <span>
                    {doctor.qualification || 'Qualification not provided'}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Users size={17} className="shrink-0 text-gray-400" />
                  <span>
                    {doctor.experience_years} years experience
                  </span>
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Mail size={17} className="shrink-0 text-gray-400" />
                  <span className="truncate">{doctor.email}</span>
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone size={17} className="shrink-0 text-gray-400" />
                  <span>{doctor.phone || 'Not provided'}</span>
                </div>
              </div>

              <button
                onClick={() => openBookingForm(doctor)}
                disabled={!doctor.available}
                className="mt-5 w-full rounded-lg bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
              >
                {doctor.available ? 'Book Appointment' : 'Currently Unavailable'}
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Book Appointment
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Request an appointment with Dr. {selectedDoctor.full_name}.
                </p>
                <p className="mt-2 text-sm font-medium text-green-700">
                  {selectedDoctor.specialization}
                </p>
              </div>

              <button
                type="button"
                onClick={closeBookingForm}
                disabled={bookingLoading}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            {bookingMessage ? (
              <div className="rounded-xl border border-green-100 bg-green-50 p-5">
                <div className="flex items-center gap-3 text-green-700">
                  <CalendarDays size={24} />
                  <h3 className="font-semibold">Booking Request Submitted</h3>
                </div>

                <p className="mt-3 text-sm text-green-800">
                  {bookingMessage}
                </p>

                <button
                  type="button"
                  onClick={closeBookingForm}
                  className="mt-5 w-full rounded-lg bg-green-700 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Appointment Date
                  </label>
                  <div className="relative">
                    <CalendarDays
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="date"
                      min={minimumDate}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      required
                      className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Preferred Time
                  </label>
                  <div className="relative">
                    <Clock3
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="time"
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      required
                      className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Reason for Appointment
                  </label>
                  <textarea
                    rows={4}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Briefly describe why you need this appointment..."
                    required
                    className="w-full resize-none rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                {bookingError && (
                  <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    {bookingError}
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={closeBookingForm}
                    disabled={bookingLoading}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {bookingLoading && (
                      <LoaderCircle size={17} className="animate-spin" />
                    )}
                    {bookingLoading ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Doctors;
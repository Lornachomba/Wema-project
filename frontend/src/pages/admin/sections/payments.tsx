
import { useEffect, useState } from 'react';
import {
  CreditCard,
  Banknote,
  Clock,
  CircleDollarSign,
  Plus,
  RefreshCw
} from 'lucide-react';
import api from '../../../services/api';

type PaymentStatus = 'pending' | 'paid' | 'failed';
type PaymentMethod = 'cash' | 'bank_transfer';

interface Payment {
  id: number;
  appointment: number;
  amount: string;
  payment_method: PaymentMethod;
  transaction_reference: string | null;
  status: PaymentStatus;
  payment_date: string;
}

interface Appointment {
  id: number;
  patient: number;
  doctor: number;
  appointment_date: string;
  appointment_time: string;
  status: string;
}

interface Patient {
  id: number;
  full_name: string;
}

function getList<T>(data: any): T[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    appointment: '',
    amount: '',
    payment_method: 'cash' as PaymentMethod,
    transaction_reference: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [paymentResponse, appointmentResponse, patientResponse] =
        await Promise.all([
          api.get('/payments/'),
          api.get('/appointments/'),
          api.get('/patients/')
        ]);

      setPayments(getList<Payment>(paymentResponse.data));
      setAppointments(getList<Appointment>(appointmentResponse.data));
      setPatients(getList<Patient>(patientResponse.data));
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        'Unable to load payment information. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getPatientName = (appointmentId: number) => {
    const appointment = appointments.find(
      item => item.id === appointmentId
    );

    if (!appointment) return 'Unknown patient';

    const patient = patients.find(
      item => item.id === appointment.patient
    );

    return patient?.full_name || 'Unknown patient';
  };

  const paidPayments = payments.filter(
    payment => payment.status === 'paid'
  );

  const pendingPayments = payments.filter(
    payment => payment.status === 'pending'
  );

  const failedPayments = payments.filter(
    payment => payment.status === 'failed'
  );

  const totalCollected = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (
      formData.payment_method === 'bank_transfer' &&
      !formData.transaction_reference.trim()
    ) {
      setError('A bank transaction reference is required.');
      return;
    }

    try {
      setSaving(true);

      await api.post('/payments/', {
        appointment: Number(formData.appointment),
        amount: Number(formData.amount),
        payment_method: formData.payment_method,
        transaction_reference:
          formData.transaction_reference.trim() || null,
        status: 'pending'
      });

      setSuccess('Payment recorded successfully.');

      setFormData({
        appointment: '',
        amount: '',
        payment_method: 'cash',
        transaction_reference: ''
      });

      setShowForm(false);

      await fetchData();
    } catch (err: any) {
      const responseData = err.response?.data;

      setError(
        responseData?.detail ||
        responseData?.transaction_reference?.[0] ||
        responseData?.amount?.[0] ||
        'Unable to record payment. Please check the information.'
      );
    } finally {
      setSaving(false);
    }
  };

  const updatePaymentStatus = async (
    paymentId: number,
    newStatus: PaymentStatus
  ) => {
    setError('');
    setSuccess('');

    try {
      await api.patch(`/payments/${paymentId}/`, {
        status: newStatus
      });

      setSuccess('Payment status updated successfully.');

      await fetchData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        'Unable to update payment status.'
      );
    }
  };

  const getStatusStyle = (status: PaymentStatus) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700';

      case 'pending':
        return 'bg-yellow-100 text-yellow-700';

      case 'failed':
        return 'bg-red-100 text-red-700';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatAmount = (amount: number) =>
    `KSh ${amount.toLocaleString('en-KE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Payments
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage and monitor patient payments.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setError('');
              setSuccess('');
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus size={18} />
            Record Payment
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <CircleDollarSign className="text-green-600" size={22} />
            </div>
            <span className="text-xs text-gray-400">Collected</span>
          </div>
          <p className="text-sm text-gray-500 mt-4">Total Collected</p>
          <h3 className="text-xl font-bold text-gray-800 mt-1">
            {formatAmount(totalCollected)}
          </h3>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <CreditCard className="text-blue-600" size={22} />
            </div>
            <span className="text-xs text-gray-400">All records</span>
          </div>
          <p className="text-sm text-gray-500 mt-4">Total Payments</p>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">
            {payments.length}
          </h3>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="text-yellow-600" size={22} />
            </div>
            <span className="text-xs text-gray-400">Awaiting verification</span>
          </div>
          <p className="text-sm text-gray-500 mt-4">Pending Payments</p>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">
            {pendingPayments.length}
          </h3>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div className="p-3 bg-red-100 rounded-lg">
              <Banknote className="text-red-600" size={22} />
            </div>
            <span className="text-xs text-gray-400">Unsuccessful</span>
          </div>
          <p className="text-sm text-gray-500 mt-4">Failed Payments</p>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">
            {failedPayments.length}
          </h3>
        </div>

      </div>

      {showForm && (
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Record New Payment
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Enter the payment details below.
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-gray-700 text-xl"
              type="button"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Appointment
                </label>

                <select
                  name="appointment"
                  value={formData.appointment}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-green-500"
                >
                  <option value="">Select appointment</option>

                  {appointments.map(appointment => (
                    <option
                      key={appointment.id}
                      value={appointment.id}
                    >
                      Appointment #{appointment.id} -{' '}
                      {getPatientName(appointment.id)} (
                      {appointment.appointment_date})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (KSh)
                </label>

                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="Enter amount"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>

                <select
                  name="payment_method"
                  value={formData.payment_method}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-green-500"
                >
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>

              {formData.payment_method === 'bank_transfer' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transaction Reference
                  </label>

                  <input
                    type="text"
                    name="transaction_reference"
                    value={formData.transaction_reference}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter bank reference"
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-green-500"
                  />
                </div>
              )}

            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || appointments.length === 0}
                className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Payment'}
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">

        <div className="p-5 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800">
            Payment Records
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            View payments and update their verification status.
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">
            Loading payments...
          </div>
        ) : payments.length === 0 ? (
          <div className="py-12 text-center">
            <CreditCard className="mx-auto text-gray-300 mb-3" size={36} />
            <p className="text-gray-600 font-medium">
              No payments recorded yet.
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Record a payment to see it here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">

              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Payment ID</th>
                  <th className="px-5 py-4 font-medium">Patient</th>
                  <th className="px-5 py-4 font-medium">Appointment</th>
                  <th className="px-5 py-4 font-medium">Amount</th>
                  <th className="px-5 py-4 font-medium">Method</th>
                  <th className="px-5 py-4 font-medium">Reference</th>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Update</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {payments.map(payment => (
                  <tr
                    key={payment.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-800">
                      #{payment.id}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {getPatientName(payment.appointment)}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      #{payment.appointment}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-800">
                      {formatAmount(Number(payment.amount))}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {payment.payment_method === 'cash'
                        ? 'Cash'
                        : 'Bank Transfer'}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {payment.transaction_reference || '—'}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(payment.payment_date)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusStyle(payment.status)}`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={payment.status}
                        onChange={event =>
                          updatePaymentStatus(
                            payment.id,
                            event.target.value as PaymentStatus
                          )
                        }
                        className="border border-gray-200 rounded-lg px-2 py-2 text-xs outline-none focus:border-green-500"
                      >
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="failed">Failed</option>
                      </select>
                    </td>
                  </tr>
                ))}

              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
}

export default Payments;

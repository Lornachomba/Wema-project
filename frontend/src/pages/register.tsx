
import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    address: '',
    password: '',
    confirm_password: '',
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');

    if (formData.password !== formData.confirm_password) {
      setMessage('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          date_of_birth: formData.date_of_birth,
          gender: formData.gender,
          address: formData.address,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage =
          typeof data === 'object' && data !== null
            ? Object.entries(data)
                .map(([field, errors]) => {
                  const errorText = Array.isArray(errors)
                    ? errors.join(' ')
                    : String(errors);

                  return `${field}: ${errorText}`;
                })
                .join(' ')
            : 'Registration failed. Please check your details.';

        setMessage(errorMessage);
        return;
      }

      navigate('/verify', {
        state: {
          email: formData.email,
          full_name: formData.full_name,
        },
      });
    } catch {
      setMessage(
        'Unable to connect to the server. Please make sure the Wema backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    'w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100';

  const labelStyle = 'mb-2 block text-sm font-medium text-gray-700';

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">

      <header className="bg-green-700">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5">

          <Link to="/register" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl font-bold text-green-700">
              W
            </div>

            <div>
              <h1 className="text-xl font-bold text-white">
                Wema Healthcare
              </h1>
              <p className="text-xs text-green-100">
                Your health, our priority
              </p>
            </div>
          </Link>

          <div className="text-sm text-green-50">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-white underline underline-offset-4 hover:text-green-100"
            >
              Sign in
            </Link>
          </div>

        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-10">

        <section className="w-full max-w-xl">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-9">

            <div className="mb-8 text-center">
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green-700">
                Patient registration
              </p>

              <h2 className="text-3xl font-bold text-gray-900">
                Create your account
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Enter your details below to get started with Wema Healthcare.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label htmlFor="full_name" className={labelStyle}>
                  Full name
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label htmlFor="email" className={labelStyle}>
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="example@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="phone" className={labelStyle}>
                    Phone number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="07XX XXX XXX"
                    value={formData.phone}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  />
                </div>

              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label htmlFor="date_of_birth" className={labelStyle}>
                    Date of birth
                  </label>
                  <input
                    id="date_of_birth"
                    name="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="gender" className={labelStyle}>
                    Gender
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

              </div>

              <div>
                <label htmlFor="address" className={labelStyle}>
                  Residential address
                </label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  autoComplete="street-address"
                  placeholder="Enter your residential address"
                  value={formData.address}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className={labelStyle}>
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />

                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm text-gray-500">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="h-4 w-4 accent-green-600"
                  />
                  Show password
                </label>
              </div>

              <div>
                <label htmlFor="confirm_password" className={labelStyle}>
                  Confirm password
                </label>
                <input
                  id="confirm_password"
                  name="confirm_password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />

                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm text-gray-500">
                  <input
                    type="checkbox"
                    checked={showConfirmPassword}
                    onChange={(e) => setShowConfirmPassword(e.target.checked)}
                    className="h-4 w-4 accent-green-600"
                  />
                  Show password
                </label>
              </div>

              {message && (
                <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-green-600 py-3.5 font-semibold text-white transition hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>

              <p className="text-center text-xs leading-5 text-gray-400">
                By creating an account, you agree to provide accurate
                information for your healthcare services.
              </p>

            </form>
          </div>

        </section>

      </main>

      <footer className="border-t border-gray-100 bg-white py-5">
        <p className="text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Wema Healthcare Center. All rights
          reserved.
        </p>
      </footer>

    </div>
  );
}

export default Register;

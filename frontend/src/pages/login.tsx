
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface LoginResponse {
  message?: string;
  error?: string;
  token?: string;
  user_id?: number;
  email?: string;
  role?: string;
}

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage('');
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || 'Invalid email or password.',
        );
      }

      if (!data.token || !data.role) {
        throw new Error('The server returned an incomplete login response.');
      }

      const role = data.role.toLowerCase();

      let destination = '';

      switch (role) {
        case 'admin':
          destination = '/admin/dashboard';
          break;

        case 'doctor':
          destination = '/doctor/dashboard';
          break;

        case 'patient':
        case 'user':
          destination = '/user/dashboard';
          break;

        default:
          throw new Error(
            'Your account role has not been assigned. Please contact the administrator.',
          );
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user_id', String(data.user_id ?? ''));
      localStorage.setItem('email', data.email ?? email);
      localStorage.setItem('role', role);

      navigate(destination, { replace: true });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to connect to the Wema server. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    'w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100';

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
            New to Wema?{' '}
            <Link
              to="/register"
              className="font-semibold text-white underline underline-offset-4"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <section className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-8 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green-700">
              Welcome back
            </p>
            <h2 className="text-3xl font-bold text-gray-900">
              Sign in to Wema
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Enter your account details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

            {message && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-green-600 py-3.5 font-semibold text-white transition hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-green-700 hover:text-green-800"
            >
              Register here
            </Link>
          </p>
        </section>
      </main>

      <footer className="border-t border-gray-100 bg-white py-5">
        <p className="text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Wema Healthcare Center. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default Login;

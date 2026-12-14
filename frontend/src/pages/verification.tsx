
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Verification() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || '';
  const fullName = location.state?.full_name || '';

  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setSuccess(false);

    if (!email) {
      setMessage('Registration email is missing. Please register again.');
      return;
    }

    if (code.length !== 6) {
      setMessage('Please enter the complete six-digit verification code.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/verify-account/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            code,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const errorMessage =
          data.error || data.detail || 'Verification failed. Please try again.';

        setMessage(errorMessage);
        return;
      }

      setSuccess(true);
      setMessage(
        data.message || 'Account verified successfully. You can now log in.'
      );

      setTimeout(() => {
        navigate('/login');
      }, 1800);
    } catch {
      setMessage(
        'Unable to connect to the server. Please make sure the Wema backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">

      <header className="bg-green-700">
        <div className="mx-auto flex w-full max-w-7xl items-center px-6 py-5">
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
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-10">

        <section className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-7 text-center shadow-sm sm:p-9">

          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-700">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green-700">
            Email verification
          </p>

          <h2 className="text-3xl font-bold text-gray-900">
            Verify your email
          </h2>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            {fullName ? `Hello ${fullName}, ` : ''}
            enter the six-digit verification code generated for your account.
          </p>

          {email && (
            <p className="mt-3 break-all font-semibold text-gray-800">
              {email}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            <div className="text-left">
              <label htmlFor="code" className="mb-2 block text-sm font-medium text-gray-700">
                Verification code
              </label>

              <input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-center text-lg tracking-[0.5em] text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                required
              />
            </div>

            {message && (
              <p
                className={`rounded-lg px-4 py-3 text-sm ${
                  success
                    ? 'bg-green-50 text-green-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || success}
              className="w-full rounded-lg bg-green-600 py-3.5 font-semibold text-white transition hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Verifying...' : success ? 'Verified' : 'Verify Email'}
            </button>

          </form>

          <p className="mt-6 text-sm text-gray-500">
            Wrong email address?{' '}
            <Link to="/register" className="font-semibold text-green-700 hover:text-green-800">
              Register again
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

export default Verification;

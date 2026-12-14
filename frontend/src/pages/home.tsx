
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  Menu,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react';

const services = [
  {
    number: '01',
    icon: Stethoscope,
    title: 'Find Healthcare Professionals',
    description:
      'Connect with healthcare professionals and find the care you need.',
  },
  {
    number: '02',
    icon: CalendarDays,
    title: 'Manage Appointments',
    description:
      'Request, view and keep track of your medical appointments.',
  },
  {
    number: '03',
    icon: ClipboardList,
    title: 'Access Prescriptions',
    description:
      'View prescriptions issued by your healthcare professionals.',
  },
  {
    number: '04',
    icon: HeartPulse,
    title: 'Medical Information',
    description:
      'Keep your important healthcare information organised in one place.',
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full border-b border-green-700 bg-green-800">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-green-800">
              <HeartPulse size={25} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                WEMA
              </h1>
              <p className="text-xs font-medium text-green-100">
                Healthcare Center
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-9 md:flex">
            <a href="#home" className="text-sm font-semibold text-white">
              Home
            </a>
            <a href="#about" className="text-sm font-medium text-green-100 hover:text-white">
              About
            </a>
            <a href="#services" className="text-sm font-medium text-green-100 hover:text-white">
              Services
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-green-100 hover:text-white">
              How It Works
            </a>
            <a href="#contact" className="text-sm font-medium text-green-100 hover:text-white">
              Contact
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
            >
              Create Account
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-white hover:bg-green-700 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-green-700 bg-green-800 px-5 py-6 shadow-lg md:hidden">
            <nav className="flex flex-col gap-5">
              <a href="#home" onClick={closeMenu} className="text-green-100 hover:text-white">Home</a>
              <a href="#about" onClick={closeMenu} className="text-green-100 hover:text-white">About</a>
              <a href="#services" onClick={closeMenu} className="text-green-100 hover:text-white">Services</a>
              <a href="#how-it-works" onClick={closeMenu} className="text-green-100 hover:text-white">How It Works</a>
              <a href="#contact" onClick={closeMenu} className="text-green-100 hover:text-white">Contact</a>

              <div className="flex gap-3 border-t border-green-700 pt-5">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex-1 rounded-lg border border-white py-3 text-center text-sm font-semibold text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="flex-1 rounded-lg bg-white py-3 text-center text-sm font-semibold text-green-800"
                >
                  Register
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="pt-20">
        {/* Hero */}
        <section id="home" className="scroll-mt-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
            <div className="max-w-xl">
              <div className="mb-7 flex items-center gap-2 text-sm font-semibold text-green-700">
                <span className="h-2 w-2 rounded-full bg-green-600" />
                A smarter way to manage your healthcare
              </div>

              <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-[58px]">
                Healthcare,
                <span className="block text-green-700">
                  Connected.
                </span>
                Care, Simplified.
              </h2>

              <p className="mt-7 max-w-lg text-base leading-8 text-gray-600">
                Your healthcare journey deserves a simpler experience.
                WEMA brings patients and healthcare professionals together,
                making it easier to manage appointments, access medical
                information and stay connected to your care.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-3 rounded-lg bg-green-700 px-7 py-4 text-sm font-bold text-white transition hover:bg-green-800"
                >
                  Get Started
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-7 py-4 text-sm font-bold text-gray-700 transition hover:border-green-700 hover:text-green-700"
                >
                  Sign In
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-gray-100 pt-7">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <ShieldCheck size={19} className="text-green-700" />
                  Organised information
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Activity size={19} className="text-green-700" />
                  Convenient access
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -right-5 -top-5 h-32 w-32 border-r-2 border-t-2 border-green-200" />

              <img
                src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1100&q=85"
                alt="Healthcare professional"
                className="relative h-[390px] w-full object-cover sm:h-[490px]"
              />

              <div className="absolute -bottom-5 left-5 flex max-w-xs items-center gap-4 border-l-4 border-green-700 bg-white p-5 shadow-lg sm:left-[-24px]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-green-50 text-green-700">
                  <HeartPulse size={25} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">
                    Your Health Matters
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Healthcare centred around you.
                  </p>
                </div>
              </div>

              <div className="absolute -bottom-5 -right-2 -z-10 h-40 w-40 bg-green-50 sm:-right-5" />
            </div>
          </div>
        </section>

        {/* Introduction */}
        <section id="about" className="scroll-mt-20 border-y border-gray-100 bg-gray-50">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-green-700">
                About WEMA
              </p>

              <h2 className="mt-5 max-w-lg text-3xl font-extrabold leading-tight sm:text-4xl">
                Bringing healthcare services closer to you.
              </h2>

              <p className="mt-6 leading-8 text-gray-600">
                WEMA Healthcare Center is designed to simplify the way
                patients interact with healthcare services. Through one
                digital platform, patients can access important information
                and manage essential healthcare activities.
              </p>

              <p className="mt-4 leading-8 text-gray-600">
                Our platform also supports healthcare professionals in
                managing patient interactions and delivering more organised
                services.
              </p>

              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-green-700 hover:text-green-900"
              >
                Join WEMA Today
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="flex items-center gap-5">
              <div className="w-2/3">
                <img
                  src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=85"
                  alt="Healthcare professional consulting a patient"
                  className="h-80 w-full object-cover"
                />
              </div>

              <div className="w-1/3">
                <div className="border-l-2 border-green-700 pl-4">
                  <HeartPulse size={28} className="text-green-700" />
                  <p className="mt-4 text-lg font-bold text-gray-900">
                    Better connected care.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Essential healthcare services in one place.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="scroll-mt-20">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-widest text-green-700">
                Our Platform
              </p>

              <h2 className="mt-5 text-3xl font-extrabold sm:text-4xl">
                Everything you need to stay connected to your healthcare.
              </h2>

              <p className="mt-5 leading-7 text-gray-600">
                WEMA brings essential healthcare management services
                together through a simple and convenient digital experience.
              </p>
            </div>

            <div className="mt-14 divide-y divide-gray-200 border-y border-gray-200">
              {services.map((service) => {
                const Icon = service.icon;

                return (
                  <div
                    key={service.number}
                    className="grid gap-5 py-8 transition hover:bg-gray-50 sm:grid-cols-[70px_60px_1fr] sm:items-center sm:px-5"
                  >
                    <span className="text-sm font-semibold text-green-700">
                      {service.number}
                    </span>

                    <div className="flex h-12 w-12 items-center justify-center bg-green-50 text-green-700">
                      <Icon size={23} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {service.title}
                      </h3>
                      <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                        {service.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 bg-green-50">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-green-700">
                Getting Started
              </p>
              <h2 className="mt-5 text-3xl font-extrabold sm:text-4xl">
                Your healthcare journey, made easier.
              </h2>
              <p className="mt-5 leading-7 text-gray-600">
                Getting started with WEMA is simple.
              </p>
            </div>

            <div className="mt-14 grid gap-12 md:grid-cols-3">
              <div>
                <span className="text-4xl font-extrabold text-green-700">01</span>
                <h3 className="mt-5 text-lg font-bold">Create Your Account</h3>
                <p className="mt-3 text-sm leading-7 text-gray-600">
                  Register on WEMA and set up your personal healthcare account.
                </p>
              </div>

              <div>
                <span className="text-4xl font-extrabold text-green-700">02</span>
                <h3 className="mt-5 text-lg font-bold">Access Your Services</h3>
                <p className="mt-3 text-sm leading-7 text-gray-600">
                  Explore healthcare professionals, appointments and available services.
                </p>
              </div>

              <div>
                <span className="text-4xl font-extrabold text-green-700">03</span>
                <h3 className="mt-5 text-lg font-bold">Manage Your Healthcare</h3>
                <p className="mt-3 text-sm leading-7 text-gray-600">
                  Keep track of your healthcare activities and important information.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="px-5 py-24 lg:px-8">
          <div className="mx-auto max-w-7xl bg-[#dcebe1] px-7 py-16 text-center text-green-900 sm:px-16">
            <CheckCircle2 size={35} className="mx-auto text-green-700" />

            <h2 className="mx-auto mt-6 max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl">
              Take a more active role in your healthcare.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-green-800">
              Create your WEMA account and experience a more convenient
              approach to managing your healthcare.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-3 bg-green-800 px-7 py-4 text-sm font-bold text-white transition hover:bg-green-700"
            >
              Create Your Account
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="scroll-mt-20 border-t border-green-700 bg-green-800 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-green-800">
                <HeartPulse size={24} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">WEMA</h2>
                <p className="text-xs font-medium text-green-100">
                  Healthcare Center
                </p>
              </div>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-green-100">
              Connecting patients and healthcare professionals through a
              convenient digital healthcare experience.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white">Explore</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-green-100">
              <a href="#home" className="hover:text-white">Home</a>
              <a href="#about" className="hover:text-white">About WEMA</a>
              <a href="#services" className="hover:text-white">Our Services</a>
              <a href="#how-it-works" className="hover:text-white">How It Works</a>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white">Your Account</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-green-100">
              <Link to="/login" className="hover:text-white">Login</Link>
              <Link to="/register" className="hover:text-white">Create Account</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white">Contact Us</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-green-100">
              <a href="tel:+254712345678" className="hover:text-white">
                +254 712 345 678
              </a>
              <a href="mailto:wemahealthcare@gmail.com" className="hover:text-white">
                wemahealthcare@gmail.com
              </a>
              <p>Kenya</p>
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" className="hover:text-white">
                Facebook: @WemaHealthcare
              </a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="hover:text-white">
                Instagram: @wemahealthcare
              </a>
              <a href="https://x.com/" target="_blank" rel="noreferrer" className="hover:text-white">
                X: @WemaHealth
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-green-700">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-5 py-6 text-xs text-green-100 sm:flex-row lg:px-8">
            <p>© {new Date().getFullYear()} WEMA Healthcare Center. All rights reserved.</p>
            <p>Healthcare, Connected. Care, Simplified.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

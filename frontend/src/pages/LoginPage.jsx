import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  AudioWaveform,
  BadgeCheck,
  Building2,
  CalendarCheck,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  PhoneCall,
} from 'lucide-react'
import { api, saveAccessToken } from '../lib/api'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await api.post('/auth/login', {
        email: email.trim(),
        password,
      })
      saveAccessToken(data.access_token, rememberMe)
      navigate('/dashboard')
    } catch (err) {
      const detail = err?.response?.data?.detail
      if (typeof detail === 'string') {
        setError(detail)
      } else {
        setError('Unable to sign in. Please check your credentials and try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Column: Sign In Card */}
      <main className="flex flex-col justify-center items-center px-6 py-8 bg-surface">
        <div className="w-full max-w-md bg-surface-container border border-outline-variant rounded-md p-8 shadow-sm flex flex-col gap-6">
          {/* Brand Header */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-headline text-[18px] leading-[26px] tracking-[-0.2px] font-semibold text-on-surface">
              EstateConnect AI
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.3px] font-bold text-on-surface">
              Welcome back
            </h1>
            <p className="font-body text-[14px] leading-[21px] text-on-surface-variant">
              Sign in to manage your AI calling campaigns and scheduled property visits.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-danger/20 bg-danger-container px-3.5 py-2.5 text-[13px] text-on-danger-container"
            >
              {error}
            </div>
          )}

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] leading-[18px] font-semibold text-on-surface">
                Email
              </span>
              <div className="relative flex items-center">
                <Mail
                  aria-hidden="true"
                  className="w-[18px] h-[18px] text-on-surface-variant absolute left-3 pointer-events-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  inputMode="email"
                  className="w-full rounded-lg border border-outline-variant bg-surface-container pl-10 pr-4 py-2 font-body text-[14px] leading-[21px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-[13px] leading-[18px] font-semibold text-on-surface">
                  Password
                </span>
                <a
                  href="#forgot"
                  className="font-label text-[12px] leading-[16px] font-semibold text-primary hover:underline"
                >
                  Forgot password?
                </a>
              </div>
              <div className="relative flex items-center">
                <Lock
                  aria-hidden="true"
                  className="w-[18px] h-[18px] text-on-surface-variant absolute left-3 pointer-events-none"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-outline-variant bg-surface-container pl-10 pr-10 py-2 font-body text-[14px] leading-[21px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 text-on-surface-variant hover:text-on-surface flex items-center cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" />
                  )}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-outline text-primary focus:ring-primary accent-primary"
                />
                <span className="font-body text-[13px] leading-[19px] text-on-surface">
                  Remember me for 30 days
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label text-[13px] leading-[18px] font-semibold hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-opacity duration-150 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-outline-variant text-center">
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-label text-primary font-semibold hover:underline"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </main>

      {/* Right Column: Indigo Brand Panel */}
      <aside className="hidden lg:flex flex-col justify-between p-8 bg-gradient-to-br from-primary via-on-primary-container to-secondary text-on-primary">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-on-primary/15 text-on-primary font-label text-[12px] leading-[16px] tracking-[0.3px] font-semibold">
            <AudioWaveform className="w-3.5 h-3.5" />
            <span>AI Calling + Google Calendar</span>
          </span>
        </div>

        <div className="flex flex-col gap-6 max-w-lg mx-auto">
          <h2 className="font-headline text-[36px] leading-[44px] tracking-[-0.5px] font-bold text-on-primary text-balance">
            Turn every property inquiry into a booked site visit.
          </h2>

          <ul className="flex flex-col gap-4">
            <li className="flex items-start gap-3">
              <BadgeCheck className="w-5 h-5 text-on-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-title text-[15px] leading-[22px] font-semibold text-on-primary">
                  AI-Powered Lead Qualification
                </p>
                <p className="font-body text-[13px] leading-[19px] text-on-primary/85">
                  Captures Buy/Sell/Rent intent, property type, preferred area, and budget in natural conversation.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <PhoneCall className="w-5 h-5 text-on-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-title text-[15px] leading-[22px] font-semibold text-on-primary">
                  Automated AI Calling
                </p>
                <p className="font-body text-[13px] leading-[19px] text-on-primary/85">
                  Run outbound and inbound trained voice agents with full recordings and sentiment scoring.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CalendarCheck className="w-5 h-5 text-on-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-title text-[15px] leading-[22px] font-semibold text-on-primary">
                  Instant Google Calendar Visit Booking
                </p>
                <p className="font-body text-[13px] leading-[19px] text-on-primary/85">
                  Books qualified buyers directly into your available property tour slots without back-and-forth.
                </p>
              </div>
            </li>
          </ul>

          {/* Floating Live AI Call Summary Preview Card */}
          <div className="bg-surface-container text-on-surface rounded-md p-6 border border-outline-variant shadow-lg flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-[12px] font-semibold">
                  AS
                </div>
                <div>
                  <p className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
                    Ananya Sharma
                  </p>
                  <p className="font-mono text-[12px] leading-[18px] font-medium text-on-surface-variant tabular-nums">
                    +91 98204 11890 • 03:42
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-[12px] leading-[16px] tracking-[0.3px] font-semibold">
                Visit Confirmed
              </span>
            </div>
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
              AI Summary: Looking to buy a 3BHK Apartment in Bandra West ($950k – $1.1M). Confirmed site visit for Thu, 11:00 AM via Google Calendar.
            </p>
          </div>
        </div>

        <p className="font-body text-[13px] leading-[19px] text-on-primary/75">
          EstateConnect AI • Automated real estate calling &amp; visit scheduling
        </p>
      </aside>
    </div>
  )
}

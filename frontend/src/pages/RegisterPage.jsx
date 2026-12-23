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
  Mail,
  PhoneCall,
} from 'lucide-react'
import { api, saveAccessToken } from '../lib/api'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms of Service and Privacy Policy.')
      return
    }

    setLoading(true)
    try {
      await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
      })

      try {
        const { data } = await api.post('/auth/login', {
          email: email.trim(),
          password,
        })
        saveAccessToken(data.access_token, true)
        navigate('/dashboard')
      } catch {
        navigate('/login')
      }
    } catch (err) {
      const detail = err?.response?.data?.detail
      if (typeof detail === 'string') {
        setError(detail)
      } else {
        setError('Unable to create account. Please check your details and try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Column: Register Card */}
      <main className="flex flex-col justify-center items-center px-6 py-8 bg-surface">
        <div className="w-full max-w-md bg-surface-container border border-outline-variant rounded-md p-8 shadow-sm flex flex-col gap-6">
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
              Create Owner Account
            </h1>
            <p className="font-body text-[14px] leading-[21px] text-on-surface-variant">
              Set up your brokerage workspace to manage AI calling campaigns and Google Calendar visits.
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
                Full Name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Verma"
                autoComplete="name"
                className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-2 font-body text-[14px] leading-[21px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] leading-[18px] font-semibold text-on-surface">
                Work Email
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
                  placeholder="aarav@crestviewrealty.com"
                  autoComplete="email"
                  inputMode="email"
                  className="w-full rounded-lg border border-outline-variant bg-surface-container pl-10 pr-4 py-2 font-body text-[14px] leading-[21px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
                />
              </div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[13px] leading-[18px] font-semibold text-on-surface">
                  Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-outline-variant bg-surface-container pl-3.5 pr-9 py-2 font-body text-[14px] leading-[21px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 text-on-surface-variant hover:text-on-surface flex items-center cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[13px] leading-[18px] font-semibold text-on-surface">
                  Confirm Password
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 font-body text-[14px] leading-[21px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150"
                />
              </label>
            </div>

            <label className="inline-flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded border-outline text-primary focus:ring-primary accent-primary"
              />
              <span className="font-body text-[13px] leading-[19px] text-on-surface-variant">
                I agree to the{' '}
                <a href="#terms" className="text-primary hover:underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#privacy" className="text-primary hover:underline">
                  Privacy Policy
                </a>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label text-[13px] leading-[18px] font-semibold hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-opacity duration-150 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Creating account...' : 'Create Owner Account'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-outline-variant text-center">
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-label text-primary font-semibold hover:underline"
              >
                Sign in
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
            Scale outbound &amp; inbound property qualification in minutes.
          </h2>

          <ul className="flex flex-col gap-4">
            <li className="flex items-start gap-3">
              <BadgeCheck className="w-5 h-5 text-on-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-title text-[15px] leading-[22px] font-semibold text-on-primary">
                  AI-Powered Lead Qualification
                </p>
                <p className="font-body text-[13px] leading-[19px] text-on-primary/85">
                  Automatically categorizes Buy, Sell, and Rent leads with budget and preferred locality.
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
                  Launch CSV-backed and manual calling campaigns with trained AI agents in two clicks.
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
                  Control owner availability windows so AI agents only offer valid tour times.
                </p>
              </div>
            </li>
          </ul>

          <div className="bg-surface-container text-on-surface rounded-md p-6 border border-outline-variant shadow-lg flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-info-container text-on-info-container flex items-center justify-center font-label text-[12px] font-semibold">
                  MK
                </div>
                <div>
                  <p className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
                    Meera Kapoor
                  </p>
                  <p className="font-mono text-[12px] leading-[18px] font-medium text-on-surface-variant tabular-nums">
                    +91 98112 44019 • 02:58
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-[12px] leading-[16px] tracking-[0.3px] font-semibold">
                Interested
              </span>
            </div>
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
              AI Summary: Seeking a 4BHK Villa in DLF Phase 5 ($1.4M budget). Requested weekend walkthrough slot.
            </p>
          </div>
        </div>

        <p className="font-body text-[13px] leading-[19px] text-on-primary/75">
          Built for modern real estate teams &amp; property owners
        </p>
      </aside>
    </div>
  )
}

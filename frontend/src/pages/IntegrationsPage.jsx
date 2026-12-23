import { useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2, Mail, ShieldCheck } from 'lucide-react'
import AppLayout from '../components/AppLayout'
import { api, getAccessToken } from '../lib/api'

export default function IntegrationsPage() {
  const [gcalConnected, setGcalConnected] = useState(true)
  const [autoCreateEvent, setAutoCreateEvent] = useState(true)
  const [defaultCalendar, setDefaultCalendar] = useState(
    'Crestview Property Tours (Primary)',
  )
  const [visitDuration, setVisitDuration] = useState('45 minutes')

  const [profile, setProfile] = useState({
    name: 'Aarav Verma',
    email: 'aarav.verma@crestviewrealty.com',
    role: 'Owner',
  })
  const [profileSaved, setProfileSaved] = useState(false)

  // 2-step OTP password change state
  const [otpStep, setOtpStep] = useState(1)
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwUpdated, setPwUpdated] = useState(false)

  useEffect(() => {
    if (!getAccessToken()) return
    let active = true
    api
      .get('/auth/me')
      .then(({ data }) => {
        if (active && data) {
          setProfile({
            name: data.name || 'Aarav Verma',
            email: data.email || 'aarav.verma@crestviewrealty.com',
            role: data.role === 'admin' ? 'Admin' : 'Owner',
          })
        }
      })
      .catch(() => {
        // Keep default preview profile
      })
    return () => {
      active = false
    }
  }, [])

  function handleSaveProfile(e) {
    e.preventDefault()
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 2500)
  }

  function handleVerifyOtp() {
    setPwError('')
    if (otpCode.trim().length < 6) {
      setPwError('Please enter a valid 6-digit OTP.')
      return
    }
    setOtpStep(2)
  }

  function handleUpdatePassword(e) {
    e.preventDefault()
    setPwError('')
    if (newPassword.length < 8) {
      setPwError('Password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPwError('Passwords do not match.')
      return
    }
    setPwUpdated(true)
  }

  return (
    <AppLayout
      title="Integrations & Settings"
      breadcrumb="EstateConnect AI / Settings"
    >
      {/* Google Calendar Integration Card */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4 h-full">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-info-container text-on-info-container flex items-center justify-center shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                    Google Calendar
                  </h2>
                  <p className="font-body text-[13px] text-on-surface-variant">
                    {gcalConnected ? profile.email : 'Not connected'}
                  </p>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-label text-[12px] font-semibold ${
                  gcalConnected
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {gcalConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <label className="flex items-center justify-between p-3 rounded-lg bg-surface border border-outline-variant cursor-pointer">
                <span className="font-body text-[13px] font-semibold">
                  Auto-create calendar event when AI books visit
                </span>
                <input
                  type="checkbox"
                  checked={autoCreateEvent}
                  onChange={(e) => setAutoCreateEvent(e.target.checked)}
                  className="rounded border-outline text-primary accent-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-on-surface-variant">
                  Default Calendar
                </span>
                <select
                  value={defaultCalendar}
                  onChange={(e) => setDefaultCalendar(e.target.value)}
                  className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option>Crestview Property Tours (Primary)</option>
                  <option>Weekend Open Houses</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-on-surface-variant">
                  Default Visit Duration
                </span>
                <select
                  value={visitDuration}
                  onChange={(e) => setVisitDuration(e.target.value)}
                  className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option>30 minutes</option>
                  <option>45 minutes</option>
                  <option>60 minutes</option>
                </select>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-2">
            {gcalConnected ? (
              <>
                <button
                  type="button"
                  onClick={() => setGcalConnected(true)}
                  className="px-4 py-2 rounded-lg border border-outline-variant bg-surface-container font-label text-[13px] font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
                >
                  Re-authorize Google OAuth
                </button>
                <button
                  type="button"
                  onClick={() => setGcalConnected(false)}
                  className="px-4 py-2 rounded-lg border border-outline-variant text-danger font-label text-[13px] font-semibold hover:bg-danger-container/30 cursor-pointer"
                >
                  Disconnect
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setGcalConnected(true)}
                className="w-full px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold hover:opacity-95 cursor-pointer"
              >
                Connect Google Calendar
              </button>
            )}
          </div>
        </article>
      </section>

      {/* Account Settings Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Profile Information */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <h3 className="font-headline text-[18px] font-semibold text-on-surface">
            Profile Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold">Full Name</span>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold">Email</span>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>
          {profileSaved && (
            <p className="font-body text-[13px] text-success flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Profile updated.</span>
            </p>
          )}
          <div className="flex items-center justify-between pt-2">
            <span className="font-body text-[13px] text-on-surface-variant">
              Account Role: <strong className="text-on-surface">{profile.role}</strong>
            </span>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold hover:opacity-95 cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>

        {/* Change Password (2-Step OTP) */}
        <div className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-headline text-[18px] font-semibold text-on-surface">
                Change Password
              </h3>
              <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                Verify via 6-digit OTP sent to{' '}
                <strong className="text-on-surface">{profile.email}</strong>
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full font-label text-[11px] font-semibold shrink-0 ${
                otpStep === 1
                  ? 'bg-info-container text-on-info-container'
                  : 'bg-success-container text-on-success-container'
              }`}
            >
              {otpStep === 1 ? 'Step 1 of 2 • OTP' : 'Step 2 of 2 • Verified'}
            </span>
          </div>

          {pwError && (
            <div className="rounded-lg bg-danger-container text-on-danger-container px-3 py-2 text-[13px]">
              {pwError}
            </div>
          )}

          {otpStep === 1 ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-surface border border-outline-variant">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-body text-[13px] text-on-surface truncate">
                    {profile.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOtpSent(true)}
                  className={`px-3.5 py-1.5 rounded-lg font-label text-[12px] font-semibold cursor-pointer shrink-0 ${
                    otpSent
                      ? 'border border-outline-variant bg-surface-container text-on-surface'
                      : 'bg-primary text-on-primary hover:opacity-95'
                  }`}
                >
                  {otpSent ? 'Resend OTP (0:45)' : 'Send OTP'}
                </button>
              </div>

              {otpSent && (
                <p className="font-body text-[13px] text-success flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>6-digit verification code sent. Valid for 10 minutes.</span>
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
                <label className="flex-1 flex flex-col gap-1">
                  <span className="font-label text-[13px] font-semibold text-on-surface">
                    Enter 6-Digit OTP
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2 font-mono text-[13px] text-on-surface tracking-widest tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold hover:opacity-95 cursor-pointer shrink-0"
                >
                  Verify OTP
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleUpdatePassword} className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-success-container/60 border border-success/20">
                <div className="flex items-center gap-1.5 text-on-success-container font-label text-[12px] font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>OTP verified for {profile.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep(1)
                    setPwUpdated(false)
                    setPwError('')
                  }}
                  className="font-label text-[12px] font-semibold text-on-success-container underline cursor-pointer"
                >
                  Change
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[13px] font-semibold text-on-surface">
                    New Password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[13px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[13px] font-semibold text-on-surface">
                    Confirm New Password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[13px]"
                  />
                </label>
              </div>

              {pwUpdated && (
                <p className="font-body text-[13px] text-success flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Password updated successfully.</span>
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep(1)
                    setPwUpdated(false)
                    setPwError('')
                  }}
                  className="px-4 py-2 rounded-lg border border-outline-variant font-label text-[13px] font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold hover:opacity-95 shadow-sm cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </AppLayout>
  )
}

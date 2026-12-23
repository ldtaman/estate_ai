import { useState } from 'react'
import { Link } from 'react-router'
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from 'lucide-react'
import AppLayout from '../components/AppLayout'

const INITIAL_VISITS = [
  {
    id: 1,
    customer: 'Kabir Rao',
    shortLabel: '10:30 AM • Kabir R.',
    property: '2BHK Apartment • Andheri West',
    dateLabel: 'Mon, Dec 21 • 10:30 AM',
    day: 21,
    status: 'Scheduled',
    source: 'Manual Booking',
    badgeClass: 'bg-primary-container text-on-primary-container',
  },
  {
    id: 2,
    customer: 'Priya Mehta',
    shortLabel: '02:00 PM • Priya M.',
    property: 'Plot • Juhu',
    dateLabel: 'Wed, Dec 23 • 02:00 PM',
    day: 23,
    status: 'Confirmed',
    source: 'Booked by AI Agent',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    id: 3,
    customer: 'Ananya Sharma',
    shortLabel: '11:00 AM • Ananya S.',
    property: '3BHK Apartment • Bandra West',
    dateLabel: 'Thu, Dec 24 • 11:00 AM',
    day: 24,
    status: 'Confirmed',
    source: 'Booked by AI Agent',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    id: 4,
    customer: 'Vikram Malhotra',
    shortLabel: '03:30 PM • Vikram M.',
    property: 'Commercial Office • BKC Tower 4',
    dateLabel: 'Thu, Dec 24 • 03:30 PM',
    day: 24,
    status: 'Confirmed',
    source: 'Booked by AI Agent',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    id: 5,
    customer: 'Neha & Raj Patel',
    shortLabel: '10:30 AM • Neha P.',
    property: '4BHK Villa • Worli Sea Face',
    dateLabel: 'Fri, Dec 25 • 10:30 AM',
    day: 25,
    status: 'Confirmed',
    source: 'Booked by AI Agent',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    id: 6,
    customer: 'Kavita Iyer',
    shortLabel: '04:00 PM • Kavita I.',
    property: 'Plot • Alibaug',
    dateLabel: 'Sat, Dec 26 • 04:00 PM',
    day: 26,
    status: 'Pending',
    source: 'Follow-up Slot',
    badgeClass: 'bg-warning-container text-on-warning-container',
  },
]

const WEEK_DAYS = [
  { label: 'Mon', day: 21 },
  { label: 'Tue', day: 22 },
  { label: 'Wed', day: 23 },
  { label: 'Thu', day: 24, isToday: true },
  { label: 'Fri', day: 25 },
  { label: 'Sat', day: 26 },
  { label: 'Sun', day: 27 },
]

export default function VisitsPage() {
  const [view, setView] = useState('Month')
  const [visits, setVisits] = useState(INITIAL_VISITS)
  const [availability, setAvailability] = useState({
    weekdays: true,
    saturday: true,
    sunday: false,
  })
  const [slotDuration, setSlotDuration] = useState('45 min')
  const [modalOpen, setModalOpen] = useState(false)
  const [newVisit, setNewVisit] = useState({
    customer: '',
    property: '',
    day: 24,
    time: '11:00 AM',
  })

  function updateStatus(id, status) {
    setVisits((prev) =>
      prev.map((visit) => {
        if (visit.id !== id) return visit
        const badgeClass =
          status === 'Completed'
            ? 'bg-success-container text-on-success-container'
            : 'bg-danger-container text-on-danger-container'
        return { ...visit, status, badgeClass }
      }),
    )
  }

  function handleScheduleVisit(e) {
    e.preventDefault()
    if (!newVisit.customer.trim() || !newVisit.property.trim()) return

    const shortName = newVisit.customer.trim().split(/\s+/)[0]
    setVisits((prev) => [
      {
        id: Date.now(),
        customer: newVisit.customer.trim(),
        shortLabel: `${newVisit.time} • ${shortName}`,
        property: newVisit.property.trim(),
        dateLabel: `Dec ${newVisit.day} • ${newVisit.time}`,
        day: Number(newVisit.day),
        status: 'Confirmed',
        source: 'Manual Booking',
        badgeClass: 'bg-success-container text-on-success-container',
      },
      ...prev,
    ])
    setNewVisit({ customer: '', property: '', day: 24, time: '11:00 AM' })
    setModalOpen(false)
  }

  const upcomingVisits = visits.filter(
    (v) => v.status !== 'Cancelled' && v.status !== 'Completed',
  )

  return (
    <AppLayout
      title="Property Visits & Calendar"
      breadcrumb="EstateConnect AI / Scheduling"
    >
      {/* Google Calendar Sync Status Bar + View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-surface-container border border-outline-variant rounded-md p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </span>
          <div>
            <p className="font-title text-[15px] font-semibold text-on-surface">
              Connected: aarav@crestviewrealty.com • Auto-sync ON
            </p>
            <p className="font-body text-[13px] text-on-surface-variant">
              AI agents check real-time free/busy slots before confirming site visits.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-primary text-on-primary font-label text-[12px] font-semibold hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Visit</span>
          </button>
          <Link
            to="/integrations"
            className="px-3.5 py-1.5 rounded-lg border border-outline-variant font-label text-[12px] font-semibold text-on-surface hover:bg-surface-container-low"
          >
            Manage
          </Link>
          <div className="inline-flex rounded-lg border border-outline-variant bg-surface p-0.5">
            {['Month', 'Week', 'List'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={`px-2.5 py-1 rounded-[6px] font-label text-[12px] font-semibold cursor-pointer transition-colors ${
                  view === mode
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Calendar + Right Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              December 2026
            </h2>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                className="p-1.5 rounded-lg border border-outline-variant hover:bg-surface-container-low cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="px-2.5 py-1 rounded-lg border border-outline-variant font-label text-[12px] font-semibold cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next month"
                className="p-1.5 rounded-lg border border-outline-variant hover:bg-surface-container-low cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {view === 'List' ? (
            <div className="divide-y divide-outline-variant">
              {visits.map((visit) => (
                <div
                  key={visit.id}
                  className="px-6 py-4 flex flex-wrap items-center justify-between gap-2 hover:bg-surface-container-low/60"
                >
                  <div>
                    <p className="font-title text-[15px] font-semibold text-on-surface">
                      {visit.customer}
                    </p>
                    <p className="font-body text-[13px] text-on-surface-variant">
                      {visit.property}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[12px] text-on-surface tabular-nums">
                      {visit.dateLabel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold ${visit.badgeClass}`}
                    >
                      {visit.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 border-b border-outline-variant bg-surface-container-low text-center py-2 font-label text-[12px] font-semibold text-on-surface uppercase">
                {WEEK_DAYS.map((d) => (
                  <span key={d.label}>{d.label}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-outline-variant">
                {WEEK_DAYS.map(({ day, isToday }) => {
                  const dayVisits = visits.filter(
                    (v) => v.day === day && v.status !== 'Cancelled',
                  )
                  return (
                    <div
                      key={day}
                      className={`p-2 ${view === 'Week' ? 'min-h-[260px]' : 'min-h-[140px]'} ${
                        isToday
                          ? 'bg-primary-container/15'
                          : day === 27
                            ? 'bg-surface-container-low/50'
                            : 'bg-surface-container'
                      }`}
                    >
                      <span
                        className={`font-mono text-[12px] tabular-nums ${
                          isToday
                            ? 'font-bold text-primary'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {day}
                      </span>
                      <div className="mt-1.5 flex flex-col gap-1">
                        {dayVisits.map((visit) => (
                          <div
                            key={visit.id}
                            className={`px-1.5 py-1 rounded font-label text-[11px] font-semibold truncate ${visit.badgeClass}`}
                            title={`${visit.customer} — ${visit.property}`}
                          >
                            {visit.shortLabel}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Right Side Panel */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Owner Availability & Visit Slots */}
          <div className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-headline text-[15px] font-semibold text-on-surface">
              Owner Availability &amp; Visit Slots
            </h3>
            <p className="font-body text-[13px] text-on-surface-variant">
              Time windows AI agents are allowed to offer customers:
            </p>
            <div className="flex flex-col gap-2">
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-surface border border-outline-variant cursor-pointer">
                <span className="font-body text-[13px] font-semibold">
                  Mon – Fri (10:00 AM – 6:00 PM)
                </span>
                <input
                  type="checkbox"
                  checked={availability.weekdays}
                  onChange={(e) =>
                    setAvailability((a) => ({ ...a, weekdays: e.target.checked }))
                  }
                  className="rounded border-outline text-primary accent-primary"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-surface border border-outline-variant cursor-pointer">
                <span className="font-body text-[13px] font-semibold">
                  Saturday (10:00 AM – 4:00 PM)
                </span>
                <input
                  type="checkbox"
                  checked={availability.saturday}
                  onChange={(e) =>
                    setAvailability((a) => ({ ...a, saturday: e.target.checked }))
                  }
                  className="rounded border-outline text-primary accent-primary"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-surface border border-outline-variant cursor-pointer">
                <span className="font-body text-[13px] text-on-surface-variant">
                  Sunday (Closed)
                </span>
                <input
                  type="checkbox"
                  checked={availability.sunday}
                  onChange={(e) =>
                    setAvailability((a) => ({ ...a, sunday: e.target.checked }))
                  }
                  className="rounded border-outline text-primary accent-primary"
                />
              </label>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="font-label text-[12px] font-semibold text-on-surface-variant">
                Slot Duration
              </span>
              <select
                value={slotDuration}
                onChange={(e) => setSlotDuration(e.target.value)}
                className="rounded-lg border border-outline-variant px-2.5 py-1 font-body text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option>30 min</option>
                <option>45 min</option>
                <option>60 min</option>
              </select>
            </div>
          </div>

          {/* Upcoming Confirmed Visits */}
          <div className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <h3 className="font-headline text-[15px] font-semibold text-on-surface">
              Upcoming Confirmed Visits
            </h3>
            {upcomingVisits.slice(0, 3).map((visit) => (
              <div
                key={visit.id}
                className="p-3 rounded-lg border border-outline-variant bg-surface flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-[14px] font-semibold text-on-surface">
                    {visit.customer}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-[11px] font-semibold shrink-0">
                    {visit.source}
                  </span>
                </div>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {visit.property}
                </p>
                <p className="font-mono text-[12px] text-on-surface tabular-nums">
                  {visit.dateLabel}
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => updateStatus(visit.id, 'Completed')}
                    className="font-label text-[12px] font-semibold text-success hover:underline cursor-pointer"
                  >
                    Mark Completed
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(visit.id, 'Cancelled')}
                    className="font-label text-[12px] font-semibold text-danger hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Schedule Visit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleScheduleVisit}
            className="bg-surface-container border border-outline-variant rounded-md shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                Schedule Property Visit
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold">Customer Name</span>
              <input
                type="text"
                required
                value={newVisit.customer}
                onChange={(e) => setNewVisit((v) => ({ ...v, customer: e.target.value }))}
                placeholder="Rohan Deshmukh"
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold">Property / Area</span>
              <input
                type="text"
                required
                value={newVisit.property}
                onChange={(e) => setNewVisit((v) => ({ ...v, property: e.target.value }))}
                placeholder="3BHK Apartment • Bandra West"
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px]"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[13px] font-semibold">Day (Dec 2026)</span>
                <select
                  value={newVisit.day}
                  onChange={(e) => setNewVisit((v) => ({ ...v, day: e.target.value }))}
                  className="rounded-lg border border-outline-variant px-3 py-2 font-body text-[14px]"
                >
                  {WEEK_DAYS.map((d) => (
                    <option key={d.day} value={d.day}>
                      {d.label}, Dec {d.day}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[13px] font-semibold">Time Slot</span>
                <select
                  value={newVisit.time}
                  onChange={(e) => setNewVisit((v) => ({ ...v, time: e.target.value }))}
                  className="rounded-lg border border-outline-variant px-3 py-2 font-body text-[14px]"
                >
                  <option>10:00 AM</option>
                  <option>11:00 AM</option>
                  <option>02:00 PM</option>
                  <option>03:30 PM</option>
                  <option>05:00 PM</option>
                </select>
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant font-label text-[13px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold cursor-pointer"
              >
                Confirm Visit
              </button>
            </div>
          </form>
        </div>
      )}
    </AppLayout>
  )
}

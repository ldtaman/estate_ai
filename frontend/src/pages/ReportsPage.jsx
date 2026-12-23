import { useMemo, useState } from 'react'
import { Download, Pause, Play, Search } from 'lucide-react'
import AppLayout from '../components/AppLayout'

const CALL_REPORTS = [
  {
    id: 1,
    name: 'Ananya Sharma',
    phone: '+91 98204 11890',
    campaign: 'South Mumbai Villas',
    direction: 'Outbound',
    agent: 'Aria — Luxury Qualifier',
    timestamp: 'Dec 21, 2026 at 10:14 AM',
    duration: '03:42',
    elapsed: '01:24',
    status: 'Visit Confirmed',
    sentiment: 'Positive',
    readiness: 92,
    requirement: 'Buy',
    propertyType: '3BHK Apartment',
    location: 'Bandra West',
    budget: '$950k – $1.1M',
    takeaways: [
      'Buyer is actively relocating to Mumbai in Q1 2027 and has pre-approved financing.',
      'Prefers higher-floor sea-facing 3BHK units with covered parking near Pali Hill.',
      'Confirmed in-person property tour for Thu, Dec 24 at 11:00 AM (auto-synced to Google Calendar).',
    ],
    transcript: [
      {
        speaker: 'AI Agent (Aria)',
        time: '00:04',
        isAgent: true,
        text: 'Hi Ananya, this is Aria calling from Crestview Realty regarding your inquiry for Bandra West apartments. Is now a good time for a quick chat?',
      },
      {
        speaker: 'Ananya Sharma',
        time: '00:12',
        isAgent: false,
        text: "Yes, sure! I'm looking for a 3BHK in Bandra West, ideally near Pali Hill, within $1.1M.",
      },
      {
        speaker: 'AI Agent (Aria)',
        time: '01:45',
        isAgent: true,
        text: 'We have two sea-facing 3BHK residences available for viewing. Would Thursday at 11:00 AM work for a walkthrough?',
      },
      {
        speaker: 'Ananya Sharma',
        time: '01:58',
        isAgent: false,
        text: 'Thursday 11:00 AM works great. Please send me the calendar invite.',
      },
    ],
  },
  {
    id: 2,
    name: 'Rohan Deshmukh',
    phone: '+91 98765 43210',
    campaign: 'BKC Inbound',
    direction: 'Inbound',
    agent: 'Kian — Inbound Concierge',
    timestamp: 'Dec 21, 2026 at 09:30 AM',
    duration: '02:55',
    elapsed: '00:58',
    status: 'Interested',
    sentiment: 'Positive',
    readiness: 78,
    requirement: 'Rent',
    propertyType: '4BHK Villa',
    location: 'Juhu',
    budget: '$4,800 / mo',
    takeaways: [
      'Called in regarding Juhu rental listings for a 12-month corporate lease starting January.',
      'Needs covered parking for two vehicles and pet-friendly society approval.',
      'Requested property brochure over email before confirming a weekend visit.',
    ],
    transcript: [
      {
        speaker: 'AI Agent (Kian)',
        time: '00:02',
        isAgent: true,
        text: 'Thanks for calling Crestview Realty. Are you looking to buy, sell, or rent a property today?',
      },
      {
        speaker: 'Rohan Deshmukh',
        time: '00:09',
        isAgent: false,
        text: 'I am looking to rent a 4BHK villa in Juhu starting January for a corporate lease.',
      },
    ],
  },
  {
    id: 3,
    name: 'Kavita Iyer',
    phone: '+91 99001 77412',
    campaign: 'Alibaug Plots',
    direction: 'Outbound',
    agent: 'Aria — Luxury Qualifier',
    timestamp: 'Dec 20, 2026 at 04:18 PM',
    duration: '01:48',
    elapsed: '00:42',
    status: 'Follow-up Required',
    sentiment: 'Neutral',
    readiness: 61,
    requirement: 'Sell',
    propertyType: 'Plot',
    location: 'Alibaug',
    budget: '$1.2M',
    takeaways: [
      'Owns a 2,400 sq.ft residential plot in Alibaug and is exploring resale value.',
      'Asked for a follow-up valuation call this Saturday morning.',
    ],
    transcript: [
      {
        speaker: 'AI Agent (Aria)',
        time: '00:03',
        isAgent: true,
        text: 'Hi Kavita, calling about your Alibaug plot listing. Are you still planning to sell this quarter?',
      },
      {
        speaker: 'Kavita Iyer',
        time: '00:11',
        isAgent: false,
        text: 'Possibly yes, can someone call me back Saturday morning with a quick valuation?',
      },
    ],
  },
]

const STATUS_STYLES = {
  'Visit Confirmed': 'bg-success-container text-on-success-container',
  Interested: 'bg-success-container text-on-success-container',
  'Follow-up Required': 'bg-warning-container text-on-warning-container',
  'Not Interested': 'bg-danger-container text-on-danger-container',
}

const WAVEFORM_HEIGHTS = [12, 24, 16, 28, 20, 12, 24, 32, 16, 20, 12, 24, 16, 28, 12]

export default function ReportsPage() {
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(CALL_REPORTS[0].id)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState('1x')

  const filteredCalls = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return CALL_REPORTS
    return CALL_REPORTS.filter(
      (call) =>
        call.name.toLowerCase().includes(q) ||
        call.phone.toLowerCase().includes(q) ||
        call.campaign.toLowerCase().includes(q),
    )
  }, [search])

  const selected =
    filteredCalls.find((c) => c.id === selectedId) ||
    filteredCalls[0] ||
    CALL_REPORTS[0]

  return (
    <AppLayout
      title="Call Reports, Recordings & AI Analysis"
      breadcrumb="EstateConnect AI / Reports"
    >
      {/* Top Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container border border-outline-variant rounded-md p-4 shadow-sm">
          <span className="font-label text-[12px] font-semibold text-on-surface-variant uppercase">
            Total Calls
          </span>
          <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums mt-1">
            1,842
          </p>
        </div>
        <div className="bg-surface-container border border-outline-variant rounded-md p-4 shadow-sm">
          <span className="font-label text-[12px] font-semibold text-on-surface-variant uppercase">
            Avg Call Duration
          </span>
          <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums mt-1">
            02:48
          </p>
        </div>
        <div className="bg-surface-container border border-outline-variant rounded-md p-4 shadow-sm">
          <span className="font-label text-[12px] font-semibold text-on-surface-variant uppercase">
            Interest Rate
          </span>
          <p className="font-headline text-[24px] font-bold text-success tabular-nums mt-1">
            22.3%
          </p>
        </div>
        <div className="bg-surface-container border border-outline-variant rounded-md p-4 shadow-sm">
          <span className="font-label text-[12px] font-semibold text-on-surface-variant uppercase">
            Visits Confirmed
          </span>
          <p className="font-headline text-[24px] font-bold text-primary tabular-nums mt-1">
            28
          </p>
        </div>
      </section>

      {/* Master-Detail Split Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Panel: Call History List */}
        <div className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-outline-variant">
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search completed calls..."
                className="w-full rounded-lg border border-outline-variant bg-surface pl-9 pr-3 py-1.5 font-body text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-outline-variant">
            {filteredCalls.map((call) => {
              const active = selected.id === call.id
              return (
                <button
                  key={call.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(call.id)
                    setIsPlaying(false)
                  }}
                  className={`w-full text-left p-4 cursor-pointer flex flex-col gap-1 transition-colors ${
                    active
                      ? 'bg-primary-container/25 border-l-2 border-primary'
                      : 'hover:bg-surface-container-low border-l-2 border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-[15px] font-semibold text-on-surface">
                      {call.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold shrink-0 ${
                        STATUS_STYLES[call.status]
                      }`}
                    >
                      {call.status}
                    </span>
                  </div>
                  <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                    {call.phone} • {call.duration}
                  </p>
                  <div className="flex items-center justify-between text-[13px] text-on-surface-variant">
                    <span className="truncate">{call.campaign}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded font-label text-[11px] font-semibold shrink-0 ${
                        call.direction === 'Inbound'
                          ? 'bg-inbound-container text-on-inbound-container'
                          : 'bg-info-container text-on-info-container'
                      }`}
                    >
                      {call.direction}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Panel: Selected Call Report */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Call Header */}
          <div className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                  {selected.name}
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full font-label text-[12px] font-semibold ${
                    STATUS_STYLES[selected.status]
                  }`}
                >
                  {selected.status}
                </span>
              </div>
              <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                AI Agent: <strong className="text-on-surface">{selected.agent}</strong> •{' '}
                {selected.timestamp} • Duration{' '}
                <span className="font-mono text-[12px] tabular-nums">{selected.duration}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="px-3.5 py-1.5 rounded-lg border border-outline-variant font-label text-[12px] font-semibold hover:bg-surface-container-low cursor-pointer"
              >
                Export PDF
              </button>
              <button
                type="button"
                className="px-3.5 py-1.5 rounded-lg border border-outline-variant font-label text-[12px] font-semibold hover:bg-surface-container-low cursor-pointer"
              >
                Export CSV
              </button>
            </div>
          </div>

          {/* Audio Recording Player */}
          <div className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Call Recording
              </span>
              <div className="inline-flex items-center gap-1">
                {['1x', '1.5x', '2x'].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSpeed(option)}
                    className={`px-2 py-0.5 rounded font-mono text-[12px] cursor-pointer ${
                      speed === option
                        ? 'bg-primary-container text-on-primary-container font-semibold'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {option}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Download audio"
                  className="p-1 text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                onClick={() => setIsPlaying((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 cursor-pointer hover:opacity-95"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>
              <div className="flex-1 flex items-center gap-1.5 h-8">
                {WAVEFORM_HEIGHTS.map((height, idx) => (
                  <span
                    key={idx}
                    style={{ height: `${height}px` }}
                    className={`w-1.5 rounded-full transition-colors ${
                      idx < 8 ? 'bg-primary' : 'bg-primary-container'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[12px] text-on-surface-variant tabular-nums shrink-0">
                {selected.elapsed} / {selected.duration}
              </span>
            </div>
          </div>

          {/* AI-Generated Call Summary */}
          <div className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-headline text-[15px] font-semibold text-on-surface">
                AI-Generated Call Summary
              </h3>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[12px] font-semibold">
                  Sentiment: {selected.sentiment}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-[12px] font-semibold">
                  Readiness: {selected.readiness}/100
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-lg bg-surface border border-outline-variant text-[13px]">
              <div>
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  Requirement
                </span>
                <p className="font-semibold">{selected.requirement}</p>
              </div>
              <div>
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  Property Type
                </span>
                <p className="font-semibold">{selected.propertyType}</p>
              </div>
              <div>
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  Location
                </span>
                <p className="font-semibold">{selected.location}</p>
              </div>
              <div>
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  Budget
                </span>
                <p className="font-mono text-[12px] font-semibold tabular-nums">
                  {selected.budget}
                </p>
              </div>
            </div>

            <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-[13px] text-on-surface">
              {selected.takeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>

          {/* Conversation Transcript */}
          <div className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-headline text-[15px] font-semibold text-on-surface">
              Conversation Transcript
            </h3>
            <div className="flex flex-col gap-3">
              {selected.transcript.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col gap-1 max-w-xl ${
                    msg.isAgent ? 'items-start' : 'items-end self-end'
                  }`}
                >
                  <span
                    className={`font-label text-[12px] font-semibold ${
                      msg.isAgent ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {msg.speaker} • {msg.time}
                  </span>
                  <div
                    className={`rounded-md px-4 py-2.5 font-body text-[13px] leading-[19px] ${
                      msg.isAgent
                        ? 'bg-surface-container-low border border-outline-variant text-on-surface'
                        : 'bg-primary text-on-primary'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  )
}

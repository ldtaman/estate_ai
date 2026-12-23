import { useState } from 'react'
import { Link } from 'react-router'
import {
  CalendarCheck,
  Eye,
  PhoneCall,
  PlayCircle,
  ThumbsUp,
  Users,
} from 'lucide-react'
import AppLayout from '../components/AppLayout'

const KPI_CARDS = [
  {
    label: 'Total Leads',
    value: '0000',
    subtitle: '+14.2% vs last 30 days',
    subtitleClass: 'text-success',
    icon: Users,
    iconClass: 'text-primary',
  },
  {
    label: 'Calls Completed',
    value: '1,842',
    subtitle: '68.4% answered rate',
    subtitleClass: 'text-on-surface-variant tabular-nums',
    icon: PhoneCall,
    iconClass: 'text-info',
  },
  {
    label: 'Interested Customers',
    value: '412',
    subtitle: '22.3% qualification yield',
    subtitleClass: 'text-success tabular-nums',
    icon: ThumbsUp,
    iconClass: 'text-success',
  },
  {
    label: 'Upcoming Property Visits',
    value: '28',
    subtitle: 'Synced to Google Calendar',
    subtitleClass: 'text-on-surface-variant',
    icon: CalendarCheck,
    iconClass: 'text-inbound',
  },
]

const CHART_DATA = {
  '7d': [
    { label: 'Mon', placed: 110, connected: 83, interested: 33 },
    { label: 'Tue', placed: 123, connected: 91, interested: 41 },
    { label: 'Wed', placed: 105, connected: 77, interested: 29 },
    { label: 'Thu', placed: 130, connected: 97, interested: 47 },
    { label: 'Fri', placed: 117, connected: 87, interested: 37 },
    { label: 'Sat', placed: 127, connected: 95, interested: 43 },
    { label: 'Sun', placed: 115, connected: 85, interested: 36 },
  ],
  '30d': [
    { label: 'Wk 1', placed: 108, connected: 79, interested: 31 },
    { label: 'Wk 2', placed: 126, connected: 94, interested: 42 },
    { label: 'Wk 3', placed: 119, connected: 88, interested: 38 },
    { label: 'Wk 4', placed: 132, connected: 101, interested: 49 },
  ],
}

const UPCOMING_VISITS = [
  {
    name: 'Ananya Sharma',
    property: '3BHK Apartment • Bandra West',
    slot: 'Thu, Dec 24 • 11:00 AM – 11:45 AM',
  },
  {
    name: 'Vikram Malhotra',
    property: 'Commercial Office • BKC Tower 4',
    slot: 'Thu, Dec 24 • 03:30 PM – 04:15 PM',
  },
  {
    name: 'Neha & Raj Patel',
    property: '4BHK Villa • Worli Sea Face',
    slot: 'Fri, Dec 25 • 10:30 AM – 11:30 AM',
  },
]

const RECENT_LEADS = [
  {
    name: 'Ananya Sharma',
    phone: '+91 98204 11890',
    requirement: 'Buy',
    requirementClass: 'bg-primary-container text-on-primary-container',
    propertyType: 'Apartment',
    location: 'Bandra West',
    status: 'Visit Confirmed',
    statusClass: 'bg-success-container text-on-success-container',
    summary: 'Budget $1.1M, confirmed Thu 11 AM tour.',
    actionType: 'play',
  },
  {
    name: 'Rohan Deshmukh',
    phone: '+91 98765 43210',
    requirement: 'Rent',
    requirementClass: 'bg-inbound-container text-on-inbound-container',
    propertyType: 'Villa',
    location: 'Juhu',
    status: 'Interested',
    statusClass: 'bg-success-container text-on-success-container',
    summary: 'Seeking 12-month corporate lease from Jan.',
    actionType: 'view',
  },
  {
    name: 'Kavita Iyer',
    phone: '+91 99001 77412',
    requirement: 'Sell',
    requirementClass: 'bg-warning-container text-on-warning-container',
    propertyType: 'Plot',
    location: 'Alibaug',
    status: 'Follow-up Required',
    statusClass: 'bg-warning-container text-on-warning-container',
    summary: 'Asked for valuation call back on Saturday.',
    actionType: 'play',
  },
  {
    name: 'Siddharth Nair',
    phone: '+91 97654 20193',
    requirement: 'Buy',
    requirementClass: 'bg-primary-container text-on-primary-container',
    propertyType: 'Commercial',
    location: 'Lower Parel',
    status: 'Not Interested',
    statusClass: 'bg-danger-container text-on-danger-container',
    summary: 'Already leased office space last week.',
    actionType: 'view',
  },
]

export default function DashboardPage() {
  const [range, setRange] = useState('7d')
  const bars = CHART_DATA[range]
  const groupWidth = range === '7d' ? 60 : 100
  const startX = range === '7d' ? 42 : 62

  return (
    <AppLayout
      title="Real Estate Dashboard"
      breadcrumb="EstateConnect AI / Overview"
    >
      {/* Top KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {KPI_CARDS.map(({ label, value, subtitle, subtitleClass, icon: Icon, iconClass }) => (
          <article
            key={label}
            className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-2 h-full"
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-[13px] leading-[18px] font-semibold text-on-surface-variant">
                {label}
              </span>
              <Icon className={`w-5 h-5 ${iconClass}`} />
            </div>
            <p className="font-headline text-[36px] leading-[44px] tracking-[-0.5px] font-bold text-on-surface tabular-nums">
              {value}
            </p>
            <p className={`font-body text-[13px] leading-[19px] ${subtitleClass}`}>
              {subtitle}
            </p>
          </article>
        ))}
      </section>

      {/* Middle Row (8 / 4 split) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Call & Lead Performance */}
        <div className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[18px] leading-[26px] tracking-[-0.2px] font-semibold text-on-surface">
                Call &amp; Lead Performance
              </h2>
              <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
                Calls Placed vs Connected vs Interested
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-outline-variant bg-surface-container-low p-0.5">
              <button
                type="button"
                onClick={() => setRange('7d')}
                className={`px-2.5 py-1 rounded-[6px] font-label text-[12px] leading-[16px] font-semibold cursor-pointer transition-colors ${
                  range === '7d'
                    ? 'bg-surface-container text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setRange('30d')}
                className={`px-2.5 py-1 rounded-[6px] font-label text-[12px] leading-[16px] font-semibold cursor-pointer transition-colors ${
                  range === '30d'
                    ? 'bg-surface-container text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 flex flex-col gap-2">
              <svg
                viewBox="0 0 460 180"
                className="w-full h-44"
                role="img"
                aria-label="Call performance chart"
              >
                <line x1="30" y1="20" x2="450" y2="20" stroke="#E2E8F0" strokeDasharray="3 3" />
                <line x1="30" y1="65" x2="450" y2="65" stroke="#E2E8F0" strokeDasharray="3 3" />
                <line x1="30" y1="110" x2="450" y2="110" stroke="#E2E8F0" strokeDasharray="3 3" />
                <line x1="30" y1="155" x2="450" y2="155" stroke="#CBD5E1" />

                {bars.map((item, idx) => {
                  const x = startX + idx * groupWidth
                  return (
                    <g key={item.label}>
                      <rect
                        x={x}
                        y={155 - item.placed}
                        width="14"
                        height={item.placed}
                        rx="3"
                        fill="#E2DFFF"
                      />
                      <rect
                        x={x + 16}
                        y={155 - item.connected}
                        width="14"
                        height={item.connected}
                        rx="3"
                        fill="#4F46E5"
                      />
                      <rect
                        x={x + 32}
                        y={155 - item.interested}
                        width="14"
                        height={item.interested}
                        rx="3"
                        fill="#006E2D"
                      />
                      <text
                        x={x + 23}
                        y="172"
                        textAnchor="middle"
                        fill="#64748B"
                        fontSize="11"
                        fontFamily="Source Sans 3, sans-serif"
                      >
                        {item.label}
                      </text>
                    </g>
                  )
                })}
              </svg>

              <div className="flex flex-wrap items-center gap-4 text-[13px] text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary-container" />
                  Placed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary" />
                  Connected
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-success" />
                  Interested
                </span>
              </div>
            </div>

            {/* Call Status Donut */}
            <div className="flex flex-col items-center gap-2.5 border-t md:border-t-0 md:border-l border-outline-variant pt-4 md:pt-0 md:pl-4">
              <span className="font-label text-[13px] leading-[18px] font-semibold text-on-surface">
                Call Status Breakdown
              </span>
              <svg viewBox="0 0 120 120" className="w-28 h-28" role="img" aria-label="Call status donut chart">
                <circle cx="60" cy="60" r="44" fill="none" stroke="#E2E8F0" strokeWidth="14" />
                <circle cx="60" cy="60" r="44" fill="none" stroke="#006E2D" strokeWidth="14" strokeDasharray="175 276" strokeDashoffset="0" transform="rotate(-90 60 60)" />
                <circle cx="60" cy="60" r="44" fill="none" stroke="#904D00" strokeWidth="14" strokeDasharray="45 276" strokeDashoffset="-175" transform="rotate(-90 60 60)" />
                <circle cx="60" cy="60" r="44" fill="none" stroke="#1D4ED8" strokeWidth="14" strokeDasharray="28 276" strokeDashoffset="-220" transform="rotate(-90 60 60)" />
                <circle cx="60" cy="60" r="44" fill="none" stroke="#BA1A1A" strokeWidth="14" strokeDasharray="28 276" strokeDashoffset="-248" transform="rotate(-90 60 60)" />
                <text x="60" y="65" textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="700" fontFamily="Libre Franklin, sans-serif">
                  68%
                </text>
              </svg>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12px] font-semibold text-on-surface-variant w-full">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  Completed
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-warning" />
                  Pending
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-info" />
                  Calling
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-danger" />
                  No Answer
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Property Visits */}
        <div className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[18px] leading-[26px] tracking-[-0.2px] font-semibold text-on-surface">
              Upcoming Property Visits
            </h2>
            <Link to="/visits" className="font-label text-[12px] font-semibold text-primary hover:underline shrink-0">
              View Calendar
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            {UPCOMING_VISITS.map((visit) => (
              <div
                key={visit.name}
                className="p-3 rounded-lg border border-outline-variant bg-surface flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
                    {visit.name}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-semibold shrink-0">
                    <CalendarCheck className="w-3 h-3" />
                    GCal Synced
                  </span>
                </div>
                <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
                  {visit.property}
                </p>
                <p className="font-mono text-[12px] leading-[18px] font-medium text-on-surface tabular-nums">
                  {visit.slot}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Row: Recent AI-Qualified Leads */}
      <section className="bg-surface-container border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-[18px] leading-[26px] tracking-[-0.2px] font-semibold text-on-surface">
              Recent AI-Qualified Leads
            </h2>
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
              Latest qualification outcomes from AI calling campaigns
            </p>
          </div>
          <Link to="/leads" className="font-label text-[13px] font-semibold text-primary hover:underline shrink-0">
            View all leads →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Lead Name</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Phone</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Requirement</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Property Type</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Location</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">AI Call Status</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Last Call Summary</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {RECENT_LEADS.map((lead) => (
                <tr key={lead.phone} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="px-4 py-3.5 font-body text-[14px] font-semibold text-on-surface whitespace-nowrap">
                    {lead.name}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[12px] font-medium text-on-surface-variant tabular-nums whitespace-nowrap">
                    {lead.phone}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded font-label text-[12px] font-semibold ${lead.requirementClass}`}>
                      {lead.requirement}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-body text-[13px] text-on-surface whitespace-nowrap">
                    {lead.propertyType}
                  </td>
                  <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant whitespace-nowrap">
                    {lead.location}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-[12px] font-semibold ${lead.statusClass}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant max-w-xs truncate">
                    {lead.summary}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <Link
                      to="/reports"
                      className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-primary hover:underline"
                    >
                      {lead.actionType === 'play' ? (
                        <>
                          <PlayCircle className="w-4 h-4" />
                          <span>Play Recording</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4" />
                          <span>View Details</span>
                        </>
                      )}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppLayout>
  )
}

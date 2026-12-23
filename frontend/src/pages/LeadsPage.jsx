import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { CalendarPlus, Kanban, Play, Table2 } from 'lucide-react'
import AppLayout from '../components/AppLayout'

const LEADS = [
  {
    id: 1,
    name: 'Ananya Sharma',
    phone: '+91 98204 11890',
    email: 'ananya.sharma@gmail.com',
    requirement: 'Buy',
    propertyType: 'Apartment',
    propertyDetail: '3BHK Apartment',
    location: 'Bandra West',
    budget: '$950k – $1.1M',
    campaign: 'South Mumbai Villas',
    status: 'Visit Confirmed',
    duration: '03:42',
    summary:
      'Pre-approved financing ready. Wants sea-facing 3BHK in Bandra West. Confirmed Google Calendar tour for Thu, Dec 24 at 11:00 AM.',
  },
  {
    id: 2,
    name: 'Rohan Deshmukh',
    phone: '+91 98765 43210',
    email: 'rohan.deshmukh@outlook.com',
    requirement: 'Rent',
    propertyType: 'Villa',
    propertyDetail: '4BHK Villa',
    location: 'Juhu',
    budget: '$4,800 / mo',
    campaign: 'Bandra Rentals',
    status: 'Interested',
    duration: '02:58',
    summary:
      'Relocating with family in January. Seeking a 12-month corporate lease near Juhu with parking for two cars.',
  },
  {
    id: 3,
    name: 'Kavita Iyer',
    phone: '+91 99001 77412',
    email: 'kavita.iyer@yahoo.com',
    requirement: 'Sell',
    propertyType: 'Plot',
    propertyDetail: 'Residential Plot',
    location: 'Alibaug',
    budget: '$1.2M',
    campaign: 'Alibaug Plots',
    status: 'Follow-up Required',
    duration: '02:15',
    summary:
      'Owns a 2,400 sq.ft plot in Alibaug. Asked for a valuation call back on Saturday morning.',
  },
  {
    id: 4,
    name: 'Siddharth Nair',
    phone: '+91 97654 20193',
    email: 'siddharth.nair@corp.in',
    requirement: 'Buy',
    propertyType: 'Commercial',
    propertyDetail: 'Office Floor',
    location: 'Lower Parel',
    budget: '$1.6M',
    campaign: 'BKC Inbound',
    status: 'Not Interested',
    duration: '01:12',
    summary: 'Already leased office space last week; requested removal from active outreach.',
  },
]

const REQUIREMENT_STYLES = {
  Buy: 'bg-primary-container text-on-primary-container',
  Sell: 'bg-warning-container text-on-warning-container',
  Rent: 'bg-inbound-container text-on-inbound-container',
}

const STATUS_STYLES = {
  'Visit Confirmed': 'bg-success-container text-on-success-container',
  Interested: 'bg-success-container text-on-success-container',
  'Follow-up Required': 'bg-warning-container text-on-warning-container',
  'Not Interested': 'bg-danger-container text-on-danger-container',
}

const CHIPS = [
  'All Leads',
  'Buy',
  'Sell',
  'Rent',
  'Interested',
  'Follow-up Required',
  'Visit Confirmed',
  'Not Interested',
]

const KANBAN_COLUMNS = [
  { status: 'Follow-up Required', titleClass: 'text-warning' },
  { status: 'Interested', titleClass: 'text-success' },
  { status: 'Visit Confirmed', titleClass: 'text-success' },
]

export default function LeadsPage() {
  const [activeChip, setActiveChip] = useState('All Leads')
  const [viewMode, setViewMode] = useState('table')
  const [propertyFilter, setPropertyFilter] = useState('All')
  const [locationFilter, setLocationFilter] = useState('All')
  const [campaignFilter, setCampaignFilter] = useState('All')
  const [selectedLeadId, setSelectedLeadId] = useState(LEADS[0].id)

  const filteredLeads = useMemo(() => {
    return LEADS.filter((lead) => {
      if (['Buy', 'Sell', 'Rent'].includes(activeChip) && lead.requirement !== activeChip) {
        return false
      }
      if (
        ['Interested', 'Follow-up Required', 'Visit Confirmed', 'Not Interested'].includes(activeChip) &&
        lead.status !== activeChip
      ) {
        return false
      }
      if (propertyFilter !== 'All' && lead.propertyType !== propertyFilter) return false
      if (locationFilter !== 'All' && lead.location !== locationFilter) return false
      if (campaignFilter !== 'All' && lead.campaign !== campaignFilter) return false
      return true
    })
  }, [activeChip, propertyFilter, locationFilter, campaignFilter])

  const selectedLead =
    filteredLeads.find((l) => l.id === selectedLeadId) ||
    filteredLeads[0] ||
    LEADS[0]

  function getChipClass(chip) {
    if (activeChip === chip) {
      return 'bg-primary text-on-primary border-primary'
    }
    if (chip === 'Interested' || chip === 'Visit Confirmed') {
      return 'bg-success-container text-on-success-container border-transparent'
    }
    if (chip === 'Follow-up Required') {
      return 'bg-warning-container text-on-warning-container border-transparent'
    }
    if (chip === 'Not Interested') {
      return 'bg-danger-container text-on-danger-container border-transparent'
    }
    return 'bg-surface-container text-on-surface border-outline-variant hover:bg-surface-container-low'
  }

  return (
    <AppLayout
      title="All Leads & Categorisation"
      breadcrumb="EstateConnect AI / Global CRM"
    >
      {/* Quick Filter Chips + Table/Kanban Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setActiveChip(chip)}
              className={`px-3.5 py-1.5 rounded-full border font-label text-[12px] font-semibold cursor-pointer transition-colors ${getChipClass(chip)}`}
            >
              {chip === 'All Leads' ? `All Leads (${LEADS.length})` : chip}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-lg border border-outline-variant bg-surface-container p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] font-label text-[12px] font-semibold cursor-pointer transition-colors ${
              viewMode === 'table'
                ? 'bg-primary-container/60 text-on-primary-container'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Table2 className="w-4 h-4" />
            <span>Table</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] font-label text-[12px] font-semibold cursor-pointer transition-colors ${
              viewMode === 'kanban'
                ? 'bg-primary-container/60 text-on-primary-container'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Kanban className="w-4 h-4" />
            <span>Kanban</span>
          </button>
        </div>
      </div>

      {/* Secondary Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        >
          <option value="All">Property Type: All</option>
          <option value="Apartment">Apartment</option>
          <option value="Villa">Villa</option>
          <option value="Plot">Plot</option>
          <option value="Commercial">Commercial</option>
        </select>

        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        >
          <option value="All">Preferred Location: All</option>
          <option value="Bandra West">Bandra West</option>
          <option value="Juhu">Juhu</option>
          <option value="Alibaug">Alibaug</option>
          <option value="Lower Parel">Lower Parel</option>
        </select>

        <select
          value={campaignFilter}
          onChange={(e) => setCampaignFilter(e.target.value)}
          className="rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        >
          <option value="All">Campaign: All Campaigns</option>
          <option value="South Mumbai Villas">South Mumbai Villas</option>
          <option value="Bandra Rentals">Bandra Rentals</option>
          <option value="Alibaug Plots">Alibaug Plots</option>
          <option value="BKC Inbound">BKC Inbound</option>
        </select>

        <input
          type="text"
          defaultValue="Dec 01 – Dec 21, 2026"
          aria-label="Date range"
          className="rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        />
      </div>

      {/* Main Split: Table/Kanban + Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {viewMode === 'table' ? (
          <div className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-md shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Lead</th>
                    <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Requirement</th>
                    <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Property &amp; Area</th>
                    <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Campaign</th>
                    <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">AI Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filteredLeads.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center font-body text-[14px] text-on-surface-variant"
                      >
                        No leads match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => setSelectedLeadId(lead.id)}
                        className={`cursor-pointer transition-colors ${
                          selectedLead.id === lead.id
                            ? 'bg-primary-container/20 hover:bg-primary-container/30'
                            : 'hover:bg-surface-container-low/60'
                        }`}
                      >
                        <td className="px-4 py-3.5">
                          <p className="font-body text-[14px] font-semibold text-on-surface">
                            {lead.name}
                          </p>
                          <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                            {lead.phone}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded font-label text-[12px] font-semibold ${
                              REQUIREMENT_STYLES[lead.requirement]
                            }`}
                          >
                            {lead.requirement}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-body text-[13px] whitespace-nowrap">
                          {lead.propertyDetail} • {lead.location}
                        </td>
                        <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant whitespace-nowrap">
                          {lead.campaign}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-[12px] font-semibold ${
                              STATUS_STYLES[lead.status]
                            }`}
                          >
                            {lead.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-3">
            {KANBAN_COLUMNS.map((col) => {
              const items = filteredLeads.filter((l) => l.status === col.status)
              return (
                <div
                  key={col.status}
                  className="bg-surface-container-low rounded-md p-3 flex flex-col gap-2.5 min-h-[260px]"
                >
                  <span className={`font-label text-[12px] font-semibold uppercase ${col.titleClass}`}>
                    {col.status} ({items.length})
                  </span>
                  {items.map((lead) => (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => setSelectedLeadId(lead.id)}
                      className={`text-left bg-surface-container border rounded-lg p-3 cursor-pointer transition-colors ${
                        selectedLead.id === lead.id
                          ? 'border-primary ring-1 ring-primary'
                          : 'border-outline-variant hover:border-primary/50'
                      }`}
                    >
                      <p className="font-title text-[14px] font-semibold text-on-surface">
                        {lead.name}
                      </p>
                      <p className="font-body text-[12px] text-on-surface-variant mt-0.5">
                        {lead.requirement} • {lead.propertyDetail} • {lead.location}
                      </p>
                    </button>
                  ))}
                </div>
              )
            })}
          </div>
        )}

        {/* Lead Detail Drawer */}
        <aside className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4 sticky top-20">
          <div className="flex items-start justify-between gap-2 border-b border-outline-variant pb-4">
            <div className="min-w-0">
              <h2 className="font-headline text-[18px] font-semibold text-on-surface truncate">
                {selectedLead.name}
              </h2>
              <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                {selectedLead.phone}
              </p>
              <p className="font-body text-[13px] text-on-surface-variant truncate">
                {selectedLead.email}
              </p>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold shrink-0 ${
                STATUS_STYLES[selectedLead.status]
              }`}
            >
              {selectedLead.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-[13px]">
            <div>
              <span className="text-on-surface-variant">Requirement</span>
              <p className="font-semibold">{selectedLead.requirement}</p>
            </div>
            <div>
              <span className="text-on-surface-variant">Property Type</span>
              <p className="font-semibold">{selectedLead.propertyDetail}</p>
            </div>
            <div>
              <span className="text-on-surface-variant">Location</span>
              <p className="font-semibold">{selectedLead.location}</p>
            </div>
            <div>
              <span className="text-on-surface-variant">Budget</span>
              <p className="font-mono text-[12px] font-semibold tabular-nums">
                {selectedLead.budget}
              </p>
            </div>
          </div>

          {/* Mini Audio Recording Bar */}
          <div className="p-2.5 rounded-lg bg-surface border border-outline-variant flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Play recording"
              className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
            </button>
            <div className="flex-1 h-1.5 bg-surface-container-high rounded-full overflow-hidden">
              <div className="w-1/2 h-full bg-primary rounded-full" />
            </div>
            <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
              {selectedLead.duration}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-[11px] font-semibold text-on-surface-variant uppercase">
              AI Call Summary
            </span>
            <p className="font-body text-[13px] leading-[19px] text-on-surface">
              {selectedLead.summary}
            </p>
          </div>

          <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
            <Link
              to="/reports"
              className="font-label text-[12px] font-semibold text-primary hover:underline"
            >
              Full Transcript →
            </Link>
            <Link
              to="/visits"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold hover:opacity-95"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Schedule Visit</span>
            </Link>
          </div>
        </aside>
      </div>
    </AppLayout>
  )
}

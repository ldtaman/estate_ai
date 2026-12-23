import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  CloudUpload,
  Pause,
  Pencil,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Search,
  Upload,
  X,
} from 'lucide-react'
import AppLayout from '../components/AppLayout'

const INITIAL_LEADS = [
  {
    id: 1,
    name: 'Ananya Sharma',
    phone: '+91 98204 11890',
    requirement: 'Buy',
    propertyType: 'Apartment',
    location: 'Bandra West',
    budget: '$950k – $1.1M',
    callStatus: 'Visit Confirmed',
    notes: 'Confirmed Thu 11 AM site visit.',
    hasAudio: true,
  },
  {
    id: 2,
    name: 'Arjun Singhania',
    phone: '+91 98210 55419',
    requirement: 'Buy',
    propertyType: 'Villa',
    location: 'Worli Sea Face',
    budget: '$1.8M – $2.2M',
    callStatus: 'Calling',
    notes: 'Prefers sea-facing higher floor.',
    hasAudio: false,
  },
  {
    id: 3,
    name: 'Priya Mehta',
    phone: '+91 98199 30218',
    requirement: 'Sell',
    propertyType: 'Plot',
    location: 'Juhu',
    budget: '$1.2M',
    callStatus: 'Follow-up Required',
    notes: 'Requested valuation callback on Saturday.',
    hasAudio: true,
  },
  {
    id: 4,
    name: 'Rohan Deshmukh',
    phone: '+91 98765 43210',
    requirement: 'Rent',
    propertyType: 'Apartment',
    location: 'Lower Parel',
    budget: '$4,200 / mo',
    callStatus: 'Pending',
    notes: '12-month corporate lease from Jan.',
    hasAudio: false,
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
  Calling: 'bg-info-container text-on-info-container',
  'Follow-up Required': 'bg-warning-container text-on-warning-container',
  Pending: 'bg-surface-container-low text-on-surface-variant',
  'Not Interested': 'bg-danger-container text-on-danger-container',
}

const EMPTY_FORM = {
  name: '',
  phone: '',
  requirement: 'Buy',
  propertyType: 'Apartment',
  budget: '',
  location: '',
  notes: '',
}

function downloadSampleCsv() {
  const csv = [
    'name,phone,requirement,property_type,location,budget,notes',
    'Rohan Deshmukh,+919876543210,Buy,Apartment,Bandra West,"$650k - $850k",Prefers higher floor',
    'Meera Kapoor,+919811244019,Rent,Villa,Juhu,$5000/mo,12-month lease',
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'estateconnect_leads_template.csv'
  link.click()
  URL.revokeObjectURL(url)
}

export default function CampaignDetailPage() {
  const { id } = useParams()
  const fileInputRef = useRef(null)

  const [isPaused, setIsPaused] = useState(false)
  const [leads, setLeads] = useState(INITIAL_LEADS)
  const [selectedIds, setSelectedIds] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  // Add / Edit Lead Modal
  const [leadModalOpen, setLeadModalOpen] = useState(false)
  const [editingLeadId, setEditingLeadId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  // CSV Import Modal
  const [csvModalOpen, setCsvModalOpen] = useState(false)
  const [csvFileName, setCsvFileName] = useState('')
  const [csvSummary, setCsvSummary] = useState({
    total: 0,
    added: 0,
    duplicates: 0,
    invalid: 0,
  })
  const [pendingCsvLeads, setPendingCsvLeads] = useState([])

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((lead) => {
      if (categoryFilter !== 'All' && lead.requirement !== categoryFilter) {
        return false
      }
      if (statusFilter !== 'All' && lead.callStatus !== statusFilter) {
        return false
      }
      if (q) {
        const matchesName = lead.name.toLowerCase().includes(q)
        const matchesPhone = lead.phone.toLowerCase().includes(q)
        const matchesLocation = lead.location.toLowerCase().includes(q)
        if (!matchesName && !matchesPhone && !matchesLocation) return false
      }
      return true
    })
  }, [leads, search, categoryFilter, statusFilter])

  const stats = useMemo(() => {
    const pending = leads.filter((l) => l.callStatus === 'Pending').length
    const calling = leads.filter((l) => l.callStatus === 'Calling').length
    const interested = leads.filter((l) => l.callStatus === 'Interested').length
    const visits = leads.filter((l) => l.callStatus === 'Visit Confirmed').length
    const completed = leads.length - pending - calling
    return { total: leads.length, pending, calling, completed, interested, visits }
  }, [leads])

  const allSelected =
    filteredLeads.length > 0 &&
    filteredLeads.every((l) => selectedIds.includes(l.id))

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredLeads.map((l) => l.id))
    }
  }

  function toggleSelectRow(leadId) {
    setSelectedIds((prev) =>
      prev.includes(leadId) ? prev.filter((item) => item !== leadId) : [...prev, leadId],
    )
  }

  function openAddModal() {
    setEditingLeadId(null)
    setForm(EMPTY_FORM)
    setLeadModalOpen(true)
  }

  function openEditModal(lead) {
    setEditingLeadId(lead.id)
    setForm({
      name: lead.name,
      phone: lead.phone,
      requirement: lead.requirement,
      propertyType: lead.propertyType,
      budget: lead.budget,
      location: lead.location,
      notes: lead.notes || '',
    })
    setLeadModalOpen(true)
  }

  function handleSaveLead(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) return

    if (editingLeadId !== null) {
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === editingLeadId ? { ...lead, ...form } : lead,
        ),
      )
    } else {
      const nextId = leads.length ? Math.max(...leads.map((l) => l.id)) + 1 : 1
      setLeads((prev) => [
        {
          id: nextId,
          ...form,
          callStatus: 'Pending',
          hasAudio: false,
        },
        ...prev,
      ])
    }
    setLeadModalOpen(false)
  }

  function handleCsvFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setCsvFileName(file.name)

    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result || '')
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)

      if (lines.length <= 1) {
        setCsvSummary({ total: 0, added: 0, duplicates: 0, invalid: 0 })
        setPendingCsvLeads([])
        return
      }

      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase())
      const existingPhones = new Set(
        leads.map((l) => l.phone.replace(/\s+/g, '')),
      )
      const parsed = []
      let duplicates = 0
      let invalid = 0

      lines.slice(1).forEach((line, idx) => {
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''))
        const row = Object.fromEntries(headers.map((h, i) => [h, cols[i] || '']))
        const normalizedPhone = (row.phone || '').replace(/\s+/g, '')

        if (!row.name || !normalizedPhone || normalizedPhone.length < 7) {
          invalid += 1
          return
        }
        if (existingPhones.has(normalizedPhone)) {
          duplicates += 1
          return
        }
        existingPhones.add(normalizedPhone)
        parsed.push({
          id: Date.now() + idx,
          name: row.name,
          phone: row.phone,
          requirement: ['Buy', 'Sell', 'Rent'].includes(row.requirement)
            ? row.requirement
            : 'Buy',
          propertyType: row.property_type || 'Apartment',
          location: row.location || '—',
          budget: row.budget || '—',
          notes: row.notes || '',
          callStatus: 'Pending',
          hasAudio: false,
        })
      })

      setPendingCsvLeads(parsed)
      setCsvSummary({
        total: lines.length - 1,
        added: parsed.length,
        duplicates,
        invalid,
      })
    }
    reader.readAsText(file)
  }

  function confirmCsvImport() {
    if (pendingCsvLeads.length > 0) {
      setLeads((prev) => [...pendingCsvLeads, ...prev])
    }
    setPendingCsvLeads([])
    setCsvFileName('')
    setCsvSummary({ total: 0, added: 0, duplicates: 0, invalid: 0 })
    setCsvModalOpen(false)
  }

  return (
    <AppLayout
      title="Campaign Detail & Lead List"
      breadcrumb={`Campaigns / South Mumbai Luxury Villas Q4${id ? ` (#${id})` : ''}`}
    >
      {/* Campaign Header Card */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-headline text-[24px] leading-[32px] tracking-[-0.3px] font-bold text-on-surface">
                South Mumbai Luxury Villas Q4
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-[12px] font-semibold">
                Outbound
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-[12px] font-semibold ${
                  isPaused
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                {isPaused ? 'Paused' : 'Active'}
              </span>
            </div>
            <p className="font-body text-[13px] text-on-surface-variant">
              Assigned AI Agent:{' '}
              <strong className="text-on-surface">Aria — Luxury Qualifier</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-outline-variant bg-surface-container text-on-surface font-label text-[13px] font-semibold hover:bg-surface-container-low cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-4 h-4" />
                  <span>Resume Campaign</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Campaign</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                setLeads((prev) =>
                  prev.map((l) =>
                    l.callStatus === 'Follow-up Required'
                      ? { ...l, callStatus: 'Pending' }
                      : l,
                  ),
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-outline-variant bg-surface-container text-on-surface font-label text-[13px] font-semibold hover:bg-surface-container-low cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Rerun</span>
            </button>
          </div>
        </div>

        {/* Stats Mini-Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-4 border-t border-outline-variant">
          <div className="p-2.5 rounded-lg bg-surface">
            <span className="font-label text-[11px] font-semibold text-on-surface-variant uppercase">
              Total
            </span>
            <p className="font-headline text-[18px] font-bold text-on-surface tabular-nums">
              {stats.total}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-surface">
            <span className="font-label text-[11px] font-semibold text-on-surface-variant uppercase">
              Pending
            </span>
            <p className="font-headline text-[18px] font-bold text-warning tabular-nums">
              {stats.pending}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-surface">
            <span className="font-label text-[11px] font-semibold text-on-surface-variant uppercase">
              Calling
            </span>
            <p className="font-headline text-[18px] font-bold text-info tabular-nums">
              {stats.calling}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-surface">
            <span className="font-label text-[11px] font-semibold text-on-surface-variant uppercase">
              Completed
            </span>
            <p className="font-headline text-[18px] font-bold text-on-surface tabular-nums">
              {stats.completed}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-surface">
            <span className="font-label text-[11px] font-semibold text-on-surface-variant uppercase">
              Interested
            </span>
            <p className="font-headline text-[18px] font-bold text-success tabular-nums">
              {stats.interested}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-surface">
            <span className="font-label text-[11px] font-semibold text-on-surface-variant uppercase">
              Visits Confirmed
            </span>
            <p className="font-headline text-[18px] font-bold text-success tabular-nums">
              {stats.visits}
            </p>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center w-64">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, area..."
              className="w-full rounded-lg border border-outline-variant bg-surface-container pl-9 pr-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          >
            <option value="All">All Categories (Buy / Sell / Rent)</option>
            <option value="Buy">Buy</option>
            <option value="Sell">Sell</option>
            <option value="Rent">Rent</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          >
            <option value="All">All Call Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Calling">Calling</option>
            <option value="Interested">Interested</option>
            <option value="Follow-up Required">Follow-up Required</option>
            <option value="Visit Confirmed">Visit Confirmed</option>
            <option value="Not Interested">Not Interested</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCsvModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-outline-variant bg-surface-container font-label text-[13px] font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Import CSV</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Campaign Leads Table */}
      <section className="bg-surface-container border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="w-10 px-4 py-2.5">
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="rounded border-outline text-primary accent-primary"
                  />
                </th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Customer Name</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Phone (E.164)</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Requirement</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Property Type</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Location</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Budget</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Call Status</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Audio</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center font-body text-[14px] text-on-surface-variant"
                  >
                    No leads match your current filters.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-surface-container-low/60 transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <input
                        type="checkbox"
                        aria-label={`Select ${lead.name}`}
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => toggleSelectRow(lead.id)}
                        className="rounded border-outline text-primary accent-primary"
                      />
                    </td>
                    <td className="px-4 py-3.5 font-body text-[14px] font-semibold text-on-surface whitespace-nowrap">
                      {lead.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] font-medium text-on-surface-variant tabular-nums whitespace-nowrap">
                      {lead.phone}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded font-label text-[12px] font-semibold ${
                          REQUIREMENT_STYLES[lead.requirement] || REQUIREMENT_STYLES.Buy
                        }`}
                      >
                        {lead.requirement}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-body text-[13px] whitespace-nowrap">
                      {lead.propertyType}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant whitespace-nowrap">
                      {lead.location}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] tabular-nums whitespace-nowrap">
                      {lead.budget}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-[12px] font-semibold ${
                          STATUS_STYLES[lead.callStatus] || STATUS_STYLES.Pending
                        }`}
                      >
                        {lead.callStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {lead.hasAudio ? (
                        <Link
                          to="/reports"
                          aria-label={`Play recording for ${lead.name}`}
                          className="w-8 h-8 rounded-full bg-primary-container/60 text-on-primary-container flex items-center justify-center hover:bg-primary-container"
                        >
                          <Play className="w-4 h-4 fill-current" />
                        </Link>
                      ) : (
                        <span className="font-body text-[13px] text-on-surface-variant">
                          {lead.callStatus === 'Calling' ? 'Live...' : '—'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to="/reports"
                          className="px-2 py-1 rounded border border-outline-variant font-label text-[12px] font-semibold hover:bg-surface-container-low"
                        >
                          Summary
                        </Link>
                        {lead.callStatus !== 'Calling' && (
                          <button
                            type="button"
                            title="Call Now"
                            onClick={() =>
                              setLeads((prev) =>
                                prev.map((item) =>
                                  item.id === lead.id
                                    ? { ...item, callStatus: 'Calling' }
                                    : item,
                                ),
                              )
                            }
                            className="p-1.5 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => openEditModal(lead)}
                          className="p-1.5 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Lead Modal */}
      {leadModalOpen && (
        <div className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveLead}
            className="bg-surface-container border border-outline-variant rounded-md shadow-xl w-full max-w-lg p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                {editingLeadId !== null ? 'Edit Lead' : 'Add Lead to Campaign'}
              </h2>
              <button
                type="button"
                onClick={() => setLeadModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[13px] font-semibold text-on-surface">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Rohan Deshmukh"
                  className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[13px] font-semibold text-on-surface">
                  Phone Number (E.164)
                </span>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="rounded-lg border border-outline-variant px-3.5 py-2 font-mono text-[12px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Requirement
              </span>
              <div className="grid grid-cols-3 gap-2">
                {['Buy', 'Sell', 'Rent'].map((req) => (
                  <button
                    key={req}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, requirement: req }))}
                    className={`py-2 rounded-lg border font-label text-[13px] font-semibold cursor-pointer transition-colors ${
                      form.requirement === req
                        ? 'border-primary bg-primary-container/40 text-on-primary-container'
                        : 'border-outline-variant text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    {req}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[13px] font-semibold text-on-surface">
                  Property Type
                </span>
                <select
                  value={form.propertyType}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, propertyType: e.target.value }))
                  }
                  className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option>Apartment</option>
                  <option>Villa</option>
                  <option>Plot</option>
                  <option>Commercial</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[13px] font-semibold text-on-surface">
                  Budget Range
                </span>
                <input
                  type="text"
                  value={form.budget}
                  onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                  placeholder="$650k – $850k"
                  className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Preferred Location / Area
              </span>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Bandra West, Worli"
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Notes / Extra Requirements
              </span>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Prefers sea-facing higher floor..."
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setLeadModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant font-label text-[13px] font-semibold cursor-pointer hover:bg-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold cursor-pointer hover:opacity-95"
              >
                {editingLeadId !== null ? 'Update Lead' : 'Save Lead'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CSV Import Modal */}
      {csvModalOpen && (
        <div className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-4">
          <div className="bg-surface-container border border-outline-variant rounded-md shadow-xl w-full max-w-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                Import Leads via CSV
              </h2>
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-primary rounded-md p-6 text-center bg-primary-container/20 cursor-pointer hover:bg-primary-container/30 transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFileChange}
                className="hidden"
              />
              <CloudUpload className="w-7 h-7 text-primary mx-auto" />
              <p className="font-body text-[14px] text-on-surface mt-1.5">
                {csvFileName || 'Click to upload your CSV file'}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  downloadSampleCsv()
                }}
                className="font-label text-[12px] font-semibold text-primary hover:underline mt-1 cursor-pointer"
              >
                Download sample template (.csv)
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 bg-surface p-4 rounded-lg border border-outline-variant text-center">
              <div>
                <p className="font-label text-[11px] font-semibold text-on-surface-variant">
                  Total Rows
                </p>
                <p className="font-headline text-[18px] font-bold tabular-nums">
                  {csvSummary.total}
                </p>
              </div>
              <div>
                <p className="font-label text-[11px] font-semibold text-success">
                  Ready
                </p>
                <p className="font-headline text-[18px] font-bold text-success tabular-nums">
                  {csvSummary.added}
                </p>
              </div>
              <div>
                <p className="font-label text-[11px] font-semibold text-warning">
                  Duplicates
                </p>
                <p className="font-headline text-[18px] font-bold text-warning tabular-nums">
                  {csvSummary.duplicates}
                </p>
              </div>
              <div>
                <p className="font-label text-[11px] font-semibold text-danger">
                  Invalid
                </p>
                <p className="font-headline text-[18px] font-bold text-danger tabular-nums">
                  {csvSummary.invalid}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant font-label text-[13px] font-semibold cursor-pointer hover:bg-surface-container-low"
              >
                Close
              </button>
              <button
                type="button"
                disabled={pendingCsvLeads.length === 0}
                onClick={confirmCsvImport}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold cursor-pointer hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Import
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}

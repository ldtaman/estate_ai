import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Upload,
  X,
} from 'lucide-react'
import AppLayout from '../components/AppLayout'

const INITIAL_CAMPAIGNS = [
  {
    id: 1,
    name: 'South Mumbai Luxury Villas Q4',
    direction: 'Outbound',
    agent: 'Aria — Luxury Qualifier',
    contacts: 420,
    called: 312,
    interested: 84,
    status: 'Active',
    created: 'Dec 12, 2026',
  },
  {
    id: 2,
    name: 'BKC Inbound Portal Inquiries',
    direction: 'Inbound',
    agent: 'Noah — 24/7 Receptionist',
    contacts: 185,
    called: 185,
    interested: 62,
    status: 'Active',
    created: 'Dec 04, 2026',
  },
  {
    id: 3,
    name: 'Bandra Rental Renewals',
    direction: 'Outbound',
    agent: 'Maya — Leasing Specialist',
    contacts: 140,
    called: 63,
    interested: 19,
    status: 'Paused',
    created: 'Nov 28, 2026',
  },
  {
    id: 4,
    name: 'Alibaug Weekend Plots',
    direction: 'Outbound',
    agent: 'Aria — Luxury Qualifier',
    contacts: 310,
    called: 310,
    interested: 71,
    status: 'Completed',
    created: 'Nov 15, 2026',
  },
  {
    id: 5,
    name: 'Worli Sea Face Pre-Launch',
    direction: 'Outbound',
    agent: 'Aria — Luxury Qualifier',
    contacts: 95,
    called: 0,
    interested: 0,
    status: 'Draft',
    created: 'Dec 19, 2026',
  },
]

const STATUS_STYLES = {
  Active: 'bg-info-container text-on-info-container',
  Draft: 'bg-surface-container-low text-on-surface-variant',
  Paused: 'bg-warning-container text-on-warning-container',
  Completed: 'bg-success-container text-on-success-container',
}

const PROGRESS_COLORS = {
  Active: 'bg-primary',
  Draft: 'bg-outline',
  Paused: 'bg-warning',
  Completed: 'bg-success',
}

const AGENTS = [
  { label: 'Aria — Luxury Qualifier (Outbound)', direction: 'Outbound' },
  { label: 'Maya — Leasing Specialist (Outbound)', direction: 'Outbound' },
  { label: 'Noah — 24/7 Receptionist (Inbound)', direction: 'Inbound' },
]

export default function CampaignsPage() {
  const fileInputRef = useRef(null)
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS)
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    name: '',
    direction: 'Outbound',
    agent: AGENTS[0].label,
    startupMessage:
      'Hi, this is Aria calling from Crestview Realty regarding your recent property inquiry. Do you have a quick minute?',
    csvFile: '',
  })

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase()
    return campaigns.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false
      if (q) {
        return (
          c.name.toLowerCase().includes(q) ||
          c.agent.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [campaigns, statusFilter, search])

  const counts = useMemo(
    () => ({
      All: campaigns.length,
      Active: campaigns.filter((c) => c.status === 'Active').length,
      Draft: campaigns.filter((c) => c.status === 'Draft').length,
      Paused: campaigns.filter((c) => c.status === 'Paused').length,
      Completed: campaigns.filter((c) => c.status === 'Completed').length,
    }),
    [campaigns],
  )

  function togglePause(id) {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c
        return { ...c, status: c.status === 'Paused' ? 'Active' : 'Paused' }
      }),
    )
  }

  function handleCreateCampaign(e) {
    e.preventDefault()
    if (!form.name.trim()) return

    const agentName = form.agent.replace(/\s*\((Outbound|Inbound)\)\s*$/, '')
    const nextId = campaigns.length ? Math.max(...campaigns.map((c) => c.id)) + 1 : 1
    setCampaigns((prev) => [
      {
        id: nextId,
        name: form.name.trim(),
        direction: form.direction,
        agent: agentName,
        contacts: 0,
        called: 0,
        interested: 0,
        status: 'Draft',
        created: 'Dec 21, 2026',
      },
      ...prev,
    ])
    setForm((prev) => ({ ...prev, name: '', csvFile: '' }))
    setModalOpen(false)
  }

  return (
    <AppLayout title="Campaigns" breadcrumb="EstateConnect AI / Campaigns">
      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 bg-surface-container border border-outline-variant rounded-md p-1">
          {['All', 'Active', 'Draft', 'Paused', 'Completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded font-label text-[12px] font-semibold cursor-pointer transition-colors ${
                statusFilter === tab
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center w-72">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by campaign or agent..."
              className="w-full rounded-lg border border-outline-variant bg-surface-container pl-9 pr-3 py-2 font-body text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Campaign</span>
          </button>
        </div>
      </div>

      {/* Campaigns Data Table */}
      <div className="bg-surface-container border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Campaign Name</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Agent</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Contacts</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Progress</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Interested</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Status</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Created</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredCampaigns.map((campaign) => {
                const percent =
                  campaign.contacts > 0
                    ? Math.round((campaign.called / campaign.contacts) * 100)
                    : 0
                return (
                  <tr
                    key={campaign.id}
                    className="hover:bg-surface-container-low/60 transition-colors"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Link
                        to={`/campaigns/${campaign.id}`}
                        className="font-body text-[14px] font-semibold text-primary hover:underline"
                      >
                        {campaign.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                            campaign.direction === 'Inbound'
                              ? 'bg-inbound-container text-on-inbound-container'
                              : 'bg-info-container text-on-info-container'
                          }`}
                        >
                          {campaign.direction}
                        </span>
                        <span className="font-body text-[13px] text-on-surface">
                          {campaign.agent}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-on-surface tabular-nums">
                      {campaign.contacts}
                    </td>
                    <td className="px-4 py-3.5 w-40">
                      <div className="flex flex-col gap-1">
                        <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${PROGRESS_COLORS[campaign.status]}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                          {campaign.called} / {campaign.contacts}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] font-semibold text-success tabular-nums">
                      {campaign.interested}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-[12px] font-semibold ${
                          STATUS_STYLES[campaign.status]
                        }`}
                      >
                        {campaign.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant tabular-nums whitespace-nowrap">
                      {campaign.created}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/campaigns/${campaign.id}`}
                          className="px-2.5 py-1 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-[12px] font-semibold"
                        >
                          View List
                        </Link>
                        {(campaign.status === 'Active' ||
                          campaign.status === 'Paused') && (
                          <button
                            type="button"
                            onClick={() => togglePause(campaign.id)}
                            title={campaign.status === 'Paused' ? 'Resume' : 'Pause'}
                            className="p-1.5 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
                          >
                            {campaign.status === 'Paused' ? (
                              <Play className="w-3.5 h-3.5" />
                            ) : (
                              <Pause className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        {campaign.status === 'Completed' ? (
                          <button
                            type="button"
                            title="Rerun"
                            className="p-1.5 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <Link
                            to={`/campaigns/${campaign.id}`}
                            title="Edit"
                            className="p-1.5 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Campaign Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCampaign}
            className="bg-surface-container border border-outline-variant rounded-md shadow-xl w-full max-w-lg p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                Create Campaign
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
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Campaign Name
              </span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Worli Sea Face Penthouse Buyers"
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Agent Direction
              </span>
              <div className="grid grid-cols-2 gap-2">
                {['Outbound', 'Inbound'].map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, direction: dir }))}
                    className={`px-4 py-2 rounded-lg border font-label text-[13px] font-semibold cursor-pointer transition-colors ${
                      form.direction === dir
                        ? 'border-primary bg-primary-container/40 text-on-primary-container'
                        : 'border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Select AI Agent
              </span>
              <select
                value={form.agent}
                onChange={(e) => setForm((f) => ({ ...f, agent: e.target.value }))}
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {AGENTS.map((a) => (
                  <option key={a.label} value={a.label}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Startup Message (AI Greeting)
              </span>
              <textarea
                rows={2}
                value={form.startupMessage}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startupMessage: e.target.value }))
                }
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-outline rounded-md p-4 text-center bg-surface cursor-pointer hover:border-primary transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={(e) =>
                  setForm((f) => ({ ...f, csvFile: e.target.files?.[0]?.name || '' }))
                }
                className="hidden"
              />
              <Upload className="w-5 h-5 text-primary mx-auto" />
              <p className="font-body text-[13px] text-on-surface mt-1">
                {form.csvFile || (
                  <>
                    Drop CSV lead list here, or{' '}
                    <span className="text-primary font-semibold">browse</span>
                  </>
                )}
              </p>
              <p className="font-body text-[12px] text-on-surface-variant">
                Or add leads manually after creating
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant font-label text-[13px] font-semibold text-on-surface cursor-pointer hover:bg-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold shadow-sm hover:opacity-95 cursor-pointer"
              >
                Create Campaign
              </button>
            </div>
          </form>
        </div>
      )}
    </AppLayout>
  )
}

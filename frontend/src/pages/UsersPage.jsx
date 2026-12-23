import { useEffect, useMemo, useState } from 'react'
import { Search, UserPlus, X } from 'lucide-react'
import AppLayout from '../components/AppLayout'
import { api, getAccessToken } from '../lib/api'

const INITIAL_USERS = [
  {
    id: 1,
    name: 'Aarav Verma',
    email: 'aarav.verma@crestviewrealty.com',
    role: 'admin',
    is_active: true,
    campaigns: 6,
    created_at: '2026-10-12',
    avatarClass: 'bg-primary text-on-primary',
  },
  {
    id: 2,
    name: 'Nisha Kulkarni',
    email: 'nisha@crestviewrealty.com',
    role: 'owner',
    is_active: true,
    campaigns: 3,
    created_at: '2026-11-04',
    avatarClass: 'bg-info-container text-on-info-container',
  },
  {
    id: 3,
    name: 'Devansh Shah',
    email: 'devansh@shahproperties.in',
    role: 'owner',
    is_active: false,
    campaigns: 0,
    created_at: '2026-12-18',
    avatarClass: 'bg-warning-container text-on-warning-container',
  },
]

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'owner',
  is_active: true,
}

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'U'
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

export default function UsersPage() {
  const [users, setUsers] = useState(INITIAL_USERS)
  const [roleFilter, setRoleFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getAccessToken()) return
    let active = true
    api
      .get('/users')
      .then(({ data }) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setUsers(
            data.map((u, idx) => ({
              ...u,
              campaigns: u.campaigns ?? 0,
              avatarClass:
                idx % 3 === 0
                  ? 'bg-primary text-on-primary'
                  : idx % 3 === 1
                    ? 'bg-info-container text-on-info-container'
                    : 'bg-warning-container text-on-warning-container',
            })),
          )
        }
      })
      .catch(() => {
        // Keep preview data if non-admin or backend unavailable
      })
    return () => {
      active = false
    }
  }, [])

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (q) {
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [users, roleFilter, search])

  const counts = useMemo(
    () => ({
      all: users.length,
      admin: users.filter((u) => u.role === 'admin').length,
      owner: users.filter((u) => u.role === 'owner').length,
    }),
    [users],
  )

  function openAddModal() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
    setModalOpen(true)
  }

  function openEditModal(user) {
    setEditingId(user.id)
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      is_active: user.is_active,
    })
    setError('')
    setModalOpen(true)
  }

  async function handleSaveUser(e) {
    e.preventDefault()
    setError('')

    if (editingId !== null) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingId
            ? {
                ...u,
                name: form.name.trim(),
                email: form.email.trim(),
                role: form.role,
                is_active: form.is_active,
              }
            : u,
        ),
      )
      setModalOpen(false)
      return
    }

    if (form.password.length < 8) {
      setError('Temporary password must be at least 8 characters.')
      return
    }

    try {
      const { data } = await api.post('/users', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      })
      setUsers((prev) => [
        {
          ...data,
          campaigns: 0,
          avatarClass: 'bg-info-container text-on-info-container',
        },
        ...prev,
      ])
    } catch {
      setUsers((prev) => [
        {
          id: Date.now(),
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          is_active: form.is_active,
          campaigns: 0,
          created_at: new Date().toISOString(),
          avatarClass: 'bg-info-container text-on-info-container',
        },
        ...prev,
      ])
    }
    setModalOpen(false)
  }

  function toggleActive(id) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, is_active: !u.is_active } : u)),
    )
  }

  return (
    <AppLayout
      title="User & Owner Management"
      breadcrumb="EstateConnect AI / Administration"
    >
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 bg-surface-container border border-outline-variant rounded-md p-1">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'admin', label: `Admin (${counts.admin})` },
            { id: 'owner', label: `Property Owner (${counts.owner})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded font-label text-[12px] font-semibold cursor-pointer transition-colors ${
                roleFilter === tab.id
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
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
              placeholder="Search users by name or email..."
              className="w-full rounded-lg border border-outline-variant bg-surface-container pl-9 pr-3 py-2 font-body text-[13px] focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite / Add User</span>
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-surface-container border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">User</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Email</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Role</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Status</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Campaigns</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase">Created</th>
                <th scope="col" className="px-4 py-2.5 font-label text-[12px] font-semibold text-on-surface uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-[12px] font-semibold shrink-0 ${user.avatarClass}`}
                      >
                        {getInitials(user.name)}
                      </div>
                      <span className="font-body text-[14px] font-semibold text-on-surface">
                        {user.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant whitespace-nowrap">
                    {user.email}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-[12px] font-semibold ${
                        user.role === 'admin'
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-info-container text-on-info-container'
                      }`}
                    >
                      {user.role === 'admin' ? 'Admin' : 'Owner'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-[12px] font-semibold ${
                        user.is_active
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-danger-container text-on-danger-container'
                      }`}
                    >
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[12px] tabular-nums">
                    {user.campaigns}
                  </td>
                  <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant whitespace-nowrap">
                    {formatDate(user.created_at)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(user)}
                        className="px-2.5 py-1 rounded-lg border border-outline-variant font-label text-[12px] font-semibold hover:bg-surface-container-low cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(user.id)}
                        className={`px-2.5 py-1 rounded-lg border border-outline-variant font-label text-[12px] font-semibold hover:bg-surface-container-low cursor-pointer ${
                          user.is_active ? 'text-danger' : 'text-success'
                        }`}
                      >
                        {user.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveUser}
            className="bg-surface-container border border-outline-variant rounded-md shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                {editingId !== null ? 'Edit User' : 'Invite / Add User'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-lg bg-danger-container text-on-danger-container px-3 py-2 text-[13px]">
                {error}
              </div>
            )}

            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold">Full Name</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Riya Sen"
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold">Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="riya@crestviewrealty.com"
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px]"
              />
            </label>
            {editingId === null && (
              <label className="flex flex-col gap-1">
                <span className="font-label text-[13px] font-semibold">
                  Temporary Password
                </span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="Min. 8 characters"
                  className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px]"
                />
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="font-label text-[13px] font-semibold">Role</span>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="rounded-lg border border-outline-variant px-3.5 py-2 font-body text-[14px]"
              >
                <option value="owner">Owner</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-label text-[13px] font-semibold">Active Status</span>
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_active: e.target.checked }))
                }
                className="rounded border-outline text-primary accent-primary"
              />
            </label>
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
                Save User
              </button>
            </div>
          </form>
        </div>
      )}
    </AppLayout>
  )
}

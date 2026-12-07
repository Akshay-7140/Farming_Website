import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Avatar, Badge, Card, ConfirmDialog, ErrorState, IconButton, PageHeader, Skeleton } from '../components/ui'
import { api } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { fdate } from '../lib/format'

const ROLES = ['Admin', 'Manager', 'Sales Representative']

export default function Team() {
  const { user, can } = useAuth()
  const toast = useToast()
  const [deleting, setDeleting] = useState(null)
  const { data, loading, error, reload, reloadWithSpinner } = useAsync(() => api.team.list({ pageSize: 0, ordering: 'name' }), [])
  const rows = data?.results || []
  const canManage = can('manageRoles')

  const changeRole = async (m, role) => {
    try { await api.team.update(m.id, { role }); toast.success(`${m.name} is now ${role}.`); reload() } catch (e) { toast.error(e.message) }
  }
  const remove = async () => {
    try { await api.team.remove(deleting.id); toast.success('Team member removed.'); setDeleting(null); reload() } catch (e) { toast.error(e.message); setDeleting(null) }
  }

  return (
    <>
      <PageHeader title="Team members" subtitle={canManage ? 'Change roles and manage who has access.' : 'Everyone with access to this workspace.'} />
      <Card>
        {error ? <ErrorState message={error} onRetry={reloadWithSpinner} /> : (
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr className="border-b border-slate-100 text-xs font-semibold text-ink-mute"><th className="px-5 py-3">Member</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Joined</th><th className="px-5 py-3"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {loading && !data ? [0, 1, 2, 3].map((i) => <tr key={i}><td colSpan={4} className="px-5 py-3"><Skeleton className="h-10" /></td></tr>) : rows.map((m) => (
                  <tr key={m.id} className="border-b border-slate-50 hover:bg-brand-50/40">
                    <td className="px-5 py-3"><span className="flex items-center gap-3"><Avatar name={m.name} /><span><span className="block font-bold text-ink">{m.name}{m.id === user.id && <span className="ml-2 text-xs font-semibold text-ink-mute">(you)</span>}</span><span className="text-xs text-ink-mute">{m.email}</span></span></span></td>
                    <td className="px-5 py-3">
                      {canManage && m.id !== user.id ? (
                        <select aria-label={`Role for ${m.name}`} className="field w-auto py-1.5" value={m.role} onChange={(e) => changeRole(m, e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
                      ) : <Badge>{m.role}</Badge>}
                    </td>
                    <td className="px-5 py-3 text-ink-soft">{fdate(m.created)}</td>
                    <td className="px-3 py-3 text-right">{canManage && m.id !== user.id && <IconButton icon={Trash2} tone="danger" label={`Remove ${m.name}`} onClick={() => setDeleting(m)} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <ConfirmDialog open={Boolean(deleting)} title="Remove team member?" confirmLabel="Remove" message={`${deleting?.name} will lose access immediately.`} onConfirm={remove} onClose={() => setDeleting(null)} />
    </>
  )
}

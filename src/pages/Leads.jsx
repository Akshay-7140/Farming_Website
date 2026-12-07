import CrudPage from '../components/CrudPage'
import { Avatar, Badge } from '../components/ui'
import { api } from '../services/api'
import { fdate, money } from '../lib/format'
import { useLookups } from '../hooks/useLookups'

export const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Converted', 'Lost']
const SOURCES = ['Website', 'Referral', 'LinkedIn', 'Cold Call', 'Trade Show', 'Email Campaign']
const PRIORITIES = ['High', 'Medium', 'Low']

const fields = [
  { name: 'name', label: 'Lead name', required: true },
  { name: 'company', label: 'Company', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'source', label: 'Lead source', type: 'select', options: SOURCES, required: true },
  { name: 'value', label: 'Lead value (₹)', type: 'number', required: true },
  { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES, required: true },
  { name: 'status', label: 'Status', type: 'select', options: LEAD_STATUSES, required: true },
  { name: 'assigned', label: 'Assigned employee', type: 'select', options: 'users', required: true, span: 2 },
]

export default function Leads() {
  const { userName } = useLookups()
  const columns = [
    {
      key: 'name', label: 'Lead',
      render: (r) => (
        <span className="flex items-center gap-3"><Avatar name={r.name} /><span><span className="block font-bold text-ink">{r.name}</span><span className="text-xs text-ink-mute">{r.company}</span></span></span>
      ),
    },
    { key: 'email', label: 'Email' },
    { key: 'source', label: 'Source' },
    { key: 'value', label: 'Value', render: (r) => <span className="font-semibold text-ink">{money(r.value)}</span> },
    { key: 'priority', label: 'Priority', render: (r) => <Badge>{r.priority}</Badge> },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'assigned', label: 'Assigned to', render: (r) => userName(r.assigned) },
    { key: 'created', label: 'Created', render: (r) => fdate(r.created) },
  ]
  return (
    <CrudPage
      title="Leads"
      subtitle="Potential customers moving toward a deal."
      noun="Lead"
      resource={api.leads}
      columns={columns}
      fields={fields}
      filters={[
        { key: 'status', label: 'Status', options: LEAD_STATUSES },
        { key: 'priority', label: 'Priority', options: PRIORITIES },
        { key: 'source', label: 'Source', options: SOURCES },
      ]}
      searchPlaceholder="Search by name, company, email or source"
    />
  )
}

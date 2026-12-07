import { Link } from 'react-router-dom'
import CrudPage from '../components/CrudPage'
import { Avatar, Badge } from '../components/ui'
import { api } from '../services/api'
import { fdate } from '../lib/format'
import { useLookups } from '../hooks/useLookups'

export const CUSTOMER_STATUSES = ['Active', 'Prospect', 'Inactive']

const fields = [
  { name: 'name', label: 'Full name', required: true, placeholder: 'Ananya Sharma' },
  { name: 'company', label: 'Company', required: true, placeholder: 'Bluepeak Analytics' },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 98765 43210' },
  { name: 'status', label: 'Status', type: 'select', options: CUSTOMER_STATUSES, required: true },
  { name: 'rep', label: 'Assigned sales representative', type: 'select', options: 'users', required: true },
]

export default function Customers() {
  const { userName } = useLookups()
  const columns = [
    {
      key: 'name', label: 'Customer',
      render: (r) => (
        <Link to={`/customers/${r.id}`} className="flex items-center gap-3 rounded-lg focus-visible:ring-offset-0">
          <Avatar name={r.name} />
          <span><span className="block font-bold text-ink hover:text-brand-600">{r.name}</span><span className="text-xs text-ink-mute">{r.company}</span></span>
        </Link>
      ),
    },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone', sortable: false },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'rep', label: 'Sales rep', render: (r) => userName(r.rep) },
    { key: 'created', label: 'Registered', render: (r) => fdate(r.created) },
  ]
  return (
    <CrudPage
      title="Customers"
      subtitle="Everyone you do business with, in one place."
      noun="Customer"
      resource={api.customers}
      columns={columns}
      fields={fields}
      filters={[{ key: 'status', label: 'Status', options: CUSTOMER_STATUSES }]}
      searchPlaceholder="Search by name, company, email or phone"
    />
  )
}

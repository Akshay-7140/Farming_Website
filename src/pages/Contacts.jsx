import { Link } from 'react-router-dom'
import CrudPage from '../components/CrudPage'
import { Avatar } from '../components/ui'
import { api } from '../services/api'
import { fdate } from '../lib/format'
import { useLookups } from '../hooks/useLookups'

const fields = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'title', label: 'Job title', placeholder: 'Procurement Head' },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'customer', label: 'Customer', type: 'select', options: 'customers', required: true, span: 2 },
]

export default function Contacts() {
  const { customerName } = useLookups()
  const columns = [
    {
      key: 'name', label: 'Contact',
      render: (r) => <span className="flex items-center gap-3"><Avatar name={r.name} /><span><span className="block font-bold text-ink">{r.name}</span><span className="text-xs text-ink-mute">{r.title || '—'}</span></span></span>,
    },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone', sortable: false },
    { key: 'customer', label: 'Customer', render: (r) => <Link to={`/customers/${r.customer}`} className="font-semibold text-brand-600 hover:underline">{customerName(r.customer)}</Link> },
    { key: 'created', label: 'Added', render: (r) => fdate(r.created) },
  ]
  return (
    <CrudPage
      title="Contacts"
      subtitle="The people you talk to at each customer."
      noun="Contact"
      resource={api.contacts}
      columns={columns}
      fields={fields}
      searchPlaceholder="Search by name, title, email or phone"
    />
  )
}

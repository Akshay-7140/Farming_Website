// Deterministic seed data so the UI looks real before the Django API exists.
// IDs are strings here; the Django phase switches them to integers.
const rng = (seed) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const r = rng(20261207)
const pick = (arr) => arr[Math.floor(r() * arr.length)]
const between = (a, b) => Math.floor(a + r() * (b - a + 1))
const dayOffset = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}
const stamp = (days, hours = 0) => new Date(Date.now() + days * 864e5 - hours * 36e5).toISOString()

const FIRST = ['Aarav', 'Ananya', 'Rahul', 'Meera', 'Kabir', 'Isha', 'Arjun', 'Diya', 'Nikhil', 'Pooja', 'Sameer', 'Tanvi', 'Yash', 'Kavya', 'Omkar', 'Riya', 'Harsh', 'Neha', 'Siddharth', 'Shruti']
const LAST = ['Sharma', 'Patil', 'Kulkarni', 'Iyer', 'Gupta', 'Deshmukh', 'Reddy', 'Nair', 'Joshi', 'Mehta', 'Pawar', 'Bose', 'Chavan', 'Kapoor', 'More', 'Shinde', 'Rao', 'Jadhav', 'Menon', 'Singh']
const COMPANIES = ['Northwind Logistics', 'Bluepeak Analytics', 'Zenith Foods', 'Orbit Health', 'Kiwi Retail', 'Lumen Studios', 'Granite Builders', 'Harbor Freight Co', 'Pixelforge', 'Sahyadri Agro', 'Meridian Bank', 'Cobalt Energy', 'Tattva Wellness', 'Vertex Motors', 'Skyline Realty', 'Finch & Co', 'Quill Publishing', 'Aurora Textiles', 'Nimbus Cloud', 'Terra Organics', 'Ember Cafe Group', 'Atlas Education', 'Mosaic Hotels', 'Redwood Legal', 'Silverline Telecom', 'Koyna Dairy', 'Brightpath Schools', 'Ironclad Security', 'Monsoon Travels', 'Evergreen Pharma']
const SOURCES = ['Website', 'Referral', 'LinkedIn', 'Cold Call', 'Trade Show', 'Email Campaign']
const TITLES = ['CEO', 'Procurement Head', 'Operations Manager', 'Marketing Lead', 'Finance Controller', 'CTO', 'Office Manager']

export const USERS = [
  { id: 'u1', name: 'Aarav Mehta', email: 'admin@clientflow.io', password: 'Admin@123', role: 'Admin' },
  { id: 'u2', name: 'Priya Nair', email: 'manager@clientflow.io', password: 'Manager@123', role: 'Manager' },
  { id: 'u3', name: 'Rohan Desai', email: 'rohan@clientflow.io', password: 'Sales@123', role: 'Sales Representative' },
  { id: 'u4', name: 'Sneha Kulkarni', email: 'sneha@clientflow.io', password: 'Sales@123', role: 'Sales Representative' },
  { id: 'u5', name: 'Vikram Joshi', email: 'vikram@clientflow.io', password: 'Sales@123', role: 'Sales Representative' },
]
const REPS = USERS.map((u) => u.id)

export function seed() {
  const users = USERS.map((u) => ({ ...u, created: dayOffset(-400) }))

  const customers = COMPANIES.slice(0, 32).map((company, i) => {
    const first = FIRST[i % FIRST.length]
    const last = LAST[(i * 7) % LAST.length]
    return {
      id: `c${i + 1}`,
      name: `${first} ${last}`,
      company,
      email: `${first}.${last}@${company.toLowerCase().replace(/[^a-z]/g, '')}.com`.toLowerCase(),
      phone: `+91 9${between(100, 999)} ${between(10000, 99999)}`,
      status: pick(['Active', 'Active', 'Active', 'Prospect', 'Inactive']),
      rep: pick(REPS.slice(2)),
      created: dayOffset(-between(3, 420)),
    }
  })

  const leadStatuses = ['New', 'Contacted', 'Qualified', 'Proposal', 'Converted', 'Lost']
  const leads = Array.from({ length: 40 }, (_, i) => {
    const first = pick(FIRST)
    const last = pick(LAST)
    const company = COMPANIES[(i * 3 + 5) % COMPANIES.length]
    return {
      id: `l${i + 1}`,
      name: `${first} ${last}`,
      company,
      email: `${first}@${company.toLowerCase().replace(/[^a-z]/g, '')}.com`.toLowerCase(),
      phone: `+91 8${between(100, 999)} ${between(10000, 99999)}`,
      source: pick(SOURCES),
      value: between(15, 400) * 1000,
      priority: pick(['High', 'Medium', 'Medium', 'Low']),
      status: pick(leadStatuses),
      assigned: pick(REPS.slice(1)),
      created: dayOffset(-between(1, 360)),
    }
  })

  const contacts = Array.from({ length: 24 }, (_, i) => {
    const cust = customers[i % customers.length]
    const first = pick(FIRST)
    const last = pick(LAST)
    return {
      id: `ct${i + 1}`,
      name: `${first} ${last}`,
      title: pick(TITLES),
      email: `${first}.${last}@${cust.company.toLowerCase().replace(/[^a-z]/g, '')}.com`.toLowerCase(),
      phone: `+91 7${between(100, 999)} ${between(10000, 99999)}`,
      customer: cust.id,
      created: dayOffset(-between(2, 300)),
    }
  })

  const stages = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost']
  const deals = Array.from({ length: 44 }, (_, i) => {
    const stage = i < 14 ? 'Closed Won' : i < 18 ? 'Closed Lost' : pick(stages.slice(0, 4))
    const cust = pick(customers)
    const closed = stage.startsWith('Closed')
    return {
      id: `d${i + 1}`,
      title: `${cust.company.split(' ')[0]} ${pick(['annual plan', 'expansion', 'onboarding package', 'support renewal', 'pilot rollout'])}`,
      customer: cust.id,
      amount: between(40, 900) * 1000,
      stage,
      closeDate: closed ? dayOffset(-between(5, 330)) : dayOffset(between(4, 75)),
      owner: pick(REPS.slice(1)),
      created: dayOffset(-between(10, 340)),
    }
  })
  // spread closed deals so every month has some revenue
  deals.filter((d) => d.stage === 'Closed Won').forEach((d, i) => { d.closeDate = dayOffset(-(i * 24 + between(2, 20))) })

  const tasks = [
    ['Send revised proposal', 'Include the updated onboarding timeline and pricing tiers.', -2, 'High'],
    ['Follow up after demo', 'Ask about security questionnaire and next stakeholders.', 0, 'High'],
    ['Prepare quarterly review deck', 'Pull usage numbers and renewal options.', 3, 'Medium'],
    ['Collect signed contract', 'Legal approved last week; waiting on signature.', 1, 'High'],
    ['Update contact details', 'Their finance contact changed.', 6, 'Low'],
    ['Schedule onboarding call', 'Aim for the first week of next month.', 8, 'Medium'],
    ['Renewal outreach', 'Contract ends in 45 days.', 12, 'Medium'],
    ['Clean up duplicate leads', 'Several leads came in twice from the trade show.', -5, 'Low'],
    ['Share case study', 'They asked for a similar retail example.', 4, 'Low'],
    ['Confirm payment schedule', 'Check invoice terms with accounts.', 2, 'Medium'],
  ].map(([title, description, due, priority], i) => ({
    id: `t${i + 1}`,
    title,
    description,
    assigned: pick(REPS.slice(1)),
    customer: pick(customers).id,
    priority,
    due: dayOffset(due),
    done: i === 4 || i === 7 ? i === 7 : false,
    created: dayOffset(-between(1, 20)),
  }))

  const verbs = [
    ['call', 'Called {c} to discuss renewal terms'],
    ['email', 'Sent pricing proposal to {c}'],
    ['meeting', 'Product demo with {c}'],
    ['note', 'Logged feedback from {c} about onboarding'],
    ['deal', 'Moved a deal for {c} to the next stage'],
    ['email', 'Replied to {c} about invoice questions'],
    ['call', 'Intro call with {c}'],
  ]
  const activities = Array.from({ length: 28 }, (_, i) => {
    const [type, text] = pick(verbs)
    const cust = pick(customers)
    return {
      id: `a${i + 1}`,
      type,
      text: text.replace('{c}', cust.company),
      customer: cust.id,
      user: pick(REPS),
      created: stamp(-i * 0.6, between(0, 5)),
    }
  })

  const notes = [
    { id: 'n1', customer: 'c1', text: 'Prefers email over calls. Decision maker is the CEO.', user: 'u3', created: stamp(-6) },
    { id: 'n2', customer: 'c1', text: 'Asked for volume pricing above 50 seats.', user: 'u3', created: stamp(-2) },
  ]

  return { users, customers, leads, contacts, deals, tasks, activities, notes, resets: {} }
}

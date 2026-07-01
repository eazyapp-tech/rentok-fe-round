import type { Tenant } from './types'

// Simulates a real backend. Deliberately returns a large dataset (5,000 rows) so that
// "works fine in the demo" client-side shortcuts visibly break down here, the way they
// would in a real property-management dataset at RentOk's scale.

const FIRST_NAMES = ['Aman', 'Riya', 'Karan', 'Sneha', 'Vikram', 'Pooja', 'Rohan', 'Isha', 'Arjun', 'Neha']
const LAST_NAMES = ['Sharma', 'Verma', 'Gupta', 'Iyer', 'Reddy', 'Nair', 'Kapoor', 'Joshi', 'Malhotra', 'Chatterjee']
const STATUSES: Tenant['rentStatus'][] = ['paid', 'due', 'overdue']

function generateTenants(count: number): Tenant[] {
  const tenants: Tenant[] = []
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length]
    const last = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length]
    tenants.push({
      id: `tenant-${i}`,
      name: `${first} ${last}`,
      unit: `${100 + Math.floor(i / 4)}-${String.fromCharCode(65 + (i % 4))}`,
      rentStatus: STATUSES[i % STATUSES.length],
      notes: '',
    })
  }
  return tenants
}

const DB: Tenant[] = generateTenants(5000)

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('The operation was aborted.', 'AbortError'))
    })
  })
}

/** Returns the FULL dataset. In a real backend this would be paginated server-side. */
export async function fetchAllTenants(signal?: AbortSignal): Promise<Tenant[]> {
  await delay(400, signal)
  return DB
}

/**
 * Simulates server-side search with realistic, *variable* latency —
 * on purpose, so that firing a request per keystroke produces out-of-order
 * responses if the caller doesn't handle it.
 */
export async function searchTenants(query: string, signal?: AbortSignal): Promise<Tenant[]> {
  const latency = 150 + Math.random() * 500 // variable network latency
  await delay(latency, signal)
  const q = query.trim().toLowerCase()
  if (!q) return DB
  return DB.filter((t) => t.name.toLowerCase().includes(q) || t.unit.toLowerCase().includes(q))
}

/** Simulates a real delete call that sometimes fails (~25% of the time), like a real network. */
export async function deleteTenantRequest(id: string, signal?: AbortSignal): Promise<void> {
  await delay(300, signal)
  if (Math.random() < 0.25) {
    throw new Error('Failed to delete tenant (simulated network failure).')
  }
  const idx = DB.findIndex((t) => t.id === id)
  if (idx !== -1) DB.splice(idx, 1)
}

export async function updateTenantNotes(id: string, notes: string, signal?: AbortSignal): Promise<void> {
  await delay(250, signal)
  const tenant = DB.find((t) => t.id === id)
  if (tenant) tenant.notes = notes
}

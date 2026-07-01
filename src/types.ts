export type Tenant = {
  id: string
  name: string
  unit: string
  rentStatus: 'paid' | 'due' | 'overdue'
  notes: string
}

// NOTE: intentionally loose — a real API client shouldn't type its response as `any`.
export type ApiResult = any

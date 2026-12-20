import type { CakeItem, Category, InventoryItem, OrderRow } from '../types/catalog'

/** Chemin relatif après `/api`, ex. `/categories` */
export function apiUrl(path: string): string {
  const root = import.meta.env.VITE_API_BASE_URL as string | undefined
  if (root && root.length > 0) {
    return `${root.replace(/\/$/, '')}/api${path}`
  }
  return `/api${path}`
}

const withCredentials: RequestInit = { credentials: 'include' }

export class ApiError extends Error {
  status: number
  fields?: Record<string, string>

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  const text = await res.text()
  try {
    const payload = JSON.parse(text) as { error?: string; fields?: Record<string, string> }
    return new ApiError(payload.error || 'Requête refusée', res.status, payload.fields)
  } catch {
    return new ApiError(text || res.statusText || 'Requête refusée', res.status)
  }
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), {
    ...withCredentials,
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string>),
    },
  })
  if (!res.ok) throw await toApiError(res)
  if (res.status === 204) {
    return undefined as T
  }
  return res.json() as Promise<T>
}

interface ListOptions {
  orderBy?: Record<string, 'asc' | 'desc'>
}

export interface OrderLineInput {
  cakeId: string
  quantity: number
  note?: string
}

export interface OrderInput {
  customerName: string
  customerPhone: string
  deliveryDate?: string
  note?: string
  items: OrderLineInput[]
}

/** Accès données via API (Serverless sur Vercel, Express + MySQL en auto-hébergement). */
export const database = {
  categories: {
    list: (): Promise<Category[]> => fetchJson('/categories'),
  },

  cakes: {
    list: (): Promise<CakeItem[]> => fetchJson('/cakes'),
    get: async (id: string): Promise<CakeItem | null> => {
      const res = await fetch(apiUrl(`/cakes/${encodeURIComponent(id)}`), withCredentials)
      if (res.status === 404) return null
      if (!res.ok) throw await toApiError(res)
      return res.json() as Promise<CakeItem>
    },
    create: (data: Partial<CakeItem>): Promise<CakeItem> =>
      fetchJson('/cakes', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<CakeItem>): Promise<CakeItem> =>
      fetchJson(`/cakes/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    delete: async (id: string): Promise<void> => {
      const res = await fetch(apiUrl(`/cakes/${encodeURIComponent(id)}`), {
        ...withCredentials,
        method: 'DELETE',
      })
      if (!res.ok && res.status !== 204) {
        throw await toApiError(res)
      }
    },
  },

  orders: {
    list: (opts?: ListOptions): Promise<OrderRow[]> => {
      const q =
        opts?.orderBy?.createdAt === 'desc' ? '?orderBy=createdAt%3Adesc' : ''
      return fetchJson(`/orders${q}`)
    },
    create: (data: OrderInput): Promise<OrderRow> =>
      fetchJson('/orders', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<OrderRow>): Promise<OrderRow> =>
      fetchJson(`/orders/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
  },

  inventory_items: {
    list: (): Promise<InventoryItem[]> => fetchJson('/inventory_items'),
  },
}

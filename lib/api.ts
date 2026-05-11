export type User = {
  id?: string
  name?: string
  email?: string
  role?: string
  firm_name?: string
  firmName?: string
  ca_name?: string
  partner_name?: string
  [key: string]: unknown
}

export type Client = {
  id?: string | number
  client_id?: string | number
  name?: string
  client_name?: string
  business_name?: string
  email?: string
  phone?: string
  gstin?: string
  gst_number?: string
  industry?: string
  business_type?: string
  status?: string
  consent_status?: string
  consent_expires_at?: string
  consent_signed_at?: string
  latest_score?: number
  health_score?: number
  score?: number
  last_score?: number
  created_at?: string
  updated_at?: string
  last_updated?: string
  [key: string]: unknown
}

export type Report = {
  id?: string | number
  report_id?: string | number
  client_id?: string | number
  client_name?: string
  business_name?: string
  gstin?: string
  health_score?: number
  score?: number
  score_breakdown?: Record<string, number>
  issues?: string[]
  key_issues?: string[]
  advisory?: string
  advisory_summary?: string
  report_url?: string
  download_url?: string
  created_at?: string
  generated_at?: string
  status?: string
  [key: string]: unknown
}

export type DashboardStats = {
  total_clients?: number
  total_reports?: number
  average_score?: number
  avg_health_score?: number
  at_risk_clients?: number
  credits_remaining?: number
  credits_used?: number
  recent_reports?: Report[]
  [key: string]: unknown
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export function getToken() {
  if (typeof window === "undefined") return ""
  return localStorage.getItem("token") || ""
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem("user")
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function isPartnerSession() {
  return Boolean(getToken() && getStoredUser()?.role === "ca_partner")
}

export function clearSession(redirect = true) {
  if (typeof window === "undefined") return
  localStorage.removeItem("token")
  localStorage.removeItem("user")
  if (redirect) window.location.href = "/login"
}

function ensureApiBase() {
  if (!API_BASE) {
    throw new ApiError("NEXT_PUBLIC_API_BASE_URL is not configured.", 0)
  }
  const base = API_BASE.replace(/\/$/, "")
  return /^https?:\/\//i.test(base) ? base : `https://${base}`
}

function extractErrorMessage(body: unknown, fallback: string) {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>
    return String(record.detail || record.message || record.error || fallback)
  }
  return fallback
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers = new Headers(options.headers)

  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const response = await fetch(`${ensureApiBase()}${path}`, {
    ...options,
    headers,
  })

  const contentType = response.headers.get("content-type") || ""
  const body = contentType.includes("application/json") ? await response.json().catch(() => null) : await response.text().catch(() => "")

  if (response.status === 401 || response.status === 403) {
    clearSession(true)
    throw new ApiError("Your session expired. Please log in again.", response.status)
  }

  if (!response.ok) {
    throw new ApiError(extractErrorMessage(body, `Request failed with status ${response.status}`), response.status)
  }

  return body as T
}

function listFromResponse<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[]
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>
    if (Array.isArray(record[key])) return record[key] as T[]
    if (Array.isArray(record.data)) return record.data as T[]
    if (Array.isArray(record.results)) return record.results as T[]
  }
  return []
}

export function clientId(client: Client) {
  return String(client.id ?? client.client_id ?? "")
}

export function clientName(client: Client) {
  return String(client.name ?? client.client_name ?? client.business_name ?? "Unnamed client")
}

export function clientScore(client: Client) {
  const raw = client.latest_score ?? client.health_score ?? client.score ?? client.last_score
  return typeof raw === "number" ? raw : Number(raw || 0)
}

export function reportScore(report: Report) {
  const raw = report.health_score ?? report.score
  return typeof raw === "number" ? raw : Number(raw || 0)
}

export const apiClient = {
  async login(email: string, password: string) {
    const data = await fetch(`${ensureApiBase()}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).then(async response => {
      const body = await response.json().catch(() => null)
      if (!response.ok) {
        throw new ApiError(extractErrorMessage(body, "Login failed."), response.status)
      }
      return body as { access_token?: string; token?: string; user?: User }
    })

    const token = data.access_token || data.token
    if (!token || !data.user) {
      throw new ApiError("Login response did not include a token and user.", 0)
    }
    if (data.user.role !== "ca_partner") {
      clearSession(false)
      throw new ApiError("Unauthorized partner access", 403)
    }

    localStorage.setItem("token", token)
    localStorage.setItem("user", JSON.stringify(data.user))
    return data
  },

  async registerPartner(payload: {
    name: string
    firm_name: string
    profession: string
    email: string
    password: string
    phone?: string
    membership_no?: string
  }) {
    const endpoints = [
      process.env.NEXT_PUBLIC_REGISTER_ENDPOINT,
      "/api/auth/register",
      "/api/auth/signup",
      "/api/v1/auth/register",
      "/api/v1/partners/register",
    ].filter(Boolean) as string[]

    let notFoundCount = 0

    for (const endpoint of endpoints) {
      const response = await fetch(`${ensureApiBase()}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, role: "ca_partner" }),
      })

      const body = await response.json().catch(() => null)
      if (response.status === 404) {
        notFoundCount += 1
        continue
      }

      if (!response.ok) {
        throw new ApiError(extractErrorMessage(body, "Registration failed."), response.status)
      }

      const data = body as { access_token?: string; token?: string; user?: User; message?: string }

      if (data.user?.role && data.user.role !== "ca_partner") {
        clearSession(false)
        throw new ApiError("Unauthorized partner access", 403)
      }

      const token = data.access_token || data.token
      if (token && data.user) {
        localStorage.setItem("token", token)
        localStorage.setItem("user", JSON.stringify(data.user))
      }

      return data
    }

    if (notFoundCount === endpoints.length) {
      throw new ApiError("Registration API route was not found. Set NEXT_PUBLIC_REGISTER_ENDPOINT to the backend partner signup path.", 404)
    }

    throw new ApiError("Registration failed. Try again.", 0)
  },

  getDashboardStats() {
    return apiRequest<DashboardStats>("/api/v1/dashboard/stats")
  },

  async getReports() {
    const data = await apiRequest<unknown>("/api/v1/dashboard/reports")
    return listFromResponse<Report>(data, "reports")
  },

  async getClients() {
    const data = await apiRequest<unknown>("/api/v1/clients")
    return listFromResponse<Client>(data, "clients")
  },

  async getClientsWithLatestScores() {
    const clients = await this.getClients()
    const enriched = await Promise.all(clients.map(async client => {
      const id = clientId(client)
      if (!id || clientScore(client) > 0) return client

      try {
        const latest = await this.getLatestClientScore(id)
        const score = reportScore(latest)
        return { ...client, latest_score: score, latest_report: latest }
      } catch {
        return client
      }
    }))
    return enriched
  },

  createClient(payload: Record<string, unknown>) {
    return apiRequest<Client>("/api/v1/clients", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  getClient(id: string | number) {
    return apiRequest<Client>(`/api/v1/clients/${id}`)
  },

  updateClient(id: string | number, payload: Record<string, unknown>) {
    return apiRequest<Client>(`/api/v1/clients/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    })
  },

  uploadClientFiles(id: string | number, formData: FormData) {
    return apiRequest<Report>(`/api/v1/clients/${id}/upload`, {
      method: "POST",
      body: formData,
    })
  },

  async getClientScores(id: string | number) {
    const data = await apiRequest<unknown>(`/api/v1/clients/${id}/scores`)
    return listFromResponse<Report>(data, "scores")
  },

  getLatestClientScore(id: string | number) {
    return apiRequest<Report>(`/api/v1/clients/${id}/score/latest`)
  },

  async getClientUploads(id: string | number) {
    const data = await apiRequest<unknown>(`/api/v1/clients/${id}/uploads`)
    return listFromResponse<Record<string, unknown>>(data, "uploads")
  },
}



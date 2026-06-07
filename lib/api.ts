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
  gst_username?: string
  industry?: string
  business_type?: string
  status?: string
  consent_status?: string
  consent_requested_at?: string
  consent_expires_at?: string
  consent_signed_at?: string
  latest_score?: number
  health_score?: number
  score?: number
  total_score?: number
  last_score?: number
  turnover?: number
  client_size_band?: string
  created_at?: string
  updated_at?: string
  last_updated?: string
  [key: string]: unknown
}

export type ConsentRequest = {
  client: Client
  consent_url?: string
  whatsapp_url?: string
  whatsapp_message?: string
  email_queued?: boolean
}

export type GSTFetchResponse = {
  status?: string
  message?: string
  request_id?: string
  batch_id?: string
  gstin?: string
  period_from?: string
  period_to?: string
  periods?: string[]
  return_types?: string[]
  fetched_at?: string
  records_fetched?: number
  total_api_calls?: number
  successful_calls?: number
  failed_calls?: number
  estimated_cost?: number
  period_results?: Array<Record<string, unknown>>
  client?: Client
  [key: string]: unknown
}

export type GSTAuthResponse = {
  status?: string
  message?: string
  gstin?: string
  username?: string
  session_id?: string
}

export type Report = {
  id?: string | number
  report_id?: string | number
  client_id?: string | number
  client_name?: string
  business_name?: string
  gstin?: string
  report_number?: string
  report_type?: string
  report_variant?: string
  turnover_band?: string
  client_size_band?: string
  report_price?: number
  credits_required?: number
  credits_used?: number
  suggested_fee_min?: number
  suggested_fee_max?: number
  scoring_version?: string
  report_status?: string
  health_score?: number
  score?: number
  total_score?: number
  score_breakdown?: Record<string, number>
  score_components?: Record<string, number>
  issues?: string[]
  key_issues?: string[]
  advisory?: string
  advisory_summary?: string
  report_url?: string
  download_url?: string
  created_at?: string
  generated_at?: string
  unlocked_at?: string
  downloaded_at?: string
  shared_at?: string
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
const SESSION_COOKIE = "vertibis_partner_session"

function setSessionMarker() {
  if (typeof window === "undefined") return
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${SESSION_COOKIE}=1; Path=/; Max-Age=86400; SameSite=Lax${secure}`
}

function clearSessionMarker() {
  if (typeof window === "undefined") return
  document.cookie = `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`
}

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
  clearSessionMarker()
  if (redirect) window.location.href = "/login"
}

function getTokenSubject() {
  const token = getToken()
  const payload = token.split(".")[1]
  if (!payload) return ""

  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/")
    const decoded = JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")))
    return typeof decoded.sub === "string" ? decoded.sub : ""
  } catch {
    return ""
  }
}

function ensureApiBase() {
  if (!API_BASE) {
    throw new ApiError("NEXT_PUBLIC_API_BASE_URL is not configured.", 0)
  }
  const base = API_BASE.replace(/\/$/, "")
  return /^https?:\/\//i.test(base) ? base : `https://${base}`
}

function absoluteApiUrl(value: unknown) {
  const url = String(value || "")
  if (!url) return ""
  if (/^https?:\/\//i.test(url)) return url
  return url.startsWith("/") ? `${ensureApiBase()}${url}` : url
}

function normalizeReportLinks(report: Report): Report {
  return {
    ...report,
    report_url: absoluteApiUrl(report.report_url),
    download_url: absoluteApiUrl(report.download_url ?? report.report_url),
  }
}

function extractErrorMessage(body: unknown, fallback: string) {
  if (typeof body === "string") return body || fallback

  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>
    const detail = record.detail

    if (Array.isArray(detail)) {
      return detail.map(item => {
        if (!item || typeof item !== "object") return String(item)
        const issue = item as Record<string, unknown>
        const location = Array.isArray(issue.loc) ? issue.loc.join(".") : ""
        const message = String(issue.msg || issue.message || "Invalid value")
        return location ? `${location}: ${message}` : message
      }).join("; ")
    }

    if (detail && typeof detail === "object") {
      return JSON.stringify(detail)
    }

    const message = record.message || record.error || detail
    if (typeof message === "string") return message
    if (message) return JSON.stringify(message)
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
    throw new ApiError(extractErrorMessage(body, "Your session is not authorized for this action. Please log in again if this continues."), response.status)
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
    if (Array.isArray(record.items)) return record.items as T[]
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
  const raw = client.latest_score ?? client.health_score ?? client.score ?? client.total_score ?? client.last_score
  return typeof raw === "number" ? raw : Number(raw || 0)
}

export function reportScore(report: Report) {
  const raw = report.health_score ?? report.score ?? report.total_score
  return typeof raw === "number" ? raw : Number(raw || 0)
}

export function reportId(report: Report) {
  return String(report.id ?? report.report_id ?? "")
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
    setSessionMarker()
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
        setSessionMarker()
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
    return listFromResponse<Report>(data, "reports").map(normalizeReportLinks)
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
    const user = getStoredUser()
    const partnerId = user?.partner_id || user?.partnerId || getTokenSubject() || user?.id
    const legacyPayload = partnerId && !payload.partner_id ? { ...payload, partner_id: partnerId } : payload

    return apiRequest<Client>("/api/v1/clients", {
      method: "POST",
      body: JSON.stringify(legacyPayload),
    })
  },

  bulkCreateClients(clients: Record<string, unknown>[]) {
    return apiRequest<{ created?: Client[]; failed?: Record<string, unknown>[] }>("/api/v1/clients/bulk", {
      method: "POST",
      body: JSON.stringify({ clients }),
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

  async uploadClientFiles(id: string | number, formData: FormData) {
    const report = await apiRequest<Report>(`/api/v1/clients/${id}/upload`, {
      method: "POST",
      body: formData,
    })
    return normalizeReportLinks(report)
  },

  fetchClientGstData(id: string | number, payload: Record<string, unknown>) {
    return apiRequest<GSTFetchResponse>(`/api/v1/clients/${id}/gst/fetch`, {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  requestClientGstOtp(id: string | number, payload: Record<string, unknown>) {
    return apiRequest<GSTAuthResponse>(`/api/v1/clients/${id}/gst/request-otp`, {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  generateClientGstAuthToken(id: string | number, payload: Record<string, unknown>) {
    return apiRequest<GSTAuthResponse>(`/api/v1/clients/${id}/gst/auth-token`, {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  signClientConsent(id: string | number) {
    return apiRequest<Client>(`/api/v1/clients/${id}/consent/sign`, {
      method: "POST",
    })
  },

  requestClientConsent(id: string | number) {
    return apiRequest<ConsentRequest>(`/api/v1/clients/${id}/consent/request`, {
      method: "POST",
    })
  },

  unlockReportDownload(id: string | number, payload?: { client_size_band?: string }) {
    return apiRequest<{
      report_id?: string
      report_status?: string
      credits_remaining?: number
      credits_required?: number
      credits_used?: number
      client_size_band?: string
      suggested_fee_min?: number
      suggested_fee_max?: number
      download_url?: string
    }>(`/api/v1/reports/${id}/unlock-download`, {
      method: "POST",
      body: payload ? JSON.stringify(payload) : undefined,
    })
  },

  async acceptClientConsent(token: string) {
    const response = await fetch(`${ensureApiBase()}/api/v1/clients/consent/accept/${encodeURIComponent(token)}`, {
      method: "POST",
    })
    const body = await response.json().catch(() => null)
    if (!response.ok) {
      throw new ApiError(extractErrorMessage(body, "Unable to accept consent."), response.status)
    }
    return body as { message?: string; client_name?: string; expires_at?: string }
  },

  async downloadReport(url: string, filename = "vertibis-report.pdf") {
    const token = getToken()
    const response = await fetch(absoluteApiUrl(url), {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
    const contentType = response.headers.get("content-type") || ""
    if (!response.ok) {
      const body = contentType.includes("application/json") ? await response.json().catch(() => null) : await response.text().catch(() => "")
      throw new ApiError(extractErrorMessage(body, "Unable to download report."), response.status)
    }
    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = objectUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(objectUrl)
  },

  async getClientScores(id: string | number) {
    const data = await apiRequest<unknown>(`/api/v1/clients/${id}/scores`)
    return listFromResponse<Report>(data, "scores").map(normalizeReportLinks)
  },

  async getLatestClientScore(id: string | number) {
    const report = await apiRequest<Report>(`/api/v1/clients/${id}/score/latest`)
    return normalizeReportLinks(report)
  },

  async getClientUploads(id: string | number) {
    const data = await apiRequest<unknown>(`/api/v1/clients/${id}/uploads`)
    return listFromResponse<Record<string, unknown>>(data, "uploads")
  },
}



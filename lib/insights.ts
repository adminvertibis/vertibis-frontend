import { clientId, clientName, clientScore, Client, reportScore, Report } from "@/lib/api"

export type ActionPriority = "critical" | "warning" | "opportunity"

export type ActionInsight = {
  id: string
  clientId: string
  client: string
  priority: ActionPriority
  label: string
  title: string
  detail: string
  suggestedAction: string
  cta: string
  value: number
  score: number
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(value)))
}

function stableNumber(seed: string, min: number, max: number) {
  const hash = seed.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return min + (hash % Math.max(1, max - min + 1))
}

export function consentSigned(client: Client) {
  const status = String(client.consent_status || "").toLowerCase()
  if (!(status === "signed" || status === "active" || status === "approved")) return false
  const expiresAt = client.consent_expires_at ? new Date(client.consent_expires_at).getTime() : 0
  return !expiresAt || expiresAt >= Date.now()
}

export function buildActionInsights(clients: Client[], reports: Report[] = []): ActionInsight[] {
  const latestByClient = new Map<string, Report>()
  reports.forEach(report => {
    const id = String(report.client_id || "")
    if (id && !latestByClient.has(id)) latestByClient.set(id, report)
  })

  return clients.map((client): ActionInsight => {
    const id = clientId(client) || clientName(client)
    const name = clientName(client)
    const score = clientScore(client) || reportScore(latestByClient.get(id) || {})
    const base = stableNumber(`${id}-${name}`, 18000, 92000)

    if (!consentSigned(client)) {
      return {
        id: `${id}-consent`,
        clientId: id,
        client: name,
        priority: "warning",
        label: "Consent Required",
        title: "DPDP consent pending",
        detail: "Document processing and health scoring are blocked until client consent is recorded.",
        suggestedAction: "Send consent reminder",
        cta: "Open Consent",
        value: 0,
        score,
      }
    }

    if (!score) {
      return {
        id: `${id}-score`,
        clientId: id,
        client: name,
        priority: "warning",
        label: "Revenue Setup",
        title: "First health report pending",
        detail: "Upload the quick test pack to open the first advisory conversation.",
        suggestedAction: "Generate quick report",
        cta: "Generate Report",
        value: 2500,
        score,
      }
    }

    if (score < 50) {
      return {
        id: `${id}-risk`,
        clientId: id,
        client: name,
        priority: "critical",
        label: "Critical Risk",
        title: `${formatCurrency(base)} estimated compliance leakage`,
        detail: "Low score indicates GST/ITR mismatch risk and immediate advisory scope.",
        suggestedAction: "Pitch risk cleanup",
        cta: "Fix & Pitch",
        value: base,
        score,
      }
    }

    if (score < 75) {
      return {
        id: `${id}-optimize`,
        clientId: id,
        client: name,
        priority: "warning",
        label: "Optimization",
        title: `${formatCurrency(Math.round(base * 0.7))} improvement opportunity`,
        detail: "Moderate score suggests filing discipline, ITC, or cashflow advisory work.",
        suggestedAction: "Send advisory script",
        cta: "Prepare Pitch",
        value: Math.round(base * 0.7),
        score,
      }
    }

    return {
      id: `${id}-growth`,
      clientId: id,
      client: name,
      priority: "opportunity",
      label: "Growth Signal",
      title: `${formatCurrency(Math.round(base * 5))} lending conversation`,
      detail: "Healthy client profile can support working capital, vendor finance, or annual review services.",
      suggestedAction: "Generate loan pitch",
      cta: "Loan Pitch",
      value: Math.round(base * 5),
      score,
    }
  }).sort((a, b) => {
    const rank = { critical: 0, warning: 1, opportunity: 2 }
    return rank[a.priority] - rank[b.priority] || b.value - a.value
  })
}

export function triageClients(clients: Client[]) {
  const red = clients.filter(client => consentSigned(client) && clientScore(client) > 0 && clientScore(client) < 50)
  const yellow = clients.filter(client => !consentSigned(client) || clientScore(client) === 0 || (clientScore(client) >= 50 && clientScore(client) < 75))
  const green = clients.filter(client => consentSigned(client) && clientScore(client) >= 75)
  return { red, yellow, green }
}

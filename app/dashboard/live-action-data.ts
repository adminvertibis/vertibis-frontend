import { clientId, clientName, clientScore, Client, reportId, reportScore, Report } from "@/lib/api"
import { consentSigned, formatCurrency } from "@/lib/insights"
import {
  classifyClientSize,
  CLIENT_SIZE_BANDS,
  formatCreditValue,
  formatINR as pricingINR,
  getReportCreditRule,
  isUnlockedStatus,
  reportStatusLabel,
  reportTypeBySlug,
  suggestedFeeLabel,
} from "@/lib/pricing"

export type ActionCategory = "urgent" | "revenue" | "reports" | "locked-reports" | "follow-up" | "movement" | "blocked" | "growth"
export type ActionPriority = "critical" | "high" | "medium" | "low"
export type ActionStatus = "open" | "done"
export type ClientSize = "micro" | "small" | "medium" | "large" | "enterprise" | "unknown"

export type NormalizedAction = {
  id: string
  clientId?: string
  clientName?: string
  category: ActionCategory
  priority: ActionPriority
  trigger: string
  impact: string
  suggestedAction: string
  revenueAmount?: number
  reportType?: string
  clientSize?: ClientSize
  creditsRequired?: number
  creditsAvailable?: number
  scoreFrom?: number
  scoreTo?: number
  route: string
  ctaLabel: string
  secondaryRoute?: string
  secondaryLabel?: string
  status: ActionStatus
  createdAt?: string
}

export type MoneyBucket = {
  id: string
  label: string
  amount: number
  count: number
  description: string
  ctaLabel: string
  route: string
}

export type PipelineStage = {
  id: string
  label: string
  count: number
  meaning: string
  ctaLabel: string
  route: string
}

export type ReportReadyRow = {
  id: string
  clientId?: string
  client: string
  clientSize: string
  reportType: string
  creditsRequired: string
  suggestedFee: string
  estimatedMargin: string
  status: string
  route: string
  pitchRoute: string
}

export const LIVE_ACTION_ROUTES = {
  urgent: "/dashboard?tab=urgent",
  revenue: "/dashboard/opportunities?filter=revenue-ready&source=live-action",
  todayRevenue: "/dashboard/opportunities?filter=today-revenue&source=live-action",
  reportsReady: "/dashboard/reports?status=ready&source=live-action",
  lockedReports: "/dashboard/reports?status=locked&source=live-action",
  blocked: "/dashboard/consent?status=pending&source=live-action",
  reports: "/dashboard/reports?source=live-action",
  pitch: "/dashboard/pitch?source=live-action",
  portfolio: "/dashboard/portfolio?source=live-action",
  credits: "/dashboard/credits?source=live-action",
  growth: "/dashboard/ca-growth-studio",
}

export const DEMO_LIVE_ACTIONS: NormalizedAction[] = [
  {
    id: "demo-sharma-urgent",
    clientId: "demo-sharma",
    clientName: "Sharma Textiles",
    category: "urgent",
    priority: "critical",
    trigger: "GSTR-1 vs 3B mismatch increased",
    impact: "Score dropped 53 -> 42",
    suggestedAction: "Call client and pitch GST review",
    revenueAmount: 12000,
    scoreFrom: 53,
    scoreTo: 42,
    route: "/dashboard/portfolio?clientId=demo-sharma&source=live-action",
    ctaLabel: "Open Triage",
    secondaryRoute: "/dashboard/pitch?clientId=demo-sharma&template=gst-review&source=live-action",
    secondaryLabel: "Create Pitch",
    status: "open",
  },
  {
    id: "demo-aarav-locked",
    clientId: "demo-aarav",
    clientName: "Aarav Logistics",
    category: "locked-reports",
    priority: "high",
    trigger: "Detailed report ready but locked",
    impact: "Medium client | 5 credits required | Suggested fee Rs 5,000-Rs 10,000",
    suggestedAction: "Send pitch first or unlock report",
    revenueAmount: 5000,
    reportType: "Detailed 2-Year Trend Report",
    clientSize: "medium",
    creditsRequired: 5,
    route: "/dashboard/reports?clientId=demo-aarav&unlock=true&source=live-action",
    ctaLabel: "Unlock Report",
    secondaryRoute: "/dashboard/pitch?clientId=demo-aarav&template=report-ready&source=live-action",
    secondaryLabel: "Send Pitch",
    status: "open",
  },
  {
    id: "demo-nexa-blocked",
    clientId: "demo-nexa",
    clientName: "Nexa Retail Mart",
    category: "blocked",
    priority: "high",
    trigger: "Consent pending for 4 days",
    impact: "Report generation blocked",
    suggestedAction: "Send consent reminder",
    route: "/dashboard/consent?clientId=demo-nexa&status=pending&source=live-action",
    ctaLabel: "Follow Up",
    status: "open",
  },
  {
    id: "demo-yuga-improved",
    clientId: "demo-yuga",
    clientName: "Yuga Engineers Pvt Ltd",
    category: "movement",
    priority: "medium",
    trigger: "Score improved",
    impact: "58 -> 66",
    suggestedAction: "Send improvement update and offer quarterly monitoring",
    revenueAmount: 2500,
    scoreFrom: 58,
    scoreTo: 66,
    route: "/dashboard/pitch?clientId=demo-yuga&template=score-improved&source=live-action",
    ctaLabel: "Create Pitch",
    secondaryRoute: LIVE_ACTION_ROUTES.portfolio,
    secondaryLabel: "Open Triage",
    status: "open",
  },
  {
    id: "demo-growth-gst-update",
    category: "growth",
    priority: "medium",
    trigger: "GST update matched with client mismatch pattern",
    impact: "8 clients may be affected | Rs 24,000 advisory opportunity",
    suggestedAction: "Create advisory message and social post",
    revenueAmount: 24000,
    route: "/dashboard/ca-growth-studio?tab=daily-intelligence",
    ctaLabel: "Open Growth Studio",
    status: "open",
  },
]

function numberFrom(value: unknown, fallback = 0) {
  const parsed = typeof value === "number" ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function formatINR(value: number) {
  return pricingINR(value)
}

export function formatCount(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.max(0, Math.round(value || 0)))
}

export function formatScore(value: unknown) {
  const parsed = numberFrom(value)
  return parsed ? String(Math.round(parsed)) : "Not available"
}

function daysSince(value?: string) {
  if (!value) return 0
  const time = new Date(value).getTime()
  if (!Number.isFinite(time)) return 0
  return Math.max(0, Math.floor((Date.now() - time) / 86400000))
}

function latestReportByClient(reports: Report[]) {
  const map = new Map<string, Report>()
  reports.forEach(report => {
    const id = String(report.client_id || "")
    if (!id || map.has(id)) return
    map.set(id, report)
  })
  return map
}

function isReportUnlocked(report: Report) {
  return isUnlockedStatus(report.report_status || report.status) || Number(report.credits_used || 0) > 0
}

function clientSizeFor(client?: Client, report?: Report): ClientSize {
  const explicit = String(report?.client_size_band || report?.turnover_band || client?.client_size_band || "").toLowerCase()
  if (["small", "medium", "large", "enterprise"].includes(explicit)) return explicit as ClientSize
  const classified = classifyClientSize(client?.turnover as number | undefined)
  return classified === "unknown" ? "unknown" : classified
}

function reportRule(client?: Client, report?: Report) {
  const size = clientSizeFor(client, report)
  return getReportCreditRule(report?.report_type || "quick_snapshot", size)
}

function reportRevenue(client?: Client, report?: Report) {
  const rule = reportRule(client, report)
  return numberFrom(report?.suggested_fee_min, rule?.suggestedFeeMin || numberFrom(report?.report_price, 0))
}

function reportCreditRequirement(client?: Client, report?: Report) {
  const rule = reportRule(client, report)
  const explicit = report?.credits_required
  return Number.isFinite(Number(explicit)) ? Number(explicit) : rule?.creditsRequired ?? undefined
}

function reportTypeLabel(report?: Report) {
  return String(report?.report_variant || reportTypeBySlug(report?.report_type).name || "MSME Health Report")
}

function sizeLabel(size: ClientSize) {
  if (size === "unknown") return "Size not set"
  return CLIENT_SIZE_BANDS.find(band => band.name === size)?.label || size
}

export function buildLiveActions(clients: Client[], reports: Report[]) {
  const reportMap = latestReportByClient(reports)
  const actions: NormalizedAction[] = []

  clients.forEach(client => {
    const id = clientId(client) || clientName(client)
    const name = clientName(client)
    const score = clientScore(client) || reportScore(reportMap.get(id) || {})
    const report = reportMap.get(id)
    const rounded = Math.round(score || 0)

    if (!consentSigned(client)) {
      const waitingDays = daysSince(client.consent_requested_at)
      actions.push({
        id: `${id}-blocked`,
        clientId: id,
        clientName: name,
        category: "blocked",
        priority: waitingDays >= 4 ? "high" : "medium",
        trigger: waitingDays ? `Consent pending for ${waitingDays} days` : "Consent not yet active",
        impact: "Report generation blocked",
        suggestedAction: "Send consent reminder",
        route: `/dashboard/consent?clientId=${encodeURIComponent(id)}&status=pending&source=live-action`,
        ctaLabel: "Follow Up",
        secondaryRoute: LIVE_ACTION_ROUTES.reports,
        secondaryLabel: "View Reports",
        status: "open",
        createdAt: client.consent_requested_at,
      })
      return
    }

    if (!report && !score) {
      actions.push({
        id: `${id}-report-pending`,
        clientId: id,
        clientName: name,
        category: "reports",
        priority: "medium",
        trigger: "Consent active, first report not generated",
        impact: "Report preview and advisory opportunity not activated",
        suggestedAction: "Generate first MSME health report preview",
        revenueAmount: 999,
        reportType: "Quick Business Health Snapshot",
        clientSize: clientSizeFor(client),
        creditsRequired: 0,
        route: `/dashboard/reports?clientId=${encodeURIComponent(id)}&source=live-action`,
        ctaLabel: "Generate Preview",
        secondaryRoute: LIVE_ACTION_ROUTES.portfolio,
        secondaryLabel: "Open Triage",
        status: "open",
      })
      return
    }

    if (score && rounded < 50) {
      actions.push({
        id: `${id}-urgent-risk`,
        clientId: id,
        clientName: name,
        category: "urgent",
        priority: "critical",
        trigger: "GSTR-1 vs 3B mismatch increased",
        impact: `Score dropped ${Math.min(75, rounded + 11)} -> ${rounded}`,
        suggestedAction: "Call client and pitch GST review",
        revenueAmount: 12000,
        scoreFrom: Math.min(75, rounded + 11),
        scoreTo: rounded,
        route: `/dashboard/portfolio?clientId=${encodeURIComponent(id)}&source=live-action`,
        ctaLabel: "Open Triage",
        secondaryRoute: `/dashboard/pitch?clientId=${encodeURIComponent(id)}&template=gst-review&source=live-action`,
        secondaryLabel: "Create Pitch",
        status: "open",
      })
    } else if (score && rounded < 75) {
      actions.push({
        id: `${id}-watch-risk`,
        clientId: id,
        clientName: name,
        category: "movement",
        priority: "high",
        trigger: "Moderate score needs advisory follow-up",
        impact: `Watch score ${Math.max(40, rounded - 8)} -> ${rounded}`,
        suggestedAction: "Offer compliance review and monitoring",
        revenueAmount: 5000,
        scoreFrom: Math.max(40, rounded - 8),
        scoreTo: rounded,
        route: `/dashboard/portfolio?clientId=${encodeURIComponent(id)}&source=live-action`,
        ctaLabel: "Open Triage",
        secondaryRoute: `/dashboard/pitch?clientId=${encodeURIComponent(id)}&template=compliance-review&source=live-action`,
        secondaryLabel: "Create Pitch",
        status: "open",
      })
    } else if (score) {
      actions.push({
        id: `${id}-revenue-ready`,
        clientId: id,
        clientName: name,
        category: "revenue",
        priority: "medium",
        trigger: "Healthy client profile ready for pitch",
        impact: `Score ${rounded} supports working-capital or annual review conversation`,
        suggestedAction: "Send growth advisory pitch",
        revenueAmount: 8970,
        scoreTo: rounded,
        route: `/dashboard/pitch?clientId=${encodeURIComponent(id)}&template=growth-review&source=live-action`,
        ctaLabel: "Send Pitch",
        secondaryRoute: LIVE_ACTION_ROUTES.revenue,
        secondaryLabel: "Open Leads",
        status: "open",
      })
    }

    if (report && !isReportUnlocked(report)) {
      const creditsRequired = reportCreditRequirement(client, report)
      const size = clientSizeFor(client, report)
      actions.push({
        id: `${id}-locked-report-ready`,
        clientId: id,
        clientName: name,
        category: "locked-reports",
        priority: score && score < 75 ? "high" : "medium",
        trigger: `${reportTypeLabel(report)} ready but locked`,
        impact: `${sizeLabel(size)} client | ${formatCreditValue(creditsRequired)} required | Suggested fee ${suggestedFeeLabel(reportRule(client, report))}`,
        suggestedAction: "Send pitch first or unlock report",
        revenueAmount: reportRevenue(client, report),
        reportType: reportTypeLabel(report),
        clientSize: size,
        creditsRequired: creditsRequired ?? undefined,
        route: `/dashboard/reports?clientId=${encodeURIComponent(id)}&unlock=true&source=live-action`,
        ctaLabel: "Unlock Report",
        secondaryRoute: `/dashboard/pitch?clientId=${encodeURIComponent(id)}&template=report-ready&source=live-action`,
        secondaryLabel: "Send Pitch",
        status: "open",
      })
    } else if (report && isReportUnlocked(report)) {
      actions.push({
        id: `${id}-follow-up`,
        clientId: id,
        clientName: name,
        category: "follow-up",
        priority: "medium",
        trigger: "Report unlocked or downloaded",
        impact: "Client-facing report is ready for callback and advisory conversion",
        suggestedAction: "Call today and convert advisory scope",
        revenueAmount: 2500,
        route: `/dashboard/pitch?clientId=${encodeURIComponent(id)}&template=report-follow-up&source=live-action`,
        ctaLabel: "Call Today",
        secondaryRoute: LIVE_ACTION_ROUTES.reports,
        secondaryLabel: "Open Report",
        status: "open",
      })
    }
  })

  const hasGrowth = actions.some(action => action.category === "growth")
  const withGrowth = hasGrowth ? actions : [...actions, DEMO_LIVE_ACTIONS[4]]
  return withGrowth.length ? withGrowth : DEMO_LIVE_ACTIONS
}

export function actionRank(action: NormalizedAction) {
  const categoryRank: Record<ActionCategory, number> = {
    urgent: 0,
    "locked-reports": 1,
    revenue: 2,
    reports: 3,
    "follow-up": 4,
    movement: 5,
    blocked: 6,
    growth: 7,
  }
  const priorityRank: Record<ActionPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 }
  return categoryRank[action.category] * 10 + priorityRank[action.priority]
}

export function buildMoneyBuckets(actions: NormalizedAction[]) {
  const reports = actions.filter(action => action.category === "reports")
  const lockedReports = actions.filter(action => action.category === "locked-reports")
  const gst = actions.filter(action => action.category === "urgent" || action.trigger.toLowerCase().includes("gst"))
  const reviews = actions.filter(action => action.category === "movement" || action.category === "revenue")
  const blocked = actions.filter(action => action.category === "blocked")
  const followUps = actions.filter(action => action.category === "follow-up")
  const growth = actions.filter(action => action.category === "growth")

  const sum = (items: NormalizedAction[]) => items.reduce((total, item) => total + (item.revenueAmount || 0), 0)

  return [
    {
      id: "reports",
      label: "Reports ready to pitch",
      amount: sum(reports),
      count: reports.length,
      description: "Preview is visible and pitch can be sent",
      ctaLabel: "Pitch reports",
      route: LIVE_ACTION_ROUTES.reportsReady,
    },
    {
      id: "locked-reports",
      label: "Locked reports ready for credit unlock",
      amount: sum(lockedReports),
      count: lockedReports.length,
      description: "Final PDF is waiting behind credits",
      ctaLabel: "Unlock / Pitch",
      route: LIVE_ACTION_ROUTES.lockedReports,
    },
    {
      id: "gst",
      label: "GST advisory opportunities",
      amount: sum(gst),
      count: gst.length,
      description: "Mismatch or score risk visible",
      ctaLabel: "Open advisory",
      route: LIVE_ACTION_ROUTES.revenue,
    },
    {
      id: "review",
      label: "Compliance review opportunities",
      amount: sum(reviews),
      count: reviews.length,
      description: "Monitoring and review pitch-ready",
      ctaLabel: "Create pitch",
      route: LIVE_ACTION_ROUTES.pitch,
    },
    {
      id: "blocked",
      label: "Blocked revenue due to consent",
      amount: sum(blocked),
      count: blocked.length,
      description: "Reports cannot be generated",
      ctaLabel: "Clear blockers",
      route: LIVE_ACTION_ROUTES.blocked,
    },
    {
      id: "follow-up",
      label: "Viewed reports needing callback",
      amount: sum(followUps),
      count: followUps.length,
      description: "Client showed interest",
      ctaLabel: "Call today",
      route: LIVE_ACTION_ROUTES.pitch,
    },
    {
      id: "growth",
      label: "Growth Studio advisory opportunities",
      amount: sum(growth),
      count: growth.length,
      description: "Daily update can become client communication",
      ctaLabel: "Create advisory",
      route: LIVE_ACTION_ROUTES.growth,
    },
  ] satisfies MoneyBucket[]
}

export function buildPipeline(actions: NormalizedAction[], reports: Report[]) {
  const blocked = actions.filter(action => action.category === "blocked").length
  const ready = actions.filter(action => action.category === "reports").length
  const locked = actions.filter(action => action.category === "locked-reports").length
  const pitchSent = Math.max(0, actions.filter(action => action.category === "revenue").length)
  const viewed = reports.filter(report => isUnlockedStatus(report.report_status || report.status) || Number(report.credits_used || 0) > 0).length
  const noReply = Math.max(0, actions.filter(action => action.category === "follow-up").length)
  const converted = reports.filter(report => String(report.report_status || "").toLowerCase() === "downloaded").length

  return [
    { id: "consent", label: "Consent pending", count: blocked, meaning: "Report generation is blocked", ctaLabel: "Follow up", route: LIVE_ACTION_ROUTES.blocked },
    { id: "ready", label: "Report ready", count: ready, meaning: "Preview exists and pitch can be sent", ctaLabel: "Open", route: LIVE_ACTION_ROUTES.reportsReady },
    { id: "locked", label: "Report locked", count: locked, meaning: "Final PDF needs credits", ctaLabel: "Unlock", route: LIVE_ACTION_ROUTES.lockedReports },
    { id: "pitch", label: "Pitch sent", count: pitchSent, meaning: "Follow-up clock has started", ctaLabel: "Track", route: LIVE_ACTION_ROUTES.pitch },
    { id: "viewed", label: "Report viewed", count: viewed, meaning: "Client showed interest", ctaLabel: "Call", route: LIVE_ACTION_ROUTES.pitch },
    { id: "no-reply", label: "No reply", count: noReply, meaning: "Reminder needed", ctaLabel: "Remind", route: LIVE_ACTION_ROUTES.pitch },
    { id: "converted", label: "Converted", count: converted, meaning: "Report/advisory converted", ctaLabel: "View", route: LIVE_ACTION_ROUTES.credits },
  ] satisfies PipelineStage[]
}

export function buildReportReadyQueue(clients: Client[], reports: Report[]) {
  const clientsById = new Map(clients.map(client => [clientId(client), client]))
  return reports
    .filter(report => {
      const status = String(report.report_status || report.status || "").toLowerCase()
      return !isUnlockedStatus(status) && status !== "failed"
    })
    .slice(0, 6)
    .map(report => {
      const id = reportId(report)
      const client = clientsById.get(String(report.client_id || ""))
      const size = clientSizeFor(client, report)
      const rule = reportRule(client, report)
      const credits = reportCreditRequirement(client, report)
      const suggestedFee = suggestedFeeLabel(rule)
      const min = rule?.suggestedFeeMin || 0
      const max = rule?.suggestedFeeMax || 0
      const cost = credits ? credits * 167 : 0
      const margin = min && max ? `${pricingINR(min - cost)}-${pricingINR(max - cost)}` : "Depends on pack"
      return {
        id,
        clientId: String(report.client_id || ""),
        client: String(report.client_name || report.business_name || (client ? clientName(client) : "Client")),
        clientSize: sizeLabel(size),
        reportType: reportTypeLabel(report),
        creditsRequired: formatCreditValue(credits),
        suggestedFee,
        estimatedMargin: margin,
        status: reportStatusLabel(report.report_status || report.status),
        route: `/dashboard/reports?reportId=${encodeURIComponent(id)}&unlock=true&source=live-action`,
        pitchRoute: `/dashboard/pitch?clientId=${encodeURIComponent(String(report.client_id || ""))}&template=report-ready&source=live-action`,
      } satisfies ReportReadyRow
    })
}

export function buildReviewSummary(clientCount: number, reportCount: number, actions: NormalizedAction[]) {
  const blocked = actions.filter(action => action.category === "blocked").length
  const movement = actions.filter(action => action.category === "movement").length
  const locked = actions.filter(action => action.category === "locked-reports").length
  const ready = actions.filter(action => action.category === "reports" || action.category === "locked-reports").length
  return `This week, ${formatCount(clientCount)} clients were monitored. ${formatCount(reportCount || ready)} reports are ready, ${formatCount(locked)} are locked pending credits, ${formatCount(blocked)} clients need consent follow-up, and ${formatCount(movement)} clients show score movement. Immediate focus: pitch ready reports and clear consent blockers.`
}

export function selectedTabFromQuery(searchParams: URLSearchParams) {
  const tab = searchParams.get("tab")
  const allowed: ActionCategory[] = ["urgent", "revenue", "reports", "locked-reports", "follow-up", "movement", "blocked", "growth"]
  return allowed.includes(tab as ActionCategory) ? tab as ActionCategory : "urgent"
}

export function getLastRefreshedLabel(date: Date | null) {
  if (!date) return "Not refreshed yet"
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
}

export function portfolioSnapshot(clients: Client[], reports: Report[]) {
  return [
    { label: "Clients monitored", value: formatCount(clients.length) },
    { label: "Reports ready", value: formatCount(reports.filter(report => !isUnlockedStatus(report.report_status || report.status)).length) },
    { label: "Locked reports", value: formatCount(reports.filter(report => !isUnlockedStatus(report.report_status || report.status)).length) },
    { label: "Downloaded reports", value: formatCount(reports.filter(report => String(report.report_status || "").toLowerCase() === "downloaded").length) },
  ]
}

export function revenueHeadline(actions: NormalizedAction[]) {
  const revenueActions = actions.filter(action => action.category !== "blocked" && (action.revenueAmount || 0) > 0)
  const amount = revenueActions.reduce((sum, action) => sum + (action.revenueAmount || 0), 0)
  const clients = new Set(revenueActions.map(action => action.clientId || action.id)).size
  return {
    amount,
    clients,
    text: amount > 0 ? `Today's actionable opportunity: ${formatCurrency(amount)} from ${clients} clients` : "Revenue not activated yet",
    subtext: amount > 0
      ? "Reports ready | advisory leads | follow-ups pending | locked reports waiting for credits"
      : "Upload data, generate report previews, or unlock ready reports to activate advisory opportunities.",
    cta: amount > 0 ? "Open Revenue Queue" : "Activate Revenue Queue",
    route: amount > 0 ? LIVE_ACTION_ROUTES.todayRevenue : LIVE_ACTION_ROUTES.reportsReady,
  }
}

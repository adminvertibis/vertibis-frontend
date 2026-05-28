export type ClientSizeName = "small" | "medium" | "large" | "enterprise" | "unknown"
export type ReportCategory = "quick" | "annual" | "detailed" | "premium" | "loan-readiness"
export type CreditTransactionType =
  | "credit_purchase"
  | "credit_included_in_plan"
  | "report_unlock"
  | "admin_adjustment"
  | "refund"
  | "expiry"

export type DashboardPackage = {
  id: string
  name: string
  slug: string
  description?: string
  monthlyPrice?: number
  annualPrice?: number
  clientLimit?: number | null
  includedCredits?: number
  isFounderPlan?: boolean
  isRecommended?: boolean
  badgeText?: string
  features: {
    liveActionCenter: boolean
    caMoneyRadar: boolean
    dailyIntelligence: boolean
    caGrowthStudio: boolean
    brandBuilder: boolean
    contentCalendar: boolean
    leadMagnets: boolean
    reportPreview: boolean
    apiSync: boolean
    prioritySupport: boolean
  }
  isActive: boolean
  displayOrder: number
  createdAt?: string
  updatedAt?: string
}

export type ClientSizeBand = {
  id: string
  name: ClientSizeName
  label: string
  minTurnover?: number | null
  maxTurnover?: number | null
  description?: string
  isActive: boolean
  displayOrder: number
}

export type ReportTypeConfig = {
  id: string
  name: string
  slug: string
  description?: string
  category: ReportCategory
  isClientFacing: boolean
  isDownloadable: boolean
  previewAllowed: boolean
  isActive: boolean
  displayOrder: number
}

export type ReportCreditRule = {
  id: string
  reportTypeId: string
  clientSizeBandId: string
  creditsRequired: number | null
  suggestedFeeMin?: number
  suggestedFeeMax?: number
  isActive: boolean
}

export type CreditPack = {
  id: string
  name: string
  credits: number
  bonusCredits?: number
  price: number
  effectiveCostPerCredit?: number
  validityDays?: number | null
  isRecommended?: boolean
  badgeText?: string
  isActive: boolean
  displayOrder: number
}

export type PartnerSubscription = {
  id: string
  partnerId: string
  packageId: string
  status: "trial" | "active" | "expired" | "cancelled" | "suspended"
  clientLimit: number
  currentClientCount: number
  creditsBalance: number
  startedAt: string
  expiresAt?: string
  renewedAt?: string
}

export type CreditTransaction = {
  id: string
  partnerId: string
  type: CreditTransactionType
  credits: number
  balanceAfter: number
  relatedReportId?: string
  relatedClientId?: string
  remarks?: string
  createdBy?: string
  createdAt: string
}

export type ReportUnlock = {
  id: string
  partnerId: string
  clientId: string
  reportId: string
  reportTypeId: string
  clientSizeBandId: string
  creditsConsumed: number
  unlockedAt: string
  downloadedAt?: string
  sharedAt?: string
  status: "unlocked" | "downloaded" | "shared"
}

const fullFeatures: DashboardPackage["features"] = {
  liveActionCenter: true,
  caMoneyRadar: true,
  dailyIntelligence: true,
  caGrowthStudio: true,
  brandBuilder: true,
  contentCalendar: true,
  leadMagnets: true,
  reportPreview: true,
  apiSync: false,
  prioritySupport: false,
}

export const DASHBOARD_PACKAGES: DashboardPackage[] = [
  {
    id: "pkg-starter",
    name: "Starter",
    slug: "starter",
    description: "For small CA practices starting monitored client intelligence.",
    monthlyPrice: 999,
    annualPrice: 9999,
    clientLimit: 25,
    includedCredits: 0,
    features: { ...fullFeatures, apiSync: false, prioritySupport: false },
    isActive: true,
    displayOrder: 10,
  },
  {
    id: "pkg-growth",
    name: "Growth",
    slug: "growth",
    description: "For practices running recurring advisory across a larger base.",
    monthlyPrice: 2999,
    annualPrice: 29999,
    clientLimit: 100,
    includedCredits: 0,
    isRecommended: true,
    badgeText: "Recommended",
    features: { ...fullFeatures },
    isActive: true,
    displayOrder: 20,
  },
  {
    id: "pkg-scale",
    name: "Scale",
    slug: "scale",
    description: "For teams monitoring multiple client cohorts.",
    monthlyPrice: 6999,
    annualPrice: 69999,
    clientLimit: 250,
    includedCredits: 0,
    features: { ...fullFeatures, apiSync: true },
    isActive: true,
    displayOrder: 30,
  },
  {
    id: "pkg-firm",
    name: "Firm",
    slug: "firm",
    description: "For established firms with portfolio-wide monitoring.",
    monthlyPrice: 11999,
    annualPrice: 119999,
    clientLimit: 500,
    includedCredits: 0,
    features: { ...fullFeatures, apiSync: true, prioritySupport: true },
    isActive: true,
    displayOrder: 40,
  },
  {
    id: "pkg-network",
    name: "Network",
    slug: "network",
    description: "Custom plan for regional networks and enterprise partner programs.",
    clientLimit: null,
    includedCredits: 0,
    features: { ...fullFeatures, apiSync: true, prioritySupport: true },
    isActive: true,
    displayOrder: 50,
  },
  {
    id: "pkg-founder-lite",
    name: "Founding Partner Lite",
    slug: "founding-lite",
    description: "Founder access for early partners building the habit with 25 clients.",
    annualPrice: 5999,
    clientLimit: 25,
    includedCredits: 20,
    isFounderPlan: true,
    badgeText: "Founder",
    features: { ...fullFeatures, apiSync: false, prioritySupport: false },
    isActive: true,
    displayOrder: 60,
  },
  {
    id: "pkg-founder-pro",
    name: "Founding Partner Pro",
    slug: "founding-pro",
    description: "Founder access with badge and future pricing lock-in.",
    annualPrice: 11999,
    clientLimit: 100,
    includedCredits: 60,
    isFounderPlan: true,
    isRecommended: true,
    badgeText: "Founder Pro",
    features: { ...fullFeatures, apiSync: false, prioritySupport: false },
    isActive: true,
    displayOrder: 70,
  },
  {
    id: "pkg-founder-elite",
    name: "Founding Partner Elite",
    slug: "founding-elite",
    description: "Founder access for firms building a 250-client intelligence base.",
    annualPrice: 24999,
    clientLimit: 250,
    includedCredits: 150,
    isFounderPlan: true,
    badgeText: "Founder Elite",
    features: { ...fullFeatures, apiSync: true, prioritySupport: true },
    isActive: true,
    displayOrder: 80,
  },
]

export const CLIENT_SIZE_BANDS: ClientSizeBand[] = [
  {
    id: "size-small",
    name: "small",
    label: "Micro / Small",
    minTurnover: 0,
    maxTurnover: 50_000_000,
    description: "Up to Rs 5 crore annual turnover",
    isActive: true,
    displayOrder: 10,
  },
  {
    id: "size-medium",
    name: "medium",
    label: "Medium",
    minTurnover: 50_000_000,
    maxTurnover: 250_000_000,
    description: "Rs 5 crore to Rs 25 crore annual turnover",
    isActive: true,
    displayOrder: 20,
  },
  {
    id: "size-large",
    name: "large",
    label: "Large",
    minTurnover: 250_000_000,
    maxTurnover: 1_000_000_000,
    description: "Rs 25 crore to Rs 100 crore annual turnover",
    isActive: true,
    displayOrder: 30,
  },
  {
    id: "size-enterprise",
    name: "enterprise",
    label: "Enterprise",
    minTurnover: 1_000_000_000,
    maxTurnover: null,
    description: "Above Rs 100 crore annual turnover",
    isActive: true,
    displayOrder: 40,
  },
]

export const REPORT_TYPES: ReportTypeConfig[] = [
  {
    id: "report-quick",
    name: "Quick Business Health Snapshot",
    slug: "quick_snapshot",
    description: "Lead magnet and first hook with score teaser and preview.",
    category: "quick",
    isClientFacing: true,
    isDownloadable: true,
    previewAllowed: true,
    isActive: true,
    displayOrder: 10,
  },
  {
    id: "report-annual",
    name: "Annual Business Health Report",
    slug: "annual",
    description: "One financial year report for compliance and health review.",
    category: "annual",
    isClientFacing: true,
    isDownloadable: true,
    previewAllowed: true,
    isActive: true,
    displayOrder: 20,
  },
  {
    id: "report-detailed-2y",
    name: "Detailed 2-Year Trend Report",
    slug: "detailed_2y",
    description: "Two-year trend, score movement, and detailed advisory opportunities.",
    category: "detailed",
    isClientFacing: true,
    isDownloadable: true,
    previewAllowed: true,
    isActive: true,
    displayOrder: 30,
  },
  {
    id: "report-premium-advisory",
    name: "Premium Advisory Report",
    slug: "premium_advisory",
    description: "High-touch advisory pack with deeper recommendations and annexures.",
    category: "premium",
    isClientFacing: true,
    isDownloadable: true,
    previewAllowed: true,
    isActive: true,
    displayOrder: 40,
  },
  {
    id: "report-loan-readiness",
    name: "Loan Readiness / NBFC-Focused Report",
    slug: "loan_readiness",
    description: "Lender-facing readiness report for finance discussions.",
    category: "loan-readiness",
    isClientFacing: true,
    isDownloadable: true,
    previewAllowed: true,
    isActive: true,
    displayOrder: 50,
  },
]

const rule = (
  reportTypeId: string,
  clientSizeBandId: string,
  creditsRequired: number | null,
  suggestedFeeMin?: number,
  suggestedFeeMax?: number,
): ReportCreditRule => ({
  id: `${reportTypeId}-${clientSizeBandId}`,
  reportTypeId,
  clientSizeBandId,
  creditsRequired,
  suggestedFeeMin,
  suggestedFeeMax,
  isActive: true,
})

export const REPORT_CREDIT_RULES: ReportCreditRule[] = [
  ...CLIENT_SIZE_BANDS.map(size => rule("report-quick", size.id, 0)),
  rule("report-annual", "size-small", 1, 999, 1999),
  rule("report-annual", "size-medium", 2, 2499, 4999),
  rule("report-annual", "size-large", 4, 5000, 10000),
  rule("report-annual", "size-enterprise", null),
  rule("report-detailed-2y", "size-small", 3, 2499, 4999),
  rule("report-detailed-2y", "size-medium", 5, 5000, 10000),
  rule("report-detailed-2y", "size-large", 10, 10000, 25000),
  rule("report-detailed-2y", "size-enterprise", null),
  rule("report-premium-advisory", "size-small", 6, 5000, 10000),
  rule("report-premium-advisory", "size-medium", 10, 10000, 25000),
  rule("report-premium-advisory", "size-large", 25, 25000, 75000),
  rule("report-premium-advisory", "size-enterprise", null),
  rule("report-loan-readiness", "size-small", 6, 5000, 15000),
  rule("report-loan-readiness", "size-medium", 12, 15000, 40000),
  rule("report-loan-readiness", "size-large", 25, 40000, 100000),
  rule("report-loan-readiness", "size-enterprise", null),
]

export const CREDIT_PACKS: CreditPack[] = [
  { id: "credit-starter", name: "Starter Credit Pack", credits: 25, price: 4999, effectiveCostPerCredit: 200, isActive: true, displayOrder: 10 },
  { id: "credit-growth", name: "Growth Credit Pack", credits: 60, price: 9999, effectiveCostPerCredit: 167, isRecommended: true, badgeText: "Popular", isActive: true, displayOrder: 20 },
  { id: "credit-scale", name: "Scale Credit Pack", credits: 150, price: 19999, effectiveCostPerCredit: 133, isActive: true, displayOrder: 30 },
  { id: "credit-firm", name: "Firm Credit Pack", credits: 400, price: 49999, effectiveCostPerCredit: 125, isActive: true, displayOrder: 40 },
]

export function formatINR(value: number | null | undefined) {
  const amount = Number(value ?? 0)
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0)
}

export function formatCreditValue(value: number | null | undefined) {
  if (value === null || value === undefined) return "Custom"
  const amount = Number(value)
  if (!Number.isFinite(amount)) return "Custom"
  return `${Math.max(0, Math.round(amount))} credit${Math.round(amount) === 1 ? "" : "s"}`
}

export function normalizeReportSlug(value: unknown) {
  const raw = String(value || "").trim().toLowerCase()
  if (["quick", "quick_snapshot", "snapshot", "quick-business-health-snapshot"].includes(raw)) return "quick_snapshot"
  if (["fy", "annual", "annual_business_health_report", "annual-business-health-report"].includes(raw)) return "annual"
  if (["detailed", "detailed_2y", "detailed-2y", "detailed_2_year", "detailed-2-year-trend-report"].includes(raw)) return "detailed_2y"
  if (["premium", "premium_advisory", "premium-advisory-report"].includes(raw)) return "premium_advisory"
  if (["loan", "loan_readiness", "loan-readiness", "nbfc", "loan-readiness-report"].includes(raw)) return "loan_readiness"
  return "quick_snapshot"
}

export function reportTypeBySlug(value: unknown) {
  const slug = normalizeReportSlug(value)
  return REPORT_TYPES.find(type => type.slug === slug) || REPORT_TYPES[0]
}

export function sizeBandByName(value: unknown) {
  const raw = String(value || "").toLowerCase()
  const normalized = raw.includes("enterprise") || raw.includes("above_100") ? "enterprise"
    : raw.includes("large") || raw.includes("25_100") ? "large"
      : raw.includes("medium") || raw.includes("5_25") || raw.includes("1_5") ? "medium"
        : raw.includes("small") || raw.includes("micro") || raw.includes("upto") ? "small"
          : "unknown"
  return CLIENT_SIZE_BANDS.find(size => size.name === normalized)
}

export function classifyClientSize(turnover?: number | string | null): ClientSizeName {
  const amount = Number(turnover ?? 0)
  if (!Number.isFinite(amount) || amount <= 0) return "unknown"
  const band = CLIENT_SIZE_BANDS.find(size => {
    const min = Number(size.minTurnover ?? 0)
    const max = size.maxTurnover
    return amount >= min && (max === null || max === undefined || amount <= Number(max))
  })
  return band?.name || "unknown"
}

export function getClientSizeBand(turnoverOrBand?: number | string | null) {
  const explicit = typeof turnoverOrBand === "string" ? sizeBandByName(turnoverOrBand) : undefined
  if (explicit) return explicit
  const size = classifyClientSize(turnoverOrBand)
  return CLIENT_SIZE_BANDS.find(band => band.name === size)
}

export function getReportCreditRule(reportTypeValue: unknown, sizeValue: unknown) {
  const reportType = reportTypeBySlug(reportTypeValue)
  const size = sizeBandByName(sizeValue) || CLIENT_SIZE_BANDS.find(band => band.name === classifyClientSize(Number(sizeValue)))
  if (!size) return undefined
  return REPORT_CREDIT_RULES.find(item => item.reportTypeId === reportType.id && item.clientSizeBandId === size.id && item.isActive)
}

export function suggestedFeeLabel(rule?: ReportCreditRule) {
  if (!rule?.suggestedFeeMin || !rule?.suggestedFeeMax) return "Admin-defined"
  return `${formatINR(rule.suggestedFeeMin)}-${formatINR(rule.suggestedFeeMax)}`
}

export function estimateGrossMargin(rule: ReportCreditRule | undefined, effectiveCostPerCredit = CREDIT_PACKS[1].effectiveCostPerCredit || 167) {
  if (!rule || rule.creditsRequired === null || !rule.suggestedFeeMin || !rule.suggestedFeeMax) return "Depends on pack"
  const cost = rule.creditsRequired * effectiveCostPerCredit
  return `${formatINR(rule.suggestedFeeMin - cost)}-${formatINR(rule.suggestedFeeMax - cost)}`
}

export function isUnlockedStatus(status: unknown) {
  const value = String(status || "").toLowerCase()
  return ["unlocked", "download_unlocked", "downloaded", "shared"].includes(value)
}

export function isLockedStatus(status: unknown) {
  const value = String(status || "").toLowerCase()
  return ["locked", "ready_preview", "generated_locked", "processing"].includes(value) || !isUnlockedStatus(value)
}

export function reportStatusLabel(status: unknown) {
  const value = String(status || "locked").toLowerCase()
  if (["unlocked", "download_unlocked"].includes(value)) return "Unlocked"
  if (value === "downloaded") return "Downloaded"
  if (value === "shared") return "Shared"
  if (value === "ready_preview") return "Ready preview"
  if (value === "processing") return "Processing"
  if (value === "failed") return "Failed"
  return "Locked"
}

export function activeDashboardPackages() {
  return [...DASHBOARD_PACKAGES].filter(plan => plan.isActive).sort((a, b) => a.displayOrder - b.displayOrder)
}

export function activeCreditPacks() {
  return [...CREDIT_PACKS].filter(pack => pack.isActive).sort((a, b) => a.displayOrder - b.displayOrder)
}

export function activeReportTypes() {
  return [...REPORT_TYPES].filter(type => type.isActive).sort((a, b) => a.displayOrder - b.displayOrder)
}

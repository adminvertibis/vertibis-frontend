"use client"

import { useEffect, useMemo, useState } from "react"
import { apiClient, clientId, clientName, Client, DashboardStats, reportId, reportScore, Report } from "@/lib/api"
import {
  activeReportTypes,
  CLIENT_SIZE_BANDS,
  classifyClientSize,
  estimateGrossMargin,
  formatCreditValue,
  formatINR,
  getReportCreditRule,
  isUnlockedStatus,
  reportStatusLabel,
  reportTypeBySlug,
  suggestedFeeLabel,
} from "@/lib/pricing"

function hasSignedConsent(client?: Client) {
  const status = String(client?.consent_status || "").toLowerCase()
  if (!["signed", "active", "approved"].includes(status)) return false
  const expiresAt = client?.consent_expires_at ? new Date(client.consent_expires_at).getTime() : 0
  return !expiresAt || expiresAt >= Date.now()
}

function consentLapsed(client: Client) {
  const expiresAt = client.consent_expires_at ? new Date(client.consent_expires_at).getTime() : 0
  return Boolean(expiresAt && expiresAt < Date.now())
}

function scoreClass(score: number) {
  if (score >= 75) return "success"
  if (score >= 50) return "warning"
  return "alert"
}

type Tab = "pending" | "lapsed" | "generated"
type GstSyncStatus = "idle" | "fetching" | "fetched" | "failed"

const FILE_REQUIREMENTS: Record<string, { itrFiles: number; desc: string }> = {
  quick_snapshot: { itrFiles: 1, desc: "Lead magnet snapshot using GST API, one ITR JSON, and optional banking." },
  annual: { itrFiles: 1, desc: "One-FY health report using GST API, one ITR JSON, and optional banking." },
  detailed_2y: { itrFiles: 2, desc: "Two-year trend report using GST API, two ITR JSON files, and optional banking." },
  premium_advisory: { itrFiles: 2, desc: "Premium advisory report with deeper recommendations and annexures." },
  loan_readiness: { itrFiles: 2, desc: "NBFC/lender-facing readiness report with additional verification focus." },
}

function clientGstin(client?: Client) {
  return String(client?.gstin || client?.gst_number || "").trim().toUpperCase()
}

function fyYearFromPeriod(period: string) {
  const [yearText, monthText] = period.split("-")
  const year = Number(yearText)
  const month = Number(monthText)
  if (!year || !month) return "2024-25"
  const startYear = month >= 4 ? year : year - 1
  return `${startYear}-${String(startYear + 1).slice(-2)}`
}

function monthToReturnPeriod(monthValue: string) {
  if (!monthValue) return ""
  const [year, month] = monthValue.split("-")
  return year && month ? `${month}${year}` : monthValue
}

function returnPeriodsBetween(fromMonth: string, toMonth: string) {
  const [fromYearText, fromMonthText] = fromMonth.split("-")
  const [toYearText, toMonthText] = toMonth.split("-")
  const fromYear = Number(fromYearText)
  const fromMonthNum = Number(fromMonthText)
  const toYear = Number(toYearText)
  const toMonthNum = Number(toMonthText)
  if (!fromYear || !fromMonthNum || !toYear || !toMonthNum) return []
  const periods: string[] = []
  let year = fromYear
  let month = fromMonthNum
  while (year < toYear || (year === toYear && month <= toMonthNum)) {
    periods.push(`${String(month).padStart(2, "0")}${year}`)
    month += 1
    if (month === 13) {
      month = 1
      year += 1
    }
  }
  return periods
}

function normalizedSize(client?: Client, report?: Report, selectedSize?: string) {
  const explicit = String(selectedSize || report?.client_size_band || report?.turnover_band || client?.client_size_band || "").toLowerCase()
  if (["small", "medium", "large", "enterprise"].includes(explicit)) return explicit
  return classifyClientSize(client?.turnover as number | undefined)
}

function sizeLabel(size: string) {
  if (!size || size === "unknown") return "Select size"
  return CLIENT_SIZE_BANDS.find(band => band.name === size)?.label || size
}

function reportLabel(report: Report) {
  return String(report.report_variant || reportTypeBySlug(report.report_type).name)
}

function reportRule(report: Report, client?: Client, selectedSize?: string) {
  const size = normalizedSize(client, report, selectedSize)
  if (size === "unknown") return undefined
  return getReportCreditRule(report.report_type || "quick_snapshot", size)
}

function creditsRequired(report: Report, client?: Client, selectedSize?: string) {
  if (report.credits_required !== undefined && report.credits_required !== null) return Number(report.credits_required)
  const rule = reportRule(report, client, selectedSize)
  return rule?.creditsRequired ?? null
}

function feeRange(report: Report, client?: Client, selectedSize?: string) {
  if (report.suggested_fee_min && report.suggested_fee_max) {
    return `${formatINR(report.suggested_fee_min)}-${formatINR(report.suggested_fee_max)}`
  }
  return suggestedFeeLabel(reportRule(report, client, selectedSize))
}

function isReportUnlocked(report: Report) {
  return isUnlockedStatus(report.report_status || report.status) || Number(report.credits_used || 0) > 0
}

function clientForReport(report: Report, clients: Client[]) {
  const id = String(report.client_id || "")
  return clients.find(client => clientId(client) === id)
}

function reportFileName(report: Report) {
  const name = String(report.client_name ?? report.business_name ?? "client").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase()
  return `vertibis-${name || "client"}-report.pdf`
}

function UnlockModal({
  report,
  client,
  balance,
  selectedSize,
  unlocking,
  error,
  onSizeChange,
  onUnlock,
  onPitch,
  onBuyCredits,
  onClose,
}: {
  report: Report
  client?: Client
  balance: number
  selectedSize: string
  unlocking: boolean
  error: string
  onSizeChange: (value: string) => void
  onUnlock: () => void
  onPitch: () => void
  onBuyCredits: () => void
  onClose: () => void
}) {
  const size = normalizedSize(client, report, selectedSize)
  const rule = reportRule(report, client, selectedSize)
  const required = creditsRequired(report, client, selectedSize)
  const insufficient = required !== null && balance < required
  const needsSize = size === "unknown"

  return (
    <div className="unlock-modal-backdrop" role="dialog" aria-modal="true">
      <div className="unlock-modal">
        <div className="unlock-modal-head">
          <div>
            <span>Report Unlock</span>
            <h2>{String(report.client_name || (client ? clientName(client) : "Client"))}</h2>
          </div>
          <button onClick={onClose}>Close</button>
        </div>

        <div className="unlock-summary-grid">
          <div><span>Client size</span><strong>{sizeLabel(size)}</strong></div>
          <div><span>Report type</span><strong>{reportLabel(report)}</strong></div>
          <div><span>Credits required</span><strong>{formatCreditValue(required)}</strong></div>
          <div><span>Available credits</span><strong>{balance}</strong></div>
        </div>

        {needsSize ? (
          <label className="unlock-field">
            <span>Turnover is missing. Select client size before unlocking.</span>
            <select value={selectedSize} onChange={event => onSizeChange(event.target.value)}>
              <option value="">Select client size</option>
              {CLIENT_SIZE_BANDS.map(band => <option key={band.id} value={band.name}>{band.label}</option>)}
            </select>
          </label>
        ) : null}

        <div className="unlock-fee-box">
          <div>
            <span>Suggested client fee range</span>
            <strong>{feeRange(report, client, selectedSize)}</strong>
          </div>
          <div>
            <span>Estimated gross margin</span>
            <strong>{estimateGrossMargin(rule)}</strong>
          </div>
        </div>

        <div className="unlock-includes">
          <strong>What unlocks</strong>
          <span>Final PDF</span>
          <span>CA-branded report</span>
          <span>Full recommendations</span>
          <span>Charts and annexures</span>
        </div>

        {insufficient ? (
          <div className="unlock-warning">You need {required} credits. Your balance is {balance} credits.</div>
        ) : null}
        {error ? <div className="unlock-warning">{error}</div> : null}

        <div className="unlock-actions">
          <button className="dark-btn primary" disabled={unlocking || needsSize || insufficient || required === null} onClick={onUnlock}>
            {unlocking ? "Unlocking..." : "Unlock Report"}
          </button>
          <button className="dark-btn" onClick={onPitch}>Send Pitch First</button>
          <button className="dark-btn" onClick={onBuyCredits}>Buy Credits</button>
          <button className="dark-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function ReportsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [selectedClientId, setSelectedClientId] = useState("")
  const [itrFiles, setItrFiles] = useState<File[]>([])
  const [bankingFiles, setBankingFiles] = useState<File[]>([])
  const [uploadMode, setUploadMode] = useState("quick_snapshot")
  const [gstFetched, setGstFetched] = useState(false)
  const [gstSyncStatus, setGstSyncStatus] = useState<GstSyncStatus>("idle")
  const [gstRequestId, setGstRequestId] = useState("")
  const [gstPeriodFrom, setGstPeriodFrom] = useState("2024-04")
  const [gstPeriodTo, setGstPeriodTo] = useState("2025-03")
  const [gstSingleMonth, setGstSingleMonth] = useState("2025-03")
  const [gstFetchMode, setGstFetchMode] = useState<"single" | "range">("range")
  const [gstUsername, setGstUsername] = useState("")
  const [gstOtp, setGstOtp] = useState("")
  const [gstAuthStatus, setGstAuthStatus] = useState<"idle" | "otp-requested" | "active">("idle")
  const [gstReturnTypes, setGstReturnTypes] = useState<string[]>(["gstr1", "gstr3b", "gstr2b"])
  const [gstPeriodResults, setGstPeriodResults] = useState<Array<Record<string, unknown>>>([])
  const [gstEstimatedCost, setGstEstimatedCost] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>("pending")
  const [result, setResult] = useState<Report | null>(null)
  const [unlockReport, setUnlockReport] = useState<Report | null>(null)
  const [selectedUnlockSize, setSelectedUnlockSize] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [unlockingId, setUnlockingId] = useState("")
  const [error, setError] = useState("")
  const [unlockError, setUnlockError] = useState("")
  const [success, setSuccess] = useState("")

  const reportTypes = activeReportTypes()

  const load = async () => {
    setLoading(true)
    setError("")
    try {
      const [statsData, clientData, reportData] = await Promise.all([
        apiClient.getDashboardStats(),
        apiClient.getClients(),
        apiClient.getReports(),
      ])
      setStats(statsData)
      setClients(clientData)
      setReports(reportData)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to load report workflow.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (selectedClientId || clients.length === 0) return
    const firstReadyClient = clients.find(hasSignedConsent) || clients[0]
    setSelectedClientId(clientId(firstReadyClient))
  }, [clients, selectedClientId])

  useEffect(() => {
    const client = clients.find(client => clientId(client) === selectedClientId)
    setGstUsername(String(client?.gst_username || ""))
    setGstOtp("")
    setGstAuthStatus("idle")
  }, [clients, selectedClientId])

  const reportsByClient = useMemo(() => {
    const map = new Map<string, Report[]>()
    reports.forEach(report => {
      const id = String(report.client_id || "")
      if (!id) return
      map.set(id, [...(map.get(id) || []), report])
    })
    return map
  }, [reports])

  const pendingClients = clients.filter(client => hasSignedConsent(client) && !reportsByClient.has(clientId(client)))
  const lapsedClients = clients.filter(consentLapsed)
  const generatedReports = reports
  const selectedClient = clients.find(client => clientId(client) === selectedClientId)
  const selectedReportType = reportTypes.find(type => type.slug === uploadMode) || reportTypes[0]
  const requirement = FILE_REQUIREMENTS[selectedReportType.slug] || FILE_REQUIREMENTS.quick_snapshot
  const itrReady = itrFiles.length >= requirement.itrFiles
  const balance = Number(stats?.credits_remaining ?? 0)
  const selectedHasConsent = hasSignedConsent(selectedClient)
  const selectedGstin = clientGstin(selectedClient)
  const selectedClientSize = normalizedSize(selectedClient)
  const canGeneratePreview = Boolean(selectedClient && selectedHasConsent && gstFetched && itrReady && selectedGstin)
  const gstSelectedPeriods = gstFetchMode === "single" ? [monthToReturnPeriod(gstSingleMonth)].filter(Boolean) : returnPeriodsBetween(gstPeriodFrom, gstPeriodTo)
  const gstEstimatedCalls = gstSelectedPeriods.length * gstReturnTypes.reduce((sum, type) => sum + (type === "gstr2b" ? 1 : 2), 0)
  const gstStatusLabel = gstSyncStatus === "fetching"
    ? "Fetching from GST API"
    : gstSyncStatus === "failed"
      ? "GST fetch failed"
      : gstFetched
        ? "GST data fetched"
        : gstAuthStatus === "active"
          ? "GST auth token active"
          : gstAuthStatus === "otp-requested"
            ? "OTP requested"
        : "Ready to fetch GST data"

  const selectClientForGeneration = (id: string) => {
    setSelectedClientId(id)
    setGstFetched(false)
    setGstSyncStatus("idle")
    setGstRequestId("")
    setGstOtp("")
    setGstAuthStatus("idle")
    setGstPeriodResults([])
    setGstEstimatedCost(null)
    setResult(null)
    setError("")
  }

  const startGenerate = (id: string) => {
    selectClientForGeneration(id)
    window.requestAnimationFrame(() => {
      document.getElementById("report-generator")?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const resetGstFetchState = () => {
    setGstFetched(false)
    setGstSyncStatus("idle")
    setGstRequestId("")
    setGstPeriodResults([])
    setGstEstimatedCost(null)
  }

  const toggleGstReturnType = (type: string) => {
    setGstReturnTypes(prev => prev.includes(type) ? prev.filter(item => item !== type) : [...prev, type])
    resetGstFetchState()
  }

  const requestGstOtp = async () => {
    if (!selectedClient) return
    if (!selectedHasConsent) {
      setError("Client consent must be signed before requesting GST OTP.")
      return
    }
    if (!selectedGstin || !gstUsername.trim()) {
      setError("GSTIN and GST portal username are required.")
      return
    }
    setError("")
    setSuccess("")
    try {
      const response = await apiClient.requestClientGstOtp(clientId(selectedClient), {
        gstin: selectedGstin,
        username: gstUsername.trim(),
      })
      setGstAuthStatus("otp-requested")
      setSuccess(String(response.message || "OTP requested. Enter the OTP received on the GST portal registered channel."))
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to request GST OTP.")
    }
  }

  const generateGstAuth = async () => {
    if (!selectedClient) return
    if (!gstOtp.trim()) {
      setError("Enter OTP to generate GST auth token.")
      return
    }
    setError("")
    setSuccess("")
    try {
      const response = await apiClient.generateClientGstAuthToken(clientId(selectedClient), {
        gstin: selectedGstin,
        username: gstUsername.trim(),
        otp: gstOtp.trim(),
      })
      setGstAuthStatus("active")
      setSuccess(String(response.message || "GST auth token generated. You can fetch returns now."))
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to generate GST auth token.")
    }
  }

  const fetchGstApiData = async () => {
    if (!selectedClient) {
      setError("Select a client before fetching GST data.")
      return
    }
    if (!selectedHasConsent) {
      setError("Client consent must be signed before GST data can be fetched.")
      return
    }
    if (!selectedGstin) {
      setError("Client GSTIN is required before GST API fetch.")
      return
    }
    if (!gstUsername.trim()) {
      setError("GST portal username is required before fetching returns.")
      return
    }
    if (gstAuthStatus !== "active") {
      setError("Generate GST auth token with OTP before fetching returns.")
      return
    }
    if (gstSelectedPeriods.length === 0 || gstReturnTypes.length === 0) {
      setError("Select at least one period and return type.")
      return
    }

    setGstSyncStatus("fetching")
    setError("")
    setSuccess("")
    try {
      const id = clientId(selectedClient)
      const response = await apiClient.fetchClientGstData(id, {
        gstin: selectedGstin,
        username: gstUsername.trim(),
        periods: gstSelectedPeriods,
        period_from: gstSelectedPeriods[0],
        period_to: gstSelectedPeriods[gstSelectedPeriods.length - 1],
        fetch_mode: gstFetchMode,
        return_types: gstReturnTypes,
        fy_year: fyYearFromPeriod(gstPeriodFrom),
        report_type: uploadMode,
        source: "partner_report_generation_gst_return",
      })
      setGstFetched(true)
      setGstSyncStatus("fetched")
      setGstRequestId(String(response.batch_id || response.request_id || "GST-RETURNS-READY"))
      setGstPeriodResults(response.period_results || [])
      setGstEstimatedCost(typeof response.estimated_cost === "number" ? response.estimated_cost : null)
      if (response.client) {
        setClients(prev => prev.map(item => clientId(item) === id ? { ...item, ...response.client } : item))
      }
      const fetchedCount = Number(response.records_fetched ?? 0)
      setSuccess(`${String(response.message || "GST return data fetched. You can now generate the report preview.")} Normalized returns: ${fetchedCount}. Calls: ${Number(response.successful_calls || 0)}/${Number(response.total_api_calls || 0)}.`)
    } catch (error) {
      setGstFetched(false)
      setGstSyncStatus("failed")
      setError(error instanceof Error ? error.message : "Unable to fetch GST data.")
    }
  }

  const requestWhatsAppConsent = async (client: Client) => {
    const id = clientId(client)
    if (!id) return
    try {
      const response = await apiClient.requestClientConsent(id)
      setClients(prev => prev.map(item => clientId(item) === id ? { ...item, ...response.client } : item))
      if (response.whatsapp_url) window.open(response.whatsapp_url, "_blank", "noopener,noreferrer")
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to create WhatsApp consent request.")
    }
  }

  const uploadAndGenerate = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selectedClientId || !selectedClient) return

    setSubmitting(true)
    setError("")
    setSuccess("")
    setResult(null)
    try {
      if (!hasSignedConsent(selectedClient)) throw new Error("Client consent must be signed before report generation.")
      if (!gstFetched) throw new Error("Fetch GST via API before generating the report.")
      if (!selectedGstin) throw new Error("Client GSTIN is required before report generation.")
      if (!itrReady) throw new Error(`${selectedReportType.name} requires ${requirement.itrFiles} ITR JSON file(s).`)

      const clientSize = normalizedSize(selectedClient)
      const formData = new FormData()
      formData.append("report_type", uploadMode)
      formData.append("upload_mode", uploadMode)
      formData.append("fy_year", fyYearFromPeriod(gstPeriodFrom))
      if (clientSize !== "unknown") formData.append("client_size_band", clientSize)
      formData.append("gst_source", "gst_api")
      formData.append("gst_fetch_requested", "true")
      formData.append("gst_api_request_id", gstRequestId)
      formData.append("gst_return_period_from", gstPeriodFrom)
      formData.append("gst_return_period_to", gstPeriodTo)
      formData.append("gst_return_batch_id", gstRequestId)
      formData.append("gst_return_periods", gstSelectedPeriods.join(","))
      itrFiles.forEach(file => formData.append("itr_files", file))
      bankingFiles.forEach(file => formData.append("banking_files", file))

      const uploadResult = await apiClient.uploadClientFiles(selectedClientId, formData)
      setResult(uploadResult)
      setItrFiles([])
      setBankingFiles([])
      setGstFetched(false)
      setGstSyncStatus("idle")
      setGstRequestId("")
      setActiveTab("generated")
      setSuccess("Report preview is ready. Final download/share/export remains locked until credits are used.")
      await load()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to generate report.")
    } finally {
      setSubmitting(false)
    }
  }

  const downloadUnlockedReport = async (report: Report) => {
    const url = String(report.download_url ?? report.report_url ?? "")
    if (!url) {
      setError("Download URL is not available for this report.")
      return
    }
    try {
      await apiClient.downloadReport(url, reportFileName(report))
      await load()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to download report.")
    }
  }

  const openUnlockModal = (report: Report) => {
    setUnlockReport(report)
    setUnlockError("")
    setSelectedUnlockSize("")
  }

  const unlockSelectedReport = async () => {
    if (!unlockReport) return
    const id = reportId(unlockReport)
    if (!id) return

    const client = clientForReport(unlockReport, clients)
    const size = normalizedSize(client, unlockReport, selectedUnlockSize)
    const required = creditsRequired(unlockReport, client, selectedUnlockSize)
    if (size === "unknown") {
      setUnlockError("Select client size before unlocking this report.")
      return
    }
    if (required === null) {
      setUnlockError("Credits for this client size are custom. Ask admin to configure or override this report.")
      return
    }
    if (balance < required) {
      setUnlockError(`You need ${required} credits. Your balance is ${balance} credits.`)
      return
    }

    setUnlockingId(id)
    setUnlockError("")
    setError("")
    try {
      const unlocked = await apiClient.unlockReportDownload(id, { client_size_band: size })
      setReports(prev => prev.map(report => reportId(report) === id ? {
        ...report,
        report_status: unlocked.report_status || "unlocked",
        credits_used: unlocked.credits_used ?? required,
        credits_required: unlocked.credits_required ?? required,
        client_size_band: unlocked.client_size_band || size,
        suggested_fee_min: unlocked.suggested_fee_min ?? report.suggested_fee_min,
        suggested_fee_max: unlocked.suggested_fee_max ?? report.suggested_fee_max,
        download_url: unlocked.download_url || report.download_url,
      } : report))
      setStats(prev => ({ ...(prev || {}), credits_remaining: unlocked.credits_remaining ?? Math.max(0, balance - required) }))
      setUnlockReport(null)
      setSuccess("Report unlocked. Download, branded sharing, and full recommendations are now enabled.")
      await load()
    } catch (error) {
      setUnlockError(error instanceof Error ? error.message : "Unable to unlock report.")
    } finally {
      setUnlockingId("")
    }
  }

  if (loading) return <div className="dark-empty">Loading report workflow...</div>

  return (
    <>
      <div className="workstation-header">
        <div>
          <h1>Ingestion & Reports</h1>
          <p>Upload/process data within your client limit. Use credits only when downloading or sharing final client-facing reports.</p>
        </div>
      </div>

      {error && <div className="dark-error" style={{ marginBottom: "14px" }}>{error}</div>}
      {success && <div className="dark-success" style={{ marginBottom: "14px" }}>{success}</div>}

      <form id="report-generator" className="dark-panel report-generator-panel" onSubmit={uploadAndGenerate}>
        <div className="dark-panel-header">
          <div>
            <h2>Generate Report Preview</h2>
            <span>GST API ready data upload</span>
          </div>
          <button type="button" className="dark-btn" onClick={load}>Refresh</button>
        </div>

        <div className="report-generator-layout">
          <div className="report-client-picker">
            <label>
              <span>Select client</span>
              <select className="form-input" value={selectedClientId} onChange={event => selectClientForGeneration(event.target.value)}>
                <option value="">Select client</option>
                {clients.map(client => (
                  <option key={clientId(client)} value={clientId(client)}>
                    {clientName(client)} {hasSignedConsent(client) ? "" : "(consent pending)"}
                  </option>
                ))}
              </select>
            </label>

            {selectedClient ? (
              <>
                <div className="report-readiness-grid">
                  <div>
                    <span>Consent</span>
                    <strong>{selectedHasConsent ? "Signed" : "Pending"}</strong>
                  </div>
                  <div>
                    <span>GSTIN</span>
                    <strong>{selectedGstin || "Missing"}</strong>
                  </div>
                  <div>
                    <span>Client size</span>
                    <strong>{sizeLabel(selectedClientSize)}</strong>
                  </div>
                  <div>
                    <span>Credits balance</span>
                    <strong>{balance}</strong>
                  </div>
                </div>

                {!selectedHasConsent ? (
                  <div className="report-blocker">
                    <strong>Consent required</strong>
                    <span>Send consent first. Report processing stays blocked until the client signs.</span>
                    <button type="button" className="dark-btn primary" onClick={() => requestWhatsAppConsent(selectedClient)}>Send Consent</button>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="dark-muted">Create or import a client, then select the client here to generate a report preview.</p>
            )}
          </div>

          <div>
            <div className="report-product-grid">
              {reportTypes.map(type => {
                const rule = selectedClientSize === "unknown" ? undefined : getReportCreditRule(type.slug, selectedClientSize)
                const fileReq = FILE_REQUIREMENTS[type.slug] || FILE_REQUIREMENTS.quick_snapshot
                return (
                  <button key={type.id} type="button" className="dark-metric" data-active={uploadMode === type.slug} onClick={() => setUploadMode(type.slug)}>
                    <span>{type.name}</span>
                    <strong style={{ fontSize: "18px" }}>{formatCreditValue(rule?.creditsRequired)} to unlock</strong>
                    <small>{fileReq.desc}</small>
                  </button>
                )
              })}
            </div>

            <div className="gst-fetch-panel gst-api-tools">
              <div>
                <span>GST Return API</span>
                <strong>{gstStatusLabel}</strong>
                <small>
                  {gstRequestId ? `Request ${gstRequestId}. ` : ""}
                  Read-only GSTR-1, GSTR-3B, and GSTR-2B data is used for Vertibis analysis only. No filing, save, offset, or return modification is exposed.
                </small>
              </div>
              <div className="gst-auth-controls">
                <label>
                  <span>GST username</span>
                  <input className="form-input" value={gstUsername} placeholder="GST portal username" onChange={event => {
                    setGstUsername(event.target.value)
                    setGstOtp("")
                    setGstAuthStatus("idle")
                    resetGstFetchState()
                  }} />
                </label>
                <button
                  type="button"
                  className="dark-btn"
                  disabled={!selectedClient || !selectedHasConsent || !selectedGstin || !gstUsername.trim() || gstSyncStatus === "fetching"}
                  onClick={requestGstOtp}
                >
                  Request OTP
                </button>
                <label>
                  <span>OTP</span>
                  <input className="form-input" value={gstOtp} placeholder="Enter OTP" onChange={event => {
                    setGstOtp(event.target.value)
                    resetGstFetchState()
                  }} />
                </label>
                <button
                  type="button"
                  className="dark-btn"
                  disabled={!selectedClient || !selectedHasConsent || !selectedGstin || !gstUsername.trim() || !gstOtp.trim() || gstSyncStatus === "fetching"}
                  onClick={generateGstAuth}
                >
                  Generate Token
                </button>
              </div>
            </div>

            <div className="gst-return-config">
              <div className="gst-mode-row">
                <label>
                  <span>Fetch mode</span>
                  <select className="form-input" value={gstFetchMode} onChange={event => {
                    setGstFetchMode(event.target.value as "single" | "range")
                    resetGstFetchState()
                  }}>
                    <option value="single">Single month</option>
                    <option value="range">FY / period range</option>
                  </select>
                </label>
                {gstFetchMode === "single" ? (
                  <label>
                    <span>Return month</span>
                    <input className="form-input" type="month" value={gstSingleMonth} onChange={event => {
                      setGstSingleMonth(event.target.value)
                      resetGstFetchState()
                    }} />
                  </label>
                ) : (
                  <>
                    <label>
                      <span>From</span>
                      <input className="form-input" type="month" value={gstPeriodFrom} onChange={event => {
                        setGstPeriodFrom(event.target.value)
                        resetGstFetchState()
                      }} />
                    </label>
                    <label>
                      <span>To</span>
                      <input className="form-input" type="month" value={gstPeriodTo} onChange={event => {
                        setGstPeriodTo(event.target.value)
                        resetGstFetchState()
                      }} />
                    </label>
                  </>
                )}
              </div>

              <div className="gst-return-checkboxes">
                {[
                  ["gstr1", "GSTR-1"],
                  ["gstr3b", "GSTR-3B"],
                  ["gstr2b", "GSTR-2B"],
                ].map(([value, label]) => (
                  <label key={value}>
                    <input
                      type="checkbox"
                      checked={gstReturnTypes.includes(value)}
                      onChange={() => toggleGstReturnType(value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="gst-fetch-summary">
                <div><span>Periods</span><strong>{gstSelectedPeriods.length}</strong></div>
                <div><span>Estimated API calls</span><strong>{gstEstimatedCalls}</strong></div>
                <div><span>Estimated cost</span><strong>{gstEstimatedCost !== null ? formatINR(gstEstimatedCost) : "Logged after fetch"}</strong></div>
                <button
                  type="button"
                  className="dark-btn primary"
                  disabled={!selectedClient || !selectedHasConsent || !selectedGstin || gstAuthStatus !== "active" || gstSyncStatus === "fetching" || gstSelectedPeriods.length === 0 || gstReturnTypes.length === 0}
                  onClick={fetchGstApiData}
                >
                  {gstSyncStatus === "fetching" ? "Fetching..." : gstFetched ? "Refetch Returns" : "Fetch GST Returns"}
                </button>
              </div>

              {gstPeriodResults.length > 0 ? (
                <div className="gst-period-results">
                  {gstPeriodResults.slice(0, 6).map((item, index) => {
                    const normalized = Array.isArray(item.normalized) ? item.normalized.join(", ").toUpperCase() : "No normalized return"
                    const calls = Array.isArray(item.calls) ? item.calls.length : 0
                    return (
                      <div key={`${String(item.period || index)}-${index}`}>
                        <strong>{String(item.period || "-")}</strong>
                        <span>{normalized} | {calls} calls</span>
                      </div>
                    )
                  })}
                  {gstPeriodResults.length > 6 ? <small>+{gstPeriodResults.length - 6} more periods fetched</small> : null}
                </div>
              ) : null}
            </div>

            <div className="upload-grid">
              <div className="dark-metric">
                <span>Required IT Files</span>
                <strong>{itrFiles.length}/{requirement.itrFiles}</strong>
                <small>Upload ITR JSON file(s). Credits are used only when unlocking final output.</small>
                <input className="form-input" type="file" multiple accept=".json,.zip" onChange={event => setItrFiles(event.target.files ? Array.from(event.target.files) : [])} />
              </div>
              <div className="dark-metric">
                <span>Optional Banking</span>
                <strong>{bankingFiles.length}</strong>
                <small>Upload banking files when available for stronger cashflow scoring.</small>
                <input className="form-input" type="file" multiple accept=".pdf,.xlsx,.xls,.csv,.zip" onChange={event => setBankingFiles(event.target.files ? Array.from(event.target.files) : [])} />
              </div>
            </div>

            <div className="report-generate-footer">
              <p className="dark-muted">Allowed without credits: GST API fetch, data processing, score preview, top issue teaser, suggested fee, and pitch message. Final PDF/share/export stays locked.</p>
              <button className="dark-btn primary" disabled={submitting || !canGeneratePreview}>{submitting ? "Generating..." : "Generate Preview"}</button>
            </div>
          </div>
        </div>
      </form>

      <div className="report-tabs">
        <button data-active={activeTab === "pending"} onClick={() => setActiveTab("pending")}>Pending Report <span>{pendingClients.length}</span></button>
        <button data-active={activeTab === "lapsed"} onClick={() => setActiveTab("lapsed")}>Consent Lapsed <span>{lapsedClients.length}</span></button>
        <button data-active={activeTab === "generated"} onClick={() => setActiveTab("generated")}>Ready / Locked <span>{generatedReports.length}</span></button>
      </div>

      {activeTab === "pending" && (
        <div className="dark-panel">
          <div className="dark-panel-header"><h2>Signed Clients Waiting for Report Preview</h2><span>GST will be fetched via API</span></div>
          {pendingClients.length === 0 ? (
            <p className="dark-muted">No signed clients are waiting for report generation. Send consent from Client Triage or check ready reports.</p>
          ) : (
            <div className="workflow-list">
              {pendingClients.map(client => (
                <div key={clientId(client)} className="workflow-row">
                  <div>
                    <strong>{clientName(client)}</strong>
                    <small>{String(client.gstin || "GSTIN missing")} | {sizeLabel(normalizedSize(client))} | {String(client.phone || "No phone")}</small>
                  </div>
                  <button className="dark-btn primary" onClick={() => startGenerate(clientId(client))}>Generate Preview</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "lapsed" && (
        <div className="dark-panel">
          <div className="dark-panel-header"><h2>Consent Lapsed</h2><span>renew before ingestion</span></div>
          {lapsedClients.length === 0 ? (
            <p className="dark-muted">No lapsed consents.</p>
          ) : lapsedClients.map(client => (
            <div key={clientId(client)} className="workflow-row">
              <div>
                <strong>{clientName(client)}</strong>
                <small>Expired: {String(client.consent_expires_at || "-")}</small>
              </div>
              <button className="dark-btn primary" onClick={() => requestWhatsAppConsent(client)}>Renew on WhatsApp</button>
            </div>
          ))}
        </div>
      )}

      {activeTab === "generated" && (
        <div className="dark-panel">
          <div className="dark-panel-header"><h2>Report Ready Queue</h2><span>final PDF/download/share/export requires credits</span></div>
          {generatedReports.length === 0 ? (
            <p className="dark-muted">No generated reports yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Client Size</th>
                  <th>Report Type</th>
                  <th>Credits Required</th>
                  <th>Suggested Fee</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {generatedReports.map(report => {
                  const id = reportId(report)
                  const client = clientForReport(report, clients)
                  const size = normalizedSize(client, report)
                  const required = creditsRequired(report, client)
                  const unlocked = isReportUnlocked(report)
                  return (
                    <tr key={id || String(report.created_at)}>
                      <td>{String(report.client_name ?? report.business_name ?? (client ? clientName(client) : "Client"))}</td>
                      <td>{sizeLabel(size)}</td>
                      <td>{reportLabel(report)}</td>
                      <td>{formatCreditValue(required)}</td>
                      <td>{feeRange(report, client)}</td>
                      <td><span className={`metric-value ${scoreClass(reportScore(report))}`} style={{ fontSize: "14px" }}>{Math.round(reportScore(report)) || "-"}</span></td>
                      <td><span className={`badge ${unlocked ? "badge-green" : "badge-yellow"}`}>{reportStatusLabel(report.report_status || report.status)}</span></td>
                      <td>
                        {unlocked ? (
                          <button className="dark-btn primary" onClick={() => downloadUnlockedReport(report)}>Download PDF</button>
                        ) : (
                          <button className="dark-btn primary" disabled={unlockingId === id} onClick={() => openUnlockModal(report)}>
                            {unlockingId === id ? "Processing..." : "Unlock / Pitch"}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {result && (
        <div className="dark-panel" style={{ marginTop: "16px", borderColor: "#2563eb" }}>
          <div className="dark-panel-header"><h2>Report Preview Ready and Locked</h2><span>{String(result.report_number || "")}</span></div>
          <p className="dark-muted">Score generated: {Math.round(reportScore(result)) || "-"} / 100. Open Ready / Locked to pitch first or unlock the final client-facing report with credits.</p>
        </div>
      )}

      {unlockReport ? (
        <UnlockModal
          report={unlockReport}
          client={clientForReport(unlockReport, clients)}
          balance={balance}
          selectedSize={selectedUnlockSize}
          unlocking={unlockingId === reportId(unlockReport)}
          error={unlockError}
          onSizeChange={setSelectedUnlockSize}
          onUnlock={unlockSelectedReport}
          onPitch={() => {
            const client = clientForReport(unlockReport, clients)
            window.location.href = `/dashboard/pitch?clientId=${encodeURIComponent(client ? clientId(client) : String(unlockReport.client_id || ""))}&template=report-ready&source=unlock-modal`
          }}
          onBuyCredits={() => { window.location.href = "/dashboard/credits?source=unlock-modal" }}
          onClose={() => setUnlockReport(null)}
        />
      ) : null}
    </>
  )
}

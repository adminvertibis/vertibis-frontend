"use client"

import { useEffect, useMemo, useState } from "react"
import { apiClient, DashboardStats, Report } from "@/lib/api"
import {
  activeCreditPacks,
  activeDashboardPackages,
  CLIENT_SIZE_BANDS,
  formatCreditValue,
  formatINR,
  REPORT_CREDIT_RULES,
  REPORT_TYPES,
} from "@/lib/pricing"

function reportTypeLabel(id: string) {
  return REPORT_TYPES.find(type => type.id === id)?.name || "Report"
}

function sizeId(name: string) {
  return CLIENT_SIZE_BANDS.find(size => size.name === name)?.id || ""
}

export default function CreditsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const plans = activeDashboardPackages()
  const creditPacks = activeCreditPacks()

  useEffect(() => {
    const load = async () => {
      try {
        const [statsData, reportsData] = await Promise.all([apiClient.getDashboardStats(), apiClient.getReports()])
        setStats(statsData)
        setReports(reportsData)
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load credits.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const annualRule = REPORT_CREDIT_RULES.find(rule => rule.reportTypeId === "report-detailed-2y" && rule.clientSizeBandId === "size-medium")
  const roi = useMemo(() => {
    const credits = (annualRule?.creditsRequired || 5) * 10
    return {
      credits,
      minBilling: (annualRule?.suggestedFeeMin || 5000) * 10,
      maxBilling: (annualRule?.suggestedFeeMax || 10000) * 10,
    }
  }, [annualRule])

  if (loading) return <div className="dark-empty">Loading credit inventory...</div>
  if (error) return <div className="dark-error">{error}</div>

  const balance = Number(stats?.credits_remaining ?? 0)
  const used = Number(stats?.credits_used ?? reports.reduce((sum, report) => sum + Number(report.credits_used || 0), 0))

  return (
    <>
      <div className="workstation-header">
        <div>
          <h1>Plans & Report Credits</h1>
          <p>Upload and monitor your client portfolio through a dashboard plan. Use credits only when final client-facing reports are downloaded or shared.</p>
        </div>
      </div>

      <div className="money-panel">
        <div>
          <span className="money-label">Credit balance</span>
          <strong>{balance}</strong>
          <p>Credits unlock final PDFs, CA-branded reports, full recommendations, charts, annexures, and share/export actions.</p>
        </div>
        <div className="money-grid">
          <div><span>Balance</span><strong>{balance}</strong></div>
          <div><span>Used</span><strong>{used}</strong></div>
          <div><span>Low?</span><strong>{balance <= 5 ? "Yes" : "No"}</strong></div>
        </div>
      </div>

      <section className="pricing-section-panel">
        <div className="dark-panel-header"><h2>Dashboard Plans</h2><span>client monitoring subscription</span></div>
        <p className="dark-muted">Upload and monitor your client portfolio. Reports can be downloaded using credits only when needed.</p>
        <div className="pricing-card-grid">
          {plans.filter(plan => !plan.isFounderPlan).map(plan => (
            <article key={plan.id} className="pricing-card" data-recommended={plan.isRecommended ? "true" : "false"}>
              {plan.badgeText ? <span className="pricing-badge">{plan.badgeText}</span> : null}
              <h3>{plan.name}</h3>
              <p>{plan.description}</p>
              <strong>{plan.annualPrice ? `${formatINR(plan.annualPrice)}/yr` : "Custom"}</strong>
              <span>{plan.monthlyPrice ? `${formatINR(plan.monthlyPrice)}/mo` : "Custom monthly"}</span>
              <small>{plan.clientLimit ? `Up to ${plan.clientLimit} monitored clients` : "Custom monitored clients"}</small>
              <button className="dark-btn primary">Choose Plan</button>
            </article>
          ))}
        </div>
      </section>

      <section className="pricing-section-panel">
        <div className="dark-panel-header"><h2>Founder Partner Plans</h2><span>early partner launch packages</span></div>
        <div className="pricing-card-grid">
          {plans.filter(plan => plan.isFounderPlan).map(plan => (
            <article key={plan.id} className="pricing-card" data-recommended={plan.isRecommended ? "true" : "false"}>
              {plan.badgeText ? <span className="pricing-badge">{plan.badgeText}</span> : null}
              <h3>{plan.name}</h3>
              <p>{plan.description}</p>
              <strong>{formatINR(plan.annualPrice || 0)}/yr</strong>
              <small>{plan.clientLimit} clients | {plan.includedCredits} included credits</small>
              <button className="dark-btn primary">Request Founder Access</button>
            </article>
          ))}
        </div>
      </section>

      <section className="pricing-section-panel">
        <div className="dark-panel-header"><h2>Report Credits</h2><span>download/share inventory</span></div>
        <p className="dark-muted">Reports are processed and kept ready. Use credits only when you download/share final client-facing reports.</p>
        <div className="pricing-card-grid">
          {creditPacks.map(pack => (
            <article key={pack.id} className="pricing-card" data-recommended={pack.isRecommended ? "true" : "false"}>
              {pack.badgeText ? <span className="pricing-badge">{pack.badgeText}</span> : null}
              <h3>{pack.name}</h3>
              <strong>{formatINR(pack.price)}</strong>
              <span>{pack.credits + (pack.bonusCredits || 0)} credits</span>
              <small>Effective cost {formatINR(pack.effectiveCostPerCredit || Math.round(pack.price / pack.credits))}/credit</small>
              <button className="dark-btn primary">Buy Credits</button>
            </article>
          ))}
        </div>
      </section>

      <section className="pricing-section-panel">
        <div className="dark-panel-header"><h2>Credits Required Per Report</h2><span>report type x client size</span></div>
        <div className="credit-matrix-wrap">
          <table>
            <thead><tr><th>Report Type</th><th>Small</th><th>Medium</th><th>Large</th><th>Enterprise</th></tr></thead>
            <tbody>
              {REPORT_TYPES.filter(type => type.slug !== "quick_snapshot").map(type => (
                <tr key={type.id}>
                  <td>{type.name}</td>
                  {["small", "medium", "large", "enterprise"].map(size => {
                    const rule = REPORT_CREDIT_RULES.find(item => item.reportTypeId === type.id && item.clientSizeBandId === sizeId(size))
                    return <td key={size}>{formatCreditValue(rule?.creditsRequired)}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pricing-section-panel">
        <div className="dark-panel-header"><h2>ROI Example</h2><span>potential, not guaranteed</span></div>
        <div className="roi-example">
          <strong>If you unlock 10 medium detailed reports:</strong>
          <span>Credits required: {roi.credits}</span>
          <span>Suggested client billing: {formatINR(roi.minBilling)}-{formatINR(roi.maxBilling)}</span>
          <span>Your credit cost depends on pack selected.</span>
        </div>
      </section>

      <section className="pricing-section-panel">
        <div className="dark-panel-header"><h2>Report Ready but Locked</h2><span>commercial flow</span></div>
        <div className="locked-flow">
          {["Upload data", "Report processed", "Preview visible", "Pitch client", "Use credits", "Download branded report"].map(step => (
            <span key={step}>{step}</span>
          ))}
        </div>
      </section>
    </>
  )
}

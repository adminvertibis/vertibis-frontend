"use client"

import { useEffect, useMemo, useState } from "react"
import { apiClient, Client, Report } from "@/lib/api"
import { ActionInsight, buildActionInsights, formatCurrency } from "@/lib/insights"

function priorityLabel(priority: ActionInsight["priority"]) {
  if (priority === "critical") return "Red"
  if (priority === "warning") return "Yellow"
  return "Green"
}

function pitchText(item: ActionInsight) {
  return `Hello, we reviewed your Vertibis MSME health signals and found: ${item.title}. Suggested next step: ${item.suggestedAction}. Can we discuss this today?`
}

export default function OpportunitiesPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [filter, setFilter] = useState("All")
  const [actioned, setActioned] = useState<string[]>([])
  const [copied, setCopied] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const [clientData, reportData] = await Promise.all([apiClient.getClientsWithLatestScores(), apiClient.getReports()])
        setClients(clientData)
        setReports(reportData)
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load opportunities.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const opportunities = useMemo(() => buildActionInsights(clients, reports), [clients, reports])
  const filtered = opportunities.filter(item => filter === "All" || priorityLabel(item.priority) === filter)
  const totalValue = opportunities.reduce((sum, item) => sum + item.value, 0)
  const feePotential = opportunities.reduce((sum, item) => sum + (item.priority === "opportunity" ? 7500 : 2500), 0)

  const copyPitch = async (item: ActionInsight) => {
    await navigator.clipboard.writeText(pitchText(item))
    setCopied(item.id)
    setTimeout(() => setCopied(""), 1800)
  }

  if (loading) return <div className="dark-empty">Loading income opportunities...</div>
  if (error) return <div className="dark-error">{error}</div>

  return (
    <>
      <div className="workstation-header">
        <div>
          <h1>Pitch & Income Lab</h1>
          <p>Turn risk signals into advisory conversations, audit assignments, and lending referrals.</p>
        </div>
        <a className="dark-btn primary" href="/dashboard/pitch">Open Pitch Templates</a>
      </div>

      <div className="dark-metrics">
        <div className="dark-metric"><span>Detected Opportunities</span><strong>{opportunities.length}</strong><small>from live portfolio</small></div>
        <div className="dark-metric"><span>Client Leakage</span><strong>{formatCurrency(totalValue)}</strong><small>estimated signal value</small></div>
        <div className="dark-metric"><span>Fee Potential</span><strong>{formatCurrency(feePotential)}</strong><small>advisory inventory</small></div>
        <div className="dark-metric"><span>Reports Available</span><strong>{reports.length}</strong><small>proof assets</small></div>
      </div>

      <div className="dark-panel">
        <div className="dark-panel-header">
          <h2>Revenue Action Queue</h2>
          <div style={{ display: "flex", gap: "6px" }}>
            {["All", "Red", "Yellow", "Green"].map(item => (
              <button key={item} className="dark-filter" onClick={() => setFilter(item)} data-active={filter === item}>{item}</button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="dark-muted">No opportunities in this filter.</p>
        ) : (
          <div className="income-list">
            {filtered.map(item => (
              <div key={item.id} className={`income-row ${item.priority}`}>
                <div>
                  <span className="income-priority">{priorityLabel(item.priority)} Action</span>
                  <h3>{item.client}</h3>
                  <p>{item.title}</p>
                  <small>{item.detail}</small>
                </div>
                <div className="income-row-actions">
                  <strong>{item.value ? formatCurrency(item.value) : "Setup"}</strong>
                  <button className="dark-btn" onClick={() => copyPitch(item)}>{copied === item.id ? "Copied" : "Copy Pitch"}</button>
                  <button className="dark-btn primary" onClick={() => setActioned(prev => prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id])}>
                    {actioned.includes(item.id) ? "Marked Done" : item.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

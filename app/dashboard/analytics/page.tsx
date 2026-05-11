"use client"

import { useEffect, useMemo, useState } from "react"
import { apiClient, clientName, clientScore, Client, DashboardStats, Report, reportScore } from "@/lib/api"

function BarChart({ data, maxValue, color = "#0066cc" }: { data: { label: string; value: number }[]; maxValue: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "120px" }}>
      {data.map(item => (
        <div key={item.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
          <div style={{ fontSize: "10px", color: "#888", marginBottom: "4px", fontWeight: 600 }}>{item.value}</div>
          <div style={{ width: "100%", height: `${maxValue ? Math.max((item.value / maxValue) * 90, 4) : 4}px`, background: color, borderRadius: "3px 3px 0 0" }} />
          <div style={{ fontSize: "10px", color: "#888", marginTop: "6px" }}>{item.label}</div>
        </div>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const [clientData, reportData, statsData] = await Promise.all([
          apiClient.getClientsWithLatestScores(),
          apiClient.getReports(),
          apiClient.getDashboardStats(),
        ])
        setClients(clientData)
        setReports(reportData)
        setStats(statsData)
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load analytics.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const scores = clients.map(clientScore).filter(score => score > 0)
  const avgScore = Number(stats?.average_score ?? stats?.avg_health_score ?? (scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0))
  const scoreDistribution = [
    { label: "90-100", value: scores.filter(score => score >= 90).length, color: "#10b981" },
    { label: "75-89", value: scores.filter(score => score >= 75 && score < 90).length, color: "#3b82f6" },
    { label: "50-74", value: scores.filter(score => score >= 50 && score < 75).length, color: "#f59e0b" },
    { label: "0-49", value: scores.filter(score => score > 0 && score < 50).length, color: "#ef4444" },
  ]

  const monthlyReports = useMemo(() => {
    const buckets = new Map<string, number>()
    reports.forEach(report => {
      const rawDate = String(report.generated_at ?? report.created_at ?? "")
      const date = rawDate ? new Date(rawDate) : null
      const label = date && !Number.isNaN(date.getTime()) ? date.toLocaleString("en-IN", { month: "short" }) : "No date"
      buckets.set(label, (buckets.get(label) || 0) + 1)
    })
    return Array.from(buckets.entries()).slice(-6).map(([label, value]) => ({ label, value }))
  }, [reports])

  const topClients = [...clients].filter(client => clientScore(client) > 0).sort((a, b) => clientScore(b) - clientScore(a)).slice(0, 3)
  const attentionClients = [...clients].filter(client => clientScore(client) > 0).sort((a, b) => clientScore(a) - clientScore(b)).slice(0, 3)

  if (loading) return <div className="card">Loading analytics...</div>
  if (error) return <div className="card" style={{ color: "#991b1b", borderColor: "#fecaca", background: "#fee2e2" }}>{error}</div>

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Analytics</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Portfolio health trends from backend clients and reports</p>
      </div>

      <div className="metrics-grid grid-4">
        <div className="metric-card">
          <div className="metric-label">Portfolio Avg Score</div>
          <div className={`metric-value ${avgScore >= 75 ? "success" : avgScore >= 50 ? "warning" : "alert"}`}>{avgScore || "-"}</div>
          <div className="metric-delta">scored clients only</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Reports Generated</div>
          <div className="metric-value">{stats?.total_reports ?? reports.length}</div>
          <div className="metric-delta">available reports</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Scored Clients</div>
          <div className="metric-value success">{scores.length}</div>
          <div className="metric-delta">of {clients.length} clients</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">At Risk</div>
          <div className="metric-value alert">{scores.filter(score => score < 50).length}</div>
          <div className="metric-delta">score below 50</div>
        </div>
      </div>

      {clients.length === 0 && reports.length === 0 ? (
        <div className="card">No analytics yet. Add clients and generate reports to populate this view.</div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
            <div className="card">
              <div className="card-title">Score Distribution</div>
              {scoreDistribution.map(bucket => (
                <div key={bucket.label} style={{ display: "flex", alignItems: "center", gap: "10px", margin: "10px 0" }}>
                  <div style={{ width: "60px", fontSize: "11px" }}>{bucket.label}</div>
                  <div style={{ flex: 1, height: "18px", background: "#f0f2f7", borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{ width: `${clients.length ? (bucket.value / clients.length) * 100 : 0}%`, height: "100%", background: bucket.color }} />
                  </div>
                  <strong style={{ fontSize: "12px" }}>{bucket.value}</strong>
                </div>
              ))}
            </div>
            <div className="card">
              <div className="card-title">Reports by Month</div>
              {monthlyReports.length ? <BarChart data={monthlyReports} maxValue={Math.max(...monthlyReports.map(item => item.value), 1)} color="#10b981" /> : <div className="card-desc">No dated reports available.</div>}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div className="card">
              <div className="card-title">Top Performers</div>
              {topClients.length === 0 ? <div className="card-desc">No scored clients yet.</div> : topClients.map(client => (
                <div key={clientName(client)} style={{ display: "flex", justifyContent: "space-between", padding: "8px", background: "#f8f9fb", borderRadius: "4px", marginTop: "8px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 600 }}>{clientName(client)}</span>
                  <strong style={{ color: "#10b981" }}>{clientScore(client)}</strong>
                </div>
              ))}
            </div>
            <div className="card">
              <div className="card-title">Needs Attention</div>
              {attentionClients.length === 0 ? <div className="card-desc">No scored clients yet.</div> : attentionClients.map(client => (
                <div key={clientName(client)} style={{ display: "flex", justifyContent: "space-between", padding: "8px", background: "#fff5f5", borderRadius: "4px", marginTop: "8px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 600 }}>{clientName(client)}</span>
                  <strong style={{ color: clientScore(client) < 50 ? "#ef4444" : "#f59e0b" }}>{clientScore(client)}</strong>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  )
}

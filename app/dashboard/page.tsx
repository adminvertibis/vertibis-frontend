"use client"

import { useEffect, useState } from "react"
import { apiClient, clientName, clientScore, Client, DashboardStats, reportScore, Report } from "@/lib/api"

function scoreClass(score: number) {
  if (score >= 75) return "success"
  if (score >= 50) return "warning"
  return "alert"
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const [statsData, clientsData, reportsData] = await Promise.all([
          apiClient.getDashboardStats(),
          apiClient.getClientsWithLatestScores(),
          apiClient.getReports(),
        ])
        setStats(statsData)
        setClients(clientsData)
        setReports(reportsData)
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load dashboard.")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  if (loading) return <div className="card">Loading dashboard...</div>
  if (error) return <div className="card" style={{ color: "#991b1b", borderColor: "#fecaca", background: "#fee2e2" }}>{error}</div>

  const scores = clients.map(clientScore).filter(score => score > 0)
  const avgScore = Number(stats?.average_score ?? stats?.avg_health_score ?? (scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0))
  const atRisk = Number(stats?.at_risk_clients ?? clients.filter(client => clientScore(client) > 0 && clientScore(client) < 50).length)
  const credits = Number(stats?.credits_remaining ?? 0)
  const recentReports = reports.slice(0, 5)
  const actionClients = clients.filter(client => {
    const score = clientScore(client)
    return score > 0 && score < 60
  }).slice(0, 3)

  return (
    <>
      <div className="credits-banner">
        <div>
          <div className="credits-text">{credits} Report Credits Remaining</div>
          <div className="credits-subtext">Fetched from your partner account</div>
        </div>
        <div className="credits-number">{credits}</div>
      </div>

      <div className="metrics-grid grid-4">
        <div className="metric-card">
          <div className="metric-label">Total Clients</div>
          <div className="metric-value">{stats?.total_clients ?? clients.length}</div>
          <div className="metric-delta">partner scoped</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Average Score</div>
          <div className={`metric-value ${scoreClass(avgScore)}`}>{avgScore || "-"}</div>
          <div className="metric-delta">out of 100</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">At Risk Clients</div>
          <div className="metric-value alert">{atRisk}</div>
          <div className="metric-delta">score below 50</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Reports Generated</div>
          <div className="metric-value">{stats?.total_reports ?? reports.length}</div>
          <div className="metric-delta">available reports</div>
        </div>
      </div>

      {actionClients.length > 0 && (
        <div className="action-engine">
          <div className="action-engine-title">Priority Actions</div>
          <div className="action-list">
            {actionClients.map(client => (
              <div key={clientName(client)} className="action-item urgent">
                <div className="action-left">
                  <div className="action-title">{clientName(client)}</div>
                  <div className="action-details">
                    <span>Latest score: {clientScore(client)}</span>
                    <span>Review uploads and advisory plan</span>
                  </div>
                </div>
                <a className="action-cta" href="/dashboard/reports">Generate Report</a>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="table-card">
        <div className="table-header">
          <div className="table-title">Recent Reports</div>
        </div>
        {recentReports.length === 0 ? (
          <div className="card-desc" style={{ padding: "16px" }}>No reports are available yet. Generate a report after uploading client data.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Health Score</th>
                <th>Generated</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentReports.map(report => (
                <tr key={String(report.id ?? report.report_id ?? `${report.client_name}-${report.created_at}`)}>
                  <td style={{ fontWeight: 600 }}>{String(report.client_name ?? report.business_name ?? "Client")}</td>
                  <td><span className={`metric-value ${scoreClass(reportScore(report))}`} style={{ fontSize: "14px" }}>{reportScore(report) || "-"}</span></td>
                  <td>{String(report.generated_at ?? report.created_at ?? "-")}</td>
                  <td><span className="badge badge-blue">{String(report.status ?? "Generated")}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

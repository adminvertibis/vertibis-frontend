"use client"

import { useEffect, useState } from "react"
import { apiClient, DashboardStats, Report } from "@/lib/api"

const PACKAGES = [
  { id: 1, credits: 10, price: 1999, label: "Starter" },
  { id: 2, credits: 25, price: 3999, label: "Growth" },
  { id: 3, credits: 50, price: 6999, label: "Professional" },
  { id: 4, credits: 100, price: 11999, label: "Enterprise" },
]

export default function CreditsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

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

  if (loading) return <div className="card">Loading credits...</div>
  if (error) return <div className="card" style={{ color: "#991b1b", borderColor: "#fecaca", background: "#fee2e2" }}>{error}</div>

  const balance = Number(stats?.credits_remaining ?? 0)
  const used = Number(stats?.credits_used ?? reports.length)

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Report Credits</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Credit balance from backend stats</p>
      </div>

      <div className="metrics-grid grid-4">
        <div className="metric-card" style={{ borderLeft: "4px solid #0066cc" }}><div className="metric-label">Current Balance</div><div className="metric-value" style={{ color: "#0066cc" }}>{balance}</div><div className="metric-delta">credits available</div></div>
        <div className="metric-card"><div className="metric-label">Used</div><div className="metric-value">{used}</div><div className="metric-delta">reports or backend usage</div></div>
        <div className="metric-card"><div className="metric-label">Reports</div><div className="metric-value">{reports.length}</div><div className="metric-delta">generated reports</div></div>
        <div className="metric-card"><div className="metric-label">Low Balance</div><div className={`metric-value ${balance <= 5 ? "alert" : "success"}`}>{balance <= 5 ? "Yes" : "No"}</div><div className="metric-delta">threshold: 5 credits</div></div>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ fontSize: "13px", fontWeight: 600, color: "#666", marginBottom: "12px", textTransform: "uppercase" }}>Purchase Credits</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
          {PACKAGES.map(pkg => (
            <button key={pkg.id} type="button" onClick={() => setSelected(pkg.id)} className="metric-card" style={{ textAlign: "left", cursor: "pointer", border: `2px solid ${selected === pkg.id ? "#0066cc" : "#e3e6f0"}` }}>
              <div className="metric-label">{pkg.label}</div>
              <div className="metric-value">{pkg.credits}</div>
              <div className="metric-delta">credits for Rs {pkg.price.toLocaleString("en-IN")}</div>
            </button>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "12px" }}>
          <button className="btn btn-primary" disabled={!selected}>Proceed to Payment</button>
        </div>
        <p className="form-hint" style={{ textAlign: "right" }}>Payment endpoint was not provided, so this button is intentionally not wired to a secret-bearing frontend call.</p>
      </div>

      <div className="table-card">
        <div className="table-header"><div className="table-title">Credit Usage from Reports</div></div>
        {reports.length === 0 ? (
          <div style={{ padding: "16px", fontSize: "13px", color: "#666" }}>No report usage found.</div>
        ) : (
          <table>
            <thead><tr><th>Date</th><th>Client</th><th>Transaction</th><th>Credits</th></tr></thead>
            <tbody>
              {reports.map(report => (
                <tr key={String(report.id ?? report.report_id ?? report.created_at)}>
                  <td>{String(report.generated_at ?? report.created_at ?? "-")}</td>
                  <td>{String(report.client_name ?? report.business_name ?? "Client")}</td>
                  <td>Report Generated</td>
                  <td style={{ color: "#ef4444", fontWeight: 700 }}>-1</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

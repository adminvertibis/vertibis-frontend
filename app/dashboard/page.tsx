"use client"

import { useEffect, useState } from "react"

export default function DashboardPage() {
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await fetch("http://localhost:8000/api/v1/ca/sample-report")
        const data = await response.json()
        setReport(data)
      } catch (error) {
        console.error("Error fetching report:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchReport()
  }, [])

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <>
      <div className="credits-banner">
        <div>
          <div className="credits-text">50 Free Credits Remaining</div>
          <div className="credits-subtext">Expires: 31 December 2026</div>
        </div>
        <div className="credits-number">50</div>
      </div>

      <div className="action-engine">
        <div className="action-engine-title">🚀 YOUR NEXT 3 ACTIONS (This Week)</div>
        <div className="action-list">
          <div className="action-item urgent">
            <div className="action-left">
              <div className="action-title">Generate Reports for Clients Ready</div>
              <div className="action-details">
                <div>
                  <strong>Potential:</strong> <span style={{ color: "#0066cc" }}>₹18,000</span>
                </div>
                <div>
                  <strong>Time:</strong> 1.5 hours
                </div>
              </div>
            </div>
            <button className="action-cta">Generate Now →</button>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ fontSize: "13px", fontWeight: 600, color: "#666", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.3px" }}>
          Health Score Overview
        </h3>
        {report && (
          <div className="metrics-grid grid-4">
            <div className="metric-card">
              <div className="metric-label">Total Score</div>
              <div className={`metric-value ${report.report.health_score > 75 ? "success" : report.report.health_score > 50 ? "warning" : "alert"}`}>
                {report.report.health_score}
              </div>
              <div className="metric-delta">out of 100</div>
            </div>
            {Object.entries(report.report.score_breakdown || {}).map(([key, value]: [string, any]) => (
              <div key={key} className="metric-card">
                <div className="metric-label">{key.replace(/_/g, " ")}</div>
                <div className="metric-value">{value}</div>
                <div className="metric-delta">/ 25 points</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">Issues Detected</div>
        <ul style={{ listStyle: "none" }}>
          {report?.report.issues?.map((issue: string, i: number) => (
            <li key={i} style={{ fontSize: "13px", color: "#555", padding: "8px 0", borderBottom: "1px solid #f0f2f7" }}>
              • {issue}
            </li>
          ))}
        </ul>
      </div>

      <div className="card" style={{ background: "#f0f9ff", borderColor: "#93c5fd" }}>
        <div className="card-title" style={{ color: "#1e40af" }}>💡 Advisory</div>
        <div className="card-desc">{report?.report.advisory}</div>
      </div>
    </>
  )
}
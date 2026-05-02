"use client"

import { useState } from "react"

const CLIENTS = [
  { id: 1, name: "Sharma Textiles Pvt Ltd", type: "Manufacturing", score: 82, gst: "27AABCS1234A1Z5", lastUpdated: "28 Apr 2026", status: "Active", consent: "Signed", trend: "+4" },
  { id: 2, name: "Mehta Electronics", type: "Trading", score: 67, gst: "07AABCM5678B2Z1", lastUpdated: "25 Apr 2026", status: "Active", consent: "Signed", trend: "-2" },
  { id: 3, name: "Patel Foods & Beverages", type: "FMCG", score: 91, gst: "24AABCP9012C3Z8", lastUpdated: "30 Apr 2026", status: "Active", consent: "Signed", trend: "+6" },
  { id: 4, name: "Gupta Construction Co.", type: "Construction", score: 43, gst: "09AABCG3456D4Z2", lastUpdated: "20 Apr 2026", status: "At Risk", consent: "Signed", trend: "-8" },
  { id: 5, name: "Reddy IT Solutions", type: "Services", score: 78, gst: "36AABCR7890E5Z6", lastUpdated: "27 Apr 2026", status: "Active", consent: "Pending", trend: "+1" },
  { id: 6, name: "Singh Logistics Ltd", type: "Logistics", score: 55, gst: "03AABCS2345F6Z9", lastUpdated: "22 Apr 2026", status: "Needs Review", consent: "Signed", trend: "-3" },
  { id: 7, name: "Kapoor Pharma Distributors", type: "Pharma", score: 88, gst: "08AABCK6789G7Z3", lastUpdated: "29 Apr 2026", status: "Active", consent: "Signed", trend: "+2" },
  { id: 8, name: "Joshi Auto Parts", type: "Auto Ancillary", score: 36, gst: "27AABCJ1234H8Z7", lastUpdated: "15 Apr 2026", status: "At Risk", consent: "Expired", trend: "-12" },
]

function scoreColor(score: number) {
  if (score >= 75) return "success"
  if (score >= 55) return "warning"
  return "alert"
}

function statusBadge(status: string) {
  if (status === "Active") return "badge-green"
  if (status === "Needs Review") return "badge-yellow"
  return "badge-red"
}

export default function PortfolioPage() {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("All")

  const filtered = CLIENTS.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.type.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === "All" ||
      (filter === "At Risk" && c.score < 55) ||
      (filter === "Healthy" && c.score >= 75) ||
      (filter === "Needs Review" && c.score >= 55 && c.score < 75)
    return matchSearch && matchFilter
  })

  const avgScore = Math.round(CLIENTS.reduce((s, c) => s + c.score, 0) / CLIENTS.length)
  const atRisk = CLIENTS.filter(c => c.score < 55).length
  const healthy = CLIENTS.filter(c => c.score >= 75).length
  const pendingConsent = CLIENTS.filter(c => c.consent !== "Signed").length

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Client Portfolio</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Manage and monitor all your MSME clients</p>
      </div>

      <div className="metrics-grid grid-4" style={{ marginBottom: "20px" }}>
        <div className="metric-card">
          <div className="metric-label">Total Clients</div>
          <div className="metric-value">{CLIENTS.length}</div>
          <div className="metric-delta">+2 this month</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Avg Health Score</div>
          <div className={`metric-value ${avgScore >= 75 ? "success" : avgScore >= 55 ? "warning" : "alert"}`}>{avgScore}</div>
          <div className="metric-delta">out of 100</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">At Risk</div>
          <div className="metric-value alert">{atRisk}</div>
          <div className="metric-delta">need immediate attention</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Consent Pending</div>
          <div className="metric-value warning">{pendingConsent}</div>
          <div className="metric-delta">require follow-up</div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <div className="table-title">All Clients ({filtered.length})</div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Search clients..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="form-input"
              style={{ width: "180px", padding: "6px 10px", fontSize: "12px" }}
            />
            {["All", "Healthy", "Needs Review", "At Risk"].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="btn"
                style={{
                  fontSize: "11px",
                  padding: "5px 10px",
                  background: filter === f ? "#0066cc" : "white",
                  color: filter === f ? "white" : "#555",
                  borderColor: filter === f ? "#0066cc" : "#d0d7e8",
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Client Name</th>
              <th>Type</th>
              <th>Health Score</th>
              <th>Trend</th>
              <th>GST Number</th>
              <th>Consent</th>
              <th>Last Updated</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(client => (
              <tr key={client.id}>
                <td style={{ fontWeight: 600, color: "#1a1a1a" }}>{client.name}</td>
                <td>{client.type}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{
                      width: "40px", height: "6px", borderRadius: "3px",
                      background: "#e3e6f0", overflow: "hidden"
                    }}>
                      <div style={{
                        width: `${client.score}%`, height: "100%",
                        background: client.score >= 75 ? "#10b981" : client.score >= 55 ? "#f59e0b" : "#ef4444",
                        borderRadius: "3px"
                      }} />
                    </div>
                    <span className={`metric-value ${scoreColor(client.score)}`} style={{ fontSize: "14px", marginBottom: 0 }}>
                      {client.score}
                    </span>
                  </div>
                </td>
                <td>
                  <span style={{ color: client.trend.startsWith("+") ? "#10b981" : "#ef4444", fontWeight: 600, fontSize: "12px" }}>
                    {client.trend.startsWith("+") ? "▲" : "▼"} {client.trend.replace("-", "")}
                  </span>
                </td>
                <td style={{ fontFamily: "monospace", fontSize: "12px" }}>{client.gst}</td>
                <td>
                  <span className={`badge ${client.consent === "Signed" ? "badge-green" : client.consent === "Pending" ? "badge-yellow" : "badge-red"}`}>
                    {client.consent}
                  </span>
                </td>
                <td style={{ color: "#888", fontSize: "12px" }}>{client.lastUpdated}</td>
                <td><span className={`badge ${statusBadge(client.status)}`}>{client.status}</span></td>
                <td>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button className="btn" style={{ fontSize: "11px", padding: "4px 8px" }}>View</button>
                    <button className="btn" style={{ fontSize: "11px", padding: "4px 8px", color: "#0066cc", borderColor: "#0066cc" }}>Report</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

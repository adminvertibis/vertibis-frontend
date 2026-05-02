"use client"

import { useState } from "react"

const OPPORTUNITIES = [
  {
    id: 1,
    client: "Gupta Construction Co.",
    type: "GST Advisory",
    issue: "3 months of pending GST reconciliation",
    potential: 18000,
    effort: "2 hrs",
    priority: "urgent",
    status: "New",
    score: 43,
  },
  {
    id: 2,
    client: "Joshi Auto Parts",
    type: "Tax Planning",
    issue: "ITR not filed for FY 2024–25",
    potential: 25000,
    effort: "3 hrs",
    priority: "urgent",
    status: "New",
    score: 36,
  },
  {
    id: 3,
    client: "Mehta Electronics",
    type: "Banking Advisory",
    issue: "Irregular cash flow — OD facility recommended",
    potential: 15000,
    effort: "1.5 hrs",
    priority: "important",
    status: "In Progress",
    score: 67,
  },
  {
    id: 4,
    client: "Singh Logistics Ltd",
    type: "Working Capital",
    issue: "High receivables vs payables mismatch",
    potential: 30000,
    effort: "4 hrs",
    priority: "important",
    status: "New",
    score: 55,
  },
  {
    id: 5,
    client: "Reddy IT Solutions",
    type: "Compliance Review",
    issue: "Consent not collected — cannot generate report",
    potential: 8000,
    effort: "0.5 hrs",
    priority: "opportunity",
    status: "Blocked",
    score: 78,
  },
  {
    id: 6,
    client: "Sharma Textiles Pvt Ltd",
    type: "MSME Loan Advisory",
    issue: "Score 82 — eligible for collateral-free loan",
    potential: 50000,
    effort: "2 hrs",
    priority: "opportunity",
    status: "New",
    score: 82,
  },
]

const ADVISORY_TYPES = [
  { type: "GST Advisory", icon: "📋", desc: "Reconciliation, filing, notices", fee: "₹8,000–₹20,000" },
  { type: "Tax Planning", icon: "💼", desc: "ITR, advance tax, deductions", fee: "₹12,000–₹30,000" },
  { type: "MSME Loan Advisory", icon: "🏦", desc: "Loan eligibility, documentation", fee: "₹15,000–₹50,000" },
  { type: "Working Capital", icon: "💰", desc: "Cash flow, OD, invoice discounting", fee: "₹10,000–₹35,000" },
]

export default function OpportunitiesPage() {
  const [filter, setFilter] = useState("All")
  const [actioned, setActioned] = useState<number[]>([])

  const filtered = OPPORTUNITIES.filter(o =>
    filter === "All" || o.type === filter || o.priority === filter.toLowerCase()
  )

  const totalPotential = OPPORTUNITIES.reduce((s, o) => s + o.potential, 0)
  const urgentCount = OPPORTUNITIES.filter(o => o.priority === "urgent").length
  const inProgress = OPPORTUNITIES.filter(o => o.status === "In Progress").length

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Income Opportunities</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Advisory opportunities identified from your client health scores</p>
      </div>

      <div className="metrics-grid grid-4" style={{ marginBottom: "20px" }}>
        <div className="metric-card" style={{ borderLeft: "4px solid #0066cc" }}>
          <div className="metric-label">Total Potential</div>
          <div className="metric-value" style={{ color: "#0066cc" }}>₹{(totalPotential / 1000).toFixed(0)}K</div>
          <div className="metric-delta">this month</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Opportunities</div>
          <div className="metric-value">{OPPORTUNITIES.length}</div>
          <div className="metric-delta">identified</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Urgent Actions</div>
          <div className="metric-value alert">{urgentCount}</div>
          <div className="metric-delta">need immediate follow-up</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">In Progress</div>
          <div className="metric-value warning">{inProgress}</div>
          <div className="metric-delta">being pursued</div>
        </div>
      </div>

      <div className="action-engine" style={{ marginBottom: "20px" }}>
        <div className="action-engine-title">🚀 TOP OPPORTUNITIES THIS WEEK</div>
        <div className="action-list">
          {OPPORTUNITIES.filter(o => o.priority === "urgent" || o.potential >= 25000).slice(0, 3).map(o => (
            <div key={o.id} className={`action-item ${o.priority}`}>
              <div className="action-left">
                <div className="action-title">{o.client} — {o.type}</div>
                <div className="action-details">
                  <span><strong>Potential:</strong> <span style={{ color: "#0066cc" }}>₹{o.potential.toLocaleString("en-IN")}</span></span>
                  <span><strong>Time:</strong> {o.effort}</span>
                  <span style={{ color: "#888" }}>{o.issue}</span>
                </div>
              </div>
              <button
                className="action-cta"
                onClick={() => setActioned(prev => [...prev, o.id])}
                style={actioned.includes(o.id) ? { color: "#10b981", borderColor: "#10b981" } : {}}
              >
                {actioned.includes(o.id) ? "✓ Actioned" : "Take Action →"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="table-card" style={{ marginBottom: "20px" }}>
        <div className="table-header">
          <div className="table-title">All Opportunities ({filtered.length})</div>
          <div style={{ display: "flex", gap: "6px" }}>
            {["All", "urgent", "important", "opportunity"].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="btn"
                style={{
                  fontSize: "11px",
                  padding: "5px 10px",
                  textTransform: "capitalize",
                  background: filter === f ? "#0066cc" : "white",
                  color: filter === f ? "white" : "#555",
                  borderColor: filter === f ? "#0066cc" : "#d0d7e8",
                }}
              >
                {f === "All" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Client</th>
              <th>Advisory Type</th>
              <th>Issue</th>
              <th>Potential Fee</th>
              <th>Effort</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => (
              <tr key={o.id}>
                <td style={{ fontWeight: 600, color: "#1a1a1a" }}>
                  <div>{o.client}</div>
                  <div style={{ fontSize: "11px", color: "#888" }}>Score: {o.score}</div>
                </td>
                <td>
                  <span className="badge badge-blue">{o.type}</span>
                </td>
                <td style={{ fontSize: "12px", color: "#555", maxWidth: "200px" }}>{o.issue}</td>
                <td style={{ fontWeight: 700, color: "#0066cc" }}>₹{o.potential.toLocaleString("en-IN")}</td>
                <td style={{ fontSize: "12px", color: "#888" }}>{o.effort}</td>
                <td>
                  <span className={`badge ${o.priority === "urgent" ? "badge-red" : o.priority === "important" ? "badge-yellow" : "badge-green"}`}>
                    {o.priority.charAt(0).toUpperCase() + o.priority.slice(1)}
                  </span>
                </td>
                <td>
                  <span className={`badge ${o.status === "New" ? "badge-blue" : o.status === "In Progress" ? "badge-yellow" : "badge-red"}`}>
                    {o.status}
                  </span>
                </td>
                <td>
                  <button
                    className="btn"
                    style={{ fontSize: "11px", padding: "4px 8px", color: actioned.includes(o.id) ? "#10b981" : "#0066cc", borderColor: actioned.includes(o.id) ? "#10b981" : "#0066cc" }}
                    onClick={() => setActioned(prev => prev.includes(o.id) ? prev.filter(i => i !== o.id) : [...prev, o.id])}
                  >
                    {actioned.includes(o.id) ? "✓ Done" : "Action"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <h3 style={{ fontSize: "13px", fontWeight: 600, color: "#666", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.3px" }}>
          Advisory Fee Guide
        </h3>
        <div className="metrics-grid grid-4">
          {ADVISORY_TYPES.map(a => (
            <div key={a.type} className="metric-card" style={{ cursor: "pointer" }}>
              <div style={{ fontSize: "22px", marginBottom: "8px" }}>{a.icon}</div>
              <div className="metric-label">{a.type}</div>
              <div style={{ fontSize: "13px", fontWeight: 700, color: "#0066cc", marginBottom: "4px" }}>{a.fee}</div>
              <div style={{ fontSize: "11px", color: "#888" }}>{a.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

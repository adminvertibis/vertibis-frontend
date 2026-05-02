"use client"

import { useState } from "react"

const CONSENTS = [
  { id: 1, client: "Sharma Textiles Pvt Ltd", email: "accounts@sharmatextiles.com", phone: "+91 98201 12345", status: "Signed", dateSigned: "15 Mar 2026", expires: "15 Mar 2027", method: "Digital" },
  { id: 2, client: "Mehta Electronics", email: "mehta.elec@gmail.com", phone: "+91 90001 23456", status: "Signed", dateSigned: "10 Feb 2026", expires: "10 Feb 2027", method: "Digital" },
  { id: 3, client: "Patel Foods & Beverages", email: "finance@patelfoods.co.in", phone: "+91 97531 34567", status: "Signed", dateSigned: "01 Apr 2026", expires: "01 Apr 2027", method: "Physical" },
  { id: 4, client: "Gupta Construction Co.", email: "guptaconstruction@yahoo.com", phone: "+91 88001 45678", status: "Signed", dateSigned: "20 Jan 2026", expires: "20 Jan 2027", method: "Digital" },
  { id: 5, client: "Reddy IT Solutions", email: "cfo@reddyit.com", phone: "+91 99001 56789", status: "Pending", dateSigned: "—", expires: "—", method: "—" },
  { id: 6, client: "Singh Logistics Ltd", email: "accounts@singhlogistics.in", phone: "+91 81001 67890", status: "Signed", dateSigned: "05 Mar 2026", expires: "05 Mar 2027", method: "Digital" },
  { id: 7, client: "Kapoor Pharma Distributors", email: "kapoor.pharma@gmail.com", phone: "+91 91001 78901", status: "Signed", dateSigned: "22 Apr 2026", expires: "22 Apr 2027", method: "Digital" },
  { id: 8, client: "Joshi Auto Parts", email: "joshiauto@hotmail.com", phone: "+91 87001 89012", status: "Expired", dateSigned: "20 Apr 2025", expires: "20 Apr 2026", method: "Digital" },
]

function consentBadge(status: string) {
  if (status === "Signed") return "badge-green"
  if (status === "Pending") return "badge-yellow"
  return "badge-red"
}

export default function ConsentPage() {
  const [sent, setSent] = useState<number[]>([])
  const [filter, setFilter] = useState("All")

  const filtered = CONSENTS.filter(c =>
    filter === "All" || c.status === filter
  )

  const signed = CONSENTS.filter(c => c.status === "Signed").length
  const pending = CONSENTS.filter(c => c.status === "Pending").length
  const expired = CONSENTS.filter(c => c.status === "Expired").length

  const handleSendReminder = (id: number) => {
    setSent(prev => [...prev, id])
  }

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Consent Tracker</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Track DPDP-compliant data-sharing consent for all clients</p>
      </div>

      <div className="metrics-grid grid-4" style={{ marginBottom: "20px" }}>
        <div className="metric-card">
          <div className="metric-label">Total Clients</div>
          <div className="metric-value">{CONSENTS.length}</div>
          <div className="metric-delta">in portfolio</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Consent Signed</div>
          <div className="metric-value success">{signed}</div>
          <div className="metric-delta">{Math.round((signed / CONSENTS.length) * 100)}% coverage</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Pending</div>
          <div className="metric-value warning">{pending}</div>
          <div className="metric-delta">awaiting signature</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Expired</div>
          <div className="metric-value alert">{expired}</div>
          <div className="metric-delta">need renewal</div>
        </div>
      </div>

      {(pending > 0 || expired > 0) && (
        <div className="action-engine" style={{ marginBottom: "20px" }}>
          <div className="action-engine-title">⚠️ CONSENT ACTIONS REQUIRED</div>
          <div className="action-list">
            {CONSENTS.filter(c => c.status === "Expired").map(c => (
              <div key={c.id} className="action-item urgent">
                <div className="action-left">
                  <div className="action-title">{c.client} — Consent Expired</div>
                  <div className="action-details">
                    <span>Expired: {c.expires}</span>
                    <span>Email: {c.email}</span>
                  </div>
                </div>
                <button
                  className="action-cta"
                  onClick={() => handleSendReminder(c.id)}
                  style={sent.includes(c.id) ? { color: "#10b981", borderColor: "#10b981" } : {}}
                >
                  {sent.includes(c.id) ? "✓ Reminder Sent" : "Renew Consent →"}
                </button>
              </div>
            ))}
            {CONSENTS.filter(c => c.status === "Pending").map(c => (
              <div key={c.id} className="action-item important">
                <div className="action-left">
                  <div className="action-title">{c.client} — Consent Not Received</div>
                  <div className="action-details">
                    <span>Email: {c.email}</span>
                    <span>Phone: {c.phone}</span>
                  </div>
                </div>
                <button
                  className="action-cta"
                  onClick={() => handleSendReminder(c.id)}
                  style={sent.includes(c.id) ? { color: "#10b981", borderColor: "#10b981" } : {}}
                >
                  {sent.includes(c.id) ? "✓ Reminder Sent" : "Send Reminder →"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="table-card">
        <div className="table-header">
          <div className="table-title">Consent Status ({filtered.length})</div>
          <div style={{ display: "flex", gap: "8px" }}>
            {["All", "Signed", "Pending", "Expired"].map(f => (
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
            <button className="btn btn-primary" style={{ fontSize: "11px", padding: "5px 10px" }}>
              + Collect Consent
            </button>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Client</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Date Signed</th>
              <th>Expires</th>
              <th>Method</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600, color: "#1a1a1a" }}>{c.client}</td>
                <td style={{ fontSize: "12px", color: "#666" }}>{c.email}</td>
                <td style={{ fontSize: "12px", color: "#666" }}>{c.phone}</td>
                <td><span className={`badge ${consentBadge(c.status)}`}>{c.status}</span></td>
                <td style={{ fontSize: "12px" }}>{c.dateSigned}</td>
                <td style={{ fontSize: "12px", color: c.status === "Expired" ? "#ef4444" : "#555" }}>{c.expires}</td>
                <td>
                  {c.method !== "—" && (
                    <span className="badge badge-blue">{c.method}</span>
                  )}
                  {c.method === "—" && <span style={{ color: "#aaa", fontSize: "12px" }}>—</span>}
                </td>
                <td>
                  {c.status === "Signed" ? (
                    <button className="btn" style={{ fontSize: "11px", padding: "4px 8px" }}>View PDF</button>
                  ) : (
                    <button
                      className="btn"
                      style={{ fontSize: "11px", padding: "4px 8px", color: "#0066cc", borderColor: "#0066cc" }}
                      onClick={() => handleSendReminder(c.id)}
                    >
                      {sent.includes(c.id) ? "✓ Sent" : "Send Link"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ background: "#f0f9ff", borderColor: "#93c5fd" }}>
        <div className="card-title" style={{ color: "#1e40af" }}>🔒 DPDP Act 2023 Compliance</div>
        <div className="card-desc">
          Consent is collected per the Digital Personal Data Protection Act 2023. All client data is processed only after explicit consent is obtained.
          Consent is valid for 12 months and automatically prompts renewal 30 days before expiry.
        </div>
      </div>
    </>
  )
}

"use client"

import { useEffect, useState } from "react"
import { apiClient, clientId, clientName, Client } from "@/lib/api"

function normalizeStatus(status: unknown) {
  const value = String(status || "Pending").toLowerCase()
  if (value.includes("sign") || value.includes("active") || value === "approved") return "Signed"
  if (value.includes("expire")) return "Expired"
  return "Pending"
}

function badge(status: string) {
  if (status === "Signed") return "badge-green"
  if (status === "Expired") return "badge-red"
  return "badge-yellow"
}

export default function ConsentPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [filter, setFilter] = useState("All")
  const [sent, setSent] = useState<string[]>([])
  const [savingId, setSavingId] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        setClients(await apiClient.getClients())
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load consent data.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const rows = clients.map(client => ({ client, status: normalizeStatus(client.consent_status) }))
  const filtered = rows.filter(row => filter === "All" || row.status === filter)
  const signed = rows.filter(row => row.status === "Signed").length
  const pending = rows.filter(row => row.status === "Pending").length
  const expired = rows.filter(row => row.status === "Expired").length

  const sendConsentRequest = async (client: Client) => {
    const id = clientId(client)
    if (!id) return

    setSavingId(id)
    setError("")
    try {
      const updated = await apiClient.requestClientConsent(id)
      setClients(prev => prev.map(item => clientId(item) === id ? { ...item, ...updated.client } : item))
      if (updated.whatsapp_url) window.open(updated.whatsapp_url, "_blank", "noopener,noreferrer")
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to create WhatsApp consent request.")
    } finally {
      setSavingId("")
    }
  }

  if (loading) return <div className="card">Loading consent tracker...</div>
  if (error) return <div className="card" style={{ color: "#991b1b", borderColor: "#fecaca", background: "#fee2e2" }}>{error}</div>

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Consent Tracker</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Consent status for partner-scoped clients</p>
      </div>

      <div className="metrics-grid grid-4">
        <div className="metric-card"><div className="metric-label">Total Clients</div><div className="metric-value">{clients.length}</div><div className="metric-delta">in portfolio</div></div>
        <div className="metric-card"><div className="metric-label">Signed</div><div className="metric-value success">{signed}</div><div className="metric-delta">{clients.length ? Math.round((signed / clients.length) * 100) : 0}% coverage</div></div>
        <div className="metric-card"><div className="metric-label">Pending</div><div className="metric-value warning">{pending}</div><div className="metric-delta">awaiting consent</div></div>
        <div className="metric-card"><div className="metric-label">Expired</div><div className="metric-value alert">{expired}</div><div className="metric-delta">renewal needed</div></div>
      </div>

      {(pending > 0 || expired > 0) && (
        <div className="action-engine">
          <div className="action-engine-title">Consent Actions Required</div>
          <div className="action-list">
            {rows.filter(row => row.status !== "Signed").slice(0, 3).map(({ client, status }) => (
              <div key={clientName(client)} className={`action-item ${status === "Expired" ? "urgent" : "important"}`}>
                <div className="action-left">
                  <div className="action-title">{clientName(client)}</div>
                  <div className="action-details">
                    <span>Status: {status}</span>
                    <span>{String(client.phone ?? client.email ?? "No contact on file")}</span>
                  </div>
                </div>
                <button className="action-cta" disabled={savingId === clientId(client)} onClick={() => sendConsentRequest(client)}>
                  {savingId === clientId(client) ? "Sending..." : "Send WhatsApp Consent"}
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
            {["All", "Signed", "Pending", "Expired"].map(item => (
              <button key={item} className="btn" onClick={() => setFilter(item)} style={{ fontSize: "11px", padding: "5px 10px", background: filter === item ? "#0066cc" : "white", color: filter === item ? "white" : "#555" }}>{item}</button>
            ))}
          </div>
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: "16px", fontSize: "13px", color: "#666" }}>No clients match this consent filter.</div>
        ) : (
          <table>
            <thead><tr><th>Client</th><th>Email</th><th>Phone</th><th>Status</th><th>Signed</th><th>Expires</th><th>Action</th></tr></thead>
            <tbody>
              {filtered.map(({ client, status }) => (
                <tr key={clientName(client)}>
                  <td style={{ fontWeight: 600 }}>{clientName(client)}</td>
                  <td>{String(client.email ?? "-")}</td>
                  <td>{String(client.phone ?? "-")}</td>
                  <td><span className={`badge ${badge(status)}`}>{status}</span></td>
                  <td>{String(client.consent_signed_at ?? "-")}</td>
                  <td>{String(client.consent_expires_at ?? "-")}</td>
                  <td style={{ display: "flex", gap: "8px" }}>
                    {status === "Signed" ? (
                      <span style={{ color: "#16a34a", fontSize: "12px", fontWeight: 600 }}>Ready</span>
                    ) : (
                      <button className="btn" disabled={savingId === clientId(client)} onClick={() => sendConsentRequest(client)}>
                        {savingId === clientId(client) ? "Sending..." : "Send WhatsApp"}
                      </button>
                    )}
                    <button className="btn" onClick={() => setSent(prev => [...prev, clientName(client)])}>{sent.includes(clientName(client)) ? "Sent" : "Reminder"}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

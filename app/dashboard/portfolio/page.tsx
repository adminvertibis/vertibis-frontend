"use client"

import { useEffect, useMemo, useState } from "react"
import { apiClient, clientId, clientName, clientScore, Client } from "@/lib/api"

function scoreClass(score: number) {
  if (score >= 75) return "success"
  if (score >= 50) return "warning"
  return "alert"
}

function statusFor(score: number) {
  if (score >= 75) return "Healthy"
  if (score >= 50) return "Needs Review"
  if (score > 0) return "At Risk"
  return "No Score"
}

export default function PortfolioPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("All")
  const [showCreate, setShowCreate] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", phone: "", gstin: "", industry: "" })

  const loadClients = async () => {
    setLoading(true)
    setError("")
    try {
      setClients(await apiClient.getClientsWithLatestScores())
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to load clients.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [])

  const filtered = useMemo(() => {
    return clients.filter(client => {
      const score = clientScore(client)
      const text = [clientName(client), client.industry, client.business_type, client.gstin, client.gst_number].join(" ").toLowerCase()
      const matchesSearch = text.includes(search.toLowerCase())
      const matchesFilter = filter === "All" || statusFor(score) === filter
      return matchesSearch && matchesFilter
    })
  }, [clients, filter, search])

  const scores = clients.map(clientScore).filter(score => score > 0)
  const avgScore = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0
  const atRisk = clients.filter(client => statusFor(clientScore(client)) === "At Risk").length
  const noScore = clients.filter(client => clientScore(client) === 0).length

  const createClient = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      await apiClient.createClient({
        name: form.name,
        client_name: form.name,
        email: form.email,
        phone: form.phone,
        gstin: form.gstin,
        industry: form.industry,
      })
      setForm({ name: "", email: "", phone: "", gstin: "", industry: "" })
      setShowCreate(false)
      await loadClients()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to create client.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Client Portfolio</h2>
          <p style={{ fontSize: "13px", color: "#666" }}>Partner-scoped MSME clients from the backend</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(value => !value)}>+ Add Client</button>
      </div>

      {error && <div className="card" style={{ color: "#991b1b", borderColor: "#fecaca", background: "#fee2e2" }}>{error}</div>}

      <div className="metrics-grid grid-4">
        <div className="metric-card">
          <div className="metric-label">Total Clients</div>
          <div className="metric-value">{clients.length}</div>
          <div className="metric-delta">visible to this partner</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Avg Health Score</div>
          <div className={`metric-value ${scoreClass(avgScore)}`}>{avgScore || "-"}</div>
          <div className="metric-delta">computed from scored clients</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">At Risk</div>
          <div className="metric-value alert">{atRisk}</div>
          <div className="metric-delta">score below 50</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">No Score Yet</div>
          <div className="metric-value warning">{noScore}</div>
          <div className="metric-delta">upload data to score</div>
        </div>
      </div>

      {showCreate && (
        <form className="card" onSubmit={createClient}>
          <div className="card-title">Create Client</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "10px" }}>
            <input className="form-input" placeholder="Business name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <input className="form-input" type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <input className="form-input" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <input className="form-input" placeholder="GSTIN" value={form.gstin} onChange={e => setForm({ ...form, gstin: e.target.value.toUpperCase() })} />
            <input className="form-input" placeholder="Industry" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "12px" }}>
            <button type="button" className="btn" onClick={() => setShowCreate(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Client"}</button>
          </div>
        </form>
      )}

      <div className="table-card">
        <div className="table-header">
          <div className="table-title">{loading ? "Loading clients..." : `All Clients (${filtered.length})`}</div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input className="form-input" style={{ width: "200px", padding: "6px 10px" }} placeholder="Search clients..." value={search} onChange={e => setSearch(e.target.value)} />
            {["All", "Healthy", "Needs Review", "At Risk", "No Score"].map(item => (
              <button key={item} className="btn" onClick={() => setFilter(item)} style={{ fontSize: "11px", padding: "5px 10px", background: filter === item ? "#0066cc" : "white", color: filter === item ? "white" : "#555" }}>{item}</button>
            ))}
          </div>
        </div>

        {!loading && filtered.length === 0 ? (
          <div style={{ padding: "16px", fontSize: "13px", color: "#666" }}>No clients found. Add a client or adjust filters.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Client Name</th>
                <th>Industry</th>
                <th>Health Score</th>
                <th>GSTIN</th>
                <th>Consent</th>
                <th>Last Updated</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(client => {
                const score = clientScore(client)
                const status = statusFor(score)
                return (
                  <tr key={clientId(client) || clientName(client)}>
                    <td style={{ fontWeight: 600, color: "#1a1a1a" }}>{clientName(client)}</td>
                    <td>{String(client.industry ?? client.business_type ?? "-")}</td>
                    <td><span className={`metric-value ${scoreClass(score)}`} style={{ fontSize: "14px" }}>{score || "-"}</span></td>
                    <td style={{ fontFamily: "monospace", fontSize: "12px" }}>{String(client.gstin ?? client.gst_number ?? "-")}</td>
                    <td><span className={`badge ${client.consent_status === "signed" || client.consent_status === "Signed" ? "badge-green" : "badge-yellow"}`}>{String(client.consent_status ?? "Pending")}</span></td>
                    <td style={{ fontSize: "12px", color: "#888" }}>{String(client.updated_at ?? client.last_updated ?? client.created_at ?? "-")}</td>
                    <td><span className={`badge ${status === "Healthy" ? "badge-green" : status === "At Risk" ? "badge-red" : "badge-yellow"}`}>{status}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

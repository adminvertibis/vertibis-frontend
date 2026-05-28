"use client"

import { useEffect, useMemo, useState } from "react"
import { apiClient, clientId, clientName, clientScore, Client } from "@/lib/api"
import { consentSigned, triageClients } from "@/lib/insights"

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
  const [showBulk, setShowBulk] = useState(false)
  const [saving, setSaving] = useState(false)
  const [bulkSaving, setBulkSaving] = useState(false)
  const [bulkText, setBulkText] = useState("")
  const [recentImported, setRecentImported] = useState<Client[]>([])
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
  const triage = triageClients(clients)

  const createClient = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      await apiClient.createClient({
        name: form.name,
        business_name: form.name,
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

  const parseBulkRows = () => {
    return bulkText
      .split(/\r?\n/)
      .map(row => row.trim())
      .filter(Boolean)
      .map(row => {
        const [name, phone, email, gstin, industry] = row.split(",").map(item => item.trim())
        return { name, business_name: name, phone, email, gstin: gstin?.toUpperCase(), industry: industry || "trading" }
      })
      .filter(row => row.name)
  }

  const bulkCreateClients = async (e: React.FormEvent) => {
    e.preventDefault()
    const rows = parseBulkRows()
    if (rows.length === 0) {
      setError("Paste at least one client row: name, phone, email, GSTIN, industry")
      return
    }

    setBulkSaving(true)
    setError("")
    try {
      const result = await apiClient.bulkCreateClients(rows)
      const created = result.created || []
      setRecentImported(created)
      setBulkText("")
      await loadClients()
      if (result.failed?.length) {
        setError(`${created.length} clients imported. ${result.failed.length} row(s) failed.`)
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to import clients.")
    } finally {
      setBulkSaving(false)
    }
  }

  const requestWhatsAppConsent = async (client: Client) => {
    const id = clientId(client)
    if (!id) return
    setError("")
    try {
      const response = await apiClient.requestClientConsent(id)
      setClients(prev => prev.map(item => clientId(item) === id ? { ...item, ...response.client } : item))
      setRecentImported(prev => prev.map(item => clientId(item) === id ? { ...item, ...response.client } : item))
      if (response.whatsapp_url) {
        window.open(response.whatsapp_url, "_blank", "noopener,noreferrer")
      } else if (response.whatsapp_message) {
        await navigator.clipboard.writeText(response.whatsapp_message)
        setError("WhatsApp link could not be created because phone is missing. Consent message copied.")
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to create WhatsApp consent request.")
    }
  }

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#f8fafc", marginBottom: "4px" }}>Client Triage Matrix</h2>
          <p style={{ fontSize: "13px", color: "#94a3b8" }}>Red, yellow, and green operating queues from partner-scoped backend clients</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn" onClick={() => setShowBulk(value => !value)}>Bulk Import</button>
          <button className="btn btn-primary" onClick={() => setShowCreate(value => !value)}>+ Add Client</button>
        </div>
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

      <div className="triage-grid">
        <div className="triage-zone red">
          <div className="triage-zone-head"><span>Red Zone</span><strong>{triage.red.length}</strong></div>
          <p>Immediate action: low health score, active advisory risk, or default probability.</p>
          {triage.red.slice(0, 4).map(client => (
            <div key={clientId(client)} className="zone-client">
              <span>{clientName(client)}</span>
              <strong>{clientScore(client)}</strong>
            </div>
          ))}
        </div>
        <div className="triage-zone yellow">
          <div className="triage-zone-head"><span>Yellow Zone</span><strong>{triage.yellow.length}</strong></div>
          <p>Optimization queue: consent pending, no score, or moderate score with advisory scope.</p>
          {triage.yellow.slice(0, 4).map(client => (
            <div key={clientId(client)} className="zone-client">
              <span>{clientName(client)}</span>
              <strong>{clientScore(client) || "Open"}</strong>
            </div>
          ))}
        </div>
        <div className="triage-zone green">
          <div className="triage-zone-head"><span>Green Zone</span><strong>{triage.green.length}</strong></div>
          <p>Healthy clients ready for annual review, lending, or growth conversations.</p>
          {triage.green.slice(0, 4).map(client => (
            <div key={clientId(client)} className="zone-client">
              <span>{clientName(client)}</span>
              <strong>{clientScore(client)}</strong>
            </div>
          ))}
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

      {showBulk && (
        <form className="card" onSubmit={bulkCreateClients}>
          <div className="card-title">Bulk Import Clients</div>
          <p className="card-desc" style={{ marginBottom: "10px" }}>Paste one client per line in this order: Business name, Phone, Email, GSTIN, Industry</p>
          <textarea
            className="form-input"
            rows={7}
            placeholder={"ABC Traders, 9876543210, owner@abc.com, 27ABCDE1234F1Z5, trading\nXYZ Services, 9988776655, xyz@gmail.com, 27XYZAB1234C1Z8, services"}
            value={bulkText}
            onChange={e => setBulkText(e.target.value)}
          />
          <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", marginTop: "12px", alignItems: "center" }}>
            <span className="form-hint">{parseBulkRows().length} valid row(s) detected</span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" className="btn" onClick={() => setShowBulk(false)}>Cancel</button>
              <button className="btn btn-primary" disabled={bulkSaving}>{bulkSaving ? "Importing..." : "Import Clients"}</button>
            </div>
          </div>
        </form>
      )}

      {recentImported.length > 0 && (
        <div className="card" style={{ borderColor: "#93c5fd", background: "#eff6ff" }}>
          <div className="card-title">Imported Clients Ready for WhatsApp Consent</div>
          <p className="card-desc" style={{ marginBottom: "10px" }}>Open each WhatsApp request, then call the client and guide them to approve consent from the message.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px" }}>
            {recentImported.map(client => (
              <div key={clientId(client)} className="action-item">
                <div className="action-left">
                  <div className="action-title">{clientName(client)}</div>
                  <div className="action-details"><span>{String(client.phone || "No phone")}</span><span>{String(client.gstin || "-")}</span></div>
                </div>
                <button className="action-cta" onClick={() => requestWhatsAppConsent(client)}>WhatsApp Consent</button>
              </div>
            ))}
          </div>
        </div>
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
                <th>Action</th>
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
                    <td><span className={`badge ${consentSigned(client) ? "badge-green" : "badge-yellow"}`}>{consentSigned(client) ? "Signed" : "Pending"}</span></td>
                    <td style={{ fontSize: "12px", color: "#888" }}>{String(client.updated_at ?? client.last_updated ?? client.created_at ?? "-")}</td>
                    <td><span className={`badge ${status === "Healthy" ? "badge-green" : status === "At Risk" ? "badge-red" : "badge-yellow"}`}>{status}</span></td>
                    <td>{consentSigned(client) ? <a className="btn" href="/dashboard/reports">Generate</a> : <button className="btn" onClick={() => requestWhatsAppConsent(client)}>WhatsApp Consent</button>}</td>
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

"use client"

import { useEffect, useMemo, useState } from "react"
import { apiClient, clientId, clientName, Client, reportScore, Report } from "@/lib/api"

function scoreClass(score: number) {
  if (score >= 75) return "success"
  if (score >= 50) return "warning"
  return "alert"
}

export default function ReportsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [selectedClientId, setSelectedClientId] = useState("")
  const [newClient, setNewClient] = useState({ name: "", email: "", phone: "", gstin: "", industry: "" })
  const [files, setFiles] = useState<File[]>([])
  const [result, setResult] = useState<Report | null>(null)
  const [activeTab, setActiveTab] = useState<"reports" | "generate">("reports")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const load = async () => {
    setLoading(true)
    setError("")
    try {
      const [clientData, reportData] = await Promise.all([apiClient.getClients(), apiClient.getReports()])
      setClients(clientData)
      setReports(reportData)
      if (!selectedClientId && clientData[0]) setSelectedClientId(clientId(clientData[0]))
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to load reports.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const selectedClient = useMemo(() => clients.find(client => clientId(client) === selectedClientId), [clients, selectedClientId])

  const handleFiles = (selected: FileList | null) => {
    if (!selected) return
    setFiles(Array.from(selected))
    setResult(null)
  }

  const ensureClient = async () => {
    if (selectedClientId) return selectedClientId
    if (!newClient.name.trim()) throw new Error("Create or select a client before uploading files.")

    const created = await apiClient.createClient({
      name: newClient.name,
      client_name: newClient.name,
      email: newClient.email,
      phone: newClient.phone,
      gstin: newClient.gstin,
      industry: newClient.industry,
    })
    const id = clientId(created)
    if (!id) throw new Error("Backend created the client but did not return an id.")
    setClients(prev => [created, ...prev])
    setSelectedClientId(id)
    return id
  }

  const uploadAndGenerate = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setError("")
    setResult(null)

    try {
      if (files.length === 0) throw new Error("Select GST, ITR, or banking files to upload.")
      const id = await ensureClient()
      const formData = new FormData()
      files.forEach(file => formData.append("files", file))
      const uploadResult = await apiClient.uploadClientFiles(id, formData)
      setResult(uploadResult)
      setFiles([])
      await load()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to upload files.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Generate Reports</h2>
          <p style={{ fontSize: "13px", color: "#666" }}>Upload client documents and generate backend-scored reports</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn" onClick={() => setActiveTab("reports")} style={{ background: activeTab === "reports" ? "#0066cc" : "white", color: activeTab === "reports" ? "white" : "#333" }}>Reports</button>
          <button className="btn btn-primary" onClick={() => setActiveTab("generate")}>Generate New</button>
        </div>
      </div>

      {error && <div className="card" style={{ color: "#991b1b", borderColor: "#fecaca", background: "#fee2e2" }}>{error}</div>}

      {activeTab === "reports" && (
        <div className="table-card">
          <div className="table-header">
            <div className="table-title">{loading ? "Loading reports..." : `Generated Reports (${reports.length})`}</div>
          </div>
          {!loading && reports.length === 0 ? (
            <div style={{ padding: "16px", fontSize: "13px", color: "#666" }}>No reports yet. Upload client data to generate the first report.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>GSTIN</th>
                  <th>Health Score</th>
                  <th>Generated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(report => {
                  const downloadUrl = String(report.download_url ?? report.report_url ?? "")
                  return (
                    <tr key={String(report.id ?? report.report_id ?? `${report.client_name}-${report.created_at}`)}>
                      <td style={{ fontWeight: 600 }}>{String(report.client_name ?? report.business_name ?? "Client")}</td>
                      <td style={{ fontFamily: "monospace", fontSize: "12px" }}>{String(report.gstin ?? "-")}</td>
                      <td><span className={`metric-value ${scoreClass(reportScore(report))}`} style={{ fontSize: "14px" }}>{reportScore(report) || "-"}</span></td>
                      <td>{String(report.generated_at ?? report.created_at ?? "-")}</td>
                      <td>{downloadUrl ? <a className="btn" href={downloadUrl} target="_blank">Download</a> : <span style={{ color: "#888", fontSize: "12px" }}>Unavailable</span>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "generate" && (
        <form onSubmit={uploadAndGenerate}>
          <div className="card">
            <div className="card-title">1. Select or Create Client</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label className="form-label">Existing client</label>
                <select className="form-input" value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)}>
                  <option value="">Create a new client</option>
                  {clients.map(client => <option key={clientId(client)} value={clientId(client)}>{clientName(client)}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Selected client</label>
                <input className="form-input" value={selectedClient ? clientName(selectedClient) : "New client"} readOnly />
              </div>
            </div>

            {!selectedClientId && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "10px", marginTop: "12px" }}>
                <input className="form-input" placeholder="Business name" value={newClient.name} onChange={e => setNewClient({ ...newClient, name: e.target.value })} required={!selectedClientId} />
                <input className="form-input" type="email" placeholder="Email" value={newClient.email} onChange={e => setNewClient({ ...newClient, email: e.target.value })} />
                <input className="form-input" placeholder="Phone" value={newClient.phone} onChange={e => setNewClient({ ...newClient, phone: e.target.value })} />
                <input className="form-input" placeholder="GSTIN" value={newClient.gstin} onChange={e => setNewClient({ ...newClient, gstin: e.target.value.toUpperCase() })} />
                <input className="form-input" placeholder="Industry" value={newClient.industry} onChange={e => setNewClient({ ...newClient, industry: e.target.value })} />
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-title">2. Upload GST, ITR, and Banking Files</div>
            <input className="form-input" type="file" multiple accept=".pdf,.json,.xlsx,.xls,.csv,.zip" onChange={e => handleFiles(e.target.files)} />
            <p className="form-hint">{files.length > 0 ? `${files.length} file(s) selected` : "Files are sent as multipart form-data to the selected client upload endpoint."}</p>
            <button className="btn btn-primary" style={{ marginTop: "14px" }} disabled={submitting}>{submitting ? "Uploading and scoring..." : "Upload & Generate Score"}</button>
          </div>
        </form>
      )}

      {result && (
        <div className="card" style={{ borderColor: "#93c5fd", background: "#f0f9ff" }}>
          <div className="card-title" style={{ color: "#1e40af" }}>Report Generated</div>
          <div className="metrics-grid grid-4">
            <div className="metric-card">
              <div className="metric-label">Health Score</div>
              <div className={`metric-value ${scoreClass(reportScore(result))}`}>{reportScore(result) || "-"}</div>
              <div className="metric-delta">out of 100</div>
            </div>
            {Object.entries(result.score_breakdown || {}).slice(0, 3).map(([key, value]) => (
              <div key={key} className="metric-card">
                <div className="metric-label">{key.replace(/_/g, " ")}</div>
                <div className="metric-value">{value}</div>
              </div>
            ))}
          </div>
          {(result.key_issues || result.issues)?.length ? (
            <div style={{ marginBottom: "12px" }}>
              <div className="card-title">Key Issues</div>
              <ul style={{ listStyle: "none" }}>
                {(result.key_issues || result.issues || []).map((issue, index) => <li key={index} style={{ fontSize: "13px", padding: "6px 0" }}>{issue}</li>)}
              </ul>
            </div>
          ) : null}
          <div className="card-desc">{String(result.advisory_summary ?? result.advisory ?? "No advisory summary returned.")}</div>
          <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
            {(result.download_url || result.report_url) && <a className="btn btn-primary" href={String(result.download_url ?? result.report_url)} target="_blank">Download Report</a>}
            <button className="btn" onClick={() => { setResult(null); setSelectedClientId(""); setActiveTab("generate") }}>Next Client</button>
          </div>
        </div>
      )}
    </>
  )
}

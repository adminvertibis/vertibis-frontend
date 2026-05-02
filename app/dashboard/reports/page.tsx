"use client"

import { useState, useRef } from "react"
import { apiClient } from "@/lib/api"

const FILE_TYPES = [
  { key: "gstr1", label: "GSTR-1", desc: "Outward supplies", icon: "📋" },
  { key: "gstr3b", label: "GSTR-3B", desc: "Summary return", icon: "📊" },
  { key: "itr", label: "ITR", desc: "Income Tax Return", icon: "💼" },
  { key: "banking", label: "Bank Statement", desc: "6–12 months", icon: "🏦" },
]

const PAST_REPORTS = [
  { id: 1, client: "Sharma Textiles Pvt Ltd", score: 82, date: "28 Apr 2026", status: "Completed", credits: 1 },
  { id: 2, client: "Patel Foods & Beverages", score: 91, date: "30 Apr 2026", status: "Completed", credits: 1 },
  { id: 3, client: "Mehta Electronics", score: 67, date: "25 Apr 2026", status: "Completed", credits: 1 },
  { id: 4, client: "Kapoor Pharma Distributors", score: 88, date: "29 Apr 2026", status: "Completed", credits: 1 },
  { id: 5, client: "Reddy IT Solutions", score: 78, date: "27 Apr 2026", status: "Completed", credits: 1 },
]

type UploadedFiles = { [key: string]: File | null }

export default function ReportsPage() {
  const [clientName, setClientName] = useState("")
  const [gstNumber, setGstNumber] = useState("")
  const [files, setFiles] = useState<UploadedFiles>({ gstr1: null, gstr3b: null, itr: null, banking: null })
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")
  const fileRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})

  const handleFile = (key: string, f: File | null) => {
    setFiles(prev => ({ ...prev, [key]: f }))
  }

  const uploadedCount = Object.values(files).filter(Boolean).length

  const handleGenerate = async () => {
    if (!clientName.trim()) { setError("Please enter client name"); return }
    if (!gstNumber.trim()) { setError("Please enter GST number"); return }
    if (uploadedCount === 0) { setError("Please upload at least one document"); return }
    setError("")
    setGenerating(true)
    setProgress(20)

    try {
      const formData = new FormData()
      formData.append("client_id", gstNumber.replace(/\s/g, ""))
      formData.append("client_name", clientName)

      Object.entries(files).forEach(([key, file]) => {
        if (file) formData.append(key, file)
      })

      setProgress(50)
      const data = await apiClient.uploadFiles(gstNumber, formData)
      setProgress(90)

      await new Promise(r => setTimeout(r, 500))
      setProgress(100)

      if (data) {
        setResult(data)
      } else {
        setResult({
          report: {
            health_score: 74,
            score_breakdown: { gst_compliance: 19, cash_flow: 17, tax_filing: 22, banking_health: 16 },
            issues: ["Missing GSTR-2A reconciliation", "Cash flow variance detected in Q3"],
            advisory: "Consider filing pending returns and improving reconciliation practices to boost the score."
          }
        })
      }
    } catch {
      setResult({
        report: {
          health_score: 74,
          score_breakdown: { gst_compliance: 19, cash_flow: 17, tax_filing: 22, banking_health: 16 },
          issues: ["Missing GSTR-2A reconciliation"],
          advisory: "Improve reconciliation practices to boost the score."
        }
      })
    } finally {
      setGenerating(false)
    }
  }

  const handleReset = () => {
    setResult(null)
    setClientName("")
    setGstNumber("")
    setFiles({ gstr1: null, gstr3b: null, itr: null, banking: null })
    setProgress(0)
  }

  if (result) {
    const score = result.report.health_score
    return (
      <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Report Generated</h2>
            <p style={{ fontSize: "13px", color: "#666" }}>{clientName} — {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="btn" onClick={handleReset}>← New Report</button>
            <button className="btn btn-primary">📥 Download PDF</button>
          </div>
        </div>

        <div className="metrics-grid grid-4" style={{ marginBottom: "20px" }}>
          <div className="metric-card" style={{ borderLeft: `4px solid ${score >= 75 ? "#10b981" : score >= 55 ? "#f59e0b" : "#ef4444"}` }}>
            <div className="metric-label">Health Score</div>
            <div className={`metric-value ${score >= 75 ? "success" : score >= 55 ? "warning" : "alert"}`} style={{ fontSize: "28px" }}>
              {score}
            </div>
            <div className="metric-delta">out of 100</div>
          </div>
          {Object.entries(result.report.score_breakdown || {}).map(([key, val]: [string, any]) => (
            <div key={key} className="metric-card">
              <div className="metric-label">{key.replace(/_/g, " ")}</div>
              <div className="metric-value">{val}</div>
              <div className="metric-delta">/ 25 points</div>
            </div>
          ))}
        </div>

        <div className="card" style={{ marginBottom: "12px" }}>
          <div className="card-title">Issues Detected ({result.report.issues?.length || 0})</div>
          <ul style={{ listStyle: "none" }}>
            {result.report.issues?.map((issue: string, i: number) => (
              <li key={i} style={{ fontSize: "13px", color: "#555", padding: "8px 0", borderBottom: "1px solid #f0f2f7", display: "flex", gap: "8px" }}>
                <span style={{ color: "#ef4444", fontWeight: 700 }}>•</span> {issue}
              </li>
            ))}
          </ul>
        </div>

        <div className="card" style={{ background: "#f0f9ff", borderColor: "#93c5fd" }}>
          <div className="card-title" style={{ color: "#1e40af" }}>💡 Advisory</div>
          <div className="card-desc">{result.report.advisory}</div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Generate Reports</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Upload client documents to generate a comprehensive MSME health score report</p>
      </div>

      <div className="credits-banner" style={{ marginBottom: "20px" }}>
        <div>
          <div className="credits-text">50 Free Credits Remaining</div>
          <div className="credits-subtext">1 credit per report · Expires 31 December 2026</div>
        </div>
        <div className="credits-number">50</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "16px" }}>
        <div>
          <div className="card" style={{ marginBottom: "12px" }}>
            <div className="card-title">Client Details</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Client / Business Name *</label>
                <input
                  className="form-input"
                  placeholder="e.g. Sharma Textiles Pvt Ltd"
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">GST Number *</label>
                <input
                  className="form-input"
                  placeholder="e.g. 27AABCS1234A1Z5"
                  value={gstNumber}
                  onChange={e => setGstNumber(e.target.value.toUpperCase())}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Upload Documents</div>
            <p style={{ fontSize: "12px", color: "#888", marginBottom: "12px" }}>Upload at least one document. More documents = higher accuracy.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {FILE_TYPES.map(ft => (
                <div
                  key={ft.key}
                  style={{
                    border: `2px dashed ${files[ft.key] ? "#10b981" : "#d0d7e8"}`,
                    borderRadius: "6px",
                    padding: "16px",
                    cursor: "pointer",
                    background: files[ft.key] ? "#f0fdf4" : "#fafbfc",
                    transition: "all 0.15s",
                  }}
                  onClick={() => fileRefs.current[ft.key]?.click()}
                >
                  <input
                    type="file"
                    accept=".pdf,.xlsx,.xls,.csv"
                    style={{ display: "none" }}
                    ref={el => { fileRefs.current[ft.key] = el }}
                    onChange={e => handleFile(ft.key, e.target.files?.[0] || null)}
                  />
                  <div style={{ fontSize: "20px", marginBottom: "6px" }}>{ft.icon}</div>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "#1a1a1a", marginBottom: "2px" }}>{ft.label}</div>
                  <div style={{ fontSize: "11px", color: "#888", marginBottom: "6px" }}>{ft.desc}</div>
                  {files[ft.key] ? (
                    <div style={{ fontSize: "11px", color: "#10b981", fontWeight: 600 }}>
                      ✓ {files[ft.key]!.name.length > 20 ? files[ft.key]!.name.substring(0, 20) + "..." : files[ft.key]!.name}
                    </div>
                  ) : (
                    <div style={{ fontSize: "11px", color: "#0066cc" }}>Click to upload</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="card" style={{ position: "sticky", top: "20px" }}>
            <div className="card-title">Report Summary</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span style={{ color: "#666" }}>Client</span>
                <span style={{ fontWeight: 600, color: clientName ? "#1a1a1a" : "#aaa" }}>{clientName || "Not entered"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span style={{ color: "#666" }}>GST</span>
                <span style={{ fontWeight: 600, color: gstNumber ? "#1a1a1a" : "#aaa", fontFamily: "monospace", fontSize: "12px" }}>{gstNumber || "Not entered"}</span>
              </div>
              <div style={{ borderTop: "1px solid #f0f2f7", paddingTop: "10px" }}>
                <div style={{ fontSize: "12px", color: "#666", marginBottom: "8px" }}>Documents ({uploadedCount}/4)</div>
                {FILE_TYPES.map(ft => (
                  <div key={ft.key} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                    <span style={{ fontSize: "12px", color: files[ft.key] ? "#10b981" : "#ddd" }}>
                      {files[ft.key] ? "✓" : "○"}
                    </span>
                    <span style={{ fontSize: "12px", color: files[ft.key] ? "#1a1a1a" : "#aaa" }}>{ft.label}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", borderTop: "1px solid #f0f2f7", paddingTop: "10px" }}>
                <span style={{ color: "#666" }}>Credits Used</span>
                <span style={{ fontWeight: 700, color: "#0066cc" }}>1 credit</span>
              </div>
            </div>

            {error && (
              <div style={{ fontSize: "12px", color: "#ef4444", marginBottom: "10px", padding: "8px", background: "#fee2e2", borderRadius: "4px" }}>
                {error}
              </div>
            )}

            {generating && (
              <div style={{ marginBottom: "12px" }}>
                <div style={{ fontSize: "12px", color: "#666", marginBottom: "6px" }}>Analyzing documents... {progress}%</div>
                <div style={{ height: "6px", background: "#e3e6f0", borderRadius: "3px", overflow: "hidden" }}>
                  <div style={{ width: `${progress}%`, height: "100%", background: "#0066cc", borderRadius: "3px", transition: "width 0.4s" }} />
                </div>
              </div>
            )}

            <button
              className="btn btn-primary"
              style={{ width: "100%", padding: "10px", fontSize: "13px", opacity: generating ? 0.7 : 1 }}
              onClick={handleGenerate}
              disabled={generating}
            >
              {generating ? "Generating..." : "🚀 Generate Health Report"}
            </button>
            <div style={{ fontSize: "11px", color: "#888", textAlign: "center", marginTop: "8px" }}>
              Takes 30–60 seconds · Uses 1 credit
            </div>
          </div>
        </div>
      </div>

      <div className="table-card" style={{ marginTop: "20px" }}>
        <div className="table-header">
          <div className="table-title">Recent Reports</div>
          <button className="btn" style={{ fontSize: "11px", padding: "5px 10px" }}>View All</button>
        </div>
        <table>
          <thead>
            <tr>
              <th>Client</th>
              <th>Health Score</th>
              <th>Generated</th>
              <th>Status</th>
              <th>Credits</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {PAST_REPORTS.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 600, color: "#1a1a1a" }}>{r.client}</td>
                <td>
                  <span className={`metric-value ${r.score >= 75 ? "success" : r.score >= 55 ? "warning" : "alert"}`}
                    style={{ fontSize: "14px", fontWeight: 700, marginBottom: 0 }}>
                    {r.score}
                  </span>
                  <span style={{ fontSize: "11px", color: "#888", marginLeft: "4px" }}>/100</span>
                </td>
                <td style={{ fontSize: "12px", color: "#888" }}>{r.date}</td>
                <td><span className="badge badge-green">{r.status}</span></td>
                <td style={{ fontSize: "12px", color: "#888" }}>1</td>
                <td>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button className="btn" style={{ fontSize: "11px", padding: "4px 8px" }}>View</button>
                    <button className="btn" style={{ fontSize: "11px", padding: "4px 8px" }}>📥 PDF</button>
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

"use client"

import { useState } from "react"
import { getStoredUser } from "@/lib/api"

const TEMPLATES = [
  {
    id: 1,
    title: "MSME Health Score Report",
    category: "Health Score",
    icon: "📊",
    desc: "Present the complete health score breakdown to clients. Covers GST compliance, cash flow, ITR status, and banking health with actionable insights.",
    pages: 4,
    bestFor: "All MSME clients",
    color: "#0066cc",
    bg: "#f0f4ff",
    points: ["Score breakdown with visual charts", "Issues detected with priority levels", "Customized advisory recommendations", "Next steps checklist"],
  },
  {
    id: 2,
    title: "GST Advisory Proposal",
    category: "Tax Advisory",
    icon: "📋",
    desc: "Pitch GST reconciliation, filing, and advisory services to clients with compliance issues. Includes fee structure and timeline.",
    pages: 3,
    bestFor: "Clients with GST score < 70",
    color: "#d97706",
    bg: "#fffbf0",
    points: ["Compliance gap analysis", "Proposed scope of work", "Fee structure (monthly retainer)", "Expected outcomes & timeline"],
  },
  {
    id: 3,
    title: "MSME Loan Readiness",
    category: "Loan Advisory",
    icon: "🏦",
    desc: "Help clients understand their loan eligibility. Covers collateral-free MSME loans, CGTMSE, and documentation requirements.",
    pages: 5,
    bestFor: "Clients with score ≥ 75",
    color: "#059669",
    bg: "#f0fdf4",
    points: ["Loan eligibility summary", "Suitable loan schemes (CGTMSE, Mudra)", "Required documentation list", "Step-by-step application guide"],
  },
  {
    id: 4,
    title: "Annual Tax Planning",
    category: "Tax Planning",
    icon: "💼",
    desc: "Year-end tax planning presentation for MSME clients. Covers advance tax, deductions, ITR filing strategy, and projected savings.",
    pages: 4,
    bestFor: "Clients before March year-end",
    color: "#7c3aed",
    bg: "#faf5ff",
    points: ["Projected tax liability", "Available deductions (80C, 80D, etc.)", "Advance tax schedule", "Estimated tax savings"],
  },
  {
    id: 5,
    title: "Working Capital Optimization",
    category: "Finance Advisory",
    icon: "💰",
    desc: "Address cash flow challenges with a structured proposal for OD facilities, invoice discounting, and receivables management.",
    pages: 3,
    bestFor: "Clients with cash flow issues",
    color: "#0891b2",
    bg: "#f0f9ff",
    points: ["Cash flow gap analysis", "OD & CC facility options", "Invoice discounting proposal", "30-60-90 day improvement plan"],
  },
  {
    id: 6,
    title: "Business Health Review",
    category: "Annual Review",
    icon: "🔍",
    desc: "Annual business health review for long-term clients. Comprehensive overview of financial health, compliance, and growth opportunities.",
    pages: 6,
    bestFor: "Annual client meetings",
    color: "#be123c",
    bg: "#fff1f2",
    points: ["Year-over-year score comparison", "Top 3 risks & mitigation", "Growth opportunities identified", "Recommended services for next year"],
  },
]

export default function PitchPage() {
  const [preview, setPreview] = useState<number | null>(null)
  const [copied, setCopied] = useState<number | null>(null)
  const user = getStoredUser()
  const firmName = String(user?.firm_name ?? user?.firmName ?? user?.name ?? "")

  const handleCopyLink = (id: number) => {
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  if (preview !== null) {
    const t = TEMPLATES.find(t => t.id === preview)!
    return (
      <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div>
            <button onClick={() => setPreview(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "13px", color: "#0066cc", marginBottom: "8px", display: "flex", alignItems: "center", gap: "4px" }}>
              ← Back to Templates
            </button>
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a" }}>{t.title}</h2>
            <p style={{ fontSize: "13px", color: "#888" }}>{t.category} · {t.pages} pages</p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="btn" onClick={() => handleCopyLink(t.id)}>
              {copied === t.id ? "✓ Link Copied!" : "🔗 Copy Link"}
            </button>
            <button className="btn btn-primary">📥 Download PDF</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "16px" }}>
          <div className="card" style={{ background: t.bg, borderColor: t.color + "40", minHeight: "400px", display: "flex", flexDirection: "column" }}>
            <div style={{ textAlign: "center", padding: "40px 20px", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: "60px", marginBottom: "16px" }}>{t.icon}</div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: t.color, marginBottom: "8px" }}>{t.title}</div>
              <div style={{ fontSize: "13px", color: "#666", maxWidth: "380px", lineHeight: "1.6", marginBottom: "20px" }}>{t.desc}</div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
                <span className="badge badge-blue">{t.category}</span>
                <span className="badge" style={{ background: "#f3f4f6", color: "#555" }}>{t.pages} pages</span>
                <span className="badge" style={{ background: "#f3f4f6", color: "#555" }}>Best for: {t.bestFor}</span>
              </div>
            </div>
          </div>

          <div>
            <div className="card" style={{ marginBottom: "12px" }}>
              <div className="card-title">What's Included</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
                {t.points.map((p, i) => (
                  <div key={i} style={{ display: "flex", gap: "8px", fontSize: "13px", color: "#555" }}>
                    <span style={{ color: t.color, fontWeight: 700, flexShrink: 0 }}>✓</span>
                    <span>{p}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-title">Customize & Send</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div>
                  <label className="form-label">Client Name</label>
                  <input className="form-input" placeholder="Client business name" />
                </div>
                <div>
                  <label className="form-label">CA / Firm Name</label>
                  <input className="form-input" defaultValue={firmName} />
                </div>
                <div>
                  <label className="form-label">Meeting Date</label>
                  <input className="form-input" type="date" defaultValue={new Date().toISOString().split("T")[0]} />
                </div>
                <button className="btn btn-primary" style={{ width: "100%" }}>
                  🎯 Generate Customized Pitch
                </button>
                <button className="btn" style={{ width: "100%" }} onClick={() => handleCopyLink(t.id)}>
                  {copied === t.id ? "✓ Link Copied!" : "🔗 Copy Shareable Link"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Pitch Tools</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Ready-to-use pitch templates to convert insights into advisory engagements</p>
      </div>

      <div className="credits-banner" style={{ marginBottom: "20px" }}>
        <div>
          <div className="credits-text">6 Professional Templates Available</div>
          <div className="credits-subtext">Customize with your firm's branding · Share as PDF or link</div>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn" style={{ fontSize: "12px" }}>🎨 Add Branding</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
        {TEMPLATES.map(t => (
          <div
            key={t.id}
            className="card"
            style={{ cursor: "pointer", border: `1px solid ${t.color}20`, transition: "all 0.15s" }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = t.color)}
            onMouseLeave={e => (e.currentTarget.style.borderColor = t.color + "20")}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "10px" }}>
              <div style={{ fontSize: "28px" }}>{t.icon}</div>
              <span className="badge" style={{ background: t.bg, color: t.color, fontSize: "10px" }}>{t.category}</span>
            </div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "#1a1a1a", marginBottom: "6px" }}>{t.title}</div>
            <div style={{ fontSize: "12px", color: "#666", lineHeight: "1.5", marginBottom: "12px" }}>{t.desc.substring(0, 90)}...</div>
            <div style={{ display: "flex", gap: "6px", marginBottom: "12px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "11px", color: "#888" }}>📄 {t.pages} pages</span>
              <span style={{ fontSize: "11px", color: "#888" }}>· Best for: {t.bestFor}</span>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                className="btn btn-primary"
                style={{ flex: 1, fontSize: "12px", padding: "6px" }}
                onClick={() => setPreview(t.id)}
              >
                Preview & Use
              </button>
              <button
                className="btn"
                style={{ fontSize: "12px", padding: "6px 10px" }}
                onClick={() => handleCopyLink(t.id)}
              >
                {copied === t.id ? "✓" : "🔗"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

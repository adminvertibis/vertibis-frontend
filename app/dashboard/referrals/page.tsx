"use client"

import { useState } from "react"

const REFERRALS = [
  { id: 1, name: "Amit Verma & Co.", email: "amit.verma@ca.in", date: "15 Apr 2026", status: "Active", clients: 4, earnings: 4000 },
  { id: 2, name: "Priya Nair Associates", email: "priya.nair@gmail.com", date: "02 Mar 2026", status: "Active", clients: 2, earnings: 2000 },
  { id: 3, name: "S.K. Jain & Partners", email: "skjain@caoffice.com", date: "20 Feb 2026", status: "Active", clients: 7, earnings: 7000 },
  { id: 4, name: "Deepak Malhotra", email: "d.malhotra@gmail.com", date: "10 Jan 2026", status: "Pending", clients: 0, earnings: 0 },
  { id: 5, name: "Renu Shah CA", email: "renu.shah@catax.in", date: "05 Jan 2026", status: "Active", clients: 1, earnings: 1000 },
]

const HOW_IT_WORKS = [
  { step: 1, title: "Share Your Code", desc: "Share your unique referral link with CA colleagues", icon: "🔗" },
  { step: 2, title: "They Sign Up", desc: "Your contact registers and activates their account", icon: "✅" },
  { step: 3, title: "They Generate Reports", desc: "Each report they generate earns you ₹1,000", icon: "📊" },
  { step: 4, title: "You Earn", desc: "Earnings credited monthly to your bank account", icon: "💰" },
]

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false)
  const [emailInput, setEmailInput] = useState("")
  const [inviteSent, setInviteSent] = useState(false)

  const referralCode = "VERTIBIS-RS2026"
  const referralLink = `https://app.vertibis.in/join?ref=${referralCode}`

  const handleCopy = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleInvite = () => {
    if (emailInput.trim()) {
      setInviteSent(true)
      setEmailInput("")
      setTimeout(() => setInviteSent(false), 3000)
    }
  }

  const totalEarnings = REFERRALS.reduce((s, r) => s + r.earnings, 0)
  const activeReferrals = REFERRALS.filter(r => r.status === "Active").length
  const totalClients = REFERRALS.reduce((s, r) => s + r.clients, 0)

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Referrals</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Refer CA colleagues and earn ₹1,000 for every report they generate</p>
      </div>

      <div className="metrics-grid grid-4" style={{ marginBottom: "20px" }}>
        <div className="metric-card" style={{ borderLeft: "4px solid #10b981" }}>
          <div className="metric-label">Total Earnings</div>
          <div className="metric-value success">₹{totalEarnings.toLocaleString("en-IN")}</div>
          <div className="metric-delta">lifetime referral earnings</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">CAs Referred</div>
          <div className="metric-value">{REFERRALS.length}</div>
          <div className="metric-delta">total referrals</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Active Referrals</div>
          <div className="metric-value success">{activeReferrals}</div>
          <div className="metric-delta">generating reports</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Reports via Referrals</div>
          <div className="metric-value">{totalClients}</div>
          <div className="metric-delta">reports generated</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
        <div className="card" style={{ background: "linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%)", borderColor: "#93c5fd" }}>
          <div className="card-title" style={{ color: "#1e40af" }}>Your Referral Code</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
            <div style={{
              flex: 1, padding: "10px 14px", background: "white", borderRadius: "5px",
              border: "1px solid #93c5fd", fontFamily: "monospace", fontSize: "16px",
              fontWeight: 700, color: "#0066cc", letterSpacing: "1px"
            }}>
              {referralCode}
            </div>
            <button
              className="btn btn-primary"
              onClick={handleCopy}
              style={{ whiteSpace: "nowrap" }}
            >
              {copied ? "✓ Copied!" : "Copy Code"}
            </button>
          </div>
          <div style={{ fontSize: "12px", color: "#555", marginBottom: "10px" }}>
            Shareable link:
          </div>
          <div style={{ fontSize: "11px", color: "#0066cc", background: "white", padding: "6px 10px", borderRadius: "4px", border: "1px solid #93c5fd", wordBreak: "break-all", fontFamily: "monospace" }}>
            {referralLink}
          </div>
          <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
            <button className="btn" style={{ flex: 1, fontSize: "12px" }}>📧 Share via Email</button>
            <button className="btn" style={{ flex: 1, fontSize: "12px" }}>💬 Share on WhatsApp</button>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Invite a Colleague</div>
          <p style={{ fontSize: "12px", color: "#888", marginBottom: "12px" }}>Send a direct invite to a CA colleague</p>
          <div className="form-group" style={{ marginBottom: "10px" }}>
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="colleague@ca.in"
              value={emailInput}
              onChange={e => setEmailInput(e.target.value)}
            />
          </div>
          {inviteSent && (
            <div style={{ fontSize: "12px", color: "#10b981", padding: "8px", background: "#f0fdf4", borderRadius: "4px", marginBottom: "10px" }}>
              ✓ Invitation sent successfully!
            </div>
          )}
          <button
            className="btn btn-primary"
            style={{ width: "100%" }}
            onClick={handleInvite}
          >
            Send Invite →
          </button>
          <div style={{ fontSize: "11px", color: "#888", marginTop: "8px", textAlign: "center" }}>
            They get 10 free credits · You earn ₹1,000 per report
          </div>
        </div>
      </div>

      <div className="card" style={{ background: "linear-gradient(135deg, #fffbf0 0%, #fff9e6 100%)", borderColor: "#ffd966", marginBottom: "20px" }}>
        <div className="card-title" style={{ color: "#d97706" }}>💡 How It Works</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginTop: "10px" }}>
          {HOW_IT_WORKS.map(step => (
            <div key={step.step} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>{step.icon}</div>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>
                Step {step.step}: {step.title}
              </div>
              <div style={{ fontSize: "11px", color: "#666" }}>{step.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <div className="table-title">Referral Activity ({REFERRALS.length})</div>
        </div>
        <table>
          <thead>
            <tr>
              <th>CA / Firm</th>
              <th>Email</th>
              <th>Joined</th>
              <th>Status</th>
              <th>Reports Generated</th>
              <th>Your Earnings</th>
            </tr>
          </thead>
          <tbody>
            {REFERRALS.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 600, color: "#1a1a1a" }}>{r.name}</td>
                <td style={{ fontSize: "12px", color: "#666" }}>{r.email}</td>
                <td style={{ fontSize: "12px", color: "#888" }}>{r.date}</td>
                <td>
                  <span className={`badge ${r.status === "Active" ? "badge-green" : "badge-yellow"}`}>{r.status}</span>
                </td>
                <td style={{ fontWeight: 600 }}>{r.clients}</td>
                <td style={{ fontWeight: 700, color: r.earnings > 0 ? "#10b981" : "#aaa" }}>
                  {r.earnings > 0 ? `₹${r.earnings.toLocaleString("en-IN")}` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

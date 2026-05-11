"use client"

import { useMemo, useState } from "react"
import { getStoredUser } from "@/lib/api"

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false)
  const [emailInput, setEmailInput] = useState("")
  const [inviteSent, setInviteSent] = useState(false)
  const user = getStoredUser()

  const referralCode = useMemo(() => {
    const explicit = user?.referral_code || user?.referralCode
    if (explicit) return String(explicit)
    const seed = String(user?.id || user?.email || "partner").replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase()
    return `VERTIBIS-${seed || "PARTNER"}`
  }, [user])

  const referralLink = `https://app.vertibis.in/join?ref=${encodeURIComponent(referralCode)}`

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(referralLink).catch(() => undefined)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleInvite = () => {
    if (!emailInput.trim()) return
    setInviteSent(true)
    setEmailInput("")
    setTimeout(() => setInviteSent(false), 3000)
  }

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Referrals</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Share your partner referral link. Referral activity will appear here when the backend exposes it.</p>
      </div>

      <div className="metrics-grid grid-4">
        <div className="metric-card"><div className="metric-label">Referral Code</div><div className="metric-value" style={{ fontSize: "15px", color: "#0066cc" }}>{referralCode}</div><div className="metric-delta">derived from user profile</div></div>
        <div className="metric-card"><div className="metric-label">Tracked Referrals</div><div className="metric-value">-</div><div className="metric-delta">endpoint not provided</div></div>
        <div className="metric-card"><div className="metric-label">Referral Reports</div><div className="metric-value">-</div><div className="metric-delta">pending backend data</div></div>
        <div className="metric-card"><div className="metric-label">Earnings</div><div className="metric-value">-</div><div className="metric-delta">pending backend data</div></div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
        <div className="card" style={{ background: "#f0f4ff", borderColor: "#93c5fd" }}>
          <div className="card-title" style={{ color: "#1e40af" }}>Your Referral Link</div>
          <div style={{ fontSize: "12px", color: "#0066cc", background: "white", padding: "10px", borderRadius: "4px", border: "1px solid #93c5fd", wordBreak: "break-all", fontFamily: "monospace", marginBottom: "12px" }}>
            {referralLink}
          </div>
          <button className="btn btn-primary" onClick={handleCopy}>{copied ? "Copied" : "Copy Link"}</button>
        </div>

        <div className="card">
          <div className="card-title">Invite a Colleague</div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="colleague@example.com" value={emailInput} onChange={event => setEmailInput(event.target.value)} />
          </div>
          {inviteSent && <div style={{ fontSize: "12px", color: "#10b981", padding: "8px", background: "#f0fdf4", borderRadius: "4px", marginBottom: "10px" }}>Invite prepared. Wire this to a referral invite API when available.</div>}
          <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleInvite}>Prepare Invite</button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header"><div className="table-title">Referral Activity</div></div>
        <div style={{ padding: "16px", fontSize: "13px", color: "#666" }}>No referral activity endpoint was included in the backend contract for this task, so no fake referral data is shown.</div>
      </div>
    </>
  )
}

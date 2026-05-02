"use client"

import { useState } from "react"

const AUDIT_LOG = [
  { id: 1, date: "01 May 2026 09:41", event: "Report Generated", user: "Rajesh Sharma", client: "Patel Foods & Beverages", ip: "103.XX.XX.12" },
  { id: 2, date: "30 Apr 2026 14:22", event: "Consent Collected", user: "Rajesh Sharma", client: "Kapoor Pharma", ip: "103.XX.XX.12" },
  { id: 3, date: "28 Apr 2026 11:05", event: "Client Data Accessed", user: "Rajesh Sharma", client: "Sharma Textiles", ip: "103.XX.XX.12" },
  { id: 4, date: "25 Apr 2026 16:30", event: "Report Generated", user: "Rajesh Sharma", client: "Mehta Electronics", ip: "103.XX.XX.12" },
  { id: 5, date: "20 Apr 2026 10:18", event: "Login", user: "Rajesh Sharma", client: "—", ip: "103.XX.XX.12" },
]

type ToggleKey = "dpdpConsent" | "dataMinimization" | "auditLogging" | "twoFactor" | "sessionTimeout" | "emailNotifications" | "reportAccess" | "thirdPartySharing"

export default function PrivacyPage() {
  const [settings, setSettings] = useState<Record<ToggleKey, boolean>>({
    dpdpConsent: true,
    dataMinimization: true,
    auditLogging: true,
    twoFactor: false,
    sessionTimeout: true,
    emailNotifications: true,
    reportAccess: false,
    thirdPartySharing: false,
  })
  const [saved, setSaved] = useState(false)
  const [retention, setRetention] = useState("3 years")

  const toggle = (key: ToggleKey) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
    setSaved(false)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const Toggle = ({ label, desc, settingKey, locked = false }: {
    label: string, desc: string, settingKey: ToggleKey, locked?: boolean
  }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f0f2f7" }}>
      <div style={{ flex: 1, paddingRight: "20px" }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#1a1a1a", marginBottom: "2px" }}>
          {label} {locked && <span style={{ fontSize: "10px", color: "#888", fontWeight: 400 }}>(required)</span>}
        </div>
        <div style={{ fontSize: "12px", color: "#888" }}>{desc}</div>
      </div>
      <button
        onClick={() => !locked && toggle(settingKey)}
        style={{
          width: "44px", height: "24px", borderRadius: "12px", border: "none",
          background: settings[settingKey] ? "#0066cc" : "#d0d7e8",
          cursor: locked ? "not-allowed" : "pointer",
          position: "relative", transition: "all 0.2s", flexShrink: 0,
          opacity: locked ? 0.7 : 1
        }}
      >
        <div style={{
          position: "absolute", top: "3px",
          left: settings[settingKey] ? "23px" : "3px",
          width: "18px", height: "18px", borderRadius: "50%",
          background: "white", transition: "left 0.2s",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)"
        }} />
      </button>
    </div>
  )

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Privacy & Compliance</h2>
          <p style={{ fontSize: "13px", color: "#666" }}>Manage DPDP Act compliance, data settings, and security controls</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {saved && <span style={{ fontSize: "12px", color: "#10b981", fontWeight: 600 }}>✓ Settings saved</span>}
          <button className="btn btn-primary" onClick={handleSave}>Save Settings</button>
        </div>
      </div>

      <div className="metrics-grid grid-4" style={{ marginBottom: "20px" }}>
        <div className="metric-card" style={{ borderLeft: "4px solid #10b981" }}>
          <div className="metric-label">DPDP Compliance</div>
          <div className="metric-value success">Active</div>
          <div className="metric-delta">All required controls on</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Consents Collected</div>
          <div className="metric-value">6 / 8</div>
          <div className="metric-delta">clients covered</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Last Security Review</div>
          <div className="metric-value" style={{ fontSize: "14px" }}>01 May 2026</div>
          <div className="metric-delta">no issues found</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Audit Log Events</div>
          <div className="metric-value">47</div>
          <div className="metric-delta">last 30 days</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        <div className="card">
          <div className="card-title">DPDP Act 2023 Settings</div>
          <Toggle
            settingKey="dpdpConsent"
            label="Enforce Consent Before Processing"
            desc="Block data processing for clients without signed consent"
            locked
          />
          <Toggle
            settingKey="dataMinimization"
            label="Data Minimization"
            desc="Only collect data necessary for health score generation"
            locked
          />
          <Toggle
            settingKey="auditLogging"
            label="Audit Logging"
            desc="Log all data access and processing events"
            locked
          />
          <div style={{ padding: "10px 0", display: "flex", gap: "8px", marginTop: "4px" }}>
            <button className="btn" style={{ fontSize: "12px" }}>📥 Export DPDP Report</button>
            <button className="btn" style={{ fontSize: "12px" }}>📋 View Privacy Policy</button>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Security Settings</div>
          <Toggle
            settingKey="twoFactor"
            label="Two-Factor Authentication"
            desc="Require OTP via SMS or email on login"
          />
          <Toggle
            settingKey="sessionTimeout"
            label="Auto Session Timeout"
            desc="Automatically log out after 30 minutes of inactivity"
          />
          <Toggle
            settingKey="emailNotifications"
            label="Security Email Alerts"
            desc="Get notified about new logins and suspicious activity"
          />
          <div style={{ padding: "10px 0" }}>
            <button className="btn" style={{ fontSize: "12px" }}>🔑 Change Password</button>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        <div className="card">
          <div className="card-title">Data Access & Sharing</div>
          <Toggle
            settingKey="reportAccess"
            label="Allow Client Report Access"
            desc="Let clients view their own health score reports via a shared link"
          />
          <Toggle
            settingKey="thirdPartySharing"
            label="Third-Party Data Sharing"
            desc="Share anonymized data with partner lenders for loan matching"
          />
          <div style={{ padding: "12px 0 4px" }}>
            <label className="form-label">Data Retention Period</label>
            <select
              className="form-input"
              value={retention}
              onChange={e => setRetention(e.target.value)}
            >
              {["1 year", "2 years", "3 years", "5 years", "7 years"].map(o => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
            <p className="form-hint">Client financial data will be deleted after this period unless renewed</p>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Right to Erasure (DPDP §12)</div>
          <p style={{ fontSize: "12px", color: "#888", marginBottom: "12px", lineHeight: "1.6" }}>
            Under the DPDP Act 2023, clients have the right to request erasure of their personal data.
            Processing these requests is mandatory within 30 days.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
            <div style={{ fontSize: "12px", color: "#555", display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f0f2f7" }}>
              <span>Erasure requests received</span>
              <span style={{ fontWeight: 600 }}>0</span>
            </div>
            <div style={{ fontSize: "12px", color: "#555", display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f0f2f7" }}>
              <span>Requests pending</span>
              <span style={{ fontWeight: 600 }}>0</span>
            </div>
            <div style={{ fontSize: "12px", color: "#555", display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
              <span>Average response time</span>
              <span style={{ fontWeight: 600, color: "#10b981" }}>N/A</span>
            </div>
          </div>
          <button className="btn" style={{ width: "100%", fontSize: "12px" }}>Process Erasure Request</button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <div className="table-title">Audit Log (Recent 30 Days)</div>
          <button className="btn" style={{ fontSize: "11px", padding: "5px 10px" }}>📥 Export CSV</button>
        </div>
        <table>
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Event</th>
              <th>User</th>
              <th>Client</th>
              <th>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {AUDIT_LOG.map(log => (
              <tr key={log.id}>
                <td style={{ fontSize: "12px", color: "#888", fontFamily: "monospace" }}>{log.date}</td>
                <td style={{ fontWeight: 500 }}>
                  <span className={`badge ${
                    log.event.includes("Login") ? "badge-blue" :
                    log.event.includes("Consent") ? "badge-green" :
                    log.event.includes("Report") ? "badge-yellow" : "badge-blue"
                  }`}>{log.event}</span>
                </td>
                <td style={{ fontSize: "13px" }}>{log.user}</td>
                <td style={{ fontSize: "12px", color: "#666" }}>{log.client}</td>
                <td style={{ fontSize: "12px", color: "#888", fontFamily: "monospace" }}>{log.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

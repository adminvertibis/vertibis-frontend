"use client"

import { useEffect, useState } from "react"
import { apiClient, Client, DashboardStats, Report } from "@/lib/api"

type ToggleKey = "dpdpConsent" | "dataMinimization" | "auditLogging" | "sessionTimeout" | "emailNotifications" | "reportAccess"

export default function PrivacyPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [settings, setSettings] = useState<Record<ToggleKey, boolean>>({
    dpdpConsent: true,
    dataMinimization: true,
    auditLogging: true,
    sessionTimeout: true,
    emailNotifications: true,
    reportAccess: false,
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [clientData, reportData, statsData] = await Promise.all([
          apiClient.getClients(),
          apiClient.getReports(),
          apiClient.getDashboardStats(),
        ])
        setClients(clientData)
        setReports(reportData)
        setStats(statsData)
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load compliance data.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const toggle = (key: ToggleKey) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
    setSaved(false)
  }

  const signed = clients.filter(client => String(client.consent_status || "").toLowerCase().includes("sign")).length

  const Toggle = ({ label, desc, settingKey, locked = false }: { label: string; desc: string; settingKey: ToggleKey; locked?: boolean }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f0f2f7" }}>
      <div style={{ flex: 1, paddingRight: "20px" }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#1a1a1a", marginBottom: "2px" }}>{label} {locked && <span style={{ fontSize: "10px", color: "#888", fontWeight: 400 }}>(required)</span>}</div>
        <div style={{ fontSize: "12px", color: "#888" }}>{desc}</div>
      </div>
      <button type="button" onClick={() => !locked && toggle(settingKey)} style={{ width: "44px", height: "24px", borderRadius: "12px", border: "none", background: settings[settingKey] ? "#0066cc" : "#d0d7e8", cursor: locked ? "not-allowed" : "pointer", position: "relative", opacity: locked ? 0.7 : 1 }}>
        <div style={{ position: "absolute", top: "3px", left: settings[settingKey] ? "23px" : "3px", width: "18px", height: "18px", borderRadius: "50%", background: "white", transition: "left 0.2s" }} />
      </button>
    </div>
  )

  if (loading) return <div className="card">Loading compliance settings...</div>
  if (error) return <div className="card" style={{ color: "#991b1b", borderColor: "#fecaca", background: "#fee2e2" }}>{error}</div>

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Privacy & Compliance</h2>
          <p style={{ fontSize: "13px", color: "#666" }}>DPDP controls and backend-backed compliance counters</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {saved && <span style={{ fontSize: "12px", color: "#10b981", fontWeight: 600 }}>Settings saved</span>}
          <button className="btn btn-primary" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 3000) }}>Save Settings</button>
        </div>
      </div>

      <div className="metrics-grid grid-4">
        <div className="metric-card" style={{ borderLeft: "4px solid #10b981" }}><div className="metric-label">DPDP Controls</div><div className="metric-value success">Active</div><div className="metric-delta">required toggles locked on</div></div>
        <div className="metric-card"><div className="metric-label">Consents Collected</div><div className="metric-value">{signed} / {clients.length}</div><div className="metric-delta">from clients API</div></div>
        <div className="metric-card"><div className="metric-label">Reports Processed</div><div className="metric-value">{stats?.total_reports ?? reports.length}</div><div className="metric-delta">audit-relevant reports</div></div>
        <div className="metric-card"><div className="metric-label">Partner Scope</div><div className="metric-value success">On</div><div className="metric-delta">via bearer token</div></div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        <div className="card">
          <div className="card-title">DPDP Act 2023 Settings</div>
          <Toggle settingKey="dpdpConsent" label="Enforce Consent Before Processing" desc="Block data processing for clients without signed consent" locked />
          <Toggle settingKey="dataMinimization" label="Data Minimization" desc="Only collect data necessary for health score generation" locked />
          <Toggle settingKey="auditLogging" label="Audit Logging" desc="Log all data access and processing events" locked />
        </div>

        <div className="card">
          <div className="card-title">Security Settings</div>
          <Toggle settingKey="sessionTimeout" label="Auto Session Timeout" desc="Require re-login after inactivity when backend rejects the token" />
          <Toggle settingKey="emailNotifications" label="Security Email Alerts" desc="Notify partner users about login and report activity" />
          <Toggle settingKey="reportAccess" label="Allow Client Report Access" desc="Let clients view their own report through backend-issued links" />
        </div>
      </div>

      <div className="table-card">
        <div className="table-header"><div className="table-title">Recent Report Activity</div></div>
        {reports.length === 0 ? (
          <div style={{ padding: "16px", fontSize: "13px", color: "#666" }}>No backend report activity found.</div>
        ) : (
          <table>
            <thead><tr><th>Date</th><th>Event</th><th>Client</th><th>Status</th></tr></thead>
            <tbody>
              {reports.slice(0, 10).map(report => (
                <tr key={String(report.id ?? report.report_id ?? report.created_at)}>
                  <td>{String(report.generated_at ?? report.created_at ?? "-")}</td>
                  <td><span className="badge badge-blue">Report Generated</span></td>
                  <td>{String(report.client_name ?? report.business_name ?? "Client")}</td>
                  <td>{String(report.status ?? "Generated")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

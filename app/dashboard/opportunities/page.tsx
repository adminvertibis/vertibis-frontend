"use client"

import { useEffect, useMemo, useState } from "react"
import { apiClient, clientName, clientScore, Client, Report } from "@/lib/api"

type Opportunity = {
  id: string
  client: string
  score: number
  type: string
  issue: string
  priority: "urgent" | "important" | "opportunity"
}

export default function OpportunitiesPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [filter, setFilter] = useState("All")
  const [actioned, setActioned] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const [clientData, reportData] = await Promise.all([apiClient.getClientsWithLatestScores(), apiClient.getReports()])
        setClients(clientData)
        setReports(reportData)
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unable to load opportunities.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const opportunities = useMemo<Opportunity[]>(() => {
    return clients.flatMap((client): Opportunity[] => {
      const score = clientScore(client)
      if (!score) {
        return [{ id: `${clientName(client)}-upload`, client: clientName(client), score, type: "Report Generation", issue: "No health score available yet", priority: "important" as const }]
      }
      if (score < 50) {
        return [{ id: `${clientName(client)}-risk`, client: clientName(client), score, type: "Recovery Advisory", issue: "Low health score needs immediate CA review", priority: "urgent" as const }]
      }
      if (score < 75) {
        return [{ id: `${clientName(client)}-improve`, client: clientName(client), score, type: "Compliance Improvement", issue: "Moderate score indicates advisory scope", priority: "important" as const }]
      }
      return [{ id: `${clientName(client)}-growth`, client: clientName(client), score, type: "Growth Advisory", issue: "Healthy score can support financing or expansion advisory", priority: "opportunity" as const }]
    })
  }, [clients])

  const filtered = opportunities.filter(item => filter === "All" || item.priority === filter)

  if (loading) return <div className="card">Loading opportunities...</div>
  if (error) return <div className="card" style={{ color: "#991b1b", borderColor: "#fecaca", background: "#fee2e2" }}>{error}</div>

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Income Opportunities</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Advisory opportunities inferred from backend client scores</p>
      </div>

      <div className="metrics-grid grid-4">
        <div className="metric-card"><div className="metric-label">Opportunities</div><div className="metric-value">{opportunities.length}</div><div className="metric-delta">derived from clients</div></div>
        <div className="metric-card"><div className="metric-label">Urgent</div><div className="metric-value alert">{opportunities.filter(o => o.priority === "urgent").length}</div><div className="metric-delta">low score clients</div></div>
        <div className="metric-card"><div className="metric-label">Important</div><div className="metric-value warning">{opportunities.filter(o => o.priority === "important").length}</div><div className="metric-delta">needs follow-up</div></div>
        <div className="metric-card"><div className="metric-label">Reports Available</div><div className="metric-value success">{reports.length}</div><div className="metric-delta">supporting advisory</div></div>
      </div>

      {opportunities.length === 0 ? (
        <div className="card">No opportunities yet. Add clients and generate scores to populate this tab.</div>
      ) : (
        <div className="table-card">
          <div className="table-header">
            <div className="table-title">All Opportunities ({filtered.length})</div>
            <div style={{ display: "flex", gap: "6px" }}>
              {["All", "urgent", "important", "opportunity"].map(item => (
                <button key={item} className="btn" onClick={() => setFilter(item)} style={{ fontSize: "11px", padding: "5px 10px", background: filter === item ? "#0066cc" : "white", color: filter === item ? "white" : "#555", textTransform: "capitalize" }}>{item}</button>
              ))}
            </div>
          </div>
          <table>
            <thead><tr><th>Client</th><th>Score</th><th>Advisory Type</th><th>Reason</th><th>Priority</th><th>Action</th></tr></thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.client}</td>
                  <td>{item.score || "-"}</td>
                  <td><span className="badge badge-blue">{item.type}</span></td>
                  <td>{item.issue}</td>
                  <td><span className={`badge ${item.priority === "urgent" ? "badge-red" : item.priority === "important" ? "badge-yellow" : "badge-green"}`}>{item.priority}</span></td>
                  <td><button className="btn" onClick={() => setActioned(prev => prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id])}>{actioned.includes(item.id) ? "Done" : "Action"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

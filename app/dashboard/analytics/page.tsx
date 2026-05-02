"use client"

import { useState } from "react"

const MONTHLY_SCORES = [
  { month: "Nov", avg: 61 },
  { month: "Dec", avg: 63 },
  { month: "Jan", avg: 65 },
  { month: "Feb", avg: 68 },
  { month: "Mar", avg: 70 },
  { month: "Apr", avg: 73 },
]

const SCORE_DISTRIBUTION = [
  { range: "90–100", label: "Excellent", count: 1, color: "#10b981" },
  { range: "75–89", label: "Good", count: 3, color: "#3b82f6" },
  { range: "55–74", label: "Moderate", count: 2, color: "#f59e0b" },
  { range: "0–54", label: "At Risk", count: 2, color: "#ef4444" },
]

const CATEGORY_SCORES = [
  { category: "GST Compliance", score: 82, benchmark: 75 },
  { category: "Cash Flow", score: 68, benchmark: 70 },
  { category: "ITR Filing", score: 91, benchmark: 80 },
  { category: "Banking Health", score: 59, benchmark: 65 },
]

const REPORT_ACTIVITY = [
  { month: "Nov", reports: 3 },
  { month: "Dec", reports: 4 },
  { month: "Jan", reports: 5 },
  { month: "Feb", reports: 7 },
  { month: "Mar", reports: 6 },
  { month: "Apr", reports: 9 },
]

const TOP_CLIENTS = [
  { name: "Patel Foods & Beverages", score: 91, change: "+6" },
  { name: "Kapoor Pharma Distributors", score: 88, change: "+2" },
  { name: "Sharma Textiles Pvt Ltd", score: 82, change: "+4" },
]

const BOTTOM_CLIENTS = [
  { name: "Joshi Auto Parts", score: 36, change: "-12" },
  { name: "Gupta Construction Co.", score: 43, change: "-8" },
  { name: "Singh Logistics Ltd", score: 55, change: "-3" },
]

function BarChart({ data, valueKey, maxValue = 100, color = "#0066cc" }: {
  data: any[], valueKey: string, maxValue?: number, color?: string
}) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "100px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
          <div style={{ fontSize: "10px", color: "#888", marginBottom: "4px", fontWeight: 600 }}>
            {d[valueKey]}
          </div>
          <div style={{
            width: "100%",
            height: `${(d[valueKey] / maxValue) * 80}px`,
            background: color,
            borderRadius: "3px 3px 0 0",
            minHeight: "4px",
            transition: "height 0.3s"
          }} />
          <div style={{ fontSize: "10px", color: "#888", marginTop: "6px" }}>
            {d.month || d.label}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("6M")

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Analytics</h2>
          <p style={{ fontSize: "13px", color: "#666" }}>Portfolio health trends and performance insights</p>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {["1M", "3M", "6M", "1Y"].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className="btn"
              style={{
                fontSize: "11px",
                padding: "5px 10px",
                background: period === p ? "#0066cc" : "white",
                color: period === p ? "white" : "#555",
                borderColor: period === p ? "#0066cc" : "#d0d7e8",
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="metrics-grid" style={{ marginBottom: "20px" }}>
        <div className="metric-card">
          <div className="metric-label">Portfolio Avg Score</div>
          <div className="metric-value success">73</div>
          <div className="metric-delta">▲ +12 in 6 months</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Reports Generated</div>
          <div className="metric-value">34</div>
          <div className="metric-delta">▲ +9 this month</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Clients Improved</div>
          <div className="metric-value success">5</div>
          <div className="metric-delta">of 8 clients</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Score Declined</div>
          <div className="metric-value alert">2</div>
          <div className="metric-delta">need attention</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Advisory Revenue</div>
          <div className="metric-value">₹1.8L</div>
          <div className="metric-delta">▲ +34% vs last qtr</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
        <div className="card">
          <div className="card-title">Avg Portfolio Health Score (Monthly)</div>
          <BarChart data={MONTHLY_SCORES} valueKey="avg" maxValue={100} color="#0066cc" />
        </div>

        <div className="card">
          <div className="card-title">Reports Generated (Monthly)</div>
          <BarChart data={REPORT_ACTIVITY} valueKey="reports" maxValue={12} color="#10b981" />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
        <div className="card">
          <div className="card-title">Score Distribution</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
            {SCORE_DISTRIBUTION.map(d => (
              <div key={d.range} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "70px", fontSize: "11px", color: "#555", fontWeight: 500 }}>{d.range}</div>
                <div style={{ flex: 1, height: "20px", background: "#f0f2f7", borderRadius: "3px", overflow: "hidden" }}>
                  <div style={{
                    width: `${(d.count / 8) * 100}%`,
                    height: "100%",
                    background: d.color,
                    borderRadius: "3px",
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: "8px"
                  }}>
                    <span style={{ fontSize: "11px", color: "white", fontWeight: 600 }}>{d.count}</span>
                  </div>
                </div>
                <span className={`badge`} style={{
                  background: d.color + "20",
                  color: d.color,
                  fontSize: "10px"
                }}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title">Category Scores vs Benchmark</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "8px" }}>
            {CATEGORY_SCORES.map(c => (
              <div key={c.category}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ fontSize: "12px", color: "#555" }}>{c.category}</span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: c.score >= c.benchmark ? "#10b981" : "#f59e0b" }}>{c.score}</span>
                    <span style={{ fontSize: "11px", color: "#aaa" }}>/ {c.benchmark} avg</span>
                  </div>
                </div>
                <div style={{ height: "6px", background: "#f0f2f7", borderRadius: "3px", position: "relative" }}>
                  <div style={{
                    width: `${c.score}%`,
                    height: "100%",
                    background: c.score >= c.benchmark ? "#10b981" : "#f59e0b",
                    borderRadius: "3px"
                  }} />
                  <div style={{
                    position: "absolute",
                    top: "-2px",
                    left: `${c.benchmark}%`,
                    width: "2px",
                    height: "10px",
                    background: "#0066cc",
                    borderRadius: "1px"
                  }} />
                </div>
              </div>
            ))}
            <div style={{ display: "flex", gap: "16px", marginTop: "4px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "8px", height: "8px", background: "#10b981", borderRadius: "2px" }} />
                <span style={{ fontSize: "10px", color: "#888" }}>Your Score</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "2px", height: "10px", background: "#0066cc" }} />
                <span style={{ fontSize: "10px", color: "#888" }}>Benchmark</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div className="card">
          <div className="card-title">🏆 Top Performers</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
            {TOP_CLIENTS.map((c, i) => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px", background: "#f8f9fb", borderRadius: "4px" }}>
                <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#10b981", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 700 }}>{i + 1}</div>
                <div style={{ flex: 1, fontSize: "12px", fontWeight: 600, color: "#1a1a1a" }}>{c.name}</div>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "#10b981" }}>{c.score}</span>
                <span style={{ fontSize: "11px", color: "#10b981" }}>▲ {c.change.replace("+", "")}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title">⚠️ Needs Attention</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
            {BOTTOM_CLIENTS.map((c, i) => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px", background: "#fff5f5", borderRadius: "4px" }}>
                <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#ef4444", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 700 }}>{i + 1}</div>
                <div style={{ flex: 1, fontSize: "12px", fontWeight: 600, color: "#1a1a1a" }}>{c.name}</div>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "#ef4444" }}>{c.score}</span>
                <span style={{ fontSize: "11px", color: "#ef4444" }}>▼ {c.change.replace("-", "")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

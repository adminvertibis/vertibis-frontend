"use client"

import { useState } from "react"

const PACKAGES = [
  { id: 1, credits: 10, price: 1999, perCredit: 200, popular: false, label: "Starter" },
  { id: 2, credits: 25, price: 3999, perCredit: 160, popular: true, label: "Growth", savings: "Save 20%" },
  { id: 3, credits: 50, price: 6999, perCredit: 140, popular: false, label: "Professional", savings: "Save 30%" },
  { id: 4, credits: 100, price: 11999, perCredit: 120, popular: false, label: "Enterprise", savings: "Save 40%" },
]

const TRANSACTIONS = [
  { id: 1, date: "01 May 2026", type: "Report Generated", client: "Patel Foods & Beverages", credits: -1, balance: 49 },
  { id: 2, date: "30 Apr 2026", type: "Report Generated", client: "Kapoor Pharma", credits: -1, balance: 50 },
  { id: 3, date: "28 Apr 2026", type: "Report Generated", client: "Sharma Textiles", credits: -1, balance: 51 },
  { id: 4, date: "15 Apr 2026", type: "Free Credits Added", client: "—", credits: +50, balance: 52 },
  { id: 5, date: "10 Apr 2026", type: "Report Generated", client: "Mehta Electronics", credits: -1, balance: 2 },
  { id: 6, date: "05 Apr 2026", type: "Report Generated", client: "Reddy IT Solutions", credits: -1, balance: 3 },
]

export default function CreditsPage() {
  const [selected, setSelected] = useState<number | null>(null)
  const [purchasing, setPurchasing] = useState(false)
  const [purchased, setPurchased] = useState(false)

  const balance = 50

  const handlePurchase = async () => {
    if (!selected) return
    setPurchasing(true)
    await new Promise(r => setTimeout(r, 1200))
    setPurchasing(false)
    setPurchased(true)
  }

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Report Credits</h2>
        <p style={{ fontSize: "13px", color: "#666" }}>Each health score report costs 1 credit · Purchase more anytime</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "12px", marginBottom: "20px" }}>
        <div className="metric-card" style={{ borderLeft: "4px solid #0066cc", gridColumn: "span 1" }}>
          <div className="metric-label">Current Balance</div>
          <div className="metric-value" style={{ fontSize: "32px", color: "#0066cc" }}>{balance}</div>
          <div className="metric-delta">credits available</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Used This Month</div>
          <div className="metric-value">3</div>
          <div className="metric-delta">of 50 free credits</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Free Credits Expiry</div>
          <div className="metric-value warning" style={{ fontSize: "14px" }}>31 Dec 2026</div>
          <div className="metric-delta">245 days remaining</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Total Reports</div>
          <div className="metric-value">6</div>
          <div className="metric-delta">generated lifetime</div>
        </div>
      </div>

      {purchased && (
        <div style={{ background: "#dcfce7", border: "1px solid #86efac", borderRadius: "6px", padding: "12px 16px", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "18px" }}>✅</span>
          <div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#166534" }}>Purchase Successful!</div>
            <div style={{ fontSize: "12px", color: "#166534" }}>Credits have been added to your account.</div>
          </div>
        </div>
      )}

      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ fontSize: "13px", fontWeight: 600, color: "#666", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.3px" }}>
          Purchase Credits
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
          {PACKAGES.map(pkg => (
            <div
              key={pkg.id}
              onClick={() => setSelected(pkg.id)}
              style={{
                border: `2px solid ${selected === pkg.id ? "#0066cc" : pkg.popular ? "#0066cc" : "#e3e6f0"}`,
                borderRadius: "8px",
                padding: "20px 16px",
                cursor: "pointer",
                background: selected === pkg.id ? "#f0f4ff" : pkg.popular ? "#f8fbff" : "white",
                position: "relative",
                transition: "all 0.15s",
              }}
            >
              {pkg.popular && (
                <div style={{
                  position: "absolute",
                  top: "-10px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: "#0066cc",
                  color: "white",
                  fontSize: "10px",
                  fontWeight: 700,
                  padding: "2px 10px",
                  borderRadius: "10px",
                  whiteSpace: "nowrap",
                }}>
                  MOST POPULAR
                </div>
              )}
              <div style={{ fontSize: "11px", fontWeight: 600, color: "#888", marginBottom: "8px", textTransform: "uppercase" }}>
                {pkg.label}
              </div>
              <div style={{ fontSize: "28px", fontWeight: 800, color: "#1a1a1a", lineHeight: 1, marginBottom: "4px" }}>
                {pkg.credits}
              </div>
              <div style={{ fontSize: "12px", color: "#888", marginBottom: "12px" }}>credits</div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#0066cc", marginBottom: "4px" }}>
                ₹{pkg.price.toLocaleString("en-IN")}
              </div>
              <div style={{ fontSize: "11px", color: "#888", marginBottom: pkg.savings ? "4px" : "0" }}>
                ₹{pkg.perCredit}/credit
              </div>
              {pkg.savings && (
                <div style={{ fontSize: "11px", color: "#10b981", fontWeight: 600 }}>{pkg.savings}</div>
              )}
            </div>
          ))}
        </div>

        <div style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end", gap: "10px", alignItems: "center" }}>
          {selected && (
            <div style={{ fontSize: "13px", color: "#666" }}>
              {PACKAGES.find(p => p.id === selected)?.credits} credits for{" "}
              <strong style={{ color: "#1a1a1a" }}>₹{PACKAGES.find(p => p.id === selected)?.price.toLocaleString("en-IN")}</strong>
            </div>
          )}
          <button
            className="btn btn-primary"
            style={{ padding: "10px 24px", opacity: !selected || purchasing ? 0.7 : 1 }}
            onClick={handlePurchase}
            disabled={!selected || purchasing}
          >
            {purchasing ? "Processing..." : selected ? `Buy ${PACKAGES.find(p => p.id === selected)?.credits} Credits` : "Select a Package"}
          </button>
        </div>
      </div>

      <div className="card" style={{ background: "#fffbf0", borderColor: "#ffd966", marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          {[
            { icon: "🔐", text: "Secure payment via Razorpay" },
            { icon: "⚡", text: "Credits added instantly" },
            { icon: "📅", text: "Credits valid for 2 years" },
            { icon: "↩️", text: "Unused credits carry forward" },
          ].map(item => (
            <div key={item.text} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#555" }}>
              <span>{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <div className="table-title">Credit Transaction History</div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Transaction</th>
              <th>Client</th>
              <th>Credits</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {TRANSACTIONS.map(t => (
              <tr key={t.id}>
                <td style={{ fontSize: "12px", color: "#888" }}>{t.date}</td>
                <td style={{ fontWeight: 500 }}>{t.type}</td>
                <td style={{ fontSize: "12px", color: "#666" }}>{t.client}</td>
                <td>
                  <span style={{ fontWeight: 700, color: t.credits > 0 ? "#10b981" : "#ef4444", fontSize: "13px" }}>
                    {t.credits > 0 ? `+${t.credits}` : t.credits}
                  </span>
                </td>
                <td style={{ fontWeight: 600, color: "#0066cc" }}>{t.balance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

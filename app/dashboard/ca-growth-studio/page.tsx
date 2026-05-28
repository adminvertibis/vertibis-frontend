"use client"

import { useState } from "react"

const growthActions = [
  {
    id: "daily-intelligence",
    title: "Daily Finance Intelligence",
    count: 8,
    value: "Rs 24,000",
    copy: "GST update matched with client mismatch patterns. Create a client advisory message and a social post.",
  },
  {
    id: "social-posts",
    title: "Social Posts",
    count: 3,
    value: "Ready",
    copy: "Turn today's finance update into LinkedIn, WhatsApp, and client newsletter formats.",
  },
  {
    id: "client-messages",
    title: "Client Messages",
    count: 11,
    value: "Pitch-ready",
    copy: "Clients with score movement or locked reports can receive a short advisory prompt.",
  },
]

export default function CAGrowthStudioPage() {
  const [copied, setCopied] = useState("")

  const copyText = async (text: string, id: string) => {
    await navigator.clipboard?.writeText(text).catch(() => undefined)
    setCopied(id)
    window.setTimeout(() => setCopied(""), 1600)
  }

  return (
    <>
      <div className="workstation-header">
        <div>
          <h1>CA Growth Studio</h1>
          <p>Daily intelligence, post ideas, and client messages that turn report signals into repeat CA-client conversations.</p>
        </div>
      </div>

      <div className="dark-panel" style={{ marginBottom: 16 }}>
        <div className="dark-panel-header"><h2>Growth Actions Ready</h2><span>demo adapter until content API is live</span></div>
        <div className="report-product-grid">
          {growthActions.map(action => (
            <article key={action.id} className="dark-metric">
              <span>{action.title}</span>
              <strong style={{ fontSize: 22 }}>{action.value}</strong>
              <small>{action.count} actions | {action.copy}</small>
              <button className="dark-btn primary" style={{ marginTop: 12 }} onClick={() => copyText(action.copy, action.id)}>
                {copied === action.id ? "Copied" : "Copy Message"}
              </button>
            </article>
          ))}
        </div>
      </div>

      <div className="dark-panel">
        <div className="dark-panel-header"><h2>Today&apos;s Advisory Draft</h2><span>client-safe wording</span></div>
        <div className="lac-review-box" style={{ margin: 0 }}>
          A recent GST/compliance pattern may affect selected clients. We can review mismatch exposure, expected money impact, and corrective steps before it becomes a penalty, cashflow, or lender-confidence issue.
        </div>
      </div>
    </>
  )
}

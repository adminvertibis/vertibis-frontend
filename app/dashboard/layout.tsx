"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { apiClient, clearSession, getStoredUser, isPartnerSession, User } from "@/lib/api"
import { buildActionInsights, formatCurrency } from "@/lib/insights"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthChecked, setIsAuthChecked] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [moneyOnTable, setMoneyOnTable] = useState(0)
  const [urgentCount, setUrgentCount] = useState(0)
  const [credits, setCredits] = useState<number | null>(null)

  useEffect(() => {
    if (!isPartnerSession()) {
      clearSession(false)
      router.push("/login")
      return
    }

    setUser(getStoredUser())
    setIsAuthChecked(true)

    Promise.all([
      apiClient.getDashboardStats(),
      apiClient.getClientsWithLatestScores(),
      apiClient.getReports(),
    ]).then(([stats, clients, reports]) => {
      const insights = buildActionInsights(clients, reports)
      setMoneyOnTable(insights.reduce((sum, item) => sum + item.value, 0))
      setUrgentCount(insights.filter(item => item.priority === "critical").length)
      setCredits(Number(stats.credits_remaining ?? 0))
    }).catch(() => {
      setMoneyOnTable(0)
      setUrgentCount(0)
    })
  }, [router])

  if (!isAuthChecked) {
    return null
  }

  const getActivePage = () => {
    if (pathname === "/dashboard" || pathname === "/dashboard/") return "dashboard"
    return pathname.split("/dashboard/")[1]?.split("/")[0] || "dashboard"
  }

  const activePage = getActivePage()
  const firmName = String(user?.firm_name || user?.firmName || user?.name || user?.ca_name || "Partner Firm")
  const initials = firmName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join("") || "CA"

  const handleNavClick = (page: string) => {
    router.push(`/dashboard/${page === "dashboard" ? "" : page}`)
  }

  const handleLogout = () => {
    clearSession(true)
  }

  return (
    <div className="partner-shell">
      <div className="revenue-banner">
        <div className="revenue-banner-left">
          <span className="revenue-pill">Revenue Alert</span>
          <span>Total portfolio opportunity visible today: <strong>{formatCurrency(moneyOnTable)}</strong></span>
        </div>
        <button className="revenue-banner-button" onClick={() => handleNavClick("opportunities")}>View Revenue Actions</button>
      </div>

      <div className="wrapper">
        <div className="sidebar">
          <div>
            <div className="sidebar-brand">
              <div className="sidebar-mark">V</div>
              <div>
                <div className="sidebar-brand-title">VERTIBIS</div>
                <div className="sidebar-brand-subtitle">Partner Co-Pilot</div>
              </div>
            </div>

            <div className="sidebar-section">
              <div className="sidebar-label">Action OS</div>
              <button className={`nav-item ${activePage === "dashboard" ? "active" : ""}`} onClick={() => handleNavClick("dashboard")}>
                <span>Live Action Center</span>
                {urgentCount > 0 && <span className="nav-badge">{urgentCount}</span>}
              </button>
              <button className={`nav-item ${activePage === "portfolio" ? "active" : ""}`} onClick={() => handleNavClick("portfolio")}>
                Client Triage
              </button>
              <button className={`nav-item ${activePage === "reports" ? "active" : ""}`} onClick={() => handleNavClick("reports")}>
                Ingestion & Reports
              </button>
              <button className={`nav-item ${activePage === "consent" ? "active" : ""}`} onClick={() => handleNavClick("consent")}>
                Consent Control
              </button>
            </div>

            <div className="sidebar-section">
              <div className="sidebar-label">Growth</div>
              <button className={`nav-item ${activePage === "opportunities" ? "active" : ""}`} onClick={() => handleNavClick("opportunities")}>
                Pitch & Income Lab
              </button>
              <button className={`nav-item ${activePage === "pitch" ? "active" : ""}`} onClick={() => handleNavClick("pitch")}>
                Pitch Tools
              </button>
              <button className={`nav-item ${activePage === "ca-growth-studio" ? "active" : ""}`} onClick={() => handleNavClick("ca-growth-studio")}>
                CA Growth Studio
              </button>
              <button className={`nav-item ${activePage === "credits" ? "active" : ""}`} onClick={() => handleNavClick("credits")}>
                Credit Inventory
              </button>
              <button className={`nav-item ${activePage === "referrals" ? "active" : ""}`} onClick={() => handleNavClick("referrals")}>
                Referrals
              </button>
            </div>

            <div className="sidebar-section">
              <div className="sidebar-label">Controls</div>
              <button className={`nav-item ${activePage === "analytics" ? "active" : ""}`} onClick={() => handleNavClick("analytics")}>
                Analytics
              </button>
              <button className={`nav-item ${activePage === "privacy" ? "active" : ""}`} onClick={() => handleNavClick("privacy")}>
                Privacy & Compliance
              </button>
              <button className={`nav-item ${activePage === "profile" ? "active" : ""}`} onClick={() => handleNavClick("profile")}>
                Firm Profile
              </button>
            </div>
          </div>

          <div className="sidebar-footer">
            <div className="sidebar-firm">
              <div className="avatar">{initials}</div>
              <div>
                <div className="sidebar-firm-name">{firmName}</div>
                <div className="sidebar-firm-meta">Partner workspace</div>
              </div>
            </div>
            <div className="credit-mini">
              <span>Credits</span>
              <strong>{credits ?? "-"}</strong>
            </div>
            <button className="sidebar-action" onClick={() => handleNavClick("reports")}>Generate Report</button>
            <button className="sidebar-logout" onClick={handleLogout}>Logout</button>
          </div>
        </div>

        <div className="main">{children}</div>
      </div>
    </div>
  )
}

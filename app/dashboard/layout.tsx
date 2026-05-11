"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { clearSession, getStoredUser, isPartnerSession, User } from "@/lib/api"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthChecked, setIsAuthChecked] = useState(false)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (!isPartnerSession()) {
      clearSession(false)
      router.push("/login")
      return
    }

    setUser(getStoredUser())
    setIsAuthChecked(true)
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
    <>
      <div className="header">
        <div className="header-left">
          <div className="logo">VERTIBIS</div>
          <div className="header-title">{firmName}</div>
        </div>
        <div className="header-right">
          <button className="btn" onClick={() => handleNavClick("reports")}>Generate Report</button>
          <button className="btn btn-primary" onClick={() => handleNavClick("portfolio")}>+ Add Client</button>
          <button className="btn" onClick={handleLogout}>Logout</button>
          <div className="avatar">{initials}</div>
        </div>
      </div>

      <div className="wrapper">
        <div className="sidebar">
          <div className="sidebar-section">
            <div className="sidebar-label">Dashboard</div>
            <button className={`nav-item ${activePage === "dashboard" ? "active" : ""}`} onClick={() => handleNavClick("dashboard")}>
              Dashboard
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Clients</div>
            <button className={`nav-item ${activePage === "portfolio" ? "active" : ""}`} onClick={() => handleNavClick("portfolio")}>
              Client Portfolio
            </button>
            <button className={`nav-item ${activePage === "consent" ? "active" : ""}`} onClick={() => handleNavClick("consent")}>
              Consent Tracker
            </button>
            <button className={`nav-item ${activePage === "analytics" ? "active" : ""}`} onClick={() => handleNavClick("analytics")}>
              Analytics
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Generate</div>
            <button className={`nav-item ${activePage === "reports" ? "active" : ""}`} onClick={() => handleNavClick("reports")}>
              Generate Reports
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Grow</div>
            <button className={`nav-item ${activePage === "opportunities" ? "active" : ""}`} onClick={() => handleNavClick("opportunities")}>
              Income Opportunities
            </button>
            <button className={`nav-item ${activePage === "credits" ? "active" : ""}`} onClick={() => handleNavClick("credits")}>
              Report Credits
            </button>
            <button className={`nav-item ${activePage === "pitch" ? "active" : ""}`} onClick={() => handleNavClick("pitch")}>
              Pitch Tools
            </button>
            <button className={`nav-item ${activePage === "referrals" ? "active" : ""}`} onClick={() => handleNavClick("referrals")}>
              Referrals
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Account</div>
            <button className={`nav-item ${activePage === "profile" ? "active" : ""}`} onClick={() => handleNavClick("profile")}>
              Firm Profile
            </button>
            <button className={`nav-item ${activePage === "privacy" ? "active" : ""}`} onClick={() => handleNavClick("privacy")}>
              Privacy & Compliance
            </button>
          </div>
        </div>

        <div className="main">{children}</div>
      </div>
    </>
  )
}

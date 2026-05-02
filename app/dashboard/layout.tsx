"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthChecked, setIsAuthChecked] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
    }
    setIsAuthChecked(true)
  }, [router])

  if (!isAuthChecked) {
    return null
  }

  const getActivePage = () => {
    if (pathname === "/dashboard" || pathname === "/dashboard/") return "dashboard"
    const segment = pathname.split("/dashboard/")[1]?.split("/")[0] || "dashboard"
    return segment
  }

  const activePage = getActivePage()

  const handleNavClick = (page: string) => {
    router.push(`/dashboard/${page === "dashboard" ? "" : page}`)
  }

  return (
    <>
      <div className="header">
        <div className="header-left">
          <div className="logo">VERTIBIS</div>
          <div className="header-title">Partner Practice Dashboard</div>
        </div>
        <div className="header-right">
          <button className="btn" onClick={() => handleNavClick("reports")}>📥 Generate Report</button>
          <button className="btn btn-primary" onClick={() => handleNavClick("portfolio")}>+ Add Client</button>
          <div className="avatar">RS</div>
        </div>
      </div>

      <div className="wrapper">
        <div className="sidebar">
          <div className="sidebar-section">
            <div className="sidebar-label">Dashboard</div>
            <button
              className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
              onClick={() => handleNavClick("dashboard")}
            >
              📊 Dashboard
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Clients</div>
            <button
              className={`nav-item ${activePage === "portfolio" ? "active" : ""}`}
              onClick={() => handleNavClick("portfolio")}
            >
              👥 Client Portfolio
            </button>
            <button
              className={`nav-item ${activePage === "consent" ? "active" : ""}`}
              onClick={() => handleNavClick("consent")}
            >
              ✓ Consent Tracker
            </button>
            <button
              className={`nav-item ${activePage === "analytics" ? "active" : ""}`}
              onClick={() => handleNavClick("analytics")}
            >
              📈 Analytics
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Generate</div>
            <button
              className={`nav-item ${activePage === "reports" ? "active" : ""}`}
              onClick={() => handleNavClick("reports")}
            >
              📄 Generate Reports
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Grow</div>
            <button
              className={`nav-item ${activePage === "opportunities" ? "active" : ""}`}
              onClick={() => handleNavClick("opportunities")}
            >
              💰 Income Opportunities
            </button>
            <button
              className={`nav-item ${activePage === "credits" ? "active" : ""}`}
              onClick={() => handleNavClick("credits")}
            >
              🪙 Report Credits
            </button>
            <button
              className={`nav-item ${activePage === "pitch" ? "active" : ""}`}
              onClick={() => handleNavClick("pitch")}
            >
              🎯 Pitch Tools
            </button>
            <button
              className={`nav-item ${activePage === "referrals" ? "active" : ""}`}
              onClick={() => handleNavClick("referrals")}
            >
              🔗 Referrals
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Account</div>
            <button
              className={`nav-item ${activePage === "profile" ? "active" : ""}`}
              onClick={() => handleNavClick("profile")}
            >
              👤 Firm Profile
            </button>
            <button
              className={`nav-item ${activePage === "privacy" ? "active" : ""}`}
              onClick={() => handleNavClick("privacy")}
            >
              🔒 Privacy & Compliance
            </button>
          </div>
        </div>

        <div className="main">{children}</div>
      </div>
    </>
  )
}

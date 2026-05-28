"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ApiError, apiClient } from "@/lib/api"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await apiClient.login(email, password)
      router.push("/dashboard")
    } catch (error) {
      console.error("Login error:", error)
      setError(error instanceof ApiError ? error.message : "Login failed. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="partner-login">
      <div className="partner-login-shell">
        <section className="partner-login-brand">
          <div className="partner-login-logo-wrap">
            <Image src="/vertibis-logo.png" alt="Vertibis Technologies Pvt Ltd" width={190} height={190} priority />
          </div>
          <div>
            <span className="partner-login-eyebrow">Partner Practice Dashboard</span>
            <h1>MSME health signals for modern advisory firms.</h1>
            <p>Track consent, GST-linked ingestion, report generation, and revenue opportunities from one focused workspace.</p>
          </div>
          <div className="partner-login-proof">
            <div>
              <strong>Risk</strong>
              <span>Early warning queue</span>
            </div>
            <div>
              <strong>Revenue</strong>
              <span>Advisory revenue feed</span>
            </div>
            <div>
              <strong>Consent</strong>
              <span>Partner-scoped workflow</span>
            </div>
          </div>
        </section>

        <section className="partner-login-card">
          <div className="partner-login-card-head">
            <span>Welcome back</span>
            <h2>Sign in to Vertibis</h2>
            <p>Access your partner command center.</p>
          </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              placeholder="sushant@vertibis.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div style={{ background: "#fee2e2", border: "1px solid #fecaca", borderRadius: "5px", color: "#991b1b", fontSize: "12px", padding: "10px 12px", marginBottom: "16px" }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="partner-login-submit"
            style={{ opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="partner-login-register">
          New partner? <Link href="/register">Create an account</Link>
        </p>
        </section>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
    <div className="login-container">
      <div className="login-box">
        <h1 className="login-title">VERTIBIS</h1>
        <p className="login-subtitle">CA Partner Dashboard</p>

        <form onSubmit={handleLogin} style={{ marginTop: "32px" }}>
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
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "8px", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="form-hint" style={{ textAlign: "center", marginTop: "16px" }}>
          Partner access only. Your session is scoped by your backend token.
        </p>
        <p className="form-hint" style={{ textAlign: "center", marginTop: "10px" }}>
          New partner? <Link href="/register" style={{ color: "#0066cc", fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  )
}

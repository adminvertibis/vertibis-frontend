"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      localStorage.setItem("token", "demo-token-" + Date.now())
      router.push("/dashboard")
    } catch (error) {
      console.error("Login error:", error)
      alert("Login failed. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1 className="login-title">VERTIBIS</h1>
        <p className="login-subtitle">Partner Dashboard</p>

        <form onSubmit={handleLogin} className="form-group" style={{ marginTop: "32px" }}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "24px" }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="form-hint" style={{ textAlign: "center", marginTop: "16px" }}>
          Demo: Use any email and password
        </p>
      </div>
    </div>
  )
}
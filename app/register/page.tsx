"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ApiError, apiClient } from "@/lib/api"

const PROFESSIONS = [
  "Chartered Accountant (CA)",
  "Tax Consultant",
  "Advocate",
  "Company Secretary (CS)",
  "Cost and Works Accountant (CWA)",
]

function passwordChecks(password: string) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }
}

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: "",
    firm_name: "",
    profession: PROFESSIONS[0],
    email: "",
    phone: "",
    membership_no: "",
    password: "",
    confirmPassword: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [submittedEmail, setSubmittedEmail] = useState("")

  const checks = useMemo(() => passwordChecks(form.password), [form.password])
  const passwordValid = Object.values(checks).every(Boolean)

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setError("")
    setSuccess("")
  }

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      if (!passwordValid) {
        throw new ApiError("Password does not meet the required rules.", 0)
      }
      if (form.password !== form.confirmPassword) {
        throw new ApiError("Passwords do not match.", 0)
      }

      const response = await apiClient.registerPartner({
        name: form.name,
        firm_name: form.firm_name,
        profession: form.profession,
        email: form.email,
        phone: form.phone,
        membership_no: form.membership_no,
        password: form.password,
      })

      if (response.access_token || response.token) {
        router.push("/dashboard")
        return
      }

      setSubmittedEmail(form.email)
      setSuccess("Registration submitted for approval. We have emailed your details to the Vertibis team and will notify you once your partner account is approved.")
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Registration failed. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const rule = (ok: boolean, label: string) => (
    <span style={{ color: ok ? "#166534" : "#888" }}>{ok ? "✓" : "○"} {label}</span>
  )

  return (
    <div className="login-container">
      <div className="login-box" style={{ maxWidth: "560px" }}>
        <h1 className="login-title">VERTIBIS</h1>
        <p className="login-subtitle">Create Partner Account</p>

        {success ? (
          <div style={{ marginTop: "28px" }}>
            <div style={{ background: "#dcfce7", border: "1px solid #86efac", borderRadius: "6px", color: "#166534", padding: "16px", marginBottom: "16px" }}>
              <div style={{ fontSize: "15px", fontWeight: 700, marginBottom: "6px" }}>Registration received</div>
              <div style={{ fontSize: "13px", lineHeight: 1.6 }}>{success}</div>
            </div>
            <div className="card" style={{ marginBottom: "16px" }}>
              <div className="card-title">What happens next?</div>
              <div className="card-desc" style={{ lineHeight: 1.7 }}>
                Your account is pending approval. Once approved, an email will be sent to {submittedEmail || "your registered email"} and you can log in from the partner dashboard.
              </div>
            </div>
            <Link href="/login" className="btn btn-primary" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
              Go to Login
            </Link>
          </div>
        ) : (
          <>

        <form onSubmit={handleRegister} style={{ marginTop: "28px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div className="form-group">
              <label className="form-label">Partner Name</label>
              <input className="form-input" value={form.name} onChange={event => handleChange("name", event.target.value)} autoComplete="name" required />
            </div>
            <div className="form-group">
              <label className="form-label">Firm / Practice Name</label>
              <input className="form-input" value={form.firm_name} onChange={event => handleChange("firm_name", event.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Profession</label>
              <select className="form-input" value={form.profession} onChange={event => handleChange("profession", event.target.value)} required>
                {PROFESSIONS.map(profession => <option key={profession} value={profession}>{profession}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Membership No. <span style={{ color: "#888", fontWeight: 400 }}>(optional)</span></label>
              <input className="form-input" value={form.membership_no} onChange={event => handleChange("membership_no", event.target.value)} placeholder="ICAI / ICSI / Bar Council / ICMAI, if applicable" />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={event => handleChange("email", event.target.value)} autoComplete="email" required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={event => handleChange("phone", event.target.value)} autoComplete="tel" required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" value={form.password} onChange={event => handleChange("password", event.target.value)} autoComplete="new-password" required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" value={form.confirmPassword} onChange={event => handleChange("confirmPassword", event.target.value)} autoComplete="new-password" required />
            </div>
          </div>

          <div style={{ background: "#f8f9fb", border: "1px solid #e3e6f0", borderRadius: "5px", padding: "10px 12px", marginBottom: "16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px", fontSize: "11px" }}>
            {rule(checks.length, "At least 8 characters")}
            {rule(checks.uppercase, "One uppercase letter")}
            {rule(checks.lowercase, "One lowercase letter")}
            {rule(checks.number, "One number")}
            {rule(checks.special, "One special character")}
            {rule(form.password.length > 0 && form.password === form.confirmPassword, "Passwords match")}
          </div>

          {error && (
            <div style={{ background: "#fee2e2", border: "1px solid #fecaca", borderRadius: "5px", color: "#991b1b", fontSize: "12px", padding: "10px 12px", marginBottom: "16px" }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ background: "#dcfce7", border: "1px solid #86efac", borderRadius: "5px", color: "#166534", fontSize: "12px", padding: "10px 12px", marginBottom: "16px" }}>
              {success}
            </div>
          )}

          <button className="btn btn-primary" style={{ width: "100%", marginTop: "4px", opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? "Creating account..." : "Create Partner Account"}
          </button>
        </form>

        <p className="form-hint" style={{ textAlign: "center", marginTop: "16px" }}>
          Already have an account? <Link href="/login" style={{ color: "#0066cc", fontWeight: 600 }}>Login</Link>
        </p>
          </>
        )}
      </div>
    </div>
  )
}

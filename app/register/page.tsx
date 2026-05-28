"use client"

import Image from "next/image"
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
  const passwordsMatch = form.password.length > 0 && form.password === form.confirmPassword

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
      if (!passwordValid) throw new ApiError("Password does not meet the required rules.", 0)
      if (!passwordsMatch) throw new ApiError("Passwords do not match.", 0)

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
      setSuccess("Registration submitted for approval. We will notify you once your partner account is approved.")
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Registration failed. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const rule = (ok: boolean, label: string) => (
    <span className={ok ? "register-rule ok" : "register-rule"}>{ok ? "OK" : "-"} {label}</span>
  )

  return (
    <div className="register-page">
      <div className="register-shell">
        <section className="register-brand">
          <Image src="/vertibis-logo.png" alt="Vertibis Technologies Pvt Ltd" width={170} height={170} priority />
          <div>
            <span className="partner-login-eyebrow">Partner Onboarding</span>
            <h1>Build your MSME advisory cockpit with Vertibis.</h1>
            <p>Create your partner workspace for consent tracking, GST API ingestion, report generation, and fee-opportunity discovery.</p>
          </div>
          <div className="register-steps">
            <div><strong>1</strong><span>Submit practice details</span></div>
            <div><strong>2</strong><span>Account review and approval</span></div>
            <div><strong>3</strong><span>Start onboarding clients</span></div>
          </div>
        </section>

        <section className="register-card">
          {success ? (
            <div className="register-success">
              <div className="register-success-icon">OK</div>
              <h2>Registration received</h2>
              <p>{success}</p>
              <div className="register-next">
                Your account is pending approval. Once approved, you can log in with <strong>{submittedEmail || "your registered email"}</strong>.
              </div>
              <Link href="/login" className="partner-login-submit" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>Go to Login</Link>
            </div>
          ) : (
            <>
              <div className="register-card-head">
                <span>New partner account</span>
                <h2>Create your workspace</h2>
                <p>For CAs, tax consultants, advocates, CS and CWA professionals.</p>
              </div>

              <form onSubmit={handleRegister}>
                <div className="register-form-grid">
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
                    <label className="form-label">Membership No. <span>optional</span></label>
                    <input className="form-input" value={form.membership_no} onChange={event => handleChange("membership_no", event.target.value)} placeholder="ICAI / ICSI / Bar Council / ICMAI" />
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

                <div className="register-password-panel">
                  {rule(checks.length, "At least 8 characters")}
                  {rule(checks.uppercase, "One uppercase letter")}
                  {rule(checks.lowercase, "One lowercase letter")}
                  {rule(checks.number, "One number")}
                  {rule(checks.special, "One special character")}
                  {rule(passwordsMatch, "Passwords match")}
                </div>

                {error && <div className="register-error">{error}</div>}

                <button className="partner-login-submit" disabled={loading}>
                  {loading ? "Submitting..." : "Create Partner Account"}
                </button>
              </form>

              <p className="partner-login-register">
                Already have an account? <Link href="/login">Login</Link>
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { getStoredUser, User } from "@/lib/api"

export default function ProfilePage() {
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState<Record<string, string>>({
    firm_name: "",
    name: "",
    email: "",
    phone: "",
    membership_no: "",
    city: "",
    state: "",
  })

  useEffect(() => {
    const user = getStoredUser() as User | null
    setForm({
      firm_name: String(user?.firm_name ?? user?.firmName ?? ""),
      name: String(user?.name ?? user?.ca_name ?? user?.partner_name ?? ""),
      email: String(user?.email ?? ""),
      phone: String(user?.phone ?? ""),
      membership_no: String(user?.membership_no ?? user?.membershipNo ?? ""),
      city: String(user?.city ?? ""),
      state: String(user?.state ?? ""),
    })
  }, [])

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const handleSave = () => {
    const existing = getStoredUser() || {}
    localStorage.setItem("user", JSON.stringify({ ...existing, ...form }))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const Field = ({ label, field, type = "text" }: { label: string; field: string; type?: string }) => (
    <div className="form-group" style={{ margin: 0 }}>
      <label className="form-label">{label}</label>
      <input className="form-input" type={type} value={form[field] || ""} onChange={event => handleChange(field, event.target.value)} />
    </div>
  )

  const initials = (form.firm_name || form.name || "CA").split(" ").filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("")

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Firm Profile</h2>
          <p style={{ fontSize: "13px", color: "#666" }}>Profile fields are initialized from the authenticated user object</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {saved && <span style={{ fontSize: "12px", color: "#10b981", fontWeight: 600 }}>Saved locally</span>}
          <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px", background: "white", border: "1px solid #e3e6f0", borderRadius: "6px", marginBottom: "16px" }}>
        <div className="avatar" style={{ width: "64px", height: "64px", fontSize: "22px" }}>{initials || "CA"}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#1a1a1a" }}>{form.firm_name || "Firm name not provided"}</div>
          <div style={{ fontSize: "13px", color: "#666" }}>{form.name || "Partner name not provided"}</div>
          <div style={{ fontSize: "12px", color: "#888", marginTop: "2px" }}>{form.email}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: "14px", fontSize: "14px" }}>Partner Details</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <Field label="Firm / Practice Name" field="firm_name" />
          <Field label="Owner / Partner Name" field="name" />
          <Field label="Email Address" field="email" type="email" />
          <Field label="Phone Number" field="phone" />
          <Field label="ICAI Membership No." field="membership_no" />
          <Field label="City" field="city" />
          <Field label="State" field="state" />
        </div>
        <p className="form-hint" style={{ marginTop: "12px" }}>No profile update API was provided, so changes are kept in the local user object only.</p>
      </div>
    </>
  )
}

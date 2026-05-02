"use client"

import { useState } from "react"

export default function ProfilePage() {
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    firmName: "R. Sharma & Associates",
    ownerName: "Rajesh Sharma",
    designation: "Chartered Accountant",
    membershipNo: "123456",
    email: "rajesh@rsharmaassociates.com",
    phone: "+91 98201 12345",
    alternatePhone: "",
    website: "www.rsharmaassociates.com",
    addressLine1: "301, Business Park, Andheri West",
    addressLine2: "",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400053",
    gstin: "27AABCR1234A1Z5",
    pan: "AABCR1234A",
    udyamNo: "",
    specializations: ["GST Advisory", "Tax Planning", "MSME Finance"],
    firmSize: "5–10 staff",
    yearsInPractice: "12",
    clientCount: "45–60",
  })

  const [newSpec, setNewSpec] = useState("")

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const removeSpec = (spec: string) => {
    setForm(prev => ({ ...prev, specializations: prev.specializations.filter(s => s !== spec) }))
  }

  const addSpec = () => {
    if (newSpec.trim() && !form.specializations.includes(newSpec.trim())) {
      setForm(prev => ({ ...prev, specializations: [...prev.specializations, newSpec.trim()] }))
      setNewSpec("")
    }
  }

  const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="card" style={{ marginBottom: "16px" }}>
      <div className="card-title" style={{ marginBottom: "14px", fontSize: "14px" }}>{title}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        {children}
      </div>
    </div>
  )

  const Field = ({ label, field, placeholder, type = "text", fullWidth = false }: {
    label: string, field: string, placeholder?: string, type?: string, fullWidth?: boolean
  }) => (
    <div className="form-group" style={{ margin: 0, gridColumn: fullWidth ? "span 2" : "span 1" }}>
      <label className="form-label">{label}</label>
      <input
        className="form-input"
        type={type}
        placeholder={placeholder}
        value={(form as any)[field]}
        onChange={e => handleChange(field, e.target.value)}
      />
    </div>
  )

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>Firm Profile</h2>
          <p style={{ fontSize: "13px", color: "#666" }}>Your practice details, contact information and professional credentials</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {saved && (
            <span style={{ fontSize: "12px", color: "#10b981", fontWeight: 600 }}>✓ Saved successfully</span>
          )}
          <button className="btn btn-primary" onClick={handleSave} style={{ padding: "8px 20px" }}>
            Save Changes
          </button>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px", background: "white", border: "1px solid #e3e6f0", borderRadius: "6px", marginBottom: "16px" }}>
        <div style={{
          width: "64px", height: "64px", borderRadius: "50%",
          background: "linear-gradient(135deg, #0066cc, #0052a3)",
          color: "white", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "24px", fontWeight: 700, flexShrink: 0
        }}>
          RS
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#1a1a1a" }}>{form.firmName}</div>
          <div style={{ fontSize: "13px", color: "#666" }}>{form.ownerName} · {form.designation}</div>
          <div style={{ fontSize: "12px", color: "#888", marginTop: "2px" }}>ICAI #{form.membershipNo} · {form.city}, {form.state}</div>
        </div>
        <button className="btn" style={{ fontSize: "12px" }}>📷 Change Photo</button>
      </div>

      <Section title="Firm Details">
        <Field label="Firm / Practice Name" field="firmName" placeholder="e.g. R. Sharma & Associates" fullWidth />
        <Field label="Owner / Partner Name" field="ownerName" placeholder="Your full name" />
        <Field label="Designation" field="designation" placeholder="e.g. Chartered Accountant" />
        <Field label="ICAI Membership No." field="membershipNo" placeholder="e.g. 123456" />
        <Field label="Years in Practice" field="yearsInPractice" placeholder="e.g. 12" />
        <Field label="Approximate Client Count" field="clientCount" placeholder="e.g. 45–60" />
      </Section>

      <Section title="Contact Information">
        <Field label="Email Address" field="email" type="email" placeholder="your@email.com" />
        <Field label="Phone Number" field="phone" placeholder="+91 98XXX XXXXX" />
        <Field label="Alternate Phone" field="alternatePhone" placeholder="Optional" />
        <Field label="Website" field="website" placeholder="www.yourfirm.com" />
      </Section>

      <Section title="Office Address">
        <Field label="Address Line 1" field="addressLine1" placeholder="Street address" fullWidth />
        <Field label="Address Line 2" field="addressLine2" placeholder="Building, floor (optional)" fullWidth />
        <Field label="City" field="city" placeholder="City" />
        <Field label="State" field="state" placeholder="State" />
        <Field label="PIN Code" field="pincode" placeholder="6-digit PIN" />
      </Section>

      <Section title="Tax & Registration">
        <Field label="GSTIN" field="gstin" placeholder="15-character GSTIN" />
        <Field label="PAN" field="pan" placeholder="10-character PAN" />
        <Field label="Udyam Registration No." field="udyamNo" placeholder="Optional" />
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Firm Size</label>
          <select
            className="form-input"
            value={form.firmSize}
            onChange={e => handleChange("firmSize", e.target.value)}
          >
            {["Solo practitioner", "2–4 staff", "5–10 staff", "11–25 staff", "25+ staff"].map(o => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
      </Section>

      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-title" style={{ marginBottom: "14px", fontSize: "14px" }}>Specializations</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
          {form.specializations.map(s => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: "4px", background: "#f0f4ff", border: "1px solid #93c5fd", borderRadius: "4px", padding: "4px 10px" }}>
              <span style={{ fontSize: "12px", color: "#1e40af", fontWeight: 500 }}>{s}</span>
              <button
                onClick={() => removeSpec(s)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#888", fontSize: "14px", lineHeight: 1, padding: "0 0 0 4px" }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            className="form-input"
            placeholder="Add specialization (e.g. Company Audit)"
            value={newSpec}
            onChange={e => setNewSpec(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addSpec()}
            style={{ flex: 1 }}
          />
          <button className="btn" onClick={addSpec}>+ Add</button>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
        {saved && (
          <span style={{ fontSize: "12px", color: "#10b981", fontWeight: 600, alignSelf: "center" }}>✓ Saved successfully</span>
        )}
        <button className="btn">Cancel</button>
        <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
      </div>
    </>
  )
}

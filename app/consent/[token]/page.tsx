"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { apiClient } from "@/lib/api"

export default function ConsentAcceptPage() {
  const params = useParams<{ token: string }>()
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("Accepting consent...")

  useEffect(() => {
    const token = params?.token
    if (!token) {
      setStatus("error")
      setMessage("Consent link is missing.")
      return
    }

    apiClient.acceptClientConsent(token)
      .then(result => {
        setStatus("success")
        setMessage(result.client_name ? `Consent accepted for ${result.client_name}.` : "Consent accepted successfully.")
      })
      .catch(error => {
        setStatus("error")
        setMessage(error instanceof Error ? error.message : "Unable to accept consent.")
      })
  }, [params])

  return (
    <div className="login-container">
      <div className="login-box">
        <h1 className="login-title">VERTIBIS</h1>
        <p className="login-subtitle">Client Consent</p>
        <div className="card" style={{ borderColor: status === "success" ? "#86efac" : status === "error" ? "#fecaca" : "#e3e6f0", background: status === "success" ? "#f0fdf4" : status === "error" ? "#fee2e2" : "white" }}>
          <div className="card-title">{status === "success" ? "Consent Accepted" : status === "error" ? "Consent Link Issue" : "Please wait"}</div>
          <div className="card-desc">{message}</div>
        </div>
      </div>
    </div>
  )
}

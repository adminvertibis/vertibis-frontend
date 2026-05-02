"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function Home() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")

    if (!token) {
      router.push("/login")
    } else {
      router.push("/dashboard")
    }

    setIsLoading(false)
  }, [router])

  if (isLoading) {
    return null
  }

  return null
}
"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { isPartnerSession } from "@/lib/api"

export default function Home() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (isPartnerSession()) {
      router.push("/dashboard")
    } else {
      router.push("/login")
    }

    setIsLoading(false)
  }, [router])

  if (isLoading) {
    return null
  }

  return null
}

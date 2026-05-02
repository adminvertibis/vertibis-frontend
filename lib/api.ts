const API_BASE = "http://localhost:8000"

const getToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token") || ""
  }
  return ""
}

export const apiClient = {
  async getClients() {
    try {
      const response = await fetch(`${API_BASE}/api/v1/ca/clients`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      })
      if (!response.ok) return []
      return (await response.json()).clients || []
    } catch (error) {
      console.error("Error fetching clients:", error)
      return []
    }
  },

  async getSampleReport() {
    try {
      const response = await fetch(`${API_BASE}/api/v1/ca/sample-report`)
      if (!response.ok) return null
      return await response.json()
    } catch (error) {
      console.error("Error fetching report:", error)
      return null
    }
  },

  async uploadFiles(clientId: string, formData: FormData) {
    try {
      const response = await fetch(`${API_BASE}/api/v1/ca/process-upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        body: formData,
      })
      if (!response.ok) return null
      return await response.json()
    } catch (error) {
      console.error("Error uploading:", error)
      return null
    }
  },
}
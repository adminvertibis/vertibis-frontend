"use client"

import { useState } from "react"
import { apiClient } from "@/lib/api"

export default function UploadPage() {
  const [files, setFiles] = useState<Record<string, File | null>>({
    gstr1: null,
    gstr3b: null,
    gstr2a: null,
    itr: null,
    banking: null,
  })
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [success, setSuccess] = useState(false)

  const handleFileChange = (fileType: string, file: File | null) => {
    setFiles((prev) => ({ ...prev, [fileType]: file }))
  }

  const handleUpload = async () => {
    setUploading(true)
    setProgress(0)

    try {
      const formData = new FormData()
      formData.append("client_id", "test-client-123")
      formData.append("client_name", "Test Business")
      formData.append("client_gstin", "27AABCU1234X1Z0")
      formData.append("industry", "trading")
      formData.append("turnover", "6200000")
      formData.append("fy_year", "2024-25")

      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          formData.append(key, file)
        }
      })

      setProgress(50)

      const response = await apiClient.uploadFiles("test-client-123", formData)

      setProgress(100)
      setSuccess(true)

      setTimeout(() => {
        window.location.href = "/dashboard/reports"
      }, 2000)
    } catch (error) {
      console.error("Upload error:", error)
      alert("Upload failed")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Upload Files</h1>

      <div className="bg-white rounded-lg shadow p-6 space-y-6">
        <p className="text-gray-600">
          Upload 5 files: GSTR-1, GSTR-3B, GSTR-2A, ITR, Banking
        </p>

        {/* File Inputs */}
        <div className="grid grid-cols-2 gap-4">
          {Object.keys(files).map((fileType) => (
            <div key={fileType}>
              <label className="block text-sm font-medium mb-2 capitalize">
                {fileType}
              </label>
              <input
                type="file"
                onChange={(e) =>
                  handleFileChange(fileType, e.target.files?.[0] || null)
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              {files[fileType as keyof typeof files] && (
                <p className="text-sm text-green-600 mt-1">✓ Selected</p>
              )}
            </div>
          ))}
        </div>

        {/* Progress */}
        {uploading && (
          <div>
            <div className="flex justify-between mb-2">
              <span>Uploading...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
            ✓ Upload successful! Redirecting to reports...
          </div>
        )}

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={uploading || !Object.values(files).some((f) => f)}
          className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400"
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </div>
  )
}
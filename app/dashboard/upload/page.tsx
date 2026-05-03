'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface UploadStep {
  step: number
  title: string
  completed: boolean
}

export default function UploadDataPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [clientName, setClientName] = useState('')
  const [industry, setIndustry] = useState('')
  const [turnover, setTurnover] = useState('')
  const [files, setFiles] = useState<{ [key: string]: File | null }>({})
  const [missingFiles, setMissingFiles] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [score, setScore] = useState<any>(null)
  const [errors, setErrors] = useState<string[]>([])

  const requiredFiles = [
    'gstr1_2024_25',
    'gstr3b_2024_25',
    'gstr2a_2024_25',
    'gstr1_2025_26',
    'gstr3b_2025_26',
    'gstr2a_2025_26',
    'itr_2023_24',
    'itr_2024_25',
  ]

  const optionalFiles = ['banking_2025_26']

  const fileLabels: { [key: string]: string } = {
    gstr1_2024_25: 'GSTR-1 (FY 2024-25)',
    gstr3b_2024_25: 'GSTR-3B (FY 2024-25)',
    gstr2a_2024_25: 'GSTR-2A (FY 2024-25)',
    gstr1_2025_26: 'GSTR-1 (FY 2025-26)',
    gstr3b_2025_26: 'GSTR-3B (FY 2025-26)',
    gstr2a_2025_26: 'GSTR-2A (FY 2025-26)',
    itr_2023_24: 'ITR (FY 2023-24)',
    itr_2024_25: 'ITR (FY 2024-25)',
    banking_2025_26: 'Banking Statements (FY 2025-26) - Optional',
  }

  const handleFileChange = (fileKey: string, file: File | null) => {
    setFiles({ ...files, [fileKey]: file })
  }

  const validateAndProceed = () => {
    const newErrors: string[] = []
    const newMissing: string[] = []

    if (!clientName) newErrors.push('Client name is required')
    if (!industry) newErrors.push('Industry is required')
    if (!turnover || parseFloat(turnover) <= 0) newErrors.push('Valid turnover is required')

    requiredFiles.forEach((fileKey) => {
      if (!files[fileKey]) {
        newMissing.push(fileLabels[fileKey])
      }
    })

    setErrors(newErrors)
    setMissingFiles(newMissing)

    if (newErrors.length === 0) {
      if (newMissing.length > 0) {
        setCurrentStep(3) // Go to missing files step
      } else {
        setCurrentStep(4) // Go to calculate score
      }
    }
  }

  const handleSkipMissing = () => {
    setCurrentStep(4)
  }

  const calculateScore = async () => {
    setLoading(true)
    try {
      const formData = new FormData()
      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          formData.append(key, file)
        }
      })
      formData.append('client_name', clientName)
      formData.append('industry', industry)
      formData.append('turnover', turnover)

      // Mock response for now - will connect to real API
      const mockScore = {
        client_id: 'client_' + Date.now(),
        client_name: clientName,
        health_score: Math.floor(Math.random() * 40 + 60),
        gst_score: Math.floor(Math.random() * 25),
        itr_score: Math.floor(Math.random() * 25),
        cashflow_score: Math.floor(Math.random() * 25),
        compliance_score: Math.floor(Math.random() * 25),
        completeness_score: Math.floor(Math.random() * 25),
        issues: [
          'GST-ITR gap detected',
          'Missing banking data for complete analysis',
        ],
        advisory: 'Recommend reconciliation of GST and ITR figures to improve health score.',
      }

      setScore(mockScore)
      setCurrentStep(5)
    } catch (error) {
      setErrors(['Error calculating score. Please try again.'])
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setCurrentStep(1)
    setClientName('')
    setIndustry('')
    setTurnover('')
    setFiles({})
    setMissingFiles([])
    setScore(null)
    setErrors([])
  }

  // Step 1: Client Info
  if (currentStep === 1) {
    return (
      <div className="max-w-2xl">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full">1</div>
            <h2 className="text-xl font-semibold">Client Business Information</h2>
          </div>
        </div>

        <div className="card space-y-6">
          <div>
            <label className="form-label">Client Name</label>
            <input
              type="text"
              placeholder="Enter client business name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label">Industry</label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="form-input"
            >
              <option value="">Select industry</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="trading">Trading</option>
              <option value="services">Services</option>
              <option value="it">IT</option>
            </select>
          </div>

          <div>
            <label className="form-label">Annual Turnover (₹)</label>
            <input
              type="number"
              placeholder="Enter annual turnover"
              value={turnover}
              onChange={(e) => setTurnover(e.target.value)}
              className="form-input"
            />
          </div>

          {errors.length > 0 && (
            <div className="p-3 bg-red-50 border border-red-200 rounded">
              <ul className="text-sm text-red-700">
                {errors.map((error, i) => (
                  <li key={i}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={validateAndProceed}
            className="btn btn-primary w-full"
          >
            Continue to File Upload
          </button>
        </div>
      </div>
    )
  }

  // Step 2: File Upload
  if (currentStep === 2 || (currentStep === 1 && missingFiles.length === 0)) {
    return (
      <div className="max-w-3xl">
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full">2</div>
            <h2 className="text-xl font-semibold">Upload Financial Documents (2 Years)</h2>
          </div>
          <p className="text-sm text-gray-600 mt-2">Upload documents for FY 2024-25, 2025-26, and ITR files</p>
        </div>

        <div className="space-y-6">
          {/* FY 2024-25 Section */}
          <div className="card">
            <h3 className="font-semibold mb-4">FY 2024-25 (Required)</h3>
            <div className="space-y-3">
              {['gstr1_2024_25', 'gstr3b_2024_25', 'gstr2a_2024_25'].map((fileKey) => (
                <div key={fileKey} className="flex items-center gap-3">
                  <label className="text-sm font-medium flex-1">{fileLabels[fileKey]}</label>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(fileKey, e.target.files?.[0] || null)}
                    className="text-sm"
                  />
                  {files[fileKey] && <span className="text-green-600 text-sm">✓</span>}
                </div>
              ))}
            </div>
          </div>

          {/* FY 2025-26 Section */}
          <div className="card">
            <h3 className="font-semibold mb-4">FY 2025-26 (Required)</h3>
            <div className="space-y-3">
              {['gstr1_2025_26', 'gstr3b_2025_26', 'gstr2a_2025_26'].map((fileKey) => (
                <div key={fileKey} className="flex items-center gap-3">
                  <label className="text-sm font-medium flex-1">{fileLabels[fileKey]}</label>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(fileKey, e.target.files?.[0] || null)}
                    className="text-sm"
                  />
                  {files[fileKey] && <span className="text-green-600 text-sm">✓</span>}
                </div>
              ))}
            </div>
          </div>

          {/* ITR Section */}
          <div className="card">
            <h3 className="font-semibold mb-4">Income Tax Return (Required)</h3>
            <div className="space-y-3">
              {['itr_2023_24', 'itr_2024_25'].map((fileKey) => (
                <div key={fileKey} className="flex items-center gap-3">
                  <label className="text-sm font-medium flex-1">{fileLabels[fileKey]}</label>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(fileKey, e.target.files?.[0] || null)}
                    className="text-sm"
                  />
                  {files[fileKey] && <span className="text-green-600 text-sm">✓</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Banking Section */}
          <div className="card bg-gray-50">
            <h3 className="font-semibold mb-4">Banking Documents (Optional)</h3>
            <div className="space-y-3">
              {['banking_2025_26'].map((fileKey) => (
                <div key={fileKey} className="flex items-center gap-3">
                  <label className="text-sm font-medium flex-1">{fileLabels[fileKey]}</label>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(fileKey, e.target.files?.[0] || null)}
                    className="text-sm"
                  />
                  {files[fileKey] && <span className="text-green-600 text-sm">✓</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setCurrentStep(1)}
              className="btn flex-1"
            >
              Back
            </button>
            <button
              onClick={validateAndProceed}
              className="btn btn-primary flex-1"
            >
              Review & Continue
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Step 3: Missing Files
  if (currentStep === 3) {
    return (
      <div className="max-w-2xl">
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-8 h-8 bg-yellow-600 text-white rounded-full">⚠</div>
            <h2 className="text-xl font-semibold">Missing Required Files</h2>
          </div>
        </div>

        <div className="card border-yellow-200 bg-yellow-50">
          <h3 className="font-semibold text-yellow-900 mb-3">The following required documents are missing:</h3>
          <ul className="space-y-2 mb-6">
            {missingFiles.map((file, i) => (
              <li key={i} className="text-yellow-800">• {file}</li>
            ))}
          </ul>

          <p className="text-sm text-yellow-800 mb-6">
            You can either upload the missing files now or proceed with available data. Note: Missing data may affect score accuracy.
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => setCurrentStep(2)}
              className="btn btn-primary flex-1"
            >
              ↑ Go Back & Upload Missing Files
            </button>
            <button
              onClick={handleSkipMissing}
              className="btn flex-1"
            >
              Skip & Calculate Score
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Step 4: Calculate Score
  if (currentStep === 4) {
    return (
      <div className="max-w-2xl">
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full">✓</div>
            <h2 className="text-xl font-semibold">Review & Calculate Score</h2>
          </div>
        </div>

        <div className="card mb-6">
          <h3 className="font-semibold mb-4">Upload Summary</h3>
          <div className="space-y-2 text-sm">
            <p><strong>Client:</strong> {clientName}</p>
            <p><strong>Industry:</strong> {industry}</p>
            <p><strong>Turnover:</strong> ₹{parseFloat(turnover).toLocaleString()}</p>
            <p><strong>Files Uploaded:</strong> {Object.values(files).filter(Boolean).length}</p>
          </div>
        </div>

        <button
          onClick={calculateScore}
          disabled={loading}
          className="btn btn-primary w-full"
        >
          {loading ? 'Calculating Score...' : 'Calculate Health Score'}
        </button>
      </div>
    )
  }

  // Step 5: Results
  if (currentStep === 5 && score) {
    return (
      <div className="max-w-2xl">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold">Health Score Results</h2>
          <p className="text-gray-600">for {score.client_name}</p>
        </div>

        {/* Score Card */}
        <div className="card mb-6">
          <div className="text-center mb-6">
            <div className={`text-6xl font-bold ${score.health_score >= 75 ? 'text-green-600' : score.health_score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
              {score.health_score}
            </div>
            <p className="text-gray-600 mt-2">out of 100</p>
          </div>

          {/* Component Scores */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">GST Score</p>
              <p className="text-lg font-semibold">{score.gst_score}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">ITR Score</p>
              <p className="text-lg font-semibold">{score.itr_score}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Cashflow Score</p>
              <p className="text-lg font-semibold">{score.cashflow_score}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Compliance Score</p>
              <p className="text-lg font-semibold">{score.compliance_score}</p>
            </div>
          </div>
        </div>

        {/* Issues */}
        {score.issues?.length > 0 && (
          <div className="card mb-6 border-red-200 bg-red-50">
            <h3 className="font-semibold text-red-900 mb-3">Issues Detected</h3>
            <ul className="space-y-2">
              {score.issues.map((issue: string, i: number) => (
                <li key={i} className="text-red-800 text-sm">• {issue}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Advisory */}
        {score.advisory && (
          <div className="card mb-6 bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">Advisory</h3>
            <p className="text-blue-800 text-sm">{score.advisory}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => alert('PDF download functionality - will be implemented')}
            className="btn btn-primary flex-1"
          >
            ⬇ Download Report
          </button>
          <button
            onClick={resetForm}
            className="btn flex-1"
          >
            ➕ Next Client
          </button>
        </div>
      </div>
    )
  }

  return null
}

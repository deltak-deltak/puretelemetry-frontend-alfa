/**
 * ImportStepper — 3-step import wizard
 * Step 1: Upload file + broker select
 * Step 2: Preview parsed transactions + warnings
 * Step 3: Confirm + result
 */

import { useState, useRef, DragEvent } from 'react'
import { importsApi } from '@/lib/api'
import { useAuth } from '@/lib/auth'

type Broker = 'ibkr' | 't212'
type Step = 1 | 2 | 3

interface PreviewRow {
  ticker: string
  tx_type: string
  trade_date: string
  quantity: number
  price: number
  currency: string
}

interface PreviewResult {
  preview_rows: PreviewRow[]
  total_rows: number
  skipped_rows: number
  warnings: string[]
  duplicates_in_db: number
}

interface ImportResult {
  imported: number
  skipped: number
  statement_id?: number
}

export default function ImportStepper() {
  const { user } = useAuth()
  const [step, setStep] = useState<Step>(1)
  const [broker, setBroker] = useState<Broker>('ibkr')
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<PreviewResult | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFileDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) setFile(dropped)
  }

  const handlePreview = async () => {
    if (!file || !user) return
    setLoading(true)
    setError(null)
    try {
      const fn = broker === 'ibkr' ? importsApi.previewIBKR : importsApi.previewT212
      const { data } = await fn(file, user.id)
      setPreview(data)
      setStep(2)
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } }).response?.data?.detail || 'Preview failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async () => {
    if (!file || !user) return
    setLoading(true)
    setError(null)
    try {
      const fn = broker === 'ibkr' ? importsApi.importIBKR : importsApi.importT212
      const { data } = await fn(file, user.id)
      setResult({ imported: data.imported, skipped: data.skipped, statement_id: data.statement_id })
      setStep(3)
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } }).response?.data?.detail || 'Import failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setStep(1)
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
  }

  return (
    <div>
      {/* Step indicators */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {(['Upload', 'Preview', 'Done'] as const).map((label, i) => {
          const stepNum = (i + 1) as Step
          const isActive = step === stepNum
          const isDone = step > stepNum
          return (
            <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div
                style={{
                  height: 3,
                  borderRadius: 2,
                  background: isDone
                    ? 'var(--positive)'
                    : isActive
                    ? 'var(--volt)'
                    : 'rgba(255,255,255,0.1)',
                  transition: 'background 0.3s',
                }}
              />
              <span
                style={{
                  fontSize: 10,
                  fontFamily: 'Rajdhani',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: isActive ? 'var(--volt)' : isDone ? 'var(--positive)' : 'var(--text-secondary)',
                }}
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Step 1: Upload */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Broker select */}
          <div>
            <div style={{ fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 8 }}>
              Broker
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['ibkr', 't212'] as Broker[]).map((b) => (
                <button
                  key={b}
                  onClick={() => setBroker(b)}
                  style={{
                    flex: 1,
                    padding: '10px 16px',
                    borderRadius: 8,
                    border: `2px solid ${broker === b ? 'var(--volt)' : 'var(--border)'}`,
                    background: broker === b ? 'rgba(215,255,0,0.07)' : 'var(--surface)',
                    color: broker === b ? 'var(--volt)' : 'var(--text-secondary)',
                    fontFamily: 'Rajdhani',
                    fontWeight: 700,
                    fontSize: 14,
                    letterSpacing: '0.05em',
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    transition: 'all 0.15s',
                  }}
                >
                  {b === 'ibkr' ? 'IBKR Flex' : 'Trading 212'}
                </button>
              ))}
            </div>
          </div>

          {/* Drop zone */}
          <div
            onDrop={handleFileDrop}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onClick={() => fileRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? 'var(--volt)' : file ? 'var(--positive)' : 'rgba(255,255,255,0.15)'}`,
              borderRadius: 12,
              padding: '32px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: dragging ? 'rgba(215,255,0,0.04)' : 'transparent',
            }}
          >
            <input ref={fileRef} type="file" accept=".csv,.xml" style={{ display: 'none' }} onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])} />

            <div style={{ fontSize: 32, marginBottom: 10 }}>{file ? '✅' : '📁'}</div>

            {file ? (
              <>
                <div style={{ fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 16, color: 'var(--positive)' }}>
                  {file.name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {(file.size / 1024).toFixed(1)} KB · tap to change
                </div>
              </>
            ) : (
              <>
                <div style={{ fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 16 }}>
                  Drop CSV here or tap to select
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {broker === 'ibkr' ? 'IBKR Flex Query export (.csv)' : 'Trading 212 export (.csv)'}
                </div>
              </>
            )}
          </div>

          {error && (
            <div style={{ padding: '10px 14px', background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 8, fontSize: 13, color: '#FF4444' }}>
              {error}
            </div>
          )}

          <button
            onClick={handlePreview}
            disabled={!file || loading}
            style={{
              padding: '14px',
              borderRadius: 10,
              border: 'none',
              background: !file || loading ? 'rgba(215,255,0,0.2)' : 'var(--volt)',
              color: !file || loading ? 'rgba(0,0,0,0.4)' : '#000',
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              cursor: !file || loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {loading ? 'PARSING...' : 'PREVIEW IMPORT →'}
          </button>
        </div>
      )}

      {/* Step 2: Preview */}
      {step === 2 && preview && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[
              { label: 'Total rows', value: preview.total_rows, color: 'var(--text-primary)' },
              { label: 'Skipped', value: preview.skipped_rows, color: preview.skipped_rows > 0 ? '#FFB800' : 'var(--text-secondary)' },
              { label: 'Duplicates', value: preview.duplicates_in_db, color: preview.duplicates_in_db > 0 ? '#FF4444' : 'var(--text-secondary)' },
            ].map(({ label, value, color }) => (
              <div key={label} className="deep-card" style={{ padding: '10px 12px', textAlign: 'center' }}>
                <div className="number-font" style={{ fontSize: 22, color }}>{value}</div>
                <div style={{ fontSize: 10, fontFamily: 'Rajdhani', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Warnings */}
          {preview.warnings.length > 0 && (
            <div style={{ padding: '10px 14px', background: 'rgba(255,184,0,0.08)', border: '1px solid rgba(255,184,0,0.25)', borderRadius: 8 }}>
              <div style={{ fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.06em', color: '#FFB800', textTransform: 'uppercase', marginBottom: 6 }}>
                {preview.warnings.length} Warning{preview.warnings.length > 1 ? 's' : ''}
              </div>
              {preview.warnings.slice(0, 5).map((w, i) => (
                <div key={i} style={{ fontSize: 12, color: '#FFB800', marginBottom: 2 }}>· {w}</div>
              ))}
              {preview.warnings.length > 5 && (
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>+{preview.warnings.length - 5} more</div>
              )}
            </div>
          )}

          {/* Preview table */}
          <div>
            <div style={{ fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 8 }}>
              Preview (first {Math.min(preview.preview_rows.length, 20)} rows)
            </div>
            <div className="deep-card" style={{ padding: '0 12px', maxHeight: 280, overflowY: 'auto' }}>
              {preview.preview_rows.slice(0, 20).map((row, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < 19 ? '1px solid var(--border)' : 'none', fontSize: 12 }}>
                  <div>
                    <span className="number-font" style={{ fontSize: 13 }}>{row.ticker || 'CASH'}</span>
                    <span style={{ color: 'var(--text-secondary)', marginLeft: 8, fontFamily: 'Rajdhani', fontSize: 11, textTransform: 'uppercase' }}>{row.tx_type}</span>
                  </div>
                  <div style={{ textAlign: 'right', color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                    <span>{row.trade_date}</span>
                    {row.quantity !== 0 && <span style={{ marginLeft: 8, color: 'var(--text-primary)' }}>{row.quantity > 0 ? '+' : ''}{row.quantity}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ padding: '10px 14px', background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 8, fontSize: 13, color: '#FF4444' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStep(1)} style={{ flex: 1, padding: '12px', borderRadius: 10, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 14, letterSpacing: '0.05em', cursor: 'pointer', textTransform: 'uppercase' }}>
              ← BACK
            </button>
            <button
              onClick={handleImport}
              disabled={loading}
              style={{ flex: 2, padding: '12px', borderRadius: 10, border: 'none', background: loading ? 'rgba(215,255,0,0.2)' : 'var(--volt)', color: loading ? 'rgba(0,0,0,0.4)' : '#000', fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, letterSpacing: '0.06em', cursor: loading ? 'not-allowed' : 'pointer', textTransform: 'uppercase', transition: 'all 0.15s' }}
            >
              {loading ? 'IMPORTING...' : `COMMIT ${preview.total_rows - preview.skipped_rows} ROWS →`}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Done */}
      {step === 3 && result && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, paddingTop: 20 }}>
          <div style={{ fontSize: 48 }}>✅</div>
          <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--positive)', textAlign: 'center' }}>
            Import Complete
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%' }}>
            <div className="surface-card" style={{ padding: '16px', textAlign: 'center' }}>
              <div className="number-font" style={{ fontSize: 28, color: 'var(--positive)' }}>{result.imported}</div>
              <div style={{ fontSize: 11, fontFamily: 'Rajdhani', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Imported</div>
            </div>
            <div className="surface-card" style={{ padding: '16px', textAlign: 'center' }}>
              <div className="number-font" style={{ fontSize: 28, color: 'var(--text-secondary)' }}>{result.skipped}</div>
              <div style={{ fontSize: 11, fontFamily: 'Rajdhani', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Skipped</div>
            </div>
          </div>

          {result.statement_id && (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
              Statement ID: #{result.statement_id}
            </div>
          )}

          <button
            onClick={reset}
            style={{ width: '100%', padding: '14px', borderRadius: 10, border: 'none', background: 'var(--volt)', color: '#000', fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, letterSpacing: '0.06em', cursor: 'pointer', textTransform: 'uppercase' }}
          >
            IMPORT ANOTHER FILE
          </button>
        </div>
      )}
    </div>
  )
}

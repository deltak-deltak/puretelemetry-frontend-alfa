'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/Button'
import { importsApi } from '@/lib/api'
import { ImportIBKRPreviewResponse, ImportIBKRResponse } from '@/types/api'
import { clsx } from '@/lib/utils'
import { useAuth } from '@/lib/auth'

type Step = 'upload' | 'preview' | 'confirm'
type Broker = 'ibkr' | 't212'

interface ImportStepperProps {
  onSuccess?: (result: ImportIBKRResponse) => void
}

export function ImportStepper({ onSuccess }: ImportStepperProps) {
  const { user } = useAuth()
  const [step, setStep] = useState<Step>('upload')
  const [broker, setBroker] = useState<Broker>('ibkr')
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<ImportIBKRPreviewResponse | null>(null)
  const [result, setResult] = useState<ImportIBKRResponse | null>(null)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) setFile(dropped)
  }, [])

  const handlePreview = async () => {
    if (!file || !user) return
    setLoading(true)
    setError(null)
    try {
      const fn = broker === 'ibkr' ? importsApi.previewIBKR : importsApi.previewT212
      const { data } = await fn(file, user.id)
      setPreview(data)
      setStep('preview')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } }; message?: string }
      setError(e?.response?.data?.detail ?? e?.message ?? 'Preview selhalo')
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
      setResult(data)
      setStep('confirm')
      onSuccess?.(data)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } }; message?: string }
      setError(e?.response?.data?.detail ?? e?.message ?? 'Import selhalo')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setStep('upload')
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
  }

  const steps = ['upload', 'preview', 'confirm'] as const
  const stepIdx = steps.indexOf(step)

  return (
    <div className="flex flex-col gap-4">
      {/* Step indicator */}
      <div className="flex items-center gap-2 px-4">
        {['Nahrání', 'Preview', 'Hotovo'].map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div className={clsx(
              'w-6 h-6 rounded-full flex items-center justify-center text-xs font-display font-bold shrink-0 transition-colors',
              i < stepIdx ? 'bg-volt text-deep' :
              i === stepIdx ? 'bg-volt/20 border border-volt text-volt' :
              'bg-surface border border-border-subtle text-text-secondary'
            )}>
              {i < stepIdx ? '✓' : i + 1}
            </div>
            <span className={clsx(
              'text-xs font-body',
              i === stepIdx ? 'text-text-primary' : 'text-text-secondary'
            )}>{label}</span>
            {i < 2 && <div className="flex-1 h-px bg-border-subtle" />}
          </div>
        ))}
      </div>

      {/* Step 1: Upload */}
      {step === 'upload' && (
        <div className="px-4 flex flex-col gap-4">
          {/* Broker selector */}
          <div className="flex gap-2">
            {(['ibkr', 't212'] as Broker[]).map((b) => (
              <button
                key={b}
                onClick={() => setBroker(b)}
                className={clsx(
                  'flex-1 py-2.5 rounded-xl text-sm font-display font-semibold uppercase tracking-wide transition-all border',
                  broker === b
                    ? 'bg-volt/10 border-volt/40 text-volt'
                    : 'bg-surface border-border-subtle text-text-secondary hover:border-volt/20'
                )}
              >
                {b === 'ibkr' ? 'IBKR' : 'T212'}
              </button>
            ))}
          </div>

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            className={clsx(
              'border-2 border-dashed rounded-2xl p-8 flex flex-col items-center gap-3 transition-all cursor-pointer',
              dragging ? 'border-volt bg-volt/5' : 'border-border-subtle hover:border-volt/40',
              file ? 'border-volt/50 bg-volt/5' : ''
            )}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <input
              id="file-input"
              type="file"
              className="hidden"
              accept=".csv,.xlsx"
              onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
            />
            {file ? (
              <>
                <div className="w-12 h-12 rounded-full bg-volt/10 flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#D7FF00" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>
                <div className="text-center">
                  <p className="font-body font-medium text-text-primary">{file.name}</p>
                  <p className="text-xs text-text-secondary mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); setFile(null) }} className="text-xs text-pl-neg hover:underline">
                  Odebrat
                </button>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A0A0A0" strokeWidth="2">
                    <polyline points="16 16 12 12 8 16"/>
                    <line x1="12" y1="12" x2="12" y2="21"/>
                    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                  </svg>
                </div>
                <div className="text-center">
                  <p className="font-body text-sm text-text-primary">Přetáhni nebo klikni</p>
                  <p className="text-xs text-text-secondary mt-0.5">CSV nebo XLSX · {broker === 'ibkr' ? 'IBKR Flex' : 'T212 export'}</p>
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="bg-pl-neg/10 border border-pl-neg/30 rounded-xl px-4 py-3 text-pl-neg text-sm font-body">
              {error}
            </div>
          )}

          <Button
            variant="primary"
            fullWidth
            loading={loading}
            disabled={!file}
            onClick={handlePreview}
          >
            Zobrazit preview →
          </Button>
        </div>
      )}

      {/* Step 2: Preview */}
      {step === 'preview' && preview && (
        <div className="flex flex-col gap-3">
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2 px-4">
            {[
              { label: 'Celkem', value: preview.rows_total, color: 'text-text-primary' },
              { label: 'Duplicity', value: preview.duplicate_count, color: 'text-yellow-400' },
              { label: 'Přeskočeno', value: preview.skipped_count, color: 'text-text-secondary' },
            ].map((s) => (
              <div key={s.label} className="bg-surface rounded-xl p-3 text-center border border-border-subtle">
                <div className={clsx('font-display font-bold text-xl', s.color)}>{s.value}</div>
                <div className="text-xs text-text-secondary font-body">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Warnings */}
          {preview.warnings.length > 0 && (
            <div className="mx-4 bg-yellow-400/10 border border-yellow-400/30 rounded-xl p-3">
              {preview.warnings.slice(0, 3).map((w, i) => (
                <p key={i} className="text-xs text-yellow-400 font-body">{w}</p>
              ))}
            </div>
          )}

          {/* Preview table */}
          <div className="overflow-x-auto mx-4">
            <table className="w-full text-xs font-body">
              <thead>
                <tr className="border-b border-border-subtle">
                  {['Typ', 'Ticker', 'Datum', 'Qty', 'Cena'].map((h) => (
                    <th key={h} className="text-left text-text-secondary py-2 pr-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.preview_rows.slice(0, 20).map((row, i) => (
                  <tr key={i} className={clsx(
                    'border-b border-border-subtle/50',
                    row.is_duplicate ? 'opacity-40' : ''
                  )}>
                    <td className="py-1.5 pr-3 text-volt font-semibold">{row.tx_type}</td>
                    <td className="py-1.5 pr-3 text-text-primary">{row.ticker ?? '—'}</td>
                    <td className="py-1.5 pr-3 text-text-secondary">{row.trade_date ?? '—'}</td>
                    <td className="py-1.5 pr-3 text-text-secondary tabular-nums">{row.quantity ?? '—'}</td>
                    <td className="py-1.5 text-text-secondary tabular-nums">{row.price ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.rows_total > 20 && (
              <p className="text-xs text-text-secondary py-2 text-center">
                +{preview.rows_total - 20} dalších transakcí
              </p>
            )}
          </div>

          {error && (
            <div className="mx-4 bg-pl-neg/10 border border-pl-neg/30 rounded-xl px-4 py-3 text-pl-neg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 px-4">
            <Button variant="secondary" onClick={() => setStep('upload')} className="flex-1">
              ← Zpět
            </Button>
            <Button variant="primary" fullWidth loading={loading} onClick={handleImport} className="flex-1">
              Importovat →
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 'confirm' && result && (
        <div className="px-4 flex flex-col items-center gap-5 py-6">
          <div className="w-16 h-16 rounded-full bg-pl-pos/10 border border-pl-pos/30 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#00FF87" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div className="text-center">
            <h3 className="font-display font-bold text-xl text-text-primary">Import hotov!</h3>
            <p className="text-text-secondary font-body text-sm mt-1">
              {result.imported} transakcí přidáno · {result.skipped} přeskočeno
            </p>
          </div>
          {result.warnings.length > 0 && (
            <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-xl p-3 w-full">
              {result.warnings.slice(0, 3).map((w, i) => (
                <p key={i} className="text-xs text-yellow-400">{w}</p>
              ))}
            </div>
          )}
          <Button variant="secondary" fullWidth onClick={reset}>
            Importovat další soubor
          </Button>
        </div>
      )}
    </div>
  )
}

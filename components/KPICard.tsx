/**
 * KPICard — metric card with label, value, and optional trend
 */

interface KPICardProps {
  label: string
  value: string | number
  subValue?: string
  trend?: 'up' | 'down' | 'neutral'
  trendLabel?: string
  loading?: boolean
  accent?: boolean  // volt accent border
  className?: string
}

function SkeletonLine({ width = '100%', height = 20 }: { width?: string | number; height?: number }) {
  return (
    <div
      className="skeleton"
      style={{ width, height, borderRadius: 4, display: 'block' }}
    />
  )
}

export default function KPICard({
  label,
  value,
  subValue,
  trend,
  trendLabel,
  loading = false,
  accent = false,
  className = '',
}: KPICardProps) {
  const trendColor =
    trend === 'up' ? '#00FF87' :
    trend === 'down' ? '#FF4444' :
    'var(--text-secondary)'

  const trendArrow = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '—'

  return (
    <div
      className={`surface-card p-4 ${className}`}
      style={{
        borderLeft: accent ? '3px solid var(--volt)' : undefined,
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontFamily: 'Rajdhani',
          fontWeight: 600,
          letterSpacing: '0.08em',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          marginBottom: 6,
        }}
      >
        {label}
      </div>

      {loading ? (
        <>
          <SkeletonLine width="70%" height={28} />
          <div style={{ marginTop: 6 }}>
            <SkeletonLine width="45%" height={14} />
          </div>
        </>
      ) : (
        <>
          <div
            className="number-font"
            style={{
              fontSize: accent ? 26 : 22,
              color: accent ? 'var(--volt)' : 'var(--text-primary)',
              lineHeight: 1.1,
              marginBottom: 2,
            }}
          >
            {value}
          </div>

          {subValue && (
            <div
              style={{
                fontSize: 13,
                color: 'var(--text-secondary)',
                fontFamily: 'Rajdhani',
                marginBottom: 4,
              }}
            >
              {subValue}
            </div>
          )}

          {trendLabel && (
            <div
              className="number-font"
              style={{ fontSize: 12, color: trendColor, display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <span>{trendArrow}</span>
              <span>{trendLabel}</span>
            </div>
          )}
        </>
      )}
    </div>
  )
}

/**
 * Import page — wraps ImportStepper
 */

import Layout from '@/components/Layout'
import ImportStepper from '@/components/ImportStepper'
import { withAuth } from '@/lib/auth'

function ImportPage() {
  return (
    <Layout title="Import">
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Import your broker statement. Supports <strong style={{ color: 'var(--text-primary)' }}>IBKR Flex Query</strong> (.csv) and <strong style={{ color: 'var(--text-primary)' }}>Trading 212</strong> (.csv) exports.
        </div>
      </div>
      <ImportStepper />
    </Layout>
  )
}

export default withAuth(ImportPage)

// ─── Auth ──────────────────────────────────────────────────────────────────

export interface User {
  id: number
  email: string
  base_currency: string
  plan: string
  is_active: boolean
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

// ─── Positions ────────────────────────────────────────────────────────────

export interface Position {
  id: number
  user_id: number
  ticker: string
  total_quantity: number
  avg_buy_price: number
  currency: string
  current_price: number | null
  market_value: number | null
  unrealized_pl: number | null
}

export interface PositionListResponse {
  items: Position[]
  total: number
  page: number
  page_size: number
  has_next: boolean
  has_prev: boolean
}

// ─── Options ──────────────────────────────────────────────────────────────

export interface OptionLeg {
  transaction_id: number
  trade_date: string
  action: string
  quantity: number
  price: number
  multiplier: number
  premium_total: number
  currency: string
}

export interface OptionContract {
  ticker: string
  underlying: string
  expiry: string
  strike: number
  right: 'C' | 'P'
  multiplier: number
  currency: string
  net_quantity: number
  open_quantity: number
  is_short: boolean
  realized_pl: number
  unrealized_premium: number
  status: 'OPEN' | 'CLOSED' | 'EXPIRED'
  is_expired: boolean
  dte: number | null
  first_trade_date: string | null
  last_trade_date: string | null
  legs: OptionLeg[]
}

export interface OpenOptionsResponse {
  items: OptionContract[]
  total: number
  total_open_premium: number
  short_count: number
  long_count: number
}

export interface ClosedOptionsPLResponse {
  items: OptionContract[]
  total: number
  total_realized_pl: number
}

export interface ExpiringOptionsResponse {
  items: OptionContract[]
  total: number
  within_days: number
}

export interface OptionsSummaryResponse {
  open_contracts_count: number
  closed_contracts_count: number
  total_open_premium: number
  total_realized_pl: number
  expiring_within_7d: number
  expiring_within_30d: number
  open_premium_by_expiry_month: Record<string, { C?: number; P?: number }>
}

// ─── Dashboard ────────────────────────────────────────────────────────────

export interface DashboardStats {
  positions_count: number
  statements_count: number
  transactions_count: number
  last_import_at: string | null
  last_trade_at: string | null
  total_cost_by_currency: Record<string, number>
}

export interface DashboardResponse {
  stats: DashboardStats
  top_positions: Position[]
  recent_statements: Statement[]
  recent_transactions: Transaction[]
}

// ─── Dividends ────────────────────────────────────────────────────────────

export interface DividendSummary {
  totals_by_currency: Record<string, { gross: number; tax: number; net: number }>
  by_ticker: Array<{
    ticker: string
    gross_amount: number
    withholding_tax_amount: number
    net_amount: number
    currency: string
    count: number
  }>
  by_month: Array<{
    month: string
    gross_amount: number
    withholding_tax_amount: number
    net_amount: number
    currency: string
  }>
  recent_dividends: Transaction[]
}

// ─── Transactions ─────────────────────────────────────────────────────────

export interface Transaction {
  id: number
  statement_id: number
  ticker: string
  type: string
  quantity: number | null
  price: number | null
  currency: string
  trade_date: string
  executed_at: string | null
  gross_amount: number | null
  net_amount: number | null
  option_underlying: string | null
  option_expiry: string | null
  option_strike: number | null
  option_right: string | null
}

// ─── Statements / Import ──────────────────────────────────────────────────

export interface Statement {
  id: number
  user_id: number
  broker: string
  filename: string
  file_hash: string | null
  uploaded_at: string
  status: string
  error_message: string | null
  transactions_count: number
  trade_date_from: string | null
  trade_date_to: string | null
}

export interface ImportPreviewRow {
  row_num: number
  tx_type: string
  ticker: string | null
  trade_date: string | null
  quantity: number | null
  price: number | null
  currency: string | null
  is_duplicate: boolean
  skip_reason: string | null
}

export interface ImportIBKRPreviewResponse {
  filename: string
  rows_total: number
  rows_preview: number
  duplicate_count: number
  skipped_count: number
  preview_rows: ImportPreviewRow[]
  warnings: string[]
}

export interface ImportIBKRResponse {
  statement_id: number
  imported: number
  skipped: number
  warnings: string[]
  dry_run: boolean
}

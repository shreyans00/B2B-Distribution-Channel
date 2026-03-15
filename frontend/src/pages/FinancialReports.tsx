import { useState, useEffect } from 'react'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'

type FinancialSummary = {
  totalRevenue: number
  cogs: number
  grossProfit: number
  operatingExpense: number
  netProfit: number
}

export default function FinancialReports() {
  const [dateFilter, setDateFilter] = useState<{ start: string; end: string }>({
    start: '',
    end: ''
  })
  const [summary, setSummary] = useState<FinancialSummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (dateFilter.start && dateFilter.end) {
      loadSummary()
    } else {
      setSummary(null)
    }
  }, [dateFilter.start, dateFilter.end])

  const loadSummary = async () => {
    if (!dateFilter.start || !dateFilter.end) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/reports/profit?start=${dateFilter.start}&end=${dateFilter.end}`, { credentials: 'include' })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      const data = await parseResponseJson(res)
      setSummary(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load financial summary')
      setSummary(null)
    } finally {
      setLoading(false)
    }
  }

  // Set default to current month
  useEffect(() => {
    if (!dateFilter.start && !dateFilter.end) {
      const today = new Date()
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
      setDateFilter({
        start: firstDay.toISOString().split('T')[0],
        end: lastDay.toISOString().split('T')[0]
      })
    }
  }, [])

  return (
    <div className="app">
      <div className="container">
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>
          Financial Reports
        </h2>

        {error && (
          <div style={{ background: '#fdecea', border: '1px solid #f5c2c7', color: '#b02a37', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 15px 0', fontSize: '18px', color: '#333' }}>
            Date Range Filter
          </h3>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '14px', color: '#666', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ minWidth: '50px' }}>From:</span>
              <input 
                type="date" 
                value={dateFilter.start} 
                onChange={(e) => setDateFilter(prev => ({ ...prev, start: e.target.value }))}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }}
              />
            </label>
            <label style={{ fontSize: '14px', color: '#666', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ minWidth: '30px' }}>To:</span>
              <input 
                type="date" 
                value={dateFilter.end} 
                onChange={(e) => setDateFilter(prev => ({ ...prev, end: e.target.value }))}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }}
              />
            </label>
            <button 
              onClick={() => {
                const today = new Date()
                const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
                const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
                setDateFilter({
                  start: firstDay.toISOString().split('T')[0],
                  end: lastDay.toISOString().split('T')[0]
                })
              }}
              className="btn"
              style={{ padding: '8px 16px', fontSize: '14px' }}
            >
              This Month
            </button>
            <button 
              onClick={() => {
                const today = new Date()
                const firstDay = new Date(today.getFullYear(), 0, 1)
                const lastDay = new Date(today.getFullYear(), 11, 31)
                setDateFilter({
                  start: firstDay.toISOString().split('T')[0],
                  end: lastDay.toISOString().split('T')[0]
                })
              }}
              className="btn"
              style={{ padding: '8px 16px', fontSize: '14px' }}
            >
              This Year
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: '#666', fontSize: '16px' }}>Loading financial data...</p>
          </div>
        ) : summary ? (
          <div>
            <div className="card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333', borderBottom: '2px solid #e5e7eb', paddingBottom: '10px' }}>
                Revenue & Cost Analysis
              </h3>
              <div className="grid grid-2" style={{ marginBottom: '20px' }}>
                <div style={{ padding: '15px', background: '#f0f9ff', borderRadius: '8px', border: '1px solid #bae6fd' }}>
                  <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666', fontWeight: '500' }}>Total Revenue</p>
                  <p style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#0284c7' }}>
                    ₹{summary.totalRevenue.toFixed(2)}
                  </p>
                  <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#666' }}>
                    Sum of (quantity × selling_price) from order_items
                  </p>
                </div>
                <div style={{ padding: '15px', background: '#fef3c7', borderRadius: '8px', border: '1px solid #fcd34d' }}>
                  <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666', fontWeight: '500' }}>Cost of Goods Sold (COGS)</p>
                  <p style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#d97706' }}>
                    ₹{summary.cogs.toFixed(2)}
                  </p>
                  <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#666' }}>
                    Sum of (quantity × cost_price_at_sale) using FIFO
                  </p>
                </div>
              </div>
              <div style={{ padding: '15px', background: '#ecfdf5', borderRadius: '8px', border: '1px solid #86efac', marginTop: '15px' }}>
                <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666', fontWeight: '500' }}>Gross Profit</p>
                <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold', color: '#059669' }}>
                  ₹{summary.grossProfit.toFixed(2)}
                </p>
                <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#666' }}>
                  Total Revenue - COGS
                </p>
              </div>
            </div>

            <div className="card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333', borderBottom: '2px solid #e5e7eb', paddingBottom: '10px' }}>
                Operating Expenses
              </h3>
              <div style={{ padding: '15px', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fca5a5' }}>
                <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666', fontWeight: '500' }}>Total Operating Expense</p>
                <p style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#dc2626' }}>
                  ₹{summary.operatingExpense.toFixed(2)}
                </p>
                <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#666' }}>
                  Sum of all expenses from operating_expense table
                </p>
              </div>
            </div>

            <div className="card">
              <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333', borderBottom: '2px solid #e5e7eb', paddingBottom: '10px' }}>
                Net Profit
              </h3>
              <div style={{ padding: '20px', background: summary.netProfit >= 0 ? '#ecfdf5' : '#fef2f2', borderRadius: '8px', border: `2px solid ${summary.netProfit >= 0 ? '#10b981' : '#ef4444'}` }}>
                <p style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#666', fontWeight: '500' }}>Net Profit / Loss</p>
                <p style={{ margin: 0, fontSize: '36px', fontWeight: 'bold', color: summary.netProfit >= 0 ? '#059669' : '#dc2626' }}>
                  ₹{summary.netProfit.toFixed(2)}
                </p>
                <p style={{ margin: '10px 0 0 0', fontSize: '14px', color: '#666' }}>
                  Gross Profit - Operating Expenses
                </p>
                {summary.netProfit < 0 && (
                  <p style={{ margin: '10px 0 0 0', fontSize: '14px', color: '#dc2626', fontWeight: '500' }}>
                    ⚠️ Operating at a loss
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: '#666', fontSize: '16px' }}>
              {dateFilter.start && dateFilter.end 
                ? 'Select a date range to view financial reports'
                : 'Please select a date range to view financial reports'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}


import React, { useEffect, useState } from 'react'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'

type Product = {
  product_id: number
  productName: string
  selling_price: string
}

export default function InventoryManagement() {
  const [products, setProducts] = useState<Product[]>([])
  const [availableMap, setAvailableMap] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processingId, setProcessingId] = useState<number | null>(null)
  const [qty, setQty] = useState<Record<number, string>>({})
  const [cost, setCost] = useState<Record<number, string>>({})

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const res = await fetch('/api/products', { credentials: 'include' })
        if (!res.ok) {
          const errorMessage = await handleApiError(res)
          throw new Error(errorMessage)
        }
        const data = await parseResponseJson(res)
        setProducts(data)
        // fetch availability per product - handle individual failures gracefully
        const entries: Array<[number, number]> = []
        await Promise.allSettled(
          data.map(async (p: Product) => {
            try {
              const r = await fetch(`/api/inventory/${p.product_id}/available`, { credentials: 'include' })
              if (r.ok) {
                const d = await parseResponseJson(r)
                entries.push([p.product_id, Number(d.available || 0)])
              } else {
                console.warn(`Failed to load availability for product ${p.product_id}`)
                entries.push([p.product_id, 0])
              }
            } catch (e) {
              console.warn(`Error loading availability for product ${p.product_id}:`, e)
              entries.push([p.product_id, 0])
            }
          })
        )
        setAvailableMap(Object.fromEntries(entries))
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const refreshOne = async (productId: number) => {
    try {
      const r = await fetch(`/api/inventory/${productId}/available`, { credentials: 'include' })
      if (r.ok) {
        const d = await parseResponseJson(r)
        setAvailableMap((prev) => ({ ...prev, [productId]: Number(d.available || 0) }))
      } else {
        console.warn(`Failed to refresh availability for product ${productId}`)
      }
    } catch (e) {
      console.error(`Error refreshing availability for product ${productId}:`, e)
    }
  }

  const handleStockIn = async (p: Product) => {
    const q = Number(qty[p.product_id] || '0')
    const c = (cost[p.product_id] || '').trim()
    if (!Number.isFinite(q) || q <= 0 || !c) {
      alert('Enter valid quantity and cost')
      return
    }
    setProcessingId(p.product_id)
    try {
      const res = await fetch('/api/inventory/stock-in', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: p.product_id, quantity: q, cost_price: c })
      })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      await parseResponseJson(res)
      await refreshOne(p.product_id)
      setQty((prev) => ({ ...prev, [p.product_id]: '' }))
      setCost((prev) => ({ ...prev, [p.product_id]: '' }))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Stock in failed')
    } finally {
      setProcessingId(null)
    }
  }

  const handleStockOut = async (p: Product) => {
    const q = Number(qty[p.product_id] || '0')
    if (!Number.isFinite(q) || q <= 0) {
      alert('Enter valid quantity')
      return
    }
    setProcessingId(p.product_id)
    try {
      const res = await fetch('/api/inventory/stock-out', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: p.product_id, quantity: q })
      })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      await parseResponseJson(res)
      await refreshOne(p.product_id)
      setQty((prev) => ({ ...prev, [p.product_id]: '' }))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Stock out failed')
    } finally {
      setProcessingId(null)
    }
  }

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '50px' }}>Loading…</div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="container">
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>Inventory Management</h2>
        {error && (
          <div style={{ background: '#fdecea', border: '1px solid #f5c2c7', color: '#b02a37', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <div className="card">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa' }}>
                  <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Product</th>
                  <th style={{ textAlign: 'right', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Available</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.product_id}>
                    <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{p.productName}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontWeight: 'bold' }}>{availableMap[p.product_id] ?? 0}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <input placeholder="Qty" value={qty[p.product_id] || ''} onChange={(e) => setQty((prev) => ({ ...prev, [p.product_id]: e.target.value }))} style={{ width: 80, padding: '6px 8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                        <input placeholder="Cost (for Stock In)" value={cost[p.product_id] || ''} onChange={(e) => setCost((prev) => ({ ...prev, [p.product_id]: e.target.value }))} style={{ width: 160, padding: '6px 8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                        <button className="btn btn-primary" disabled={processingId === p.product_id} onClick={() => handleStockIn(p)} style={{ padding: '6px 12px' }}>{processingId === p.product_id ? 'Saving…' : 'Add Stock'}</button>
                        <button className="btn" disabled={processingId === p.product_id} onClick={() => handleStockOut(p)} style={{ padding: '6px 12px', background: '#ef4444', color: 'white' }}>{processingId === p.product_id ? 'Saving…' : 'Write-off / Remove'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}



import React, { useEffect, useState } from 'react'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'

type OrderItem = {
  quantity: number
  selling_price: string
  cost_price_at_sale: string
  productName: string
  product_id: number
}

type Order = {
  order_id: number
  user_id: number
  user_name: string
  user_email: string
  order_date: string
  status: 'pending_approval' | 'approved' | 'shipped' | 'delivered' | 'rejected'
  payment_mode: 'online' | 'cod'
  payment_status: 'paid' | 'unpaid'
  total_amount: string
  delivery_address?: string
  approval_status?: 'pending' | 'admin_approved' | 'approved' | 'rejected'
  delivery_guy_name?: string
  expected_delivery_date?: string
  items?: OrderItem[]
}

export default function AdminOrders() {
  const [pending, setPending] = useState<Order[]>([])
  const [all, setAll] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [processingId, setProcessingId] = useState<number | null>(null)
  const [expandedOrders, setExpandedOrders] = useState<Set<number>>(new Set())

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    try {
      setLoading(true)
      const [pendingRes, allRes] = await Promise.all([
        fetch('/api/orders/pending', { credentials: 'include' }),
        fetch('/api/orders', { credentials: 'include' })
      ])
      
      if (!pendingRes.ok) {
        const errorMessage = await handleApiError(pendingRes)
        throw new Error(errorMessage)
      }
      const pendingData = await parseResponseJson(pendingRes)
      setPending(pendingData)
      
      if (!allRes.ok) {
        const errorMessage = await handleApiError(allRes)
        throw new Error(errorMessage)
      }
      const allData = await parseResponseJson(allRes)
      setAll(allData)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (orderId: number) => {
    setProcessingId(orderId)
    try {
      // Server fetches items for COGS; body can stay empty
      const res = await fetch(`/api/orders/${orderId}/approve`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      await parseResponseJson(res)
      await load()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Approval failed')
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (orderId: number) => {
    if (!rejectReason.trim()) {
      alert('Please enter a reason for rejection')
      return
    }
    setProcessingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}/reject`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason })
      })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      await parseResponseJson(res)
      setRejectReason('')
      await load()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Rejection failed')
    } finally {
      setProcessingId(null)
    }
  }

  const [shipName, setShipName] = useState<Record<number, string>>({})
  const [shipDate, setShipDate] = useState<Record<number, string>>({})

  const handleMarkPaid = async (orderId: number) => {
    setProcessingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}/mark-paid`, { method: 'POST', credentials: 'include' })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      await parseResponseJson(res)
      await load()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Mark paid failed')
    } finally {
      setProcessingId(null)
    }
  }

  const handleShip = async (orderId: number) => {
    const deliveryPerson = shipName[orderId] || ''
    const deliveryDate = shipDate[orderId] || ''
    
    if (!deliveryPerson.trim()) {
      alert('Please enter delivery person name')
      return
    }
    if (!deliveryDate) {
      alert('Please select expected delivery date')
      return
    }
    
    setProcessingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}/ship`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delivery_guy_name: deliveryPerson.trim(), expected_delivery_date: deliveryDate })
      })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      await parseResponseJson(res)
      await load()
      setShipName((p) => ({ ...p, [orderId]: '' }))
      setShipDate((p) => ({ ...p, [orderId]: '' }))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Ship update failed')
    } finally {
      setProcessingId(null)
    }
  }

  const handleDeliver = async (orderId: number) => {
    setProcessingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}/deliver`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      await parseResponseJson(res)
      await load()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Deliver failed')
    } finally {
      setProcessingId(null)
    }
  }

  const toggleOrderDetails = (orderId: number) => {
    setExpandedOrders(prev => {
      const newSet = new Set(prev)
      if (newSet.has(orderId)) {
        newSet.delete(orderId)
      } else {
        newSet.add(orderId)
      }
      return newSet
    })
  }

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '50px' }}>Loading orders…</div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="container">
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>Order Management</h2>

        {error && (
          <div style={{ background: '#fdecea', border: '1px solid #f5c2c7', color: '#b02a37', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <div className="card">
          <h3 style={{ margin: '0 0 15px 0', fontSize: '18px', color: '#333' }}>Pending Approval ({pending.length})</h3>
          {pending.length === 0 ? (
            <p style={{ color: '#666' }}>No pending orders</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa' }}>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Order ID</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Customer</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Date</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Payment</th>
                    <th style={{ textAlign: 'right', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Amount</th>
                    <th style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((o) => (
                    <React.Fragment key={o.order_id}>
                      <tr style={{ cursor: 'pointer' }} onClick={() => toggleOrderDetails(o.order_id)}>
                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>#{o.order_id}</td>
                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                          <div>
                            <div style={{ fontWeight: 'bold' }}>{o.user_name || 'Unknown'}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>{o.user_email || ''}</div>
                          </div>
                        </td>
                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{new Date(o.order_date).toLocaleString()}</td>
                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{o.payment_mode.toUpperCase()}</td>
                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontWeight: 'bold' }}>₹{o.total_amount}</td>
                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleApprove(o.order_id); }}
                              disabled={processingId === o.order_id}
                              className="btn btn-primary"
                              style={{ padding: '6px 12px' }}
                            >
                              {processingId === o.order_id ? 'Approving…' : 'Approve'}
                            </button>
                            <input
                              placeholder="Reason"
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              style={{ padding: '6px 8px', border: '1px solid #ddd', borderRadius: '4px' }}
                            />
                            <button
                              onClick={(e) => { e.stopPropagation(); handleReject(o.order_id); }}
                              disabled={processingId === o.order_id}
                              className="btn"
                              style={{ padding: '6px 12px', background: '#ef4444', color: 'white' }}
                            >
                              {processingId === o.order_id ? 'Rejecting…' : 'Reject'}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedOrders.has(o.order_id) && o.items && o.items.length > 0 && (
                        <tr>
                          <td colSpan={6} style={{ padding: '15px', background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                            <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>Order Items:</div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '4px' }}>
                              <thead>
                                <tr style={{ background: '#f0f0f0' }}>
                                  <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid #ddd' }}>Product Name</th>
                                  <th style={{ textAlign: 'center', padding: '8px', borderBottom: '1px solid #ddd' }}>Quantity</th>
                                  <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid #ddd' }}>Selling Price</th>
                                  <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid #ddd' }}>Total</th>
                                </tr>
                              </thead>
                              <tbody>
                                {o.items.map((item, idx) => (
                                  <tr key={idx}>
                                    <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{item.productName}</td>
                                    <td style={{ padding: '8px', textAlign: 'center', borderBottom: '1px solid #eee' }}>{item.quantity}</td>
                                    <td style={{ padding: '8px', textAlign: 'right', borderBottom: '1px solid #eee' }}>₹{item.selling_price}</td>
                                    <td style={{ padding: '8px', textAlign: 'right', borderBottom: '1px solid #eee', fontWeight: 'bold' }}>₹{(parseFloat(item.selling_price) * item.quantity).toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            {o.delivery_address && (
                              <div style={{ marginTop: '10px', padding: '8px', background: '#f0f9ff', borderRadius: '4px' }}>
                                <strong>Delivery Address:</strong> {o.delivery_address}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card" style={{ marginTop: '20px' }}>
          <h3 style={{ margin: '0 0 15px 0', fontSize: '18px', color: '#333' }}>All Orders ({all.length})</h3>
          {all.length === 0 ? (
            <p style={{ color: '#666' }}>No orders</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa' }}>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Order ID</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Customer</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Date</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Payment</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Approval</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Shipping</th>
                    <th style={{ textAlign: 'right', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Amount</th>
                    <th style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {all.map((o) => (
                    <tr key={o.order_id}>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>#{o.order_id}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{o.user_name || `User #${o.user_id}`}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{o.user_email || ''}</div>
                        </div>
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{new Date(o.order_date).toLocaleString()}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{o.payment_mode.toUpperCase()} {o.payment_status === 'unpaid' ? <span style={{ marginLeft: 6, background: '#fef3c7', color: '#b45309', borderRadius: 10, padding: '2px 6px', fontSize: 12 }}>UNPAID</span> : <span style={{ marginLeft: 6, background: '#dcfce7', color: '#166534', borderRadius: 10, padding: '2px 6px', fontSize: 12 }}>PAID</span>}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{(o.approval_status || 'pending').toUpperCase()}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{o.status.toUpperCase()}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                          <input 
                            placeholder="Delivery Person" 
                            value={shipName[o.order_id] || o.delivery_guy_name || ''} 
                            onChange={(e) => setShipName((p) => ({ ...p, [o.order_id]: e.target.value }))} 
                            style={{ padding: '6px 8px', border: '1px solid #ddd', borderRadius: 4 }} 
                            required
                          />
                          <input 
                            type="date" 
                            value={shipDate[o.order_id] ?? (o.expected_delivery_date ? o.expected_delivery_date.slice(0, 10) : '')} 
                            onChange={(e) => setShipDate((p) => ({ ...p, [o.order_id]: e.target.value }))} 
                            style={{ padding: '6px 8px', border: '1px solid #ddd', borderRadius: 4 }} 
                            required
                          />
                        </div>
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontWeight: 'bold' }}>₹{o.total_amount}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          {o.payment_status === 'unpaid' && (
                            <button onClick={() => handleMarkPaid(o.order_id)} disabled={processingId === o.order_id} className="btn" style={{ padding: '6px 12px', background: '#111827', color: 'white' }}>{processingId === o.order_id ? 'Marking…' : 'Mark Paid'}</button>
                          )}
                          {o.status === 'approved' && o.approval_status === 'approved' && (
                            <button 
                              onClick={() => handleShip(o.order_id)} 
                              disabled={
                                processingId === o.order_id || 
                                !(shipName[o.order_id] || o.delivery_guy_name || '').trim() || 
                                !(shipDate[o.order_id] ?? (o.expected_delivery_date ? o.expected_delivery_date.slice(0, 10) : ''))
                              } 
                              className="btn" 
                              style={{ 
                                padding: '6px 12px', 
                                background: '#2563eb', 
                                color: 'white',
                                opacity: (processingId === o.order_id || 
                                  !(shipName[o.order_id] || o.delivery_guy_name || '').trim() || 
                                  !(shipDate[o.order_id] ?? (o.expected_delivery_date ? o.expected_delivery_date.slice(0, 10) : ''))) ? 0.5 : 1,
                                cursor: (processingId === o.order_id || 
                                  !(shipName[o.order_id] || o.delivery_guy_name || '').trim() || 
                                  !(shipDate[o.order_id] ?? (o.expected_delivery_date ? o.expected_delivery_date.slice(0, 10) : ''))) ? 'not-allowed' : 'pointer'
                              }}
                              title={
                                !(shipName[o.order_id] || o.delivery_guy_name || '').trim() || 
                                !(shipDate[o.order_id] ?? (o.expected_delivery_date ? o.expected_delivery_date.slice(0, 10) : ''))
                                  ? 'Please enter delivery person name and expected delivery date'
                                  : ''
                              }
                            >
                              {processingId === o.order_id ? 'Saving…' : 'Save Shipping'}
                            </button>
                          )}
                          {o.status === 'shipped' && (
                            <button onClick={() => handleDeliver(o.order_id)} disabled={processingId === o.order_id} className="btn" style={{ padding: '6px 12px', background: '#059669', color: 'white' }}>{processingId === o.order_id ? 'Delivering…' : 'Mark Delivered'}</button>
                          )}
                          {o.status !== 'delivered' && o.approval_status !== 'approved' && (
                            <span style={{ padding: '6px 12px', background: '#e5e7eb', color: '#6b7280', borderRadius: 4, fontSize: '12px' }}>
                              Waiting for customer approval
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}



import { useEffect, useState, Fragment } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'

type Notification = {
  id: number
  message: string
  type: 'email' | 'app'
  status: 'read' | 'unread'
  created_at: string
}

type Order = {
  order_id: number
  order_date: string
  payment_mode: 'online' | 'cod'
  payment_status: 'paid' | 'unpaid'
  total_amount: string
  status: 'pending_approval' | 'approved' | 'rejected' | 'shipped' | 'delivered'
  approval_status?: 'pending' | 'admin_approved' | 'approved' | 'rejected'
  invoice_number?: string
  delivery_guy_name?: string
  expected_delivery_date?: string
}

export default function CustomerDashboard() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processingId, setProcessingId] = useState<number | null>(null)
  const [success, setSuccess] = useState('')
  const [expandedOrders, setExpandedOrders] = useState<Set<number>>(new Set())
  const [orderItems, setOrderItems] = useState<Record<number, Array<{
    quantity: number
    selling_price: string
    cost_price_at_sale: string
    productName: string
    product_id: number
    image_url: string
  }>>>({})
  const [loadingItems, setLoadingItems] = useState<Record<number, boolean>>({})
  const [dateFilter, setDateFilter] = useState<{ start: string; end: string }>({
    start: '',
    end: ''
  })
  const [financialSummary, setFinancialSummary] = useState({ totalPaid: 0, totalUnpaid: 0 })

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const financialUrl = `/api/orders/financial-summary${dateFilter.start && dateFilter.end ? `?start=${dateFilter.start}&end=${dateFilter.end}` : ''}`
        const [notiRes, ordersRes, financialRes] = await Promise.all([
          fetch('/api/notifications', { credentials: 'include' }),
          fetch('/api/orders/my', { credentials: 'include' }),
          fetch(financialUrl, { credentials: 'include' })
        ])
        
        if (!notiRes.ok) {
          const errorMessage = await handleApiError(notiRes)
          throw new Error(errorMessage)
        }
        const notiData = await parseResponseJson(notiRes)
        
        if (!ordersRes.ok) {
          const errorMessage = await handleApiError(ordersRes)
          throw new Error(errorMessage)
        }
        const ordersData = await parseResponseJson(ordersRes)
        
        if (!financialRes.ok) {
          // Don't fail if financial summary fails, just log it
          console.warn('Failed to load financial summary:', await handleApiError(financialRes))
        } else {
          try {
            const financialData = await parseResponseJson(financialRes)
            setFinancialSummary(financialData)
          } catch (e) {
            console.warn('Error parsing financial summary:', e)
          }
        }
        
        setNotifications(notiData)
        setOrders(ordersData)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user?.userId, dateFilter.start, dateFilter.end])

  const refresh = async () => {
    try {
      const res = await fetch('/api/orders/my', { credentials: 'include' })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      const data = await parseResponseJson(res)
      setOrders(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to refresh')
    }
  }

  const toggleOrderDetails = async (orderId: number) => {
    const isExpanded = expandedOrders.has(orderId)
    if (isExpanded) {
      // Collapse
      setExpandedOrders(prev => {
        const newSet = new Set(prev)
        newSet.delete(orderId)
        return newSet
      })
    } else {
      // Expand - fetch items if not already loaded
      setExpandedOrders(prev => new Set(prev).add(orderId))
      if (!orderItems[orderId]) {
        setLoadingItems(prev => ({ ...prev, [orderId]: true }))
        try {
          const res = await fetch(`/api/orders/${orderId}/items-customer`, { credentials: 'include' })
          if (!res.ok) {
            const errorMessage = await handleApiError(res)
            throw new Error(errorMessage)
          }
          const data = await parseResponseJson(res)
          setOrderItems(prev => ({ ...prev, [orderId]: data }))
        } catch (e) {
          alert(e instanceof Error ? e.message : 'Failed to load items')
        } finally {
          setLoadingItems(prev => ({ ...prev, [orderId]: false }))
        }
      }
    }
  }

  const handleConfirm = async (orderId: number) => {
    setProcessingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}/customer-confirm`, { method: 'POST', credentials: 'include' })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      const data = await parseResponseJson(res)
      const updated = data.order || { order_id: orderId, status: 'approved', approval_status: 'approved' }
      setOrders((prev) => prev.map((o) => o.order_id === orderId ? { ...o, ...updated } : o))
      setSuccess('Purchase confirmed')
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Confirm failed')
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (orderId: number) => {
    const reason = prompt('Please provide a reason for rejection (optional):') || undefined
    setProcessingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}/customer-reject`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      })
      if (!res.ok) {
        const errorMessage = await handleApiError(res)
        throw new Error(errorMessage)
      }
      const data = await parseResponseJson(res)
      const updated = data.order || { order_id: orderId, status: 'rejected', approval_status: 'rejected' }
      setOrders((prev) => prev.map((o) => o.order_id === orderId ? { ...o, ...updated } : o))
      setSuccess('Order rejected')
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Reject failed')
    } finally {
      setProcessingId(null)
    }
  }

  const ensureRazorpay = (): Promise<void> => new Promise((resolve, reject) => {
    if ((window as any).Razorpay) return resolve()
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Razorpay'))
    document.body.appendChild(script)
  })

  const handlePayNow = async (order: Order) => {
    setProcessingId(order.order_id)
    try {
      await ensureRazorpay()
      const keyRes = await fetch('/api/payments/razorpay-key', { credentials: 'include' })
      if (!keyRes.ok) {
        const errorMessage = await handleApiError(keyRes)
        throw new Error(errorMessage)
      }
      const keyData = await parseResponseJson(keyRes)
      const { keyId } = keyData
      const createRes = await fetch('/api/payments/razorpay-create-order', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(order.total_amount), currency: 'INR' })
      })
      if (!createRes.ok) {
        const errorMessage = await handleApiError(createRes)
        throw new Error(errorMessage)
      }
      const orderData = await parseResponseJson(createRes)

      if (!keyId || orderData.stub) {
        // Dev fallback: simulate success
        const paidRes = await fetch(`/api/orders/${order.order_id}/mark-paid-customer`, { method: 'POST', credentials: 'include' })
        if (!paidRes.ok) {
          const errorMessage = await handleApiError(paidRes)
          throw new Error(errorMessage)
        }
        await refresh()
        alert('Payment simulated as successful')
        return
      }

      const options: any = {
        key: keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.id,
        name: 'Order Payment',
        description: `Order #${order.order_id}`,
        handler: async () => {
          const paidRes = await fetch(`/api/orders/${order.order_id}/mark-paid-customer`, { method: 'POST', credentials: 'include' })
          if (!paidRes.ok) {
            const errorMessage = await handleApiError(paidRes)
            alert(errorMessage)
            return
          }
          await refresh()
        }
      }
      const rz = new (window as any).Razorpay(options)
      rz.open()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Payment failed')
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
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>
          Customer Dashboard
        </h2>
        {error && (
          <div style={{ background: '#fdecea', border: '1px solid #f5c2c7', color: '#b02a37', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{ background: '#ecfdf5', border: '1px solid #34d399', color: '#065f46', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
            {success}
          </div>
        )}

        <div className="card">
          <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
            Notifications
          </h3>
          {notifications.length === 0 ? (
            <p style={{ color: '#666', margin: 0 }}>No notifications</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: '18px' }}>
              {notifications.map((n) => (
                <li key={n.id} style={{ marginBottom: '6px' }}>
                  <span style={{ fontWeight: n.status === 'unread' ? 'bold' : 'normal' }}>{n.message}</span>
                  <span style={{ marginLeft: '8px', color: '#888', fontSize: '12px' }}>{new Date(n.created_at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        
        <div className="card">
          <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
            Purchase History
          </h3>
          <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
            View your order history and invoices
          </p>
          {orders.length === 0 ? (
            <p style={{ color: '#666', margin: 0 }}>No orders yet</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa' }}>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Order ID</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Date</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Payment</th>
                    <th style={{ textAlign: 'right', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Amount</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Shipping</th>
                    <th style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <Fragment key={o.order_id}>
                      <tr 
                        style={{ cursor: 'pointer', backgroundColor: expandedOrders.has(o.order_id) ? '#f3f4f6' : 'transparent' }}
                        onClick={() => toggleOrderDetails(o.order_id)}
                      >
                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                          <span style={{ marginRight: '8px' }}>{expandedOrders.has(o.order_id) ? '▼' : '▶'}</span>
                          #{o.order_id}
                        </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{new Date(o.order_date).toLocaleString()}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{o.payment_mode.toUpperCase()} {o.payment_mode === 'online' && o.payment_status === 'unpaid' && o.status !== 'delivered' ? <span style={{ marginLeft: '6px', color: '#b45309', background: '#fef3c7', padding: '2px 6px', borderRadius: '10px', fontSize: '12px' }}>Payment required</span> : null}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontWeight: 'bold' }}>₹{o.total_amount}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>{o.status === 'pending_approval' ? 'PENDING_APPROVAL' : o.status.toUpperCase()}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                        {o.delivery_guy_name || o.expected_delivery_date ? (
                          <div style={{ fontSize: '12px', color: '#374151' }}>
                            {o.delivery_guy_name ? <div>Delivery by: {o.delivery_guy_name}</div> : null}
                            {o.expected_delivery_date ? <div>ETA: {o.expected_delivery_date}</div> : null}
                          </div>
                        ) : (
                          <span style={{ color: '#9ca3af', fontSize: '12px' }}>Not set</span>
                        )}
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                          {o.payment_mode === 'online' && o.payment_status === 'unpaid' && o.approval_status === 'admin_approved' && (
                            <button className="btn btn-primary" onClick={() => handlePayNow(o)} disabled={processingId === o.order_id} style={{ padding: '6px 12px' }}>{processingId === o.order_id ? 'Processing…' : 'Pay Now'}</button>
                          )}
                          {o.approval_status === 'admin_approved' && (o.payment_mode === 'cod' || o.payment_status === 'paid') && (
                            <>
                              <button className="btn" onClick={() => handleConfirm(o.order_id)} disabled={processingId === o.order_id} style={{ padding: '6px 12px', background: '#059669', color: 'white' }}>{processingId === o.order_id ? 'Confirming…' : 'Confirm Purchase'}</button>
                              <button className="btn" onClick={() => handleReject(o.order_id)} disabled={processingId === o.order_id} style={{ padding: '6px 12px', background: '#ef4444', color: 'white' }}>{processingId === o.order_id ? 'Rejecting…' : 'Reject Order'}</button>
                            </>
                          )}
                          {o.approval_status === 'approved' && !o.invoice_number && (
                            <span className="btn" style={{ padding: '6px 12px', background: '#059669', color: 'white', cursor: 'default' }}>Purchase Confirmed</span>
                          )}
                          {o.approval_status === 'rejected' && (
                            <span className="btn" style={{ padding: '6px 12px', background: '#ef4444', color: 'white', cursor: 'default' }}>Order Rejected</span>
                          )}
                          {o.invoice_number ? (
                            <a className="btn" style={{ padding: '6px 12px', background: '#374151', color: 'white', textDecoration: 'none' }} href={`/public/invoices/${o.invoice_number}.pdf`} target="_blank" rel="noreferrer">Download Invoice</a>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                    {expandedOrders.has(o.order_id) && (
                      <tr>
                        <td colSpan={7} style={{ padding: '20px', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                          <div>
                            <h4 style={{ margin: '0 0 15px 0', fontSize: '16px', color: '#333' }}>Order Items</h4>
                            {loadingItems[o.order_id] ? (
                              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>Loading items...</div>
                            ) : orderItems[o.order_id] && orderItems[o.order_id].length > 0 ? (
                              <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                  <thead>
                                    <tr style={{ background: '#f8f9fa' }}>
                                      <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Product</th>
                                      <th style={{ textAlign: 'center', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Quantity</th>
                                      <th style={{ textAlign: 'right', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Unit Price</th>
                                      <th style={{ textAlign: 'right', padding: '10px', borderBottom: '1px solid #e5e7eb' }}>Total</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {orderItems[o.order_id].map((item, idx) => (
                                      <tr key={idx}>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            {item.image_url && (
                                              <img src={item.image_url} alt={item.productName} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />
                                            )}
                                            <span style={{ fontWeight: '500' }}>{item.productName}</span>
                                          </div>
                                        </td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', textAlign: 'center' }}>{item.quantity}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', textAlign: 'right' }}>₹{item.selling_price}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontWeight: 'bold' }}>₹{(Number(item.selling_price) * item.quantity).toFixed(2)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                  <tfoot>
                                    <tr>
                                      <td colSpan={3} style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>Total:</td>
                                      <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold', fontSize: '16px' }}>₹{orderItems[o.order_id].reduce((sum, item) => sum + (Number(item.selling_price) * item.quantity), 0).toFixed(2)}</td>
                                    </tr>
                                  </tfoot>
                                </table>
                              </div>
                            ) : (
                              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>No items found</div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
            Financial Summary
          </h3>
          <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
            Track your payments and outstanding amounts
          </p>
          <div style={{ marginBottom: '15px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '14px', color: '#666' }}>
              From:
              <input 
                type="date" 
                value={dateFilter.start} 
                onChange={(e) => setDateFilter(prev => ({ ...prev, start: e.target.value }))}
                style={{ marginLeft: '5px', padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </label>
            <label style={{ fontSize: '14px', color: '#666' }}>
              To:
              <input 
                type="date" 
                value={dateFilter.end} 
                onChange={(e) => setDateFilter(prev => ({ ...prev, end: e.target.value }))}
                style={{ marginLeft: '5px', padding: '6px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </label>
            <button 
              onClick={() => setDateFilter({ start: '', end: '' })}
              className="btn"
              style={{ padding: '6px 12px', fontSize: '14px' }}
            >
              Clear Filter
            </button>
          </div>
          <div className="grid grid-2">
            <div>
              <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>Total Paid</p>
              <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>₹{financialSummary.totalPaid.toFixed(2)}</p>
            </div>
            <div>
              <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>Outstanding</p>
              <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#dc3545' }}>₹{financialSummary.totalUnpaid.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
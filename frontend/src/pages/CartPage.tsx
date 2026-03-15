import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'


export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart, getTotal } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [processing, setProcessing] = useState(false)

  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [paymentMode, setPaymentMode] = useState<'online' | 'cod'>('cod')

  const handleCheckout = async () => {
    if (!user) {
      alert('Please login to checkout')
      navigate('/login')
      return
    }

    setProcessing(true)
    try {
      const body = {
        items: cart.map((c) => ({ product_id: c.product_id, quantity: c.quantity, selling_price: c.selling_price })),
        payment_mode: paymentMode,
        delivery_address: deliveryAddress,
        total_amount: getTotal().toFixed(2)
      }
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body)
      })
      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      await parseResponseJson(response)
      alert('Order submitted for approval!')
      clearCart()
    } catch (error) {
      console.error('Checkout failed:', error)
      alert(error instanceof Error ? error.message : 'Failed to checkout. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="app">
        <div className="container">
          <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>
            Shopping Cart
          </h2>
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <p style={{ color: '#666', fontSize: '16px', marginBottom: '20px' }}>
              Your cart is empty
            </p>
            <button
              onClick={() => navigate('/products')}
              className="btn btn-primary"
            >
              Browse Products
            </button>
          </div>
        </div>
      </div>
    )
  }

  const total = getTotal()

  return (
    <div className="app">
      <div className="container">
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>
          Shopping Cart ({cart.length} items)
        </h2>

        <div className="card" style={{ marginBottom: '20px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #ddd' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Product</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Quantity</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Price</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Total</th>
                <th style={{ padding: '12px' }}></th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <tr key={item.product_id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <img
                        src={`http://localhost:4000${item.image_url}`}
                        alt={item.productName}
                        style={{
                          width: '60px',
                          height: '60px',
                          objectFit: 'cover',
                          borderRadius: '8px'
                        }}
                      />
                      <div>
                        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                          {item.productName}
                        </div>
                        <div style={{ fontSize: '14px', color: '#666' }}>
                          ₹{item.selling_price} per unit
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.product_id, parseInt(e.target.value) || 1)}
                      style={{
                        width: '60px',
                        padding: '8px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        textAlign: 'center'
                      }}
                    />
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>
                    ₹{item.selling_price}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>
                    ₹{(parseFloat(item.selling_price) * item.quantity).toFixed(2)}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="btn"
                      style={{
                        backgroundColor: '#dc3545',
                        color: 'white',
                        padding: '6px 12px',
                        fontSize: '12px'
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Order Summary */}
        <div className="card" style={{ maxWidth: '500px', marginLeft: 'auto' }}>
          <h3 style={{ margin: '0 0 15px 0', fontSize: '18px', color: '#333' }}>
            Order Summary
          </h3>
          <div className="form-group">
            <label htmlFor="address">Delivery Address</label>
            <textarea
              id="address"
              rows={3}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Enter full delivery address"
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
          </div>
          <div className="form-group">
            <label>Payment Mode</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input type="radio" name="pay" value="cod" checked={paymentMode==='cod'} onChange={() => setPaymentMode('cod')} />
                Cash on Delivery
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input type="radio" name="pay" value="online" checked={paymentMode==='online'} onChange={() => setPaymentMode('online')} />
                Online
              </label>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#666' }}>Subtotal:</span>
            <span style={{ fontWeight: 'bold' }}>₹{total.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#666' }}>Tax:</span>
            <span style={{ fontWeight: 'bold' }}>₹0.00</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '15px', borderTop: '1px solid #ddd', marginBottom: '20px' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>Total:</span>
            <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#007bff' }}>
              ₹{total.toFixed(2)}
            </span>
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => navigate('/products')}
              className="btn"
              style={{
                flex: 1,
                backgroundColor: '#6c757d',
                color: 'white'
              }}
            >
              Continue Shopping
            </button>
            <button
              onClick={handleCheckout}
              disabled={processing}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              {processing ? 'Processing...' : 'Checkout'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cart } = useCart()
  const location = useLocation()

  const handleLogout = async () => {
    try {
      await logout()
    } catch (err) {
      console.error('Logout failed:', err)
    }
  }

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const getActiveStyle = (path: string) => {
    return isActive(path) ? {
      backgroundColor: '#007bff',
      color: 'white'
    } : {
      backgroundColor: 'transparent',
      color: '#333'
    }
  }

  return (
    <nav style={{ 
      backgroundColor: 'white', 
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)', 
      padding: '15px 0',
      marginBottom: '20px'
    }}>
      <div className="container">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          {/* Logo/Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <Link to="/" style={{ textDecoration: 'none', color: '#333' }}>
              <h1 style={{ margin: 0, fontSize: '20px', color: '#333' }}>
                B2B Distribution Portal
              </h1>
            </Link>
            <span style={{ fontSize: '14px', color: '#666', display: 'flex', alignItems: 'center', gap: '5px' }}>
              📞 <a href="tel:9431671328" style={{ color: '#007bff', textDecoration: 'none' }}>9431671328</a>
            </span>
          </div>

          {/* Navigation Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {user ? (
              <>
                {/* Public Links */}
                <Link 
                  to="/products" 
                  className="btn"
                  style={{ 
                    textDecoration: 'none',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    fontSize: '14px',
                    ...getActiveStyle('/products')
                  }}
                >
                  Products
                </Link>

                {/* Role-based Navigation */}
                {user.role === 'admin' ? (
                  <>
                    <Link 
                      to="/admin" 
                      className="btn"
                      style={{ 
                        textDecoration: 'none',
                        padding: '8px 16px',
                        borderRadius: '4px',
                        fontSize: '14px',
                        ...getActiveStyle('/admin')
                      }}
                    >
                      Dashboard
                    </Link>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/customer" 
                      className="btn"
                      style={{ 
                        textDecoration: 'none',
                        padding: '8px 16px',
                        borderRadius: '4px',
                        fontSize: '14px',
                        ...getActiveStyle('/customer')
                      }}
                    >
                      My Dashboard
                    </Link>
                  </>
                )}

                {/* User Info & Logout */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  {/* Cart Icon */}
                  <Link
                    to="/cart"
                    style={{ 
                      position: 'relative', 
                      textDecoration: 'none',
                      color: '#333',
                      padding: '8px'
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>🛒</span>
                    {cart.length > 0 && (
                      <span style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        backgroundColor: '#dc3545',
                        color: 'white',
                        borderRadius: '50%',
                        width: '18px',
                        height: '18px',
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {cart.reduce((sum, item) => sum + item.quantity, 0)}
                      </span>
                    )}
                  </Link>
                  
                  <span style={{ fontSize: '14px', color: '#666' }}>
                    {user.email} ({user.role})
                  </span>
                  <button
                    onClick={handleLogout}
                    className="btn"
                    style={{ 
                      backgroundColor: '#dc3545', 
                      color: 'white',
                      padding: '8px 16px',
                      fontSize: '14px'
                    }}
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              /* Guest Navigation */
              <>
                <Link 
                  to="/login" 
                  className="btn btn-primary"
                  style={{ textDecoration: 'none' }}
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="btn"
                  style={{ 
                    backgroundColor: '#6c757d', 
                    color: 'white',
                    textDecoration: 'none'
                  }}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

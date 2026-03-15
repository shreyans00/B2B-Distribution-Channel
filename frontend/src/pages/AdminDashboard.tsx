import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

export default function AdminDashboard() {
  const { user } = useAuth()

  return (
    <div className="app">
      <div className="container">
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>
          Administration Dashboard
        </h2>
        
        <div className="grid grid-2">
          <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
              User Management
            </h3>
            <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
              Approve/reject customer registrations
            </p>
            <Link to="/admin/users" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Manage Users
            </Link>
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
              Product Management
            </h3>
            <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
              Add/edit products and manage inventory
            </p>
            <Link to="/admin/products" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Manage Products
            </Link>
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
              Inventory Management
            </h3>
            <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
              Add stock, write-off stock and view availability
            </p>
            <Link to="/admin/inventory" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Manage Inventory
            </Link>
          </div>

              <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
              Order Management
            </h3>
            <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
              Approve orders and track fulfillment
            </p>
                <Link to="/admin/orders" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                  Manage Orders
                </Link>
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
              Financial Reports
            </h3>
            <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
              View profit/loss and expense reports
            </p>
            <Link to="/admin/reports" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              View Reports
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
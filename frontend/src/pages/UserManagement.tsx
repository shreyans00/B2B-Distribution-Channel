import React, { useState, useEffect } from 'react'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'
import { useAuth } from '../contexts/AuthContext'

interface User {
  user_id: number
  email: string
  name: string
  phone_number: string
  business_name: string
  location: string
  role: 'admin' | 'customer'
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/auth/users', {
        credentials: 'include'
      })
      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      const data = await parseResponseJson(response)
      setUsers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (userId: number) => {
    try {
      const response = await fetch(`/api/auth/approve/${userId}`, {
        method: 'POST',
        credentials: 'include'
      })
      if (!response.ok) throw new Error('Failed to approve user')
      await fetchUsers() // Refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve user')
    }
  }

  const handleReject = async (userId: number) => {
    try {
      const response = await fetch(`/api/auth/reject/${userId}`, {
        method: 'POST',
        credentials: 'include'
      })
      if (!response.ok) throw new Error('Failed to reject user')
      await fetchUsers() // Refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject user')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b'
      case 'approved': return '#10b981'
      case 'rejected': return '#ef4444'
      default: return '#6b7280'
    }
  }

  const pendingUsers = users.filter(u => u.status === 'pending')
  const approvedUsers = users.filter(u => u.status === 'approved')
  const rejectedUsers = users.filter(u => u.status === 'rejected')

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div style={{ fontSize: '18px' }}>Loading users...</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="container">
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>
          User Management Dashboard
        </h2>
        
        {error && (
          <div style={{ 
            backgroundColor: '#f8d7da', 
            border: '1px solid #f5c6cb', 
            color: '#721c24', 
            padding: '15px', 
            borderRadius: '4px',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-3" style={{ marginBottom: '30px' }}>
          <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
              Pending Approval
            </h3>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>
              {pendingUsers.length}
            </div>
          </div>
          <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
              Approved Users
            </h3>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
              {approvedUsers.length}
            </div>
          </div>
          <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
              Rejected Users
            </h3>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ef4444' }}>
              {rejectedUsers.length}
            </div>
          </div>
        </div>

        {/* Pending Users Table */}
        {pendingUsers.length > 0 && (
          <div className="card">
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333' }}>
              Pending Approval ({pendingUsers.length})
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Business</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Location</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Phone</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Registered</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingUsers.map((user) => (
                    <tr key={user.user_id}>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{user.name}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{user.email}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{user.business_name}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{user.location}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{user.phone_number}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleApprove(user.user_id)}
                            className="btn btn-primary"
                            style={{ fontSize: '12px', padding: '6px 12px' }}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(user.user_id)}
                            className="btn"
                            style={{ 
                              fontSize: '12px', 
                              padding: '6px 12px',
                              backgroundColor: '#ef4444',
                              color: 'white'
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* All Users Table */}
        <div className="card">
          <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333' }}>
            All Users ({users.length})
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Email</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Role</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Business</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Registered</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.user_id}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{user.name}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{user.email}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '4px', 
                        fontSize: '12px',
                        backgroundColor: user.role === 'admin' ? '#dbeafe' : '#f3f4f6',
                        color: user.role === 'admin' ? '#1e40af' : '#374151'
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '4px', 
                        fontSize: '12px',
                        backgroundColor: getStatusColor(user.status) + '20',
                        color: getStatusColor(user.status)
                      }}>
                        {user.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{user.business_name}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                      {new Date(user.created_at).toLocaleDateString()}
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

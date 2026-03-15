import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'verify' | 'reset'>('request')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Validation states
  const [passwordError, setPasswordError] = useState('')
  const [matchError, setMatchError] = useState('')

  // Real-time password validation
  const validatePasswords = () => {
    setMatchError('')
    setPasswordError('')
    
    if (confirmPassword && newPassword !== confirmPassword) {
      setMatchError('Passwords do not match')
    }
    
    if (newPassword && newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters')
    }
  }

  // Trigger validation on password changes
  React.useEffect(() => {
    validatePasswords()
  }, [newPassword, confirmPassword])

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      await parseResponseJson(response)
      
      alert('OTP has been sent to your email address. Please check your inbox and enter the code.')
      setStep('verify')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      })

      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      await parseResponseJson(response)
      
      setStep('reset')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate before submission
    if (newPassword !== confirmPassword) {
      setMatchError('Passwords do not match')
      return
    }
    
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters')
      return
    }
    
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, new_password: newPassword })
      })

      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      await parseResponseJson(response)
      
      alert('Password reset successfully!')
      navigate('/login')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <div className="container">
        <div className="card" style={{ maxWidth: '500px', margin: '50px auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h2 style={{ margin: '0 0 10px 0', fontSize: '24px', color: '#333' }}>
              {step === 'request' && 'Forgot Password'}
              {step === 'verify' && 'Verify OTP'}
              {step === 'reset' && 'Reset Password'}
            </h2>
            <p style={{ margin: '0', color: '#666' }}>
              {step === 'request' && 'Enter your email to receive an OTP'}
              {step === 'verify' && 'Enter the OTP sent to your email'}
              {step === 'reset' && 'Enter your new password'}
            </p>
          </div>

          {error && (
            <div style={{ 
              backgroundColor: '#f8d7da', 
              border: '1px solid #f5c6cb', 
              color: '#721c24', 
              padding: '10px', 
              borderRadius: '4px',
              marginBottom: '15px'
            }}>
              {error}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequestOTP}>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '15px' }}>
                <Link to="/login" style={{ color: '#007bff', textDecoration: 'none' }}>
                  Back to Login
                </Link>
              </div>
            </form>
          )}

          {step === 'verify' && (
            <form onSubmit={handleVerifyOTP}>
              <div className="form-group">
                <label htmlFor="otp">Enter OTP</label>
                <input
                  id="otp"
                  type="text"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  style={{ textAlign: 'center', fontSize: '20px', letterSpacing: '8px' }}
                />
                <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                  OTP sent to your email
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '15px' }}>
                <button
                  type="button"
                  onClick={() => setStep('request')}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: '#007bff', 
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Back
                </button>
              </div>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  required
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={passwordError ? { borderColor: '#dc3545' } : {}}
                />
                {passwordError && (
                  <p style={{ color: '#dc3545', fontSize: '12px', marginTop: '4px', marginBottom: 0 }}>
                    {passwordError}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={matchError ? { borderColor: '#dc3545' } : {}}
                />
                {matchError && (
                  <p style={{ color: '#dc3545', fontSize: '12px', marginTop: '4px', marginBottom: 0 }}>
                    {matchError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '15px' }}>
                <button
                  type="button"
                  onClick={() => setStep('verify')}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: '#007bff', 
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Back
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
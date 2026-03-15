import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'

interface Product {
  product_id: number
  productName: string
  image_url: string
  selling_price: string
  description: string
  category?: string
  company?: string
}

export default function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  
  // Form states
  const [formData, setFormData] = useState({
    productName: '',
    selling_price: '',
    description: '',
    category: '',
    company: '',
    image: null as File | null,
  })

  const { user } = useAuth()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products', {
        credentials: 'include'
      })
      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      const data = await parseResponseJson(response)
      setProducts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    const formDataToSend = new FormData()
    formDataToSend.append('productName', formData.productName)
    formDataToSend.append('selling_price', formData.selling_price)
    formDataToSend.append('description', formData.description)
    formDataToSend.append('category', formData.category)
    formDataToSend.append('company', formData.company)
    // current_count is derived from inventory; do not send
    if (formData.image) {
      formDataToSend.append('image', formData.image)
    }

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        credentials: 'include',
        body: formDataToSend
      })

      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      
      setShowAddModal(false)
      setFormData({
        productName: '',
        selling_price: '',
        description: '',
        category: '',
        company: '',
        image: null,
      })
      await fetchProducts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add product')
    }
  }

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return

    const formDataToSend = new FormData()
    formDataToSend.append('productName', formData.productName)
    formDataToSend.append('selling_price', formData.selling_price)
    formDataToSend.append('description', formData.description)
    formDataToSend.append('category', formData.category)
    formDataToSend.append('company', formData.company)
    // current_count is derived from inventory; do not send
    if (formData.image) {
      formDataToSend.append('image', formData.image)
    }

    try {
      const response = await fetch(`/api/products/${editingProduct.product_id}`, {
        method: 'PUT',
        credentials: 'include',
        body: formDataToSend
      })

      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      
      setShowEditModal(false)
      setEditingProduct(null)
      setFormData({
        productName: '',
        selling_price: '',
        description: '',
        category: '',
        company: '',
        image: null,
      })
      await fetchProducts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update product')
    }
  }

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      
      await fetchProducts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product')
    }
  }

  const openEditModal = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      productName: product.productName,
      selling_price: product.selling_price,
      description: product.description || '',
      category: product.category || '',
      company: product.company || '',
      image: null,
    })
    setShowEditModal(true)
  }

  const closeModals = () => {
    setShowAddModal(false)
    setShowEditModal(false)
    setEditingProduct(null)
    setFormData({
      productName: '',
      selling_price: '',
      description: '',
      category: '',
      company: '',
      image: null,
    })
  }

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div style={{ fontSize: '18px' }}>Loading products...</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '24px', margin: 0, color: '#333' }}>
            Product Management
          </h2>
          <button
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            + Add Product
          </button>
        </div>
        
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

        <div className="grid grid-3">
          {products.map((product) => (
            <div key={product.product_id} className="card">
              <img
                src={product.image_url ? `http://localhost:4000${product.image_url}` : '/placeholder.png'}
                alt={product.productName}
                style={{ 
                  width: '100%', 
                  height: '200px', 
                  objectFit: 'cover', 
                  borderRadius: '8px', 
                  marginBottom: '15px' 
                }}
              />
              <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>
                {product.productName}
              </h3>
              <div style={{ marginBottom: '10px' }}>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#007bff' }}>
                  ₹{product.selling_price}
                </div>
                {product.company && (
                  <div style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
                    Company: {product.company}
                  </div>
                )}
                {product.category && (
                  <div style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
                    Category: {product.category}
                  </div>
                )}
                {product.current_count !== undefined && (
                  <div style={{ fontSize: '14px', color: '#666', marginTop: '5px', fontWeight: 'bold' }}>
                    Stock: {product.current_count} units
                  </div>
                )}
              </div>
              <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
                {product.description}
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => openEditModal(product)}
                  className="btn"
                  style={{ flex: 1, backgroundColor: '#ffc107', color: '#333' }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteProduct(product.product_id)}
                  className="btn"
                  style={{ flex: 1, backgroundColor: '#dc3545', color: 'white' }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Product Modal */}
        {showAddModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0, fontSize: '20px', color: '#333' }}>Add Product</h3>
                <button
                  onClick={closeModals}
                  style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handleAddProduct}>
                <div className="form-group">
                  <label htmlFor="productName">Product Name *</label>
                  <input
                    id="productName"
                    type="text"
                    required
                    value={formData.productName}
                    onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="selling_price">Price (₹) *</label>
                  <input
                    id="selling_price"
                    type="number"
                    step="0.01"
                    required
                    value={formData.selling_price}
                    onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <input
                    id="category"
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="company">Company</label>
                  <input
                    id="company"
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '16px'
                    }}
                  />
                </div>

                {/* current_count removed; managed via Inventory Management */}

                <div className="form-group">
                  <label htmlFor="image">Product Image</label>
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Add Product
                  </button>
                  <button type="button" onClick={closeModals} className="btn" style={{ flex: 1, backgroundColor: '#6c757d', color: 'white' }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Product Modal */}
        {showEditModal && editingProduct && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0, fontSize: '20px', color: '#333' }}>Edit Product</h3>
                <button
                  onClick={closeModals}
                  style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handleEditProduct}>
                <div className="form-group">
                  <label htmlFor="edit_productName">Product Name *</label>
                  <input
                    id="edit_productName"
                    type="text"
                    required
                    value={formData.productName}
                    onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit_selling_price">Price (₹) *</label>
                  <input
                    id="edit_selling_price"
                    type="number"
                    step="0.01"
                    required
                    value={formData.selling_price}
                    onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit_category">Category</label>
                  <input
                    id="edit_category"
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit_company">Company</label>
                  <input
                    id="edit_company"
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit_description">Description</label>
                  <textarea
                    id="edit_description"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '16px'
                    }}
                  />
                </div>

                {/* current_count removed; managed via Inventory Management */}

                <div className="form-group">
                  <label htmlFor="edit_image">Product Image (optional)</label>
                  <input
                    id="edit_image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Update Product
                  </button>
                  <button type="button" onClick={closeModals} className="btn" style={{ flex: 1, backgroundColor: '#6c757d', color: 'white' }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

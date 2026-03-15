import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { handleApiError, parseResponseJson } from '../utils/errorHandler'

interface Product {
  product_id: number
  productName: string
  image_url: string
  selling_price: string
  description: string
  category?: string
  company?: string
  current_count?: number
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantities, setQuantities] = useState<{ [key: number]: number }>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [categories, setCategories] = useState<string[]>([])
  const { user } = useAuth()
  const { addToCart, cart } = useCart()

  useEffect(() => {
    fetchProducts()
  }, [])

  // Extract unique categories when products are loaded
  useEffect(() => {
    const uniqueCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean) as string[]))
    setCategories(uniqueCategories)
  }, [products])

  // Filter products based on search and category
  useEffect(() => {
    let filtered = products

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory)
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredProducts(filtered)
  }, [products, searchQuery, selectedCategory])

  const handleQuantityChange = (productId: number, quantity: number) => {
    setQuantities((prev) => ({ ...prev, [productId]: quantity }))
  }

  const handleAddToCart = (product: Product) => {
    const quantity = quantities[product.product_id] || 1
    const stock = product.current_count || 0
    if (quantity > stock) {
      alert(`Only ${stock} units available in stock`)
      return
    }
    addToCart(
      {
        product_id: product.product_id,
        productName: product.productName,
        selling_price: product.selling_price,
        image_url: product.image_url,
      },
      quantity
    )
    setQuantities((prev) => ({ ...prev, [product.product_id]: 0 }))
  }

  const getCartQuantity = (productId: number) => {
    const cartItem = cart.find((item) => item.product_id === productId)
    return cartItem ? cartItem.quantity : 0
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('/api/products')
      if (!response.ok) {
        const errorMessage = await handleApiError(response)
        throw new Error(errorMessage)
      }
      const data = await parseResponseJson(response)
      setProducts(data || [])
      if (!data || (Array.isArray(data) && data.length === 0)) {
        setError('No products available')
      }
    } catch (err) {
      console.error('Error fetching products:', err)
      setError(err instanceof Error ? err.message : 'Failed to load products')
      setProducts([])
    } finally {
      setLoading(false)
    }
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
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#333' }}>
          Product Catalog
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

        {/* Search and Filter Controls */}
        <div style={{ 
          display: 'flex', 
          gap: '15px', 
          marginBottom: '20px',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          {/* Search Input */}
          <div style={{ flex: '1', minWidth: '250px' }}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
            />
          </div>

          {/* Category Filter */}
          <div style={{ minWidth: '200px' }}>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Results Count */}
          <div style={{ fontSize: '14px', color: '#666' }}>
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
          </div>
        </div>

        <div className="grid grid-4">
          {filteredProducts.map((product) => (
            <div key={product.product_id} className="card">
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                <div style={{ marginRight: '15px' }}>
                  <img
                    style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }}
                    src={product.image_url ? `http://localhost:4000${product.image_url}` : '/placeholder.png'}
                    alt={product.productName}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#333' }}>
                    {product.productName}
                  </h3>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#007bff' }}>
                    ₹{product.selling_price}
                  </div>
                </div>
              </div>
              <div style={{ marginBottom: '10px' }}>
                {product.company && (
                  <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                    📦 {product.company}
                  </div>
                )}
                {product.category && (
                  <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                    🏷️ {product.category}
                  </div>
                )}
                <div style={{ fontSize: '14px', fontWeight: 'bold', marginTop: '8px' }}>
                  Stock: {product.current_count || 0} units
                </div>
              </div>
              <div>
                <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
                  {product.description}
                </p>
              </div>
              
              {/* Quantity input and Add to Cart button */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="number"
                  min="1"
                  max={product.current_count || 0}
                  placeholder="Qty"
                  value={quantities[product.product_id] || ''}
                  onChange={(e) => handleQuantityChange(product.product_id, parseInt(e.target.value) || 0)}
                  style={{
                    width: '60px',
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                />
                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={(product.current_count || 0) === 0 || !quantities[product.product_id]}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Add to Cart
                </button>
              </div>
              {getCartQuantity(product.product_id) > 0 && (
                <div style={{ fontSize: '12px', color: '#28a745', marginTop: '8px' }}>
                  ✓ {getCartQuantity(product.product_id)} in cart
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <p style={{ color: '#666', fontSize: '16px' }}>
              {searchQuery || selectedCategory 
                ? 'No products match your search criteria' 
                : 'No products available'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
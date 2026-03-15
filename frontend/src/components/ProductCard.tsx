import React from 'react'

interface Product {
  product_id: number
  productName: string
  image_url: string
  selling_price: string
  description: string
}

interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <div style={{ marginRight: '15px' }}>
          <img
            style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }}
            src={product.image_url || '/placeholder.png'}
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
      <div>
        <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
          {product.description}
        </p>
      </div>
      {onAddToCart && (
        <div style={{ marginTop: '15px' }}>
          <button
            onClick={() => onAddToCart(product)}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            Add to Cart
          </button>
        </div>
      )}
    </div>
  )
}

import React from 'react';
import { useCart } from '../context/CartContext';
import { Clock } from 'lucide-react';

export default function ProductCard({ medicine, onNavigate }) {
  const { cart, addToCart, updateQuantity } = useCart();
  const cartItem = cart[medicine.id];

  return (
    <div className="product-card">
      <div>
        {/* Top Tag Row */}
        <div className="card-top-tags">
          <span className="delivery-pill">
            <Clock size={11} color="#0c831f" style={{ display: 'inline', marginRight: 2 }} /> 10 MINS
          </span>
          {medicine.is_prescription_required ? (
            <span className="rx-pill">Rx</span>
          ) : (
            <span className="otc-pill">OTC</span>
          )}
        </div>

        {/* Product Image */}
        <div 
          className="card-img-wrap"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('medicine_detail', medicine.id)}
        >
          <img src={medicine.image_icon} alt={medicine.name} className="card-product-img" />
        </div>

        {/* Title & Salt */}
        <div 
          className="card-title"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('medicine_detail', medicine.id)}
        >
          {medicine.name}
        </div>
        <div className="card-salt">
          {medicine.generic_name} • {medicine.dosage_form}
        </div>
      </div>

      {/* Pricing & Add Button */}
      <div className="card-bottom-row">
        <div className="card-price-box">
          <span className="card-price">₹{medicine.default_mrp}</span>
          <span className="card-mrp">MRP ₹{(medicine.default_mrp * 1.15).toFixed(2)}</span>
        </div>

        {medicine.stock_quantity <= 0 ? (
          <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 800 }}>
            OUT OF STOCK
          </span>
        ) : cartItem ? (
          <div className="btn-qty-control">
            <button onClick={() => updateQuantity(medicine.id, -1)}>-</button>
            <span>{cartItem.quantity}</span>
            <button onClick={() => updateQuantity(medicine.id, 1)}>+</button>
          </div>
        ) : (
          <button 
            className="btn-blinkit-add"
            onClick={() => addToCart(medicine.id)}
          >
            + ADD
          </button>
        )}
      </div>
    </div>
  );
}

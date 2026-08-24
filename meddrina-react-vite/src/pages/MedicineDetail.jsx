import React from 'react';
import { useCart } from '../context/CartContext';
import { Clock, ShieldCheck, ArrowLeft, Plus, Minus, FileText, CheckCircle2 } from 'lucide-react';

export default function MedicineDetail({ medId, onNavigate }) {
  const { medicines, cart, addToCart, updateQuantity, pincode } = useCart();
  const medicine = medicines.find(m => m.id === Number(medId)) || medicines[0];
  const cartItem = cart[medicine.id];

  return (
    <div className="container" style={{ marginTop: 24, marginBottom: 48 }}>
      <button 
        style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#0c831f', fontWeight: 800, fontSize: 13, marginBottom: 20, cursor: 'pointer' }}
        onClick={() => onNavigate('home')}
      >
        <ArrowLeft size={16} /> Back to Catalog
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 36, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 20, padding: 32, boxShadow: 'var(--shadow-card)' }}>
        
        {/* Left Side: Product Packaging Visual */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 16, padding: 24, border: '1px solid #f1f5f9' }}>
          <img 
            src={medicine.image_icon} 
            alt={medicine.name} 
            style={{ maxWidth: '100%', maxHeight: 280, objectFit: 'contain' }} 
          />
          <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
            <span className="delivery-pill" style={{ fontSize: 12, padding: '4px 10px' }}>
              <Clock size={13} color="#0c831f" style={{ display: 'inline', marginRight: 4 }} /> 10 MIN EXPRESS
            </span>
            {medicine.is_prescription_required ? (
              <span className="rx-pill" style={{ fontSize: 12, padding: '4px 10px' }}>Doctor Rx Required</span>
            ) : (
              <span className="otc-pill" style={{ fontSize: 12, padding: '4px 10px' }}>OTC Medicine</span>
            )}
          </div>
        </div>

        {/* Right Side: Medicine Details & Order Card */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#0c831f', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {medicine.category}
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: '#0f172a', margin: '6px 0' }}>
            {medicine.name}
          </h1>
          <div style={{ fontSize: 14, color: '#475569', fontWeight: 600, marginBottom: 12 }}>
            Generic Salt: <strong style={{ color: '#0f172a' }}>{medicine.generic_name}</strong>
          </div>
          <div style={{ fontSize: 13, color: '#64748b', marginBottom: 18 }}>
            Manufactured by: <strong>{medicine.manufacturer}</strong> • Batch: {medicine.batch_number}
          </div>

          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: '#0f172a' }}>₹{medicine.default_mrp}</span>
              <span style={{ fontSize: 14, color: '#94a3b8', textDecoration: 'line-through' }}>MRP ₹{(medicine.default_mrp * 1.15).toFixed(2)}</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: '#166534', background: '#dcfce7', padding: '2px 8px', borderRadius: 4 }}>15% OFF</span>
            </div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
              Inclusive of all taxes • In Stock: <strong>{medicine.stock_quantity} units</strong> near Pincode {pincode}
            </div>
          </div>

          <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.6, marginBottom: 24 }}>
            {medicine.description}
          </p>

          {/* Add to Cart Controls */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 24 }}>
            {medicine.stock_quantity <= 0 ? (
              <span style={{ fontSize: 14, color: '#991b1b', fontWeight: 800 }}>Currently Out of Stock</span>
            ) : cartItem ? (
              <div className="btn-qty-control" style={{ padding: '6px 12px', fontSize: 14 }}>
                <button onClick={() => updateQuantity(medicine.id, -1)} style={{ fontSize: 18 }}>-</button>
                <span style={{ fontSize: 16, padding: '0 12px' }}>{cartItem.quantity} in cart</span>
                <button onClick={() => updateQuantity(medicine.id, 1)} style={{ fontSize: 18 }}>+</button>
              </div>
            ) : (
              <button 
                className="cart-pill-btn"
                style={{ padding: '14px 28px', fontSize: 15 }}
                onClick={() => addToCart(medicine.id)}
              >
                + Add to 10-Min Delivery Cart
              </button>
            )}

            <button 
              style={{ background: '#f1f5f9', border: '1px solid #e2e8f0', padding: '12px 18px', borderRadius: 12, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
              onClick={() => onNavigate('cart')}
            >
              View Cart →
            </button>
          </div>

          {/* Trust Highlights */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
              <ShieldCheck size={16} color="#0c831f" /> 100% Genuine Certified
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
              <Clock size={16} color="#0c831f" /> 10 Mins Delivery Guarantee
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

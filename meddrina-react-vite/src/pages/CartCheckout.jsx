import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import { ShoppingBag, Trash2, Clock, Upload, ShieldCheck, CheckCircle, ArrowRight, Tag } from 'lucide-react';

export default function CartCheckout({ onNavigate }) {
  const { cart, updateQuantity, removeFromCart, clearCart, coupon, discountPercent, applyCoupon, pincode, placeOrder } = useCart();
  const { user } = useAuth();

  const [couponInput, setCouponInput] = useState('MED20');
  const [couponMsg, setCouponMsg] = useState('MED20 applied! Flat 20% discount added.');
  const [address, setAddress] = useState(user?.address || 'Flat 302, Green Residency, Indiranagar, Bengaluru');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [customerName, setCustomerName] = useState(user?.name || 'Rahul Sharma');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '9876543210');
  const [prescriptionUploaded, setPrescriptionUploaded] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  const items = Object.values(cart);
  const subtotal = items.reduce((sum, item) => sum + (item.default_mrp * item.quantity), 0);
  const discount = (subtotal * discountPercent) / 100;
  const deliveryFee = items.length > 0 ? 15 : 0;
  const netTotal = Math.max(0, subtotal - discount + deliveryFee);

  const hasRx = items.some(i => i.is_prescription_required);

  const handleApplyCoupon = () => {
    const res = applyCoupon(couponInput);
    setCouponMsg(res.message);
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    const order = placeOrder({
      deliveryAddress: address,
      customerName,
      customerPhone,
      paymentMode,
      userEmail: user?.email || 'guest@meddrina.com'
    });

    setOrderSuccess(order);
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err) {}
  };

  if (orderSuccess) {
    return (
      <div className="container" style={{ marginTop: 40, marginBottom: 60, maxWidth: 640, textAlign: 'center' }}>
        <div style={{ background: '#ffffff', border: '1px solid #86efac', borderRadius: 24, padding: 40, boxShadow: 'var(--shadow-card)' }}>
          <div style={{ width: 64, height: 64, background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: '#166534' }}>
            <CheckCircle size={36} />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: '#0f172a' }}>Order Placed Successfully!</h1>
          <p style={{ fontSize: 14, color: '#64748b', marginTop: 4 }}>Order Number: <strong style={{ color: '#0c831f' }}>{orderSuccess.order_number}</strong></p>
          
          <div style={{ background: '#f0faf1', border: '1px solid #bbf7d0', borderRadius: 16, padding: 20, margin: '24px 0', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 900, color: '#14532d', fontSize: 16 }}>
              <Clock size={20} color="#0c831f" /> Arriving in 10 Minutes
            </div>
            <div style={{ fontSize: 13, color: '#166534', marginTop: 4 }}>
              Dispatched from verified neighborhood pharmacy near Pincode {pincode}.
            </div>
            <div style={{ fontSize: 13, color: '#334155', marginTop: 12, borderTop: '1px dashed #86efac', paddingTop: 10 }}>
              <strong>Delivery To:</strong> {orderSuccess.deliveryAddress}<br />
              <strong>Total Paid:</strong> ₹{orderSuccess.netTotal.toFixed(2)} ({orderSuccess.paymentMode})
            </div>
          </div>

          <button 
            className="cart-pill-btn" 
            style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 15 }}
            onClick={() => {
              setOrderSuccess(null);
              onNavigate('home');
            }}
          >
            Continue Shopping →
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ marginTop: 60, marginBottom: 80, textAlign: 'center' }}>
        <div style={{ maxWidth: 440, margin: '0 auto', background: '#ffffff', padding: 40, borderRadius: 20, border: '1px solid #e2e8f0' }}>
          <ShoppingBag size={48} color="#94a3b8" style={{ margin: '0 auto 12px auto' }} />
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>Your 10-Min Cart is Empty</h2>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 4, marginBottom: 20 }}>
            Explore 500,000+ regional medicines and daily health essentials with 10-minute doorstep delivery.
          </p>
          <button className="cart-pill-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => onNavigate('home')}>
            Browse Medicines Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: 24, marginBottom: 48 }}>
      <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0f172a', marginBottom: 20 }}>
        10-Minute Express Checkout
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 28 }}>
        
        {/* Left Side: Cart Items & Rx Uploader */}
        <div>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, marginBottom: 20, boxShadow: 'var(--shadow-card)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: 12, marginBottom: 12 }}>
              <span style={{ fontWeight: 800, fontSize: 15 }}>Order Items ({items.length})</span>
              <button style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: 12, fontWeight: 700, cursor: 'pointer' }} onClick={clearCart}>
                Clear Cart
              </button>
            </div>

            {items.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img src={item.image_icon} alt={item.name} style={{ width: 44, height: 44, objectFit: 'contain', background: '#f8fafc', padding: 2, borderRadius: 6, border: '1px solid #e2e8f0' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>₹{item.default_mrp} each</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="btn-qty-control">
                    <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: 14, minWidth: 60, textAlign: 'right' }}>
                    ₹{(item.default_mrp * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Prescription Upload Card if Rx required */}
          {hasRx && (
            <div style={{ background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: 16, padding: 20, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14, color: '#92400e' }}>
                <Upload size={18} color="#b45309" /> Doctor Prescription Required (Rx)
              </div>
              <p style={{ fontSize: 12, color: '#78350f', marginTop: 4, marginBottom: 12 }}>
                One or more items require prescription validation by a registered pharmacist.
              </p>

              {prescriptionUploaded ? (
                <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13, color: '#14532d', fontWeight: 700 }}>
                  <span>✓ Prescription Attached (doctor_rx_sample.jpg)</span>
                  <button style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 12 }} onClick={() => setPrescriptionUploaded(false)}>Remove</button>
                </div>
              ) : (
                <button 
                  style={{ background: '#ffffff', border: '1.5px dashed #d97706', padding: '12px 16px', borderRadius: 8, width: '100%', fontWeight: 700, fontSize: 13, color: '#b45309', cursor: 'pointer' }}
                  onClick={() => setPrescriptionUploaded(true)}
                >
                  + Click to Upload Doctor Prescription Photo
                </button>
              )}
            </div>
          )}

          {/* Coupon Code Section */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, boxShadow: 'var(--shadow-card)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 14, marginBottom: 10 }}>
              <Tag size={16} color="#0c831f" /> Apply Coupon Code
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input 
                type="text"
                className="search-bar"
                style={{ padding: '8px 12px', fontSize: 13, textTransform: 'uppercase' }}
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter Code (e.g. MED20)"
              />
              <button className="cart-pill-btn" style={{ padding: '8px 16px', fontSize: 13 }} onClick={handleApplyCoupon}>
                Apply
              </button>
            </div>
            {couponMsg && (
              <div style={{ fontSize: 12, color: '#0c831f', fontWeight: 700, marginTop: 6 }}>
                {couponMsg}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Delivery Details & Payment Form */}
        <div>
          <form onSubmit={handleCheckout} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow-card)' }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16, color: '#0f172a' }}>
              Delivery Details (Bengaluru - {pincode})
            </h2>

            <div className="form-icon-group">
              <label>Receiver Name</label>
              <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
            </div>

            <div className="form-icon-group">
              <label>Contact Phone</label>
              <input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required />
            </div>

            <div className="form-icon-group">
              <label>Delivery Address / Landmark</label>
              <textarea 
                rows="2" 
                value={address} 
                onChange={(e) => setAddress(e.target.value)}
                required
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: 13 }}
              />
            </div>

            <div className="form-icon-group">
              <label>Payment Method</label>
              <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                <option value="UPI">⚡ Instant UPI / QR Code</option>
                <option value="Cash on Delivery">💵 Cash on Delivery (COD)</option>
                <option value="Card">💳 Credit / Debit Card</option>
              </select>
            </div>

            {/* Bill Summary */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, margin: '16px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: '#64748b' }}>Item Subtotal</span>
                <span style={{ fontWeight: 700 }}>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: '#166534' }}>
                <span>Coupon Discount ({coupon} - 20%)</span>
                <span style={{ fontWeight: 700 }}>-₹{discount.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                <span style={{ color: '#64748b' }}>10-Min Delivery Partner Fee</span>
                <span style={{ fontWeight: 700 }}>₹{deliveryFee.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 900, borderTop: '1px dashed #cbd5e1', paddingTop: 8, color: '#0f172a' }}>
                <span>To Pay</span>
                <span>₹{netTotal.toFixed(2)}</span>
              </div>
            </div>

            <button type="submit" className="cart-pill-btn" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: 15 }}>
              <span>Place 10-Minute Express Order</span>
              <ArrowRight size={16} />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}

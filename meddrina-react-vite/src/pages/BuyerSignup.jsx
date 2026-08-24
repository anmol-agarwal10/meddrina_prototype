import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserPlus, User, Mail, Phone, MapPin, Home, Lock, ArrowRight } from 'lucide-react';

export default function BuyerSignup({ onNavigate }) {
  const { signupBuyer } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('560001');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    signupBuyer({ name, email, phone, pincode, address, password });
    onNavigate('home');
  };

  return (
    <div className="container" style={{ marginTop: 36, marginBottom: 48 }}>
      <div className="auth-split-wrapper">
        
        {/* Left Side: Customer Value Props */}
        <div className="auth-brand-sidebar">
          <div>
            <div className="auth-brand-header">
              <div className="auth-brand-icon">
                <UserPlus size={24} fill="#000000" color="#000000" />
              </div>
              <div className="auth-brand-name">meddrina</div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--blinkit-yellow)', fontWeight: 800, textTransform: 'uppercase', marginTop: 4, letterSpacing: 0.5 }}>
              Customer Express Account
            </div>

            <div className="auth-value-props">
              <div className="auth-prop-item">
                <div className="auth-prop-icon">⚡</div>
                <div>
                  <div className="auth-prop-title">10-Minute Medicine Delivery</div>
                  <div className="auth-prop-desc">Instant delivery from your nearest licensed neighborhood pharmacies.</div>
                </div>
              </div>

              <div className="auth-prop-item">
                <div className="auth-prop-icon">🛡️</div>
                <div>
                  <div className="auth-prop-title">100% Genuine Guaranteed</div>
                  <div className="auth-prop-desc">Verified medicines checked by certified pharmacists before dispatch.</div>
                </div>
              </div>

              <div className="auth-prop-item">
                <div className="auth-prop-icon">🎁</div>
                <div>
                  <div className="auth-prop-title">Flat 20% OFF Code MED20</div>
                  <div className="auth-prop-desc">Save instantly on prescription medicines, daily wellness, and baby care.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-demo-box">
            <div className="auth-demo-label">
              Are you a Pharmacy Store Owner?
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', marginBottom: 8 }}>
              Get free cloud POS billing & reach 500,000+ local patients.
            </div>
            <button 
              className="demo-pill-btn" 
              style={{ background: '#ffffff', color: '#0c831f', fontWeight: 800, width: '100%' }}
              onClick={() => onNavigate('pharmacy_signup')}
            >
              Register as Pharmacy Partner →
            </button>
          </div>
        </div>

        {/* Right Side: Buyer Sign Up Form */}
        <div className="auth-form-card">
          <div className="auth-form-header">
            <h1 className="auth-form-title">Create Customer Account</h1>
            <p className="auth-form-subtitle">Order genuine medicines with 10-minute doorstep express delivery</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-icon-group">
              <label>Your Full Name</label>
              <User className="input-icon" size={15} />
              <input 
                type="text" 
                placeholder="e.g. Rahul Sharma" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required 
              />
            </div>

            <div className="form-icon-group">
              <label>Email Address</label>
              <Mail className="input-icon" size={15} />
              <input 
                type="email" 
                placeholder="e.g. rahul@gmail.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-icon-group">
                <label>Phone Number</label>
                <Phone className="input-icon" size={15} />
                <input 
                  type="tel" 
                  placeholder="e.g. 9876543210" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required 
                />
              </div>

              <div className="form-icon-group">
                <label>Delivery Pincode</label>
                <MapPin className="input-icon" size={15} />
                <input 
                  type="text" 
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="form-icon-group">
              <label>Delivery Address / House No.</label>
              <Home className="input-icon" size={15} />
              <input 
                type="text" 
                placeholder="e.g. Flat 302, Green Residency, Indiranagar" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required 
              />
            </div>

            <div className="form-icon-group">
              <label>Create Password</label>
              <Lock className="input-icon" size={15} />
              <input 
                type="password" 
                placeholder="Min. 6 characters" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <button type="submit" className="btn-auth-submit">
              <span>Create Account & Start Ordering</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-footer-text">
            Already have an account?{' '}
            <button 
              style={{ background: 'none', border: 'none', color: '#0c831f', fontWeight: 800, cursor: 'pointer' }}
              onClick={() => onNavigate('login')}
            >
              Sign In here
            </button><br />
            Pharmacy Owner?{' '}
            <button 
              style={{ background: 'none', border: 'none', color: '#0c831f', fontWeight: 800, cursor: 'pointer' }}
              onClick={() => onNavigate('pharmacy_signup')}
            >
              Register Pharmacy Store
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

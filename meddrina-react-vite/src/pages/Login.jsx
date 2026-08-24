import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bolt, Mail, Lock, ArrowRight, Wand2 } from 'lucide-react';

export default function Login({ onNavigate, nextParam }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    login(email, password);
    if (nextParam === 'checkout' || nextParam === 'cart') {
      onNavigate('cart');
    } else {
      onNavigate('home');
    }
  };

  const handleQuickFill = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="container" style={{ marginTop: 36, marginBottom: 48 }}>
      <div className="auth-split-wrapper">
        
        {/* Left Side: Brand Showcase & Demo Logins */}
        <div className="auth-brand-sidebar">
          <div>
            <div className="auth-brand-header">
              <div className="auth-brand-icon">
                <Bolt size={24} fill="#000000" color="#000000" />
              </div>
              <div className="auth-brand-name">meddrina</div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--blinkit-yellow)', fontWeight: 800, textTransform: 'uppercase', marginTop: 4, letterSpacing: 0.5 }}>
              Largest Regional Medicine Database
            </div>

            <div className="auth-value-props">
              <div className="auth-prop-item">
                <div className="auth-prop-icon">⚡</div>
                <div>
                  <div className="auth-prop-title">10-Minute Medicine Delivery</div>
                  <div className="auth-prop-desc">Delivering genuine medicines directly from licensed local chemists.</div>
                </div>
              </div>

              <div className="auth-prop-item">
                <div className="auth-prop-icon">🛡️</div>
                <div>
                  <div className="auth-prop-title">100% Genuine Guaranteed</div>
                  <div className="auth-prop-desc">Every batch verified and dispensed under pharmacist supervision.</div>
                </div>
              </div>

              <div className="auth-prop-item">
                <div className="auth-prop-icon">💻</div>
                <div>
                  <div className="auth-prop-title">Free Cloud Pharmacy POS</div>
                  <div className="auth-prop-desc">Real-time inventory counter sync for local medical store partners.</div>
                </div>
              </div>
            </div>
          </div>

          {/* One-Click Quick Demo Fill */}
          <div className="auth-demo-box">
            <div className="auth-demo-label">
              <Wand2 size={12} style={{ display: 'inline', marginRight: 4 }} /> 1-Click Quick Demo Login
            </div>
            <div className="auth-demo-pills">
              <button 
                type="button" 
                className="demo-pill-btn" 
                onClick={() => handleQuickFill('buyer@gmail.com', 'buyer123')}
              >
                👤 Demo Buyer
              </button>
              <button 
                type="button" 
                className="demo-pill-btn" 
                onClick={() => handleQuickFill('apollo@medexpress.com', 'seller123')}
              >
                🏥 Demo Pharmacy
              </button>
              <button 
                type="button" 
                className="demo-pill-btn" 
                onClick={() => handleQuickFill('admin@medexpress.com', 'admin123')}
              >
                🛡️ Demo Admin
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="auth-form-card">
          {nextParam === 'checkout' && (
            <div style={{ background: '#e8f7ea', border: '1px solid #86efac', borderRadius: 10, padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#14532d', fontWeight: 700 }}>
              🛒 Please sign in to complete your 10-minute medicine order!
            </div>
          )}

          <div className="auth-form-header">
            <h1 className="auth-form-title">Welcome Back</h1>
            <p className="auth-form-subtitle">Sign in to your buyer, pharmacy partner, or admin account</p>
          </div>

          {error && <div className="alert-box alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-icon-group">
              <label>Email Address</label>
              <Mail className="input-icon" size={15} />
              <input 
                type="email" 
                placeholder="e.g. buyer@gmail.com or store@apollo.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="form-icon-group">
              <label>Password</label>
              <Lock className="input-icon" size={15} />
              <input 
                type="password" 
                placeholder="Enter your account password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <button type="submit" className="btn-auth-submit">
              <span>Sign In & Continue</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Quick Demo Fill Helper */}
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
            <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>Quick Test Credentials:</span>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 6 }}>
              <button 
                type="button" 
                className="demo-pill-btn" 
                style={{ background: '#f1f5f9', color: '#0c831f', borderColor: '#e2e8f0' }}
                onClick={() => handleQuickFill('buyer@gmail.com', 'buyer123')}
              >
                Buyer (buyer123)
              </button>
              <button 
                type="button" 
                className="demo-pill-btn" 
                style={{ background: '#f1f5f9', color: '#2563eb', borderColor: '#e2e8f0' }}
                onClick={() => handleQuickFill('apollo@medexpress.com', 'seller123')}
              >
                Chemist (seller123)
              </button>
            </div>
          </div>

          <div className="auth-footer-text">
            Don't have an account yet?<br />
            <button 
              style={{ background: 'none', border: 'none', color: '#0c831f', fontWeight: 800, cursor: 'pointer' }}
              onClick={() => onNavigate('buyer_signup')}
            >
              Create Free Customer Account
            </button> or{' '}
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

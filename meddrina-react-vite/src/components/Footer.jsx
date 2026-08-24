import React from 'react';
import { Bolt, ShieldCheck, FileCheck, Snowflake, Database } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer style={{ background: '#ffffff', borderTop: '1px solid #e5e7eb', padding: '48px 0 32px 0', marginTop: 60, flexShrink: 0, width: '100%' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 32 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div className="brand-logo-icon" style={{ width: 32, height: 32 }}>
                <Bolt size={16} fill="var(--blinkit-yellow)" color="var(--blinkit-yellow)" />
              </div>
              <span style={{ fontWeight: 900, fontSize: 22, color: '#0c831f' }}>meddrina</span>
            </div>
            <p style={{ color: '#64748b', fontSize: 13, maxWidth: 360, lineHeight: 1.6 }}>
              <strong>Meddrina</strong> is India's largest master database of regional, generic, and brand-name medicines, connecting licensed neighborhood chemists with buyers for express 10-minute medicine delivery.
            </p>
            <div style={{ marginTop: 16, fontSize: 12, color: '#94a3b8' }}>
              © 2026 Meddrina Technologies Pvt. Ltd. All rights reserved.
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>Health Concerns</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#475569' }}>
              <li><button style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', textAlign: 'left', padding: 0 }} onClick={() => onNavigate('search', 'Fever & Pain Relief')}>Fever & Pain Relief</button></li>
              <li><button style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', textAlign: 'left', padding: 0 }} onClick={() => onNavigate('search', 'Antibiotics')}>Antibiotics & Infection (Rx)</button></li>
              <li><button style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', textAlign: 'left', padding: 0 }} onClick={() => onNavigate('search', 'Cold & Allergy')}>Cold, Cough & Flu</button></li>
              <li><button style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', textAlign: 'left', padding: 0 }} onClick={() => onNavigate('search', 'Vitamins & Supplements')}>Vitamins & Daily Care</button></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>For Pharmacies</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#475569' }}>
              <li><button style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', textAlign: 'left', padding: 0 }} onClick={() => onNavigate('pharmacy_signup')}>Register Pharmacy Partner</button></li>
              <li><button style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', textAlign: 'left', padding: 0 }} onClick={() => onNavigate('seller_pos')}>Free Cloud POS Billing Counter</button></li>
              <li><button style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', textAlign: 'left', padding: 0 }} onClick={() => onNavigate('login')}>Pharmacy Portal Login</button></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>Trust & Compliance</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#475569' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><ShieldCheck size={16} color="#0c831f" /> 100% Genuine Sourced</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FileCheck size={16} color="#0c831f" /> Verified Govt. Drug Licenses</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Snowflake size={16} color="#0c831f" /> Cold-Chain Temperature Safe</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Database size={16} color="#0c831f" /> 500k+ Regional Medicine DB</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

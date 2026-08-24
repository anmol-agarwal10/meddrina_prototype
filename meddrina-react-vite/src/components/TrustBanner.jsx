import React from 'react';
import { Award, UserCheck, Snowflake, Bolt } from 'lucide-react';

export default function TrustBanner() {
  return (
    <div className="tata-trust-banner">
      <div className="tata-trust-title">
        <Award size={20} color="#0c831f" />
        <span>Why Millions Trust Meddrina (Tata 1mg Quality + Blinkit Speed)</span>
      </div>

      <div className="tata-trust-grid">
        <div className="tata-trust-col">
          <Award className="tata-trust-icon" size={24} />
          <strong>100% Genuine Guarantee</strong>
          <p>All medicines sourced strictly from licensed pharmaceutical distributors and authorized stockists.</p>
        </div>

        <div className="tata-trust-col">
          <UserCheck className="tata-trust-icon" size={24} />
          <strong>Pharmacist Verification</strong>
          <p>Prescriptions reviewed by qualified registered pharmacists before dispensing and packing.</p>
        </div>

        <div className="tata-trust-col">
          <Snowflake className="tata-trust-icon" size={24} />
          <strong>Cold Chain Maintained</strong>
          <p>Temperature-sensitive items (insulin, vaccines) stored and delivered in thermal cool bags.</p>
        </div>

        <div className="tata-trust-col">
          <Bolt className="tata-trust-icon" size={24} />
          <strong>10-Min Hyperlocal Delivery</strong>
          <p>Direct from neighborhood pharmacies for immediate emergency relief without waiting.</p>
        </div>
      </div>
    </div>
  );
}

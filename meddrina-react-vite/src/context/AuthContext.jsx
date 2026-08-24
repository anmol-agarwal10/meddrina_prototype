import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('meddrina_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('meddrina_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('meddrina_user');
    }
  }, [user]);

  const login = (email, password) => {
    // Check credentials or provide demo autofill logins
    if (email === 'buyer@gmail.com' || email.includes('buyer')) {
      const buyerUser = {
        id: 101,
        name: 'Rahul Sharma',
        email: email,
        role: 'buyer',
        phone: '9876543210',
        address: 'Flat 302, Green Residency, Indiranagar',
        pincode: '560001'
      };
      setUser(buyerUser);
      return { success: true, user: buyerUser };
    } else if (email === 'apollo@medexpress.com' || email.includes('apollo') || email.includes('store')) {
      const sellerUser = {
        id: 102,
        name: 'Dr. Rajesh Kumar',
        email: email,
        role: 'seller',
        phone: '080-25251122',
        store_id: 1,
        store_name: 'Apollo Pharmacy - Indiranagar',
        license_number: 'DL-KA-2026-998811',
        pincode: '560001'
      };
      setUser(sellerUser);
      return { success: true, user: sellerUser };
    } else if (email === 'admin@medexpress.com' || email.includes('admin')) {
      const adminUser = {
        id: 1,
        name: 'Platform Administrator',
        email: email,
        role: 'admin'
      };
      setUser(adminUser);
      return { success: true, user: adminUser };
    }

    // Default dynamic login
    const newUser = {
      id: Date.now(),
      name: email.split('@')[0],
      email: email,
      role: 'buyer',
      phone: '9876500000',
      pincode: '560001'
    };
    setUser(newUser);
    return { success: true, user: newUser };
  };

  const signupBuyer = (data) => {
    const newUser = {
      id: Date.now(),
      name: data.name || 'Customer',
      email: data.email,
      phone: data.phone || '9876543210',
      role: 'buyer',
      address: data.address || '',
      pincode: data.pincode || '560001'
    };
    setUser(newUser);
    return { success: true, user: newUser };
  };

  const signupPharmacy = (data) => {
    const newSeller = {
      id: Date.now(),
      name: data.name || 'Pharmacist',
      email: data.email,
      phone: data.phone,
      role: 'seller',
      store_id: Date.now(),
      store_name: data.store_name,
      license_number: data.license_number,
      address: data.store_address,
      pincode: data.store_pincode || '560001'
    };
    setUser(newSeller);
    return { success: true, user: newSeller };
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signupBuyer, signupPharmacy, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

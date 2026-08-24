import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_MEDICINES } from '../data/masterMedicines';
import { INITIAL_STORES } from '../data/stores';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [medicines, setMedicines] = useState(() => {
    const saved = localStorage.getItem('meddrina_medicines');
    return saved ? JSON.parse(saved) : INITIAL_MEDICINES;
  });

  const [stores] = useState(INITIAL_STORES);
  
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('meddrina_cart');
    return saved ? JSON.parse(saved) : {};
  });

  const [pincode, setPincode] = useState('560001');
  const [coupon, setCoupon] = useState('MED20');
  const [discountPercent, setDiscountPercent] = useState(20);
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('meddrina_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [posBills, setPosBills] = useState(() => {
    const saved = localStorage.getItem('meddrina_pos_bills');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('meddrina_medicines', JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    localStorage.setItem('meddrina_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('meddrina_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('meddrina_pos_bills', JSON.stringify(posBills));
  }, [posBills]);

  const addToCart = (medId) => {
    const med = medicines.find(m => m.id === medId);
    if (!med || med.stock_quantity <= 0) return false;

    setCart(prev => {
      const existing = prev[medId];
      const newQty = existing ? existing.quantity + 1 : 1;
      return {
        ...prev,
        [medId]: {
          ...med,
          quantity: newQty
        }
      };
    });
    return true;
  };

  const removeFromCart = (medId) => {
    setCart(prev => {
      const copy = { ...prev };
      delete copy[medId];
      return copy;
    });
  };

  const updateQuantity = (medId, delta) => {
    setCart(prev => {
      const item = prev[medId];
      if (!item) return prev;
      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        const copy = { ...prev };
        delete copy[medId];
        return copy;
      }
      return {
        ...prev,
        [medId]: {
          ...item,
          quantity: newQty
        }
      };
    });
  };

  const clearCart = () => {
    setCart({});
    setPrescriptionFile(null);
  };

  const applyCoupon = (code) => {
    if (code.toUpperCase() === 'MED20') {
      setCoupon('MED20');
      setDiscountPercent(20);
      return { success: true, message: 'MED20 applied! Flat 20% discount added.' };
    }
    return { success: false, message: 'Invalid coupon code.' };
  };

  // Live POS In-store Counter Billing (Reduces online stock immediately)
  const generatePosBill = ({ items, customerName, customerPhone, paymentMode }) => {
    const billId = `POS-${Date.now().toString().slice(-6)}`;
    const totalAmount = items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);

    // Deduct stock in real-time
    setMedicines(prevMeds => {
      return prevMeds.map(m => {
        const billItem = items.find(bi => bi.medicine_id === m.id);
        if (billItem) {
          return {
            ...m,
            stock_quantity: Math.max(0, m.stock_quantity - billItem.quantity)
          };
        }
        return m;
      });
    });

    const newBill = {
      bill_number: billId,
      created_at: new Date().toLocaleString(),
      customer_name: customerName || 'Walk-in Customer',
      customer_phone: customerPhone || 'N/A',
      payment_mode: paymentMode,
      items,
      total_amount: totalAmount
    };

    setPosBills(prev => [newBill, ...prev]);
    return newBill;
  };

  // Online Checkout Order Placement (Reduces stock, clears cart)
  const placeOrder = ({ deliveryAddress, customerName, customerPhone, paymentMode, userEmail }) => {
    const orderNumber = `MED-${Date.now().toString().slice(-8)}`;
    const items = Object.values(cart);
    const subtotal = items.reduce((sum, i) => sum + (i.default_mrp * i.quantity), 0);
    const discount = (subtotal * discountPercent) / 100;
    const deliveryFee = 15;
    const netTotal = subtotal - discount + deliveryFee;

    // Deduct stock in real-time
    setMedicines(prevMeds => {
      return prevMeds.map(m => {
        const cartItem = cart[m.id];
        if (cartItem) {
          return {
            ...m,
            stock_quantity: Math.max(0, m.stock_quantity - cartItem.quantity)
          };
        }
        return m;
      });
    });

    const newOrder = {
      order_number: orderNumber,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      items: items.map(i => ({
        id: i.id,
        name: i.name,
        dosage_form: i.dosage_form,
        quantity: i.quantity,
        price: i.default_mrp
      })),
      subtotal,
      discount,
      deliveryFee,
      netTotal,
      deliveryAddress,
      pincode,
      customerName,
      customerPhone,
      userEmail,
      paymentMode,
      status: 'Placed',
      estimatedDeliveryMins: 10
    };

    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const cartCount = Object.values(cart).reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      medicines,
      setMedicines,
      stores,
      cart,
      cartCount,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      coupon,
      discountPercent,
      applyCoupon,
      pincode,
      setPincode,
      prescriptionFile,
      setPrescriptionFile,
      orders,
      posBills,
      generatePosBill,
      placeOrder
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

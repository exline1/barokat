import React from 'react';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Utensils } from 'lucide-react';

const Cart = ({ cart, addToCart, removeFromCart, cartTotal, setScreen }) => {
  const isCartEmpty = cart.length === 0;

  const handleRemoveAll = (product, qty) => {
    for (let i = 0; i < qty; i++) {
      removeFromCart(product);
    }
  };

  return (
    <div style={{ padding: '16px' }}>
      <h2 style={{ fontSize: '22px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)' }}>
        <ShoppingCart size={24} /> Savatchangiz
      </h2>

      {isCartEmpty ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 16px', borderStyle: 'dashed' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', color: 'var(--color-text-muted)' }}>
            <ShoppingCart size={64} className="loader-spinner" style={{ animation: 'none' }} />
          </div>
          <h3 style={{ fontSize: '18px', color: 'var(--color-text-primary)', marginBottom: '8px' }}>Savat bo'sh</h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
            Siz hali hech qanday taom tanlamadingiz. Taomlarni ko'rish uchun menyuga o'ting.
          </p>
          <button className="btn btn-primary" onClick={() => setScreen('home')}>
            <Utensils size={16} /> Menyuga qaytish
          </button>
        </div>
      ) : (
        <div>
          {/* Cart items list */}
          <div style={{ marginBottom: '20px' }}>
            {cart.map(({ product, qty }) => (
              <div 
                key={product.id} 
                className="glass-card" 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '12px 16px',
                  marginBottom: '10px'
                }}
              >
                <div style={{ flex: 1, marginRight: '12px' }}>
                  <div style={{ fontWeight: '600', fontSize: '15px', color: 'var(--color-text-primary)' }}>{product.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                    {product.price.toLocaleString('uz-UZ')} so'm / dona
                  </div>
                  <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--color-primary)', marginTop: '2px' }}>
                    {(product.price * qty).toLocaleString('uz-UZ')} so'm
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className="qty-selector">
                    <button className="qty-btn" onClick={() => removeFromCart(product)}>
                      <Minus size={12} />
                    </button>
                    <span style={{ fontWeight: '700', fontSize: '14px', minWidth: '16px', textAlign: 'center', color: 'var(--color-text-primary)' }}>{qty}</span>
                    <button className="qty-btn" onClick={() => addToCart(product)}>
                      <Plus size={12} />
                    </button>
                  </div>

                  <button 
                    onClick={() => handleRemoveAll(product, qty)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-danger)',
                      cursor: 'pointer',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing summary */}
          <div className="glass-card" style={{ borderBottom: '4px solid var(--color-primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Taomlar summasi:</span>
              <span style={{ fontWeight: '600', color: 'var(--color-text-primary)' }}>{cartTotal.toLocaleString('uz-UZ')} so'm</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '14px' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Yetkazib berish (taksi):</span>
              <span style={{ fontStyle: 'italic', color: 'var(--color-accent)', fontWeight: '600' }}>Mijoz tomonidan to'lanadi</span>
            </div>
            
            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '700', fontSize: '16px', color: 'var(--color-text-primary)' }}>Jami summa:</span>
              <span style={{ fontWeight: '800', fontSize: '20px', color: 'var(--color-primary)' }}>
                {cartTotal.toLocaleString('uz-UZ')} so'm
              </span>
            </div>
          </div>

          {/* Checkout button */}
          <button 
            className="btn btn-primary" 
            style={{ marginTop: '8px' }}
            onClick={() => setScreen('checkout')}
          >
            Buyurtma berish <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Cart;

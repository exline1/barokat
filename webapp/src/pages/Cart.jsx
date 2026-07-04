import React from 'react';

const Cart = ({ cart, addToCart, removeFromCart, cartTotal, setScreen }) => {
  const isCartEmpty = cart.length === 0;

  return (
    <div style={{ padding: '16px' }}>
      <h2 style={{ fontSize: '22px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        🛒 Savatchangiz
      </h2>

      {isCartEmpty ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 16px', borderStyle: 'dashed' }}>
          <div style={{ fontSize: '48px', marginBottom: '14px' }}>🥣</div>
          <h3 style={{ fontSize: '18px', color: 'var(--text-main)', marginBottom: '8px' }}>Savat bo'sh</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
            Siz hali hech qanday taom tanlamadingiz. Taomlarni ko'rish uchun menyuga o'ting.
          </p>
          <button className="btn btn-primary" onClick={() => setScreen('home')}>
            Menyuga qaytish
          </button>
        </div>
      ) : (
        <div>
          {/* Cart items list */}
          <div style={{ marginBottom: '20px' }}>
            {cart.map(({ product, qty }) => (
              <div 
                key={product.id} 
                className="card" 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '12px 16px',
                  marginBottom: '10px'
                }}
              >
                <div>
                  <div style={{ fontWeight: '600', fontSize: '15px' }}>{product.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {product.price.toLocaleString()} so'm / dona
                  </div>
                  <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--color-primary)', marginTop: '2px' }}>
                    {(product.price * qty).toLocaleString()} so'm
                  </div>
                </div>

                <div className="qty-selector">
                  <button className="qty-btn" onClick={() => removeFromCart(product)}>−</button>
                  <span style={{ fontWeight: '700', fontSize: '14px', minWidth: '16px', textAlign: 'center' }}>{qty}</span>
                  <button className="qty-btn" onClick={() => addToCart(product)}>+</button>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing summary */}
          <div className="card" style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '4px solid var(--color-primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Taomlar summasi:</span>
              <span style={{ fontWeight: '600' }}>{cartTotal.toLocaleString()} so'm</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Yetkazib berish (taksi):</span>
              <span style={{ fontStyle: 'italic', color: 'var(--color-accent)', fontWeight: '600' }}>Mijoz tomonidan to'lanadi</span>
            </div>
            
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '700', fontSize: '16px' }}>Jami summa:</span>
              <span style={{ fontWeight: '800', fontSize: '20px', color: 'var(--color-primary)' }}>
                {cartTotal.toLocaleString()} so'm
              </span>
            </div>
          </div>

          {/* Checkout button */}
          <button 
            className="btn btn-primary" 
            style={{ marginTop: '8px' }}
            onClick={() => setScreen('checkout')}
          >
            Buyurtma berish ➔
          </button>
        </div>
      )}
    </div>
  );
};

export default Cart;

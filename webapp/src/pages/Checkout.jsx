import React, { useState } from 'react';
import axios from 'axios';

const Checkout = ({ cart, cartTotal, setScreen, setOrderId, clearCart, initData }) => {
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-detect geolocation
  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolokatsiya brauzeringizda qo'llab-quvvatlanmaydi.");
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setAddress(`Geolokatsiya: https://maps.google.com/?q=${latitude},${longitude} (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`);
      },
      (err) => {
        alert("Manzilni aniqlab bo'lmadi. Iltimos, manzilni o'zingiz kiriting.");
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone || !address) {
      setError("Iltimos, telefon raqami va manzilni to'ldiring.");
      return;
    }

    setLoading(true);
    setError('');

    // Format cart items for backend
    const items = cart.map(({ product, qty }) => ({
      product_id: product.id,
      name: product.name,
      qty,
      price: product.price
    }));

    try {
      const response = await axios.post('/api/orders', {
        items,
        phone,
        address,
        comment,
        payment_method: 'card_transfer'
      }, {
        headers: {
          'X-Telegram-Init-Data': initData
        }
      });

      // Clear the cart and save order ID
      setOrderId(response.data.id);
      clearCart();
      setScreen('payment');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Buyurtma berishda xatolik yuz berdi. Qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '22px' }}>✍ Buyurtmani rasmiylashtirish</h2>
        <button 
          onClick={() => setScreen('cart')} 
          style={{ 
            background: 'none', 
            border: 'none', 
            color: 'var(--color-primary)', 
            fontWeight: '600', 
            fontSize: '13px', 
            cursor: 'pointer' 
          }}
        >
          ↩ Savatga qaytish
        </button>
      </div>

      {error && (
        <div style={{ 
          backgroundColor: 'rgba(169, 50, 38, 0.1)', 
          color: 'var(--color-red)', 
          padding: '12px', 
          borderRadius: 'var(--radius-sm)', 
          fontSize: '13px', 
          fontWeight: '550',
          marginBottom: '16px',
          border: '1px solid rgba(169, 50, 38, 0.2)'
        }}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">📞 Telefon raqamingiz:</label>
          <input 
            type="tel" 
            placeholder="+998 90 123 45 67" 
            className="form-input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>📍 Yetkazib berish manzili:</span>
            <button 
              type="button" 
              onClick={detectLocation}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-primary)',
                fontWeight: '600',
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '2px'
              }}
            >
              📍 Geolokatsiya
            </button>
          </label>
          <textarea 
            rows="3" 
            placeholder="Shahar, tuman, ko'cha, uy, kvartira raqami..." 
            className="form-input"
            style={{ resize: 'vertical' }}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label className="form-label">📝 Buyurtmaga izoh (ixtiyoriy):</label>
          <textarea 
            rows="2" 
            placeholder="Masalan: Podyezd kodi 15, eshik oldida kuting..." 
            className="form-input"
            style={{ resize: 'vertical' }}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="card" style={{ padding: '12px 16px', marginBottom: '20px', borderLeft: '4px solid var(--color-gold)' }}>
          <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '4px' }}>💳 To'lov usuli:</div>
          <div style={{ fontSize: '13px', color: 'var(--text-main)', fontWeight: '500' }}>
            Karta orqali o'tkazma (Click/Payme to'lov cheki bilan)
          </div>
        </div>

        <button 
          type="submit" 
          className={`btn btn-primary ${loading ? 'btn-disabled' : ''}`}
          disabled={loading}
        >
          {loading ? "Buyurtma yuborilmoqda..." : "Buyurtma berish ➔"}
        </button>
      </form>
    </div>
  );
};

export default Checkout;

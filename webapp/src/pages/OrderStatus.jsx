import React, { useState, useEffect } from 'react';
import axios from 'axios';

const OrderStatus = ({ initData, setScreen, setOrderId }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchActiveOrders = async () => {
    try {
      const response = await axios.get('/api/orders/my-active', {
        headers: {
          'X-Telegram-Init-Data': initData
        }
      });
      setOrders(response.data);
    } catch (err) {
      console.error(err);
      setError("Buyurtmalarni yuklab bo'lmadi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveOrders();
    // Poll updates every 15 seconds
    const interval = setInterval(fetchActiveOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const getStepIndex = (status) => {
    switch (status) {
      case 'new': return 0;
      case 'accepted': return 1;
      case 'preparing': return 2;
      case 'delivering': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  const steps = [
    { label: "Kutilmoqda", icon: "⏳" },
    { label: "Qabul qilindi", icon: "✅" },
    { label: "Tayyorlanmoqda", icon: "👨🍳" },
    { label: "Yetkazilmoqda", icon: "🚗" },
    { label: "Yetkazildi", icon: "🍽" }
  ];

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '22px' }}>🚗 Buyurtma holati</h2>
        <button 
          onClick={fetchActiveOrders} 
          style={{ 
            backgroundColor: 'transparent',
            border: '1px solid var(--border-color)',
            color: 'var(--color-primary)',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '12px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          🔄 Yangilash
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
          Buyurtmalar yuklanmoqda...
        </div>
      ) : error ? (
        <div style={{ color: 'var(--color-red)', padding: '16px', textAlign: 'center' }}>
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 16px' }}>
          <div style={{ fontSize: '48px', marginBottom: '14px' }}>🥣</div>
          <h3 style={{ fontSize: '18px', color: 'var(--text-main)', marginBottom: '8px' }}>Faol buyurtmalar yo'q</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
            Hozirda sizda faol yoki tayyorlanayotgan buyurtmalar mavjud emas.
          </p>
          <button className="btn btn-primary" onClick={() => setScreen('home')}>
            Taom buyurtma qilish
          </button>
        </div>
      ) : (
        orders.map((order) => {
          const currentStep = getStepIndex(order.status);
          return (
            <div key={order.id} className="card" style={{ padding: '16px', borderLeft: '4px solid var(--color-primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '12px' }}>
                <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>BUYURTMA #{order.id}</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Items Summary */}
              <div style={{ fontSize: '13px', marginBottom: '12px' }}>
                <div style={{ fontWeight: '600', marginBottom: '4px' }}>Taomlar ro'yxati:</div>
                {order.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', color: '#555' }}>
                    <span>{item.name} x {item.qty}</span>
                    <span>{(item.price * item.qty).toLocaleString()} so'm</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', marginTop: '6px', borderTop: '1px dashed var(--border-color)', paddingTop: '6px' }}>
                  <span>Jami summa:</span>
                  <span style={{ color: 'var(--color-primary)' }}>{order.total_price.toLocaleString()} so'm</span>
                </div>
              </div>

              {/* Status details */}
              <div style={{ fontSize: '13px', marginBottom: '14px', backgroundColor: 'var(--bg-primary)', padding: '10px', borderRadius: '8px' }}>
                <div>💳 <strong>To'lov holati:</strong> {
                  order.payment_status === 'pending' ? "⏳ To'lov kutilmoqda" :
                  order.payment_status === 'waiting_confirmation' ? "⏳ Tasdiqlash kutilmoqda" :
                  order.payment_status === 'paid' ? "✅ To'landi" : "❌ To'lov xatosi / Bekor qilingan"
                }</div>
                <div style={{ marginTop: '4px' }}>📍 <strong>Manzil:</strong> {order.address}</div>
              </div>

              {/* Visual Stepper */}
              {order.status === 'cancelled' ? (
                <div style={{ backgroundColor: 'rgba(169, 50, 38, 0.08)', color: 'var(--color-red)', padding: '12px', borderRadius: '8px', textAlign: 'center', fontWeight: '600', fontSize: '14px' }}>
                  ❌ Buyurtma bekor qilingan
                </div>
              ) : (
                <div className="stepper">
                  {steps.map((step, idx) => {
                    const isActive = idx === currentStep;
                    const isCompleted = idx < currentStep;
                    return (
                      <div key={idx} className={`step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                        <div className="step-circle">
                          {isCompleted ? "✓" : step.icon}
                        </div>
                        <div className="step-label">{step.label}</div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pay now button if pending receipt */}
              {order.payment_status === 'pending' && (
                <button 
                  className="btn btn-accent" 
                  style={{ marginTop: '16px', padding: '8px 16px', fontSize: '13px' }}
                  onClick={() => {
                    setOrderId(order.id);
                    setScreen('payment');
                  }}
                >
                  📸 To'lov chekini yuklash
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default OrderStatus;

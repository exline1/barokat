import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  CheckCircle, 
  ChefHat, 
  Truck, 
  AlertTriangle,
  RefreshCw, 
  MapPin, 
  CreditCard,
  Camera,
  Utensils
} from 'lucide-react';
import apiClient from '../api/client';

const OrderStatus = ({ initData, setScreen, setOrderId }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchActiveOrders = async () => {
    try {
      setRefreshing(true);
      const response = await apiClient.get('/api/orders/my-active', {
        headers: {
          'X-Telegram-Init-Data': initData
        }
      });
      setOrders(response.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError("Buyurtmalarni yuklab bo'lmadi.");
    } finally {
      setLoading(false);
      setRefreshing(false);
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
    { label: "Kutilmoqda", icon: <Clock size={16} /> },
    { label: "Qabul qilindi", icon: <CheckCircle size={16} /> },
    { label: "Tayyorlanmoqda", icon: <ChefHat size={16} /> },
    { label: "Yetkazilmoqda", icon: <Truck size={16} /> },
    { label: "Yetkazildi", icon: <CheckCircle size={16} style={{ color: 'var(--color-primary-light)' }} /> }
  ];

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '22px', color: 'var(--color-primary)' }}>🚗 Buyurtma holati</h2>
        <button 
          onClick={fetchActiveOrders} 
          disabled={refreshing}
          style={{ 
            backgroundColor: 'transparent',
            border: '1px solid var(--glass-border)',
            color: 'var(--color-primary)',
            padding: '6px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            cursor: 'pointer',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <RefreshCw size={12} className={refreshing ? 'loader-spinner' : ''} />
          Yangilash
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '40vh', flexDirection: 'column' }}>
          <LoaderSpinner />
          <p style={{ marginTop: '12px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
            Buyurtmalar yuklanmoqda...
          </p>
        </div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)', padding: '16px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={32} />
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', color: 'var(--color-text-muted)' }}>
            <Utensils size={48} />
          </div>
          <h3 style={{ fontSize: '18px', color: 'var(--color-text-primary)', marginBottom: '8px' }}>Faol buyurtmalar yo'q</h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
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
            <div key={order.id} className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--color-primary)', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px', marginBottom: '12px' }}>
                <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>BUYURTMA #{order.id}</span>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Items Summary */}
              <div style={{ fontSize: '13px', marginBottom: '12px', color: 'var(--color-text-primary)' }}>
                <div style={{ fontWeight: '600', marginBottom: '6px' }}>Taomlar ro'yxati:</div>
                {order.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', color: 'var(--color-text-secondary)' }}>
                    <span>{item.name} x {item.qty}</span>
                    <span>{(item.price * item.qty).toLocaleString('uz-UZ')} so'm</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', marginTop: '6px', borderTop: '1px dashed var(--glass-border)', paddingTop: '6px', color: 'var(--color-text-primary)' }}>
                  <span>Jami summa:</span>
                  <span style={{ color: 'var(--color-primary)' }}>{order.total_price.toLocaleString('uz-UZ')} so'm</span>
                </div>
              </div>

              {/* Status details */}
              <div style={{ fontSize: '13px', marginBottom: '14px', backgroundColor: 'var(--color-bg-secondary)', padding: '10px', borderRadius: '8px', color: 'var(--color-text-primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CreditCard size={14} className="text-gold" /> 
                  <span>
                    <strong>To'lov holati:</strong> {
                      order.payment_status === 'pending' ? "To'lov kutilmoqda" :
                      order.payment_status === 'waiting_confirmation' ? "Tasdiqlash kutilmoqda" :
                      order.payment_status === 'paid' ? "To'landi" : "To'lov xatosi / Bekor qilingan"
                    }
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginTop: '6px' }}>
                  <MapPin size={14} style={{ color: 'var(--color-primary-light)', marginTop: '2px' }} /> 
                  <span><strong>Manzil:</strong> {order.address}</span>
                </div>
              </div>

              {/* Visual Stepper */}
              {order.status === 'cancelled' ? (
                <div style={{ 
                  backgroundColor: 'rgba(192, 57, 43, 0.08)', 
                  color: 'var(--color-danger)', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  textAlign: 'center', 
                  fontWeight: '600', 
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}>
                  <AlertTriangle size={16} /> Buyurtma bekor qilingan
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
                  style={{ marginTop: '16px', padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                  onClick={() => {
                    setOrderId(order.id);
                    setScreen('payment');
                  }}
                >
                  <Camera size={14} /> To'lov chekini yuklash
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

const LoaderSpinner = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <svg className="loader-spinner" width="40" height="40" viewBox="0 0 50 50">
      <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="31.4 31.4" />
    </svg>
  </div>
);

export default OrderStatus;

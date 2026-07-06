import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  ChefHat, 
  Truck, 
  User, 
  Phone, 
  MapPin, 
  MessageSquare, 
  CreditCard,
  Camera,
  RefreshCw,
  Ban,
  Eye,
  EyeOff,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import apiClient from '../api/client';
import { useTelegramUser } from '../hooks/useTelegramUser';

const AdminPanel = ({ initData }) => {
  const { isAdmin } = useTelegramUser();
  const [activeTab, setActiveTab] = useState('new'); // new, active, history, users, menu
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = { 'X-Telegram-Init-Data': initData };
      
      if (activeTab === 'users') {
        const res = await apiClient.get('/api/admin/users', { headers });
        setUsers(res.data);
      } else if (activeTab === 'menu') {
        const res = await apiClient.get('/api/menu/products', { headers });
        setProducts(res.data);
      } else {
        const res = await apiClient.get('/api/admin/orders', { headers });
        
        if (activeTab === 'new') {
          setOrders(res.data.filter(o => o.status === 'new'));
        } else if (activeTab === 'active') {
          setOrders(res.data.filter(o => ['accepted', 'preparing', 'delivering'].includes(o.status)));
        } else if (activeTab === 'history') {
          setOrders(res.data.filter(o => ['delivered', 'cancelled'].includes(o.status)));
        }
      }
    } catch (err) {
      console.error(err);
      setError("Ma'lumotlarni yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [activeTab, isAdmin]);

  if (!isAdmin) {
    return (
      <div style={{ padding: '40px 16px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <ShieldAlert size={64} style={{ color: 'var(--color-danger)' }} />
        <h2 style={{ fontSize: '22px', color: 'var(--color-danger)' }}>Ruxsat yo'q!</h2>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', maxWidth: '85%' }}>
          Ushbu sahifaga kirish faqat Barokat Restorani administratorlari uchun ruxsat etilgan.
        </p>
      </div>
    );
  }

  const handleUpdateStatus = async (orderId, newStatus, newPaymentStatus = null) => {
    try {
      await apiClient.post(`/api/admin/orders/${orderId}/status`, {
        status: newStatus,
        payment_status: newPaymentStatus
      }, {
        headers: { 'X-Telegram-Init-Data': initData }
      });
      alert(`Buyurtma holati o'zgartirildi: ${newStatus}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Holatni yangilab bo'lmadi.");
    }
  };

  const handleToggleBlock = async (userId, isBlocked) => {
    try {
      await apiClient.post(`/api/admin/users/${userId}/block?is_blocked=${isBlocked}`, {}, {
        headers: { 'X-Telegram-Init-Data': initData }
      });
      alert(isBlocked ? "Foydalanuvchi bloklandi." : "Foydalanuvchi blokdan chiqarildi.");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Foydalanuvchi holatini o'zgartirib bo'lmadi.");
    }
  };

  const handleToggleProduct = async (product) => {
    try {
      const updatedProduct = { ...product, is_available: !product.is_available };
      await apiClient.patch(`/api/menu/products/${product.id}`, updatedProduct, {
        headers: { 'X-Telegram-Init-Data': initData }
      });
      alert("Mahsulot holati yangilandi.");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Mahsulot holatini yangilab bo'lmadi.");
    }
  };

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <h2 style={{ fontSize: '22px', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={24} /> Admin Panel
        </h2>
        <button 
          onClick={fetchData} 
          disabled={loading}
          style={{ 
            background: 'none', 
            border: 'none', 
            color: 'var(--color-primary)', 
            cursor: 'pointer',
            padding: '6px',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <RefreshCw size={18} className={loading ? 'loader-spinner' : ''} />
        </button>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button className={`admin-tab ${activeTab === 'new' ? 'active' : ''}`} onClick={() => setActiveTab('new')}>
          Yangi
        </button>
        <button className={`admin-tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>
          Faol
        </button>
        <button className={`admin-tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
          Tarix
        </button>
        <button className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
          Mijozlar
        </button>
        <button className={`admin-tab ${activeTab === 'menu' ? 'active' : ''}`} onClick={() => setActiveTab('menu')}>
          Menyu
        </button>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(192, 57, 43, 0.1)', color: 'var(--color-danger)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '30vh', flexDirection: 'column' }}>
          <Loader2 size={36} className="loader-spinner" />
          <p style={{ marginTop: '10px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>Yuklanmoqda...</p>
        </div>
      ) : (
        <div>
          {/* ORDERS TABS (new, active, history) */}
          {['new', 'active', 'history'].includes(activeTab) && (
            orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-secondary)' }}>
                Buyurtmalar mavjud emas.
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="glass-card" style={{ borderLeft: '4px solid var(--color-primary)', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px', marginBottom: '10px' }}>
                    <strong style={{ color: 'var(--color-text-primary)' }}>BUYURTMA #{order.id}</strong>
                    <span style={{ fontSize: '11px', backgroundColor: 'var(--color-bg-secondary)', padding: '2px 8px', borderRadius: '10px', fontWeight: '600', color: 'var(--color-primary)' }}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', marginBottom: '10px', display: 'flex', flexDirection: 'column', gap: '4px', color: 'var(--color-text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={14} style={{ color: 'var(--color-primary-light)' }} /> <strong>Mijoz ID:</strong> {order.user_id}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Phone size={14} className="text-gold" /> <strong>Telefon:</strong> {order.phone}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                      <MapPin size={14} style={{ color: 'var(--color-primary-light)', marginTop: '2px' }} /> <span><strong>Manzil:</strong> {order.address}</span>
                    </div>
                    {order.comment && (
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                        <MessageSquare size={14} style={{ color: 'var(--color-primary-light)', marginTop: '2px' }} /> <span><strong>Izoh:</strong> {order.comment}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CreditCard size={14} className="text-gold" /> <strong>Jami:</strong> {order.total_price.toLocaleString('uz-UZ')} so'm ({order.payment_method})
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CreditCard size={14} className="text-gold" /> <strong>To'lov holati:</strong> {order.payment_status}
                    </div>
                  </div>

                  {/* Order items */}
                  <div style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', marginBottom: '12px', color: 'var(--color-text-primary)' }}>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
                        <span>{item.name} x {item.qty}</span>
                        <span>{(item.price * item.qty).toLocaleString('uz-UZ')} so'm</span>
                      </div>
                    ))}
                  </div>

                  {/* Receipt Photo */}
                  {order.payment_confirmation_photo && (
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-text-primary)' }}>
                        <Camera size={14} className="text-gold" /> To'lov cheki:
                      </div>
                      <img 
                        src={order.payment_confirmation_photo.startsWith('/static') ? `${API_BASE}${order.payment_confirmation_photo}` : order.payment_confirmation_photo} 
                        alt="Chek rasmi" 
                        style={{ maxWidth: '100%', maxHeight: '180px', borderRadius: '8px', border: '1px solid var(--glass-border)', cursor: 'pointer' }}
                        onClick={() => window.open(order.payment_confirmation_photo.startsWith('/static') ? `${API_BASE}${order.payment_confirmation_photo}` : `https://api.telegram.org/file/bot${initData}/${order.payment_confirmation_photo}`)}
                      />
                    </div>
                  )}

                  {/* Actions buttons */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {order.status === 'new' && (
                      <>
                        <button 
                          className="btn btn-primary" 
                          style={{ flex: 1, padding: '8px 12px', fontSize: '12px', borderRadius: '12px' }}
                          onClick={() => handleUpdateStatus(order.id, 'accepted', 'paid')}
                        >
                          <CheckCircle size={14} /> Qabul
                        </button>
                        <button 
                          className="btn btn-outline" 
                          style={{ flex: 1, padding: '8px 12px', fontSize: '12px', borderColor: 'var(--color-danger)', color: 'var(--color-danger)', borderRadius: '12px' }}
                          onClick={() => handleUpdateStatus(order.id, 'cancelled', 'failed')}
                        >
                          <XCircle size={14} /> Bekor qilish
                        </button>
                      </>
                    )}

                    {order.status === 'accepted' && (
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '12px' }}
                        onClick={() => handleUpdateStatus(order.id, 'preparing')}
                      >
                        <ChefHat size={14} /> Tayyorlanmoqda
                      </button>
                    )}

                    {order.status === 'preparing' && (
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '12px' }}
                        onClick={() => handleUpdateStatus(order.id, 'delivering')}
                      >
                        <Truck size={14} /> Yetkazilmoqda
                      </button>
                    )}

                    {order.status === 'delivering' && (
                      <button 
                        className="btn btn-success" 
                        style={{ backgroundColor: 'var(--color-primary-light)', color: '#fff', padding: '8px 16px', fontSize: '12px', border: 'none', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                        onClick={() => handleUpdateStatus(order.id, 'delivered')}
                      >
                        <CheckCircle size={14} /> Yetkazildi
                      </button>
                    )}

                    {['accepted', 'preparing', 'delivering'].includes(order.status) && (
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '8px 16px', fontSize: '12px', borderColor: 'var(--color-danger)', color: 'var(--color-danger)', width: 'auto', borderRadius: '12px' }}
                        onClick={() => handleUpdateStatus(order.id, 'cancelled', 'failed')}
                      >
                        Bekor qilish
                      </button>
                    )}
                  </div>
                </div>
              ))
            )
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            users.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-secondary)' }}>
                Foydalanuvchilar yo'q.
              </div>
            ) : (
              users.map((u) => (
                <div key={u.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div>
                    <div style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>{u.full_name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                      ID: {u.id} {u.username && `| @${u.username}`}
                    </div>
                    <div style={{ fontSize: '12px', color: u.is_blocked ? 'var(--color-danger)' : 'var(--color-primary-light)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <Ban size={12} /> {u.is_blocked ? 'Bloklangan' : 'Faol'}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      Soxta cheklar (Fraud): <strong style={{ color: u.fraud_count > 0 ? 'var(--color-danger)' : 'inherit' }}>{u.fraud_count}</strong>
                    </div>
                  </div>

                  <button 
                    className="btn btn-outline"
                    style={{ 
                      width: 'auto', 
                      padding: '6px 12px', 
                      fontSize: '11px', 
                      borderColor: u.is_blocked ? 'var(--color-primary-light)' : 'var(--color-danger)',
                      color: u.is_blocked ? 'var(--color-primary-light)' : 'var(--color-danger)',
                      borderRadius: '8px'
                    }}
                    onClick={() => handleToggleBlock(u.id, !u.is_blocked)}
                  >
                    {u.is_blocked ? 'Blokdan ochish' : 'Bloklash'}
                  </button>
                </div>
              ))
            )
          )}

          {/* MENU MANAGEMENT TAB */}
          {activeTab === 'menu' && (
            products.map((prod) => (
              <div key={prod.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', marginBottom: '10px' }}>
                <div>
                  <div style={{ fontWeight: '600', color: 'var(--color-text-primary)' }}>{prod.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{prod.price.toLocaleString('uz-UZ')} so'm</div>
                  <div style={{ fontSize: '12px', color: prod.is_available ? 'var(--color-primary-light)' : 'var(--color-text-muted)', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    {prod.is_available ? <Eye size={12} /> : <EyeOff size={12} />}
                    {prod.is_available ? 'Sotuvda bor' : 'Tugagan'}
                  </div>
                </div>

                <button 
                  className="btn btn-outline" 
                  style={{ width: 'auto', padding: '6px 12px', fontSize: '11px', borderRadius: '8px' }}
                  onClick={() => handleToggleProduct(prod)}
                >
                  {prod.is_available ? "Sotuvdan olish" : "Sotuvga qo'shish"}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;

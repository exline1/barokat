import React, { useState } from 'react';
import { 
  CreditCard, 
  Copy, 
  Check,
  Camera, 
  AlertTriangle, 
  CheckCircle,
  Loader2
} from 'lucide-react';
import apiClient from '../api/client';

const Payment = ({ orderId, setScreen, initData }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  const card_number = "8600 1234 5678 9012";
  const card_holder = "BAROKAT RESTORAN (T. ALIYEV)";

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleCopyCard = () => {
    navigator.clipboard.writeText(card_number.replace(/\s+/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Iltimos, to'lov cheki rasmini yuklang.");
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      await apiClient.post(`/api/orders/${orderId}/upload-receipt`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-Telegram-Init-Data': initData
        }
      });
      setSuccess(true);
      setTimeout(() => {
        setScreen('status');
      }, 2000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Rasm yuklashda xatolik. Iltimos, fayl formatini va hajmini tekshiring.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '16px' }}>
      <h2 style={{ fontSize: '22px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)' }}>
        <CreditCard size={24} /> To'lov sahifasi
      </h2>

      {/* Warning Box */}
      <div 
        style={{ 
          backgroundColor: 'rgba(192, 57, 43, 0.08)', 
          borderLeft: '4px solid var(--color-danger)', 
          padding: '12px', 
          fontSize: '13px', 
          borderRadius: 'var(--radius-sm)',
          marginBottom: '16px',
          color: 'var(--color-text-primary)',
          display: 'flex',
          gap: '8px',
          alignItems: 'flex-start'
        }}
      >
        <AlertTriangle size={18} style={{ color: 'var(--color-danger)', flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>DIQQAT:</strong> To'lov amalga oshirilib, chek rasmi <strong>30 daqiqa</strong> ichida yuklanishi shart. Aks holda buyurtma avtomatik ravishda bekor qilinadi.
        </div>
      </div>

      {success && (
        <div style={{ 
          backgroundColor: 'rgba(39, 174, 96, 0.1)', 
          color: 'var(--color-primary-light)', 
          padding: '14px', 
          borderRadius: 'var(--radius-sm)', 
          fontSize: '14px', 
          fontWeight: '600',
          marginBottom: '16px',
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}>
          <CheckCircle size={18} /> To'lov cheki yuborildi! Adminga xabar berildi.
        </div>
      )}

      {error && (
        <div style={{ 
          backgroundColor: 'rgba(192, 57, 43, 0.1)', 
          color: 'var(--color-danger)', 
          padding: '12px', 
          borderRadius: 'var(--radius-sm)', 
          fontSize: '13px', 
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {/* Payment details */}
      <div className="glass-card" style={{ border: '1px solid var(--color-accent)', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '12px', color: 'var(--color-primary)' }}>
          Karta ma'lumotlari:
        </h3>
        
        <div style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '12px' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>KARTA RAQAMI</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'monospace', letterSpacing: '1px', color: 'var(--color-text-primary)' }}>
              {card_number}
            </span>
            <button 
              onClick={handleCopyCard}
              style={{
                backgroundColor: copied ? 'var(--color-primary-light)' : 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '11px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'var(--transition)'
              }}
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? "Nusxalandi" : "Nusxalash"}
            </button>
          </div>
        </div>

        <div style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-primary)' }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>Karta egasi:</span>
          <span style={{ fontWeight: '600' }}>{card_holder}</span>
        </div>
      </div>

      {/* Other Payment Methods (Disabled for now) */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
          Boshqa to'lov usullari (Tez orada ulanadi):
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          {['Click', 'Payme', 'Uzum'].map((gate) => (
            <button 
              key={gate}
              type="button"
              disabled
              style={{
                padding: '10px',
                borderRadius: '12px',
                border: '1px solid var(--glass-border)',
                backgroundColor: 'var(--color-bg-secondary)',
                color: 'var(--color-text-muted)',
                fontSize: '12px',
                fontWeight: '600',
                opacity: 0.5,
                cursor: 'not-allowed',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <span>{gate}</span>
              <span style={{ fontSize: '9px', fontWeight: 'normal' }}>Tez orada</span>
            </button>
          ))}
        </div>
      </div>

      {/* Receipt Uploader */}
      <form onSubmit={handleUpload}>
        <div className="form-group">
          <label className="form-label">
            <Camera size={16} className="text-gold" /> To'lov cheki (skrinshot yoki rasm):
          </label>
          <div className="receipt-upload" onClick={() => document.getElementById('receipt-file').click()}>
            {preview ? (
              <img 
                src={preview} 
                alt="Chek rasmi" 
                style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: 'var(--radius-sm)' }} 
              />
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--color-primary)', marginBottom: '8px' }}>
                  <Camera size={36} />
                </div>
                <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--color-text-primary)' }}>Chek rasmini tanlang</div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                  PNG, JPG, JPEG (Maks. 5MB)
                </div>
              </div>
            )}
            <input 
              id="receipt-file"
              type="file" 
              accept="image/*" 
              onChange={handleFileChange}
              style={{ display: 'none' }}
              disabled={loading || success}
            />
          </div>
        </div>

        <button 
          type="submit" 
          className={`btn btn-primary ${loading || !file || success ? 'btn-disabled' : ''}`}
          disabled={loading || !file || success}
        >
          {loading ? (
            <>
              <Loader2 size={16} className="loader-spinner" /> Fayl yuklanmoqda...
            </>
          ) : (
            "To'lovni tasdiqlash uchun yuborish ➔"
          )}
        </button>

        <button 
          type="button" 
          onClick={() => setScreen('status')}
          className="btn btn-outline"
          style={{ marginTop: '10px', border: 'none' }}
          disabled={loading || success}
        >
          Keyinroq tasdiqlash (Status sahifasiga o'tish)
        </button>
      </form>
    </div>
  );
};

export default Payment;

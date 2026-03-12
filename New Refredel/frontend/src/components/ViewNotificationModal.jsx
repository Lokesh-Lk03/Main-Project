import { X, Bell, Calendar } from 'lucide-react';

const ViewNotificationModal = ({ isOpen, onClose, notification }) => {
    if (!isOpen || !notification) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
            <div style={{
                background: 'var(--surface)', width: '100%', maxWidth: '500px',
                borderRadius: 'var(--radius-lg)', padding: '28px', margin: '20px',
                boxShadow: 'var(--shadow-2xl)', position: 'relative', border: '1px solid var(--border)',
                animation: 'slide-up 0.3s ease-out'
            }}>
                {/* Close Button */}
                <button onClick={onClose} style={{
                    position: 'absolute', top: '20px', right: '20px', background: 'transparent',
                    border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '4px', borderRadius: '50%', transition: 'background 0.2s ease'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                    <X size={20} />
                </button>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                    <div style={{
                        width: '48px', height: '48px', borderRadius: '12px',
                        background: 'var(--primary-light)', color: 'var(--primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                        <Bell size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0', lineHeight: 1.2 }}>
                            {notification.title}
                        </h2>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            <Calendar size={14} />
                            <span>{new Date(notification.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div style={{
                    background: 'var(--surface-2)', padding: '20px', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)', marginBottom: '24px'
                }}>
                    <p style={{
                        margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem',
                        lineHeight: 1.6, whiteSpace: 'pre-wrap'
                    }}>
                        {notification.message}
                    </p>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={onClose} style={{
                        padding: '10px 20px', borderRadius: 'var(--radius-md)', fontWeight: '600',
                        background: 'var(--primary)', color: 'white', border: 'none',
                        cursor: 'pointer', fontSize: '0.9rem', transition: 'opacity 0.2s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.opacity = '0.9'}
                    onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ViewNotificationModal;

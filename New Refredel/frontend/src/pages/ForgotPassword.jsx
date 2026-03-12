import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import takshashilaLogo from '../assets/takshashila_icon.png';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSuccess(true);
        }, 1500);
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, var(--bg) 0%, #e2e8f0 100%)',
            padding: '20px'
        }}>
            <div style={{
                background: 'var(--surface)',
                width: '100%',
                maxWidth: '440px',
                borderRadius: 'var(--radius-xl)',
                boxShadow: 'var(--shadow-lg)',
                padding: '40px 48px',
                animation: 'slideUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) both'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '64px', height: '64px', margin: '0 auto 20px',
                        background: 'var(--primary-glow)', borderRadius: '16px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <img src={takshashilaLogo} alt="Logo" style={{ width: '40px', objectFit: 'contain' }} />
                    </div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '8px' }}>
                        Reset Password
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                        Enter your email address and we'll send you a link to reset your password.
                    </p>
                </div>

                {!isSuccess ? (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group" style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your university email"
                                    style={{
                                        width: '100%', padding: '12px 16px 12px 42px',
                                        borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
                                        background: 'var(--bg)', color: 'var(--text-primary)',
                                        fontSize: '0.95rem', outline: 'none', transition: 'all 0.3s ease'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            style={{
                                width: '100%', padding: '14px',
                                borderRadius: 'var(--radius-md)', border: 'none',
                                background: 'var(--primary)', color: 'white',
                                fontSize: '1rem', fontWeight: '600', cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                transition: 'all 0.3s ease', display: 'flex', justifyContent: 'center', alignItems: 'center',
                                gap: '8px', marginBottom: '20px',
                                opacity: isSubmitting ? 0.7 : 1
                            }}
                        >
                            {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
                        </button>
                    </form>
                ) : (
                    <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease' }}>
                        <div style={{
                            width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)',
                            color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 20px', animation: 'cardEnter 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                        }}>
                            <CheckCircle2 size={32} />
                        </div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px' }}>Check your email</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                            We've sent a password reset link to <strong>{email}</strong>.
                        </p>
                    </div>
                )}

                <div style={{ textAlign: 'center' }}>
                    <Link to="/" style={{
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        color: 'var(--text-secondary)', textDecoration: 'none',
                        fontSize: '0.9rem', fontWeight: '500', transition: 'color 0.2s ease'
                    }}
                        onMouseOver={(e) => e.target.style.color = 'var(--primary)'}
                        onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}
                    >
                        <ArrowLeft size={16} /> Back to Login
                    </Link>
                </div>
            </div>

            <style jsx>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default ForgotPassword;

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, ArrowRight, Mail, Hash } from 'lucide-react';
import takshashilaLogo from '../assets/takshashila_icon.png';

const StudentSignup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        id: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        
        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match.');
        }
        
        if (!formData.password) {
            return setError('Password cannot be empty.');
        }

        setLoading(true);

        try {
            const res = await fetch('http://localhost:5001/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: formData.id.trim(),
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password
                })
            });
            const data = await res.json();

            if (data.success) {
                setSuccess('Account created successfully! Redirecting...');
                setTimeout(() => {
                    navigate('/login', { state: { message: 'Account created successfully. Please log in.' } });
                }, 2000);
            } else {
                setError(data.message || 'Registration failed.');
            }
        } catch {
            setError('Server error. Please ensure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg"></div>
            <div className="login-card" style={{ maxWidth: '450px', padding: '30px' }}>
                <div className="login-logo">
                    <img src={takshashilaLogo} alt="Takshashila University" style={{ width: '64px', height: '64px', objectFit: 'contain', marginBottom: '16px' }} />
                    <h2 style={{ fontSize: '1.4rem', color: 'var(--primary-dark)' }}>Takshashila University</h2>
                    <p style={{ fontSize: '0.9rem' }}>Student Portal Sign Up</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success" style={{ backgroundColor: '#d1fae5', color: '#065f46', padding: '10px', borderRadius: '4px', marginBottom: '16px', fontSize: '0.9rem' }}>{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '12px' }}>
                        <label htmlFor="name">Full Name</label>
                        <div className="login-input-icon">
                            <i><User size={18} /></i>
                            <input
                                type="text"
                                id="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter your full name"
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '12px' }}>
                        <label htmlFor="email">Email</label>
                        <div className="login-input-icon">
                            <i><Mail size={18} /></i>
                            <input
                                type="email"
                                id="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="Enter your email"
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '12px' }}>
                        <label htmlFor="id">Registration Number</label>
                        <div className="login-input-icon">
                            <i><Hash size={18} /></i>
                            <input
                                type="text"
                                id="id"
                                value={formData.id}
                                onChange={handleChange}
                                required
                                placeholder="Enter registration number"
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '12px' }}>
                        <label htmlFor="password">Password</label>
                        <div className="login-input-icon">
                            <i><Lock size={18} /></i>
                            <input
                                type="password"
                                id="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="Create a password"
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <div className="login-input-icon">
                            <i><Lock size={18} /></i>
                            <input
                                type="password"
                                id="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                placeholder="Confirm your password"
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" disabled={loading || success}>
                        {loading ? 'Creating Account...' : 'Create Account'} <ArrowRight size={18} />
                    </button>

                    <div style={{ textAlign: 'center', marginTop: '16px' }}>
                        <Link to="/login" style={{
                            color: 'var(--primary, #3b82f6)',
                            fontSize: '0.9rem',
                            fontWeight: '500',
                            textDecoration: 'none',
                        }}>
                            Back to Login
                        </Link>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default StudentSignup;

import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Lock, ArrowRight } from 'lucide-react';
import takshashilaLogo from '../assets/takshashila_icon.png';

const AdminLogin = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('http://localhost:5001/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: id.trim(), password })
            });
            const data = await res.json();

            if (data.success && ['admin', 'Academic Admin', 'Infrastructure Admin', 'Hostel Admin', 'Transport Admin', 'Discipline Admin'].includes(data.user.role)) {
                login(data.user, data.token);

                // Role-based redirection
                switch (data.user.role) {
                    case 'admin':
                        navigate('/admin/dashboard');
                        break;
                    case 'Academic Admin':
                        navigate('/academic-dashboard');
                        break;
                    case 'Infrastructure Admin':
                        navigate('/infrastructure-dashboard');
                        break;
                    case 'Hostel Admin':
                        navigate('/hostel-dashboard');
                        break;
                    case 'Transport Admin':
                        navigate('/transport-dashboard');
                        break;
                    case 'Discipline Admin':
                        navigate('/discipline-dashboard');
                        break;
                    default:
                        navigate('/admin/dashboard');
                }
            } else {
                setError(data.message || 'Invalid Admin credentials.');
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
            <div className="login-card admin-login-card">
                <div className="login-logo">
                    <img src={takshashilaLogo} alt="Takshashila University" style={{ width: '64px', height: '64px', objectFit: 'contain', marginBottom: '16px' }} />
                    <h2 style={{ fontSize: '1.4rem', color: 'var(--primary-dark)' }}>Takshashila University</h2>
                    <p style={{ fontSize: '0.9rem' }}>Admin Gateway</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="id">Admin ID</label>
                        <div className="login-input-icon">
                            <i><Shield size={18} /></i>
                            <input
                                type="text"
                                id="id"
                                value={id}
                                onChange={(e) => setId(e.target.value)}
                                required
                                placeholder="Admin ID"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="login-input-icon">
                            <i><Lock size={18} /></i>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="Enter password"
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-warning btn-full" disabled={loading} style={{ marginTop: '10px' }}>
                        {loading ? 'Logging in...' : 'Login Securely'} <ArrowRight size={18} />
                    </button>

                    <div style={{ textAlign: 'center', marginTop: '16px' }}>
                        <Link to="/forgot-password" style={{
                            color: 'var(--primary, #3b82f6)',
                            fontSize: '0.85rem',
                            fontWeight: '500',
                            textDecoration: 'none',
                        }}>
                            Forgot Password?
                        </Link>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AdminLogin;

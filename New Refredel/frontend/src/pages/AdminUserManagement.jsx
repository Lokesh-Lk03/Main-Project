import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { Users, GraduationCap, Plus } from 'lucide-react';

const AdminUserManagement = () => {
    const { token } = useContext(AuthContext);
    const [staffLoading, setStaffLoading] = useState(false);
    const [staffError, setStaffError] = useState('');
    const [staffSuccess, setStaffSuccess] = useState('');

    const [staffForm, setStaffForm] = useState({
        fullName: '',
        email: '',
        username: '',
        password: '',
        role: '',
        contactNumber: ''
    });

    const handleStaffChange = (e) => setStaffForm({ ...staffForm, [e.target.name]: e.target.value });

    const handleStaffSubmit = async (e) => {
        e.preventDefault();
        setStaffLoading(true);
        setStaffError('');
        setStaffSuccess('');

        try {
            const res = await fetch('http://localhost:5001/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token || localStorage.getItem('erp_token')}`
                },
                body: JSON.stringify({
                    id: staffForm.username,
                    name: staffForm.fullName,
                    email: staffForm.email,
                    password: staffForm.password,
                    role: staffForm.role,
                    contact: staffForm.contactNumber
                })
            });

            const data = await res.json();

            if (data.success) {
                setStaffSuccess(`Account ${data.data.id} created successfully!`);
                setStaffForm({ fullName: '', email: '', username: '', password: '', role: '', contactNumber: '' });
                setTimeout(() => setStaffSuccess(''), 4000);
            } else {
                setStaffError(data.message || 'Failed to create staff account');
            }
        } catch {
            setStaffError('Server error communicating with API');
        } finally {
            setStaffLoading(false);
        }
    };


    return (
        <DashboardLayout>
            <div className="section-header" style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '1.6rem', fontWeight: '700', color: 'var(--text-primary)' }}>User Management</h1>
                <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.85rem' }}>Admin / Users</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '24px', alignItems: 'start', maxWidth: '800px', margin: '0 auto' }}>

                {/* Staff Account Form */}
                <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)', overflow: 'hidden', animation: 'cardEnter 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) both' }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Users size={20} style={{ color: '#d97706' }} />
                        <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>Add Staff Account</h2>
                    </div>
                    {staffError && <div style={{ margin: '16px 24px 0', padding: '12px', background: 'var(--danger-bg)', color: 'var(--danger-text)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>{staffError}</div>}
                    {staffSuccess && <div style={{ margin: '16px 24px 0', padding: '12px', background: 'var(--success-bg)', color: 'var(--success-text)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>{staffSuccess}</div>}

                    <form onSubmit={handleStaffSubmit} style={{ padding: '24px' }}>
                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Full Name</label>
                            <input type="text" name="fullName" value={staffForm.fullName} onChange={handleStaffChange} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none' }} placeholder="Full name" required />
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Email Address</label>
                            <input type="email" name="email" value={staffForm.email} onChange={handleStaffChange} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none' }} placeholder="staff@university.edu" required />
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Username</label>
                            <input type="text" name="username" value={staffForm.username} onChange={handleStaffChange} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none' }} placeholder="Username" required />
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Password</label>
                            <input type="password" name="password" value={staffForm.password} onChange={handleStaffChange} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none' }} placeholder="Password" required />
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Role</label>
                            <select name="role" value={staffForm.role} onChange={handleStaffChange} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none', appearance: 'auto' }} required>
                                <option value="" disabled>Select Role</option>
                                <option value="Academic Admin">Academic Admin</option>
                                <option value="Infrastructure Admin">Infrastructure Admin</option>
                                <option value="Hostel Admin">Hostel Admin</option>
                                <option value="Transport Admin">Transport Admin</option>
                                <option value="Discipline Admin">Discipline Admin</option>
                                <option value="Others">Others</option>
                            </select>
                        </div>

                        <div className="form-group" style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Contact Number</label>
                            <input type="tel" name="contactNumber" value={staffForm.contactNumber} onChange={handleStaffChange} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none' }} placeholder="+91 00000 00000" />
                        </div>

                        <button type="submit" style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', fontWeight: '600', backgroundColor: '#d97706', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'background-color 0.2s' }} disabled={staffLoading}>
                            <Plus size={18} />
                            {staffLoading ? 'Creating...' : 'Create Staff Account'}
                        </button>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminUserManagement;

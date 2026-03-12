import { useState, useEffect, useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { Search, Eye, Edit2, RefreshCw } from 'lucide-react';
import UpdateComplaintModal from '../components/UpdateComplaintModal';
import ViewComplaintModal from '../components/ViewComplaintModal';

const DepartmentComplaints = () => {
    const { token, user } = useContext(AuthContext);
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);

    // Dynamic Category Derivation
    const DEPARTMENT_CATEGORY = useMemo(() => {
        if (!user || !user.role) return 'Department';
        return user.role.split(' ')[0]; // E.g., 'Academic Admin' -> 'Academic'
    }, [user]);

    // Filter states for table
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [searchQuery, setSearchQuery] = useState('');

    // Modal States
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewComplaint, setViewComplaint] = useState(null);

    const fetchAllComplaints = async () => {
        try {
            setLoading(true);
            const res = await fetch('http://localhost:5001/api/complaints', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                const CATEGORIES = ['Academic', 'Infrastructure', 'Transport', 'Hostel', 'Discipline', 'Other'];
                const formattedComplaints = data.data
                    .map(c => {
                        const trueCategory = CATEGORIES.includes(c.subject) ? c.subject : (c.type || '-');
                        const trueSubject = CATEGORIES.includes(c.subject) ? c.type : c.subject;
                        return {
                            id: c.id,
                            studentName: c.studentId,
                            course: c.course || 'N/A',
                            date: new Date(c.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }),
                            status: c.status,
                            referral: c.referral || '-',
                            attachment_url: c.attachment_url || null,
                            subject: trueSubject || '-',
                            type: trueCategory,
                            description: c.description || '-',
                            remarks: c.remarks || '-',
                            school: c.school || '-'
                        };
                    })
                    .filter(c => c.type === DEPARTMENT_CATEGORY);
                setComplaints(formattedComplaints);
                setLastUpdated(new Date());
            }
        } catch (error) {
            console.error('Failed to fetch complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchAllComplaints();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, DEPARTMENT_CATEGORY]);

    // Table Filtering
    const filteredComplaints = complaints.filter(c => {
        const matchesStatus = statusFilter === 'All Status' || c.status === statusFilter;
        const searchLower = searchQuery.toLowerCase();
        const matchesSearch = !searchQuery ||
            String(c.studentName || '').toLowerCase().includes(searchLower) ||
            String(c.id || '').toLowerCase().includes(searchLower) ||
            String(c.course || '').toLowerCase().includes(searchLower);
        return matchesStatus && matchesSearch;
    });

    return (
        <DashboardLayout>
            {/* ── Page Header ── */}
            <div style={{ marginBottom: '32px', animation: 'statsCardEnter 0.45s ease both', fontFamily: "'Poppins','Inter',sans-serif" }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: '700', background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.5px' }}>
                            {DEPARTMENT_CATEGORY} Complaints
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '0.92rem' }}>
                            Manage {DEPARTMENT_CATEGORY.toLowerCase()} complaints and resolutions.
                        </p>
                    </div>
                    <button
                        onClick={fetchAllComplaints}
                        disabled={loading}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px',
                            border: '1.5px solid rgba(99,102,241,0.3)', background: 'rgba(99,102,241,0.08)', color: '#818cf8',
                            cursor: loading ? 'wait' : 'pointer', fontFamily: "'Poppins','Inter',sans-serif", fontWeight: '600', fontSize: '0.88rem', transition: 'all 0.3s ease',
                        }}
                    >
                        <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>
                {lastUpdated && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '8px', opacity: 0.7 }}>
                        Last updated: {lastUpdated.toLocaleTimeString()}
                    </p>
                )}
            </div>

            {/* ── Main Table Area ── */}
            <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>Complaint Management</h2>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ position: 'relative' }}>
                            <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}><Search size={16} /></div>
                            <input
                                type="text"
                                placeholder="Search complaints..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ padding: '8px 16px 8px 36px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none', fontSize: '0.85rem', minWidth: '200px' }}
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none', fontSize: '0.85rem', appearance: 'auto' }}
                        >
                            <option value="All Status">All Status</option>
                            <option value="New">New</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Reopened">Reopened</option>
                        </select>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>ID</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Student Name</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Course</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Category</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Date</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Status</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredComplaints.map((c) => (
                                <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '16px 24px', fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{c.id}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{c.studentName}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{c.course}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{c.type}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{c.date}</td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600', background: c.status === 'Resolved' ? 'var(--success-bg)' : c.status === 'New' ? 'var(--info-bg)' : c.status === 'In Progress' ? 'var(--warning-bg)' : 'var(--danger-bg)', color: c.status === 'Resolved' ? 'var(--success-text)' : c.status === 'New' ? 'var(--info-text)' : c.status === 'In Progress' ? 'var(--warning-text)' : 'var(--danger-text)' }}>
                                            {c.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button onClick={() => { setViewComplaint(c); setIsViewModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}>
                                                <Eye size={14} /> View
                                            </button>
                                            <button onClick={() => { setSelectedComplaint(c); setIsUpdateModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '6px', border: 'none', background: 'var(--primary)', color: 'white', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}>
                                                <Edit2 size={14} /> Update
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredComplaints.length === 0 && (
                        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No complaints found matching the current criteria.
                        </div>
                    )}
                </div>
            </div>

            <ViewComplaintModal isOpen={isViewModalOpen} complaint={viewComplaint} onClose={() => { setIsViewModalOpen(false); setViewComplaint(null); }} />
            <UpdateComplaintModal isOpen={isUpdateModalOpen} complaint={selectedComplaint} onClose={() => { setIsUpdateModalOpen(false); setSelectedComplaint(null); }} onSuccess={() => { setIsUpdateModalOpen(false); setSelectedComplaint(null); fetchAllComplaints(); }} />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');
                @keyframes statsCardEnter {
                    from { opacity: 0; transform: translateY(20px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
            `}</style>
        </DashboardLayout>
    );
};

export default DepartmentComplaints;

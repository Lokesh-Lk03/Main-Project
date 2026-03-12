import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { X, Edit } from 'lucide-react';

const ACADEMIC_DATA = [
    {
        id: 'FET',
        name: 'Faculty of Engineering & Technology',
        schools: [
            {
                id: 'SCE',
                name: 'School of Computational Engineering',
                courses: ['B.Tech Computer Science and Engineering', 'B.Tech Artificial Intelligence and Data Science', 'M.Tech AI']
            }
        ]
    },
    {
        id: 'FMC',
        name: 'Faculty of Management & Commerce',
        schools: [
            {
                id: 'SMS',
                name: 'School of Management Studies',
                courses: ['BBA (FINTECH)', 'Master of Business Administration']
            },
            {
                id: 'SCM',
                name: 'School of Commerce',
                courses: ['B.Com (General)', 'B.Com (Accounting and Finance)', 'M.Com']
            }
        ]
    },
    {
        id: 'FS',
        name: 'Faculty of Sciences',
        schools: [
            {
                id: 'SCS',
                name: 'School of Computer Science',
                courses: ['B.Sc Computer Science', 'BCA', 'MCA']
            }
        ]
    }
];

const ComplaintModal = ({ isOpen, onClose, onSuccess }) => {
    const { user, token } = useContext(AuthContext);

    // Form states
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [, setGender] = useState('');
    const [faculty, setFaculty] = useState('');
    const [school, setSchool] = useState('');
    const [course, setCourse] = useState('');
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');

    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState('');

    // Academic dropdown logic
    const selectedFaculty = ACADEMIC_DATA.find(f => f.id === faculty);
    const schools = selectedFaculty ? selectedFaculty.schools : [];
    const selectedSchool = schools.find(s => s.id === school);
    const courses = selectedSchool ? selectedSchool.courses : [];

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);
        setError('');

        try {
            const res = await fetch('http://localhost:5001/api/complaints', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token || localStorage.getItem('erp_token')}`
                },
                body: JSON.stringify({
                    type: subject || 'Other',
                    subject: `Complaint regarding ${course}`,
                    description: description || `Faculty: ${faculty}, School: ${school}, Course: ${course}`
                })
            });

            const data = await res.json();
            if (data.success) {
                setSubject('');
                setDescription('');
                setFaculty('');
                setSchool('');
                setCourse('');
                setGender('');
                onSuccess(); // Close modal and refresh list
            } else {
                setError(data.message || 'Failed to submit complaint.');
            }
        } catch {
            setError('Server error. Please try again later.');
        } finally {
            setSubmitLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
            {/* Limit height so the modal is scrollable if it is too tall on smaller screens */}
            <div style={{
                background: 'var(--surface)', width: '100%', maxWidth: '500px',
                maxHeight: '90vh', overflowY: 'auto',
                borderRadius: 'var(--radius-lg)', padding: '24px', margin: '20px',
                boxShadow: 'var(--shadow-2xl)', position: 'relative', border: '1px solid var(--border)'
            }}>
                <button onClick={onClose} style={{
                    position: 'absolute', top: '20px', right: '20px', background: 'transparent',
                    border: 'none', cursor: 'pointer', color: 'var(--text-muted)'
                }}>
                    <X size={24} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
                    <Edit size={20} style={{ color: 'var(--primary)' }} />
                    <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Submit a Complaint</h2>
                </div>

                {error && <div style={{ padding: '12px', background: 'var(--danger-bg)', color: 'var(--danger-text)', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '0.85rem' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ margin: 0 }}>
                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Full Name</label>
                        <input type="text" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none' }} placeholder="Your full name" required />
                    </div>

                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Email Address</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none' }} placeholder="your@email.com" required />
                    </div>

                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Gender</label>
                        <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><input type="radio" name="modal_gender" value="Male" onChange={e => setGender(e.target.value)} required /> Male</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><input type="radio" name="modal_gender" value="Female" onChange={e => setGender(e.target.value)} required /> Female</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><input type="radio" name="modal_gender" value="Others" onChange={e => setGender(e.target.value)} required /> Others</label>
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ color: 'var(--primary)' }}>🏛</span> Faculty</label>
                        <select value={faculty} onChange={e => { setFaculty(e.target.value); setSchool(''); setCourse(''); }} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-muted)', fontWeight: '600', outline: 'none' }} required>
                            <option value="" disabled>— Select Faculty —</option>
                            {ACADEMIC_DATA.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ color: 'var(--primary)' }}>🏫</span> School <span style={{ fontWeight: 'normal', fontStyle: 'italic', opacity: 0.6 }}>{faculty ? '' : '(select a faculty first)'}</span></label>
                        <select value={school} onChange={e => { setSchool(e.target.value); setCourse(''); }} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-muted)', fontWeight: '600', outline: 'none' }} disabled={!faculty} required>
                            <option value="" disabled>— Select School —</option>
                            {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ color: 'var(--primary)' }}>🎓</span> Course / Programme <span style={{ fontWeight: 'normal', fontStyle: 'italic', opacity: 0.6 }}>{school ? '' : '(select a school first)'}</span></label>
                        <select value={course} onChange={e => setCourse(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-muted)', fontWeight: '600', outline: 'none' }} disabled={!school} required>
                            <option value="" disabled>— Select Course —</option>
                            {courses.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Select Category</label>
                        <select value={subject} onChange={e => setSubject(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-muted)', fontWeight: '600', outline: 'none' }} required>
                            <option value="" disabled>— Select Category —</option>
                            <option value="Academic">Academic</option>
                            <option value="Infrastructure">Infrastructure</option>
                            <option value="Transport">Transport</option>
                            <option value="Hostel">Hostel</option>
                            <option value="Discipline">Discipline</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>Description</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', outline: 'none', resize: 'vertical', minHeight: '80px' }} placeholder="Details of your complaint" required />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', fontWeight: '600' }} disabled={submitLoading}>
                        {submitLoading ? 'Submitting...' : 'Submit Complaint'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ComplaintModal;

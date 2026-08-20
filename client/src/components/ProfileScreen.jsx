import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import { 
  ArrowLeft, User, Mail, Phone, Globe, LogOut, Save, RefreshCw, 
  Calendar, ShieldCheck, AlertCircle, Video, Plus, Clock, 
  Activity, Building2
} from 'lucide-react';

const ProfileScreen = () => {
    const navigate = useNavigate();
    const { user, updateProfile, logout } = useAuth();
    const { t, language, toggleLanguage } = useTranslation();

    const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'appointments' | 'settings'
    const [isLoading, setIsLoading] = useState(false);
    const [msg, setMsg] = useState('');
    const [appointments, setAppointments] = useState([]);
    const [loadingAppts, setLoadingAppts] = useState(true);

    // Initial state: EMPTY fields by default until user fills and saves after login
    const [form, setForm] = useState({
        name: '',
        age: '',
        gender: 'Male',
        bloodGroup: 'O+',
        phone: '',
        height: '',
        weight: '',
        emergencyContactName: 'Spouse',
        emergencyContactPhone: ''
    });

    useEffect(() => {
        if (user) {
            setForm({
                name: user.name || '',
                age: user.age || '',
                gender: user.gender || 'Male',
                bloodGroup: user.bloodGroup || 'O+',
                phone: user.phone || '',
                height: user.height || '',
                weight: user.weight || '',
                emergencyContactName: user.emergencyContactName || 'Spouse',
                emergencyContactPhone: user.emergencyContactPhone || ''
            });
        }
    }, [user]);

    // Fetch ONLY appointments belonging to this particular user ID
    useEffect(() => {
        const fetchAppts = async () => {
            if (!user) {
                setLoadingAppts(false);
                return;
            }
            try {
                const token = localStorage.getItem('authToken');
                const apiUrl = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
                    ? 'http://localhost:5000/api/appointments'
                    : '/api/appointments';
                const res = await fetch(apiUrl, {
                    headers: { 'x-auth-token': token }
                }).catch(() => null);

                let serverData = [];
                if (res && res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data)) serverData = data;
                }

                const localData = JSON.parse(localStorage.getItem('local_user_appts') || '[]');
                const combined = [...serverData, ...localData];

                // Deduplicate by _id
                const map = new Map();
                combined.forEach(item => {
                    if (item && item._id) map.set(item._id, item);
                });

                setAppointments(Array.from(map.values()));
            } catch (err) {
                console.error('Error fetching user appointments:', err);
                setAppointments([]);
            } finally {
                setLoadingAppts(false);
            }
        };

        fetchAppts();
    }, [user]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMsg('');

        const res = await updateProfile(form);
        setIsLoading(false);

        if (res.success) {
            setMsg('✅ Profile Details Saved Successfully');
            setTimeout(() => setMsg(''), 3000);
        } else {
            setMsg('❌ ' + (res.message || 'Update failed'));
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Calculate BMI if height & weight are entered
    const bmi = (form.weight && form.height && parseFloat(form.height) > 0)
        ? (parseFloat(form.weight) / Math.pow(parseFloat(form.height)/100, 2)).toFixed(1)
        : '--';

    return (
        <div className="pro-profile-screen fade-in">
            {/* Background Ambient Glow Lights */}
            <div className="bg-glow orb-1" />
            <div className="bg-glow orb-2" />

            {/* Top Navigation Header */}
            <header className="pro-header glass-card">
                <div className="header-left">
                    <button className="pro-back-btn" onClick={() => navigate('/')} title="Return Home">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="pro-title">Patient Clinical Profile</h1>
                        <p className="pro-sub">Logged in Account: <strong>{user?.name || user?.loginId}</strong></p>
                    </div>
                </div>

                <button className="pro-logout-btn" onClick={handleLogout} title="Sign Out">
                    <LogOut size={18} />
                    <span>Sign Out</span>
                </button>
            </header>

            {/* Profile Content Grid */}
            <div className="profile-grid">
                {/* Left Sidebar Card */}
                <div className="sidebar-card glass-card">
                    <div className="avatar-section">
                        <div className="avatar-ring">
                            <div className="avatar-text">
                                {user?.name ? user.name.charAt(0).toUpperCase() : (user?.loginId ? user.loginId.charAt(0).toUpperCase() : 'P')}
                            </div>
                        </div>
                        <h2>{user?.name || 'Patient'}</h2>
                        <p className="user-email">{user?.email || user?.loginId}</p>
                        <span className="user-id-badge">ID: {user?.loginId || user?.id || 'MED-USER'}</span>
                    </div>

                    {/* Vitals Summary Strip */}
                    <div className="vitals-strip">
                        <div className="vital-box">
                            <span className="vital-val">{form.bloodGroup || 'O+'}</span>
                            <span className="vital-lbl">Blood Group</span>
                        </div>
                        <div className="vital-div" />
                        <div className="vital-box">
                            <span className="vital-val">{form.weight ? `${form.weight} kg` : '--'}</span>
                            <span className="vital-lbl">Weight</span>
                        </div>
                        <div className="vital-div" />
                        <div className="vital-box">
                            <span className="vital-val">{bmi}</span>
                            <span className="vital-lbl">BMI</span>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="tab-menu">
                        <button 
                            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
                            onClick={() => setActiveTab('profile')}
                        >
                            <User size={18} />
                            <span>My Clinical Profile</span>
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === 'appointments' ? 'active' : ''}`}
                            onClick={() => setActiveTab('appointments')}
                        >
                            <Calendar size={18} />
                            <span>My Appointments ({appointments.length})</span>
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
                            onClick={() => setActiveTab('settings')}
                        >
                            <Globe size={18} />
                            <span>Language & Settings</span>
                        </button>
                    </div>
                </div>

                {/* Right Main Content Card */}
                <div className="main-content-card glass-card">
                    {activeTab === 'profile' && (
                        <form onSubmit={handleSubmit} className="profile-form">
                            <div className="form-section-title">
                                <ShieldCheck size={20} color="#06b6d4" />
                                <h3>Add / Edit Patient Details</h3>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Full Patient Name</label>
                                    <input 
                                        name="name" 
                                        value={form.name} 
                                        onChange={handleChange} 
                                        placeholder="Enter your full name..."
                                        required 
                                        className="pro-input" 
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input 
                                        name="phone" 
                                        value={form.phone} 
                                        onChange={handleChange} 
                                        placeholder="Enter mobile number..."
                                        className="pro-input" 
                                    />
                                </div>
                            </div>

                            <div className="form-row three-col">
                                <div className="form-group">
                                    <label>Age (Years)</label>
                                    <input 
                                        name="age" 
                                        type="number" 
                                        value={form.age} 
                                        onChange={handleChange} 
                                        placeholder="e.g. 25" 
                                        className="pro-input" 
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Gender</label>
                                    <select name="gender" value={form.gender} onChange={handleChange} className="pro-input">
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Blood Group</label>
                                    <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="pro-input">
                                        <option value="O+">O+</option>
                                        <option value="O-">O-</option>
                                        <option value="A+">A+</option>
                                        <option value="A-">A-</option>
                                        <option value="B+">B+</option>
                                        <option value="B-">B-</option>
                                        <option value="AB+">AB+</option>
                                        <option value="AB-">AB-</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Height (cm)</label>
                                    <input 
                                        name="height" 
                                        value={form.height} 
                                        onChange={handleChange} 
                                        placeholder="e.g. 175"
                                        className="pro-input" 
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Weight (kg)</label>
                                    <input 
                                        name="weight" 
                                        value={form.weight} 
                                        onChange={handleChange} 
                                        placeholder="e.g. 70"
                                        className="pro-input" 
                                    />
                                </div>
                            </div>

                            <div className="form-section-title">
                                <AlertCircle size={20} color="#f43f5e" />
                                <h3>Emergency Contact Details</h3>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Emergency Contact Relationship</label>
                                    <select name="emergencyContactName" value={form.emergencyContactName} onChange={handleChange} className="pro-input">
                                        <option value="Spouse">Spouse</option>
                                        <option value="Parent / Guardian">Parent / Guardian</option>
                                        <option value="Sibling (Brother / Sister)">Sibling (Brother / Sister)</option>
                                        <option value="Son / Daughter">Son / Daughter</option>
                                        <option value="Relative">Relative</option>
                                        <option value="Friend / Colleague">Friend / Colleague</option>
                                        <option value="Primary Care Physician">Primary Care Physician</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Emergency Phone Number</label>
                                    <input 
                                        name="emergencyContactPhone" 
                                        value={form.emergencyContactPhone} 
                                        onChange={handleChange} 
                                        placeholder="e.g. +91 98765 43210"
                                        className="pro-input" 
                                    />
                                </div>
                            </div>

                            {msg && <div className="status-message">{msg}</div>}

                            <button type="submit" className="pro-save-btn" disabled={isLoading}>
                                <Save size={18} />
                                <span>{isLoading ? 'Saving...' : 'Save Profile Details'}</span>
                            </button>
                        </form>
                    )}

                    {activeTab === 'appointments' && (
                        <div className="appointments-section">
                            <div className="appts-header-row">
                                <div>
                                    <h3>Appointments for ID: {user?.loginId || user?.email}</h3>
                                    <p>Only showing doctor appointments booked specifically by your account</p>
                                </div>
                                <button className="book-new-btn" onClick={() => navigate('/appointments')}>
                                    <Plus size={16} />
                                    <span>Book New Doctor</span>
                                </button>
                            </div>

                            {loadingAppts ? (
                                <p style={{ color: '#94a3b8' }}>Loading your booked appointments...</p>
                            ) : appointments.length > 0 ? (
                                <div className="appts-list">
                                    {appointments.map((appt, idx) => {
                                        const isCancelled = appt.status === 'Cancelled';
                                        return (
                                            <div key={appt._id || idx} className={`appt-card-item ${isCancelled ? 'cancelled-card' : ''}`}>
                                                <div className="appt-card-top">
                                                    <div className="doc-icon-box">
                                                        <User size={24} color={isCancelled ? "#f43f5e" : "#06b6d4"} />
                                                    </div>
                                                    <div className="appt-meta">
                                                        <h4>{appt.doctor}</h4>
                                                        <p className="appt-reason"><Activity size={14} color="#94a3b8" /> {appt.reason}</p>
                                                    </div>
                                                    <span className={`appt-status-badge ${isCancelled ? 'cancelled' : 'confirmed'}`}>
                                                        {appt.status || 'Confirmed'}
                                                    </span>
                                                </div>

                                                <div className="appt-card-bottom">
                                                    <div className="time-info">
                                                        <span><Calendar size={14} color="#06b6d4" /> {appt.date}</span>
                                                        <span><Clock size={14} color="#06b6d4" /> {appt.timeSlot || '10:00 AM'}</span>
                                                    </div>

                                                    <div className="appt-actions-row">
                                                        {!isCancelled && (
                                                            <>
                                                                <button 
                                                                    className="join-call-btn"
                                                                    onClick={() => navigate('/teleconsultation', { state: { doctor: appt.doctor } })}
                                                                >
                                                                    <Video size={16} />
                                                                    <span>Launch Call</span>
                                                                </button>
                                                                <button 
                                                                    className="cancel-appt-btn"
                                                                    onClick={() => {
                                                                        if (window.confirm("Are you sure you want to cancel this appointment?")) {
                                                                            setAppointments(prev => prev.map(a => a._id === appt._id ? { ...a, status: 'Cancelled' } : a));
                                                                            const localData = JSON.parse(localStorage.getItem('local_user_appts') || '[]');
                                                                            const updatedLocal = localData.map(a => a._id === appt._id ? { ...a, status: 'Cancelled' } : a);
                                                                            localStorage.setItem('local_user_appts', JSON.stringify(updatedLocal));
                                                                            const token = localStorage.getItem('authToken');
                                                                            const baseUrl = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
                                                                                ? 'http://localhost:5000'
                                                                                : '';
                                                                            fetch(`${baseUrl}/api/appointments/${appt._id}`, {
                                                                                method: 'PUT',
                                                                                headers: { 'Content-Type': 'application/json', 'x-auth-token': token || '' },
                                                                                body: JSON.stringify({ status: 'Cancelled' })
                                                                            }).catch(() => null);
                                                                        }
                                                                    }}
                                                                >
                                                                    Cancel ❌
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="no-appts-box">
                                    <Calendar size={44} color="#64748b" style={{ marginBottom: 12 }} />
                                    <h4>No appointments booked yet for your account.</h4>
                                    <p>You have zero active appointments for account ID: <strong>{user?.loginId || user?.email}</strong></p>
                                    <button className="book-now-link" onClick={() => navigate('/appointments')}>
                                        Book Your First Doctor Consultation ➔
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className="settings-tab-area">
                            <h3>Application Preferences & Language</h3>
                            <div className="setting-card-row" onClick={toggleLanguage}>
                                <div className="setting-details">
                                    <label><Globe size={18} color="#06b6d4" /> Language Selection</label>
                                    <span>Current Language: {language === 'en' ? 'English (US)' : 'தமிழ் (Tamil)'}</span>
                                </div>
                                <button className="lang-toggle-btn">
                                    <RefreshCw size={18} color="#38bdf8" />
                                    <span>Switch to {language === 'en' ? 'Tamil' : 'English'}</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .pro-profile-screen {
                    min-height: 100vh;
                    width: 100%;
                    padding: 30px 40px 60px;
                    background: #070a13;
                    color: #f8fafc;
                    position: relative;
                    overflow-x: hidden;
                }

                .bg-glow {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(120px);
                    pointer-events: none;
                    opacity: 0.25;
                }

                .orb-1 { width: 450px; height: 450px; background: #06b6d4; top: -100px; right: -50px; }
                .orb-2 { width: 400px; height: 400px; background: #3b82f6; bottom: 50px; left: -100px; }

                .pro-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 24px 32px;
                    background: rgba(13, 20, 36, 0.75);
                    backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    margin-bottom: 24px;
                }

                .header-left { display: flex; align-items: center; gap: 20px; }

                .pro-back-btn {
                    width: 44px;
                    height: 44px;
                    border-radius: 14px;
                    background: rgba(255, 255, 255, 0.06);
                    border: 1px solid rgba(255, 255, 255, 0.12);
                    color: #f8fafc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .pro-back-btn:hover {
                    background: rgba(6, 182, 212, 0.2);
                    border-color: #06b6d4;
                    color: #38bdf8;
                }

                .pro-title {
                    font-size: 1.6rem;
                    font-weight: 800;
                    margin-bottom: 4px;
                    background: linear-gradient(135deg, #ffffff 0%, #38bdf8 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .pro-sub { color: #94a3b8; font-size: 0.9rem; margin: 0; }

                .pro-logout-btn {
                    padding: 10px 20px;
                    background: rgba(244, 63, 94, 0.12);
                    border: 1px solid rgba(244, 63, 94, 0.3);
                    color: #fca5a5;
                    border-radius: 12px;
                    font-size: 0.9rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.25s ease;
                }

                .pro-logout-btn:hover {
                    background: rgba(244, 63, 94, 0.25);
                    border-color: #f43f5e;
                    color: white;
                }

                .profile-grid {
                    display: grid;
                    grid-template-columns: 320px 1fr;
                    gap: 24px;
                }

                .sidebar-card {
                    background: rgba(13, 20, 36, 0.72);
                    backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    padding: 32px 24px;
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                }

                .avatar-section { display: flex; flex-direction: column; align-items: center; text-align: center; }

                .avatar-ring {
                    width: 84px;
                    height: 84px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
                    padding: 3px;
                    margin-bottom: 14px;
                    box-shadow: 0 0 25px rgba(6, 182, 212, 0.4);
                }

                .avatar-text {
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    background: #0d172a;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 2.2rem;
                    font-weight: 800;
                    color: #38bdf8;
                }

                .avatar-section h2 { font-size: 1.35rem; font-weight: 800; color: #f8fafc; margin-bottom: 4px; }
                .user-email { color: #38bdf8; font-size: 0.875rem; margin-bottom: 6px; }
                .user-id-badge { background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; color: #94a3b8; font-weight: 600; }

                .vitals-strip {
                    display: flex;
                    align-items: center;
                    justify-content: space-around;
                    background: rgba(7, 12, 23, 0.6);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 14px;
                    padding: 14px 10px;
                }

                .vital-box { text-align: center; }
                .vital-val { font-size: 1rem; font-weight: 800; color: #38bdf8; display: block; }
                .vital-lbl { font-size: 0.7rem; color: #64748b; margin-top: 2px; display: block; }
                .vital-div { width: 1px; height: 24px; background: rgba(255, 255, 255, 0.08); }

                .tab-menu { display: flex; flex-direction: column; gap: 8px; }

                .tab-btn {
                    padding: 14px 18px;
                    background: rgba(255, 255, 255, 0.04);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 12px;
                    color: #94a3b8;
                    font-size: 0.9rem;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    transition: all 0.25s ease;
                }

                .tab-btn:hover { background: rgba(255, 255, 255, 0.08); color: #f8fafc; }

                .tab-btn.active {
                    background: rgba(6, 182, 212, 0.15);
                    border-color: #06b6d4;
                    color: #38bdf8;
                    font-weight: 700;
                }

                .main-content-card {
                    background: rgba(13, 20, 36, 0.72);
                    backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    padding: 32px;
                }

                .form-section-title {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 20px;
                    padding-bottom: 10px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                }

                .form-section-title h3 { font-size: 1.15rem; font-weight: 800; color: #f8fafc; margin: 0; }

                .profile-form { display: flex; flex-direction: column; gap: 20px; }

                .form-row { display: flex; gap: 16px; }
                .form-row.three-col .form-group { flex: 1; }
                .form-group { flex: 1; }

                .form-group label {
                    display: block;
                    color: #cbd5e1;
                    font-size: 0.85rem;
                    font-weight: 600;
                    margin-bottom: 8px;
                }

                .pro-input {
                    width: 100%;
                    padding: 13px 16px;
                    background: rgba(7, 12, 23, 0.65);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                    color: #f8fafc;
                    font-size: 0.925rem;
                    outline: none;
                    transition: all 0.25s ease;
                }

                .pro-input:focus {
                    border-color: #06b6d4;
                    box-shadow: 0 0 20px rgba(6, 182, 212, 0.25);
                }

                select.pro-input option { background: #070a13; color: #f8fafc; }

                .status-message {
                    padding: 12px;
                    background: rgba(16, 185, 129, 0.15);
                    border: 1px solid rgba(16, 185, 129, 0.3);
                    color: #34d399;
                    border-radius: 12px;
                    text-align: center;
                    font-weight: 600;
                    font-size: 0.9rem;
                }

                .pro-save-btn {
                    padding: 16px;
                    background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 1rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    box-shadow: 0 6px 20px rgba(6, 182, 212, 0.35);
                    transition: all 0.25s ease;
                }

                .pro-save-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(6, 182, 212, 0.55);
                }

                .appts-header-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                }

                .appts-header-row h3 { font-size: 1.25rem; font-weight: 800; margin-bottom: 4px; }
                .appts-header-row p { color: #94a3b8; font-size: 0.875rem; margin: 0; }

                .book-new-btn {
                    padding: 10px 18px;
                    background: linear-gradient(135deg, #06b6d4 0%, #10b981 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 0.875rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }

                .appts-list { display: flex; flex-direction: column; gap: 16px; }

                .appt-card-item {
                    background: rgba(7, 12, 23, 0.65);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 16px;
                    padding: 20px;
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }

                .appt-card-top { display: flex; align-items: center; gap: 14px; }

                .doc-icon-box {
                    width: 48px;
                    height: 48px;
                    background: rgba(6, 182, 212, 0.15);
                    border: 1px solid rgba(6, 182, 212, 0.3);
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .appt-meta { flex: 1; }
                .appt-meta h4 { font-size: 1.05rem; font-weight: 700; color: #f8fafc; margin-bottom: 4px; }
                .appt-reason { font-size: 0.85rem; color: #94a3b8; margin: 0; display: flex; align-items: center; gap: 6px; }

                .appt-status-badge {
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 0.75rem;
                    font-weight: 700;
                }

                .appt-status-badge.confirmed, .appt-status-badge {
                    background: rgba(16, 185, 129, 0.15);
                    border: 1px solid rgba(16, 185, 129, 0.3);
                    color: #34d399;
                }

                .appt-status-badge.cancelled {
                    background: rgba(244, 63, 94, 0.15);
                    border: 1px solid rgba(244, 63, 94, 0.3);
                    color: #fca5a5;
                }

                .appt-actions-row {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .cancel-appt-btn {
                    padding: 8px 14px;
                    background: rgba(244, 63, 94, 0.12);
                    border: 1px solid rgba(244, 63, 94, 0.3);
                    color: #fca5a5;
                    border-radius: 10px;
                    font-size: 0.8rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .cancel-appt-btn:hover {
                    background: rgba(244, 63, 94, 0.25);
                    color: white;
                }

                .appt-card-bottom {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-top: 1px solid rgba(255, 255, 255, 0.06);
                    padding-top: 14px;
                }

                .time-info { display: flex; gap: 16px; color: #cbd5e1; font-size: 0.85rem; font-weight: 600; }
                .time-info span { display: flex; align-items: center; gap: 6px; }

                .join-call-btn {
                    padding: 8px 18px;
                    background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-size: 0.85rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }

                .no-appts-box {
                    padding: 40px;
                    background: rgba(7, 12, 23, 0.5);
                    border: 1px dashed rgba(255, 255, 255, 0.1);
                    border-radius: 16px;
                    text-align: center;
                    color: #94a3b8;
                }

                .no-appts-box h4 { color: #f8fafc; font-size: 1.1rem; margin-bottom: 6px; }
                .no-appts-box p { font-size: 0.875rem; margin-bottom: 20px; }

                .book-now-link {
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 0.9rem;
                    font-weight: 700;
                    cursor: pointer;
                    box-shadow: 0 4px 15px rgba(6, 182, 212, 0.35);
                }

                .setting-card-row {
                    padding: 20px;
                    background: rgba(7, 12, 23, 0.6);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 16px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    cursor: pointer;
                    margin-top: 16px;
                }

                .setting-details label { display: flex; align-items: center; gap: 8px; font-size: 1rem; color: #f8fafc; font-weight: 700; margin-bottom: 4px; }
                .setting-details span { color: #94a3b8; font-size: 0.875rem; }

                .lang-toggle-btn {
                    padding: 10px 18px;
                    background: rgba(6, 182, 212, 0.12);
                    border: 1px solid rgba(6, 182, 212, 0.3);
                    color: #38bdf8;
                    border-radius: 12px;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                @media (max-width: 900px) {
                    .profile-grid { grid-template-columns: 1fr; }
                    .form-row { flex-direction: column; }
                }
            `}</style>
        </div>
    );
};

export default ProfileScreen;

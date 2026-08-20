import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Search, SlidersHorizontal, UserCheck, Clock, ChevronRight } from 'lucide-react';

const MyAppointmentsScreen = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('Upcoming');
    const [searchTerm, setSearchTerm] = useState('');
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAppointments = async () => {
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
                serverData = await res.json();
            }

            const localData = JSON.parse(localStorage.getItem('local_user_appts') || '[]');
            
            // Deduplicate by _id
            const map = new Map();
            [...serverData, ...localData].forEach(item => {
                if (item._id) map.set(item._id, item);
            });

            setAppointments(Array.from(map.values()));
        } catch (err) {
            console.error('Failed to fetch appointments:', err);
            const localData = JSON.parse(localStorage.getItem('local_user_appts') || '[]');
            setAppointments(localData);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const handleCancel = async (id) => {
        if (window.confirm("Are you sure you want to cancel this appointment?")) {
            try {
                // Update local state immediately for instant UI feedback
                setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: 'Cancelled' } : a));

                // Update local storage cache
                const localData = JSON.parse(localStorage.getItem('local_user_appts') || '[]');
                const updatedLocal = localData.map(a => a._id === id ? { ...a, status: 'Cancelled' } : a);
                localStorage.setItem('local_user_appts', JSON.stringify(updatedLocal));

                // Send request to backend
                const token = localStorage.getItem('authToken');
                const baseUrl = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
                    ? 'http://localhost:5000'
                    : '';
                await fetch(`${baseUrl}/api/appointments/${id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-auth-token': token || ''
                    },
                    body: JSON.stringify({ status: 'Cancelled' })
                }).catch(() => null);

                // Switch to Cancelled tab so user sees the cancelled appointment immediately
                setActiveTab('Cancelled');
            } catch (err) {
                console.error('Failed to cancel appointment:', err);
            }
        }
    };

    const filteredAppointments = appointments.filter(appt => {
        const isStatusMatch = activeTab === 'Upcoming'
            ? (appt.status === 'Upcoming' || appt.status === 'Confirmed' || !appt.status)
            : appt.status === activeTab;

        const isSearchMatch = (appt.doctor && appt.doctor.toLowerCase().includes(searchTerm.toLowerCase())) ||
                              (appt.doctorRole && appt.doctorRole.toLowerCase().includes(searchTerm.toLowerCase()));

        return isStatusMatch && isSearchMatch;
    });

    if (loading) {
        return <div className="loading-state" style={{ color: '#06b6d4', padding: '2rem', textAlign: 'center' }}>Loading your appointments...</div>;
    }

    return (
        <div className="my-appointments-screen fade-in">
            {/* Header */}
            <header className="header">
                <button className="back-btn" onClick={() => navigate(-1)} title="Go Back">
                  <ArrowLeft size={20} />
                </button>
                <h1>My Appointments</h1>
                <button className="calendar-icon-btn" title="Calendar View">
                  <Calendar size={20} color="#06b6d4" />
                </button>
            </header>

            {/* Tabs */}
            <div className="tabs">
                {['Upcoming', 'Pending', 'Past', 'Cancelled'].map(tab => (
                    <button
                        key={tab}
                        className={`tab-item ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div className="search-container">
                <Search className="search-icon" size={18} />
                <input
                    type="text"
                    placeholder="Search by doctor name or role..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
                <button className="filter-icon" title="Filter Options">
                  <SlidersHorizontal size={18} color="#06b6d4" />
                </button>
            </div>

            {/* List */}
            <div className="appt-list">
                {filteredAppointments.length === 0 ? (
                    <div className="empty-state glass-card">
                        <p>No {activeTab.toLowerCase()} appointments scheduled.</p>
                    </div>
                ) : (
                    filteredAppointments.map(appt => (
                        <div key={appt._id} className="appt-card glass-card">
                            <div className="card-top">
                                <div className="doctor-img">
                                    <UserCheck size={32} color="#06b6d4" />
                                </div>
                                <div className="card-info">
                                    <p className="appt-title">Appointment with <span className="doc-name">{appt.doctor}</span></p>
                                    <div className="date-row">
                                        <div className="date-item">
                                            <Calendar size={14} color="#06b6d4" /> {appt.date}
                                        </div>
                                        <div className="date-item">
                                            <Clock size={14} color="#10b981" /> {appt.time || '10:00 AM'}
                                        </div>
                                    </div>
                                    <div className="details-link">
                                        {appt.doctorRole || 'General Practitioner'} <ChevronRight size={14} />
                                    </div>
                                </div>
                            </div>
                            <div className="action-row">
                                <button className="msg-btn" onClick={() => navigate('/appointment-details', { state: { appointment: appt } })}>View Details</button>
                                {(activeTab === 'Upcoming' || activeTab === 'Pending') && (
                                    <button className="cancel-btn" onClick={() => handleCancel(appt._id)}>Cancel</button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            <style>{`
                .my-appointments-screen {
                    min-height: 100vh;
                    background: transparent;
                    padding: 2rem 1.5rem 5rem 1.5rem;
                    color: var(--text-dark);
                }

                .header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1.5rem;
                }

                .header h1 {
                    font-size: 1.5rem;
                    font-weight: 800;
                    margin: 0;
                    color: #f8fafc;
                }

                .back-btn, .calendar-icon-btn {
                    background: rgba(19, 27, 46, 0.7);
                    border: 1px solid var(--border-glass);
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    color: #f8fafc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .back-btn:hover, .calendar-icon-btn:hover {
                    border-color: var(--primary-color);
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
                }

                .tabs {
                    display: flex;
                    justify-content: space-between;
                    border-bottom: 1px solid var(--border-glass);
                    margin-bottom: 1.5rem;
                }

                .tab-item {
                    background: none;
                    border: none;
                    padding: 12px 0;
                    font-size: 0.95rem;
                    color: var(--text-dim);
                    font-weight: 500;
                    cursor: pointer;
                    flex: 1;
                    position: relative;
                    transition: color 0.2s;
                }

                .tab-item.active {
                    color: var(--primary-color);
                    font-weight: 700;
                }

                .tab-item.active::after {
                    content: '';
                    position: absolute;
                    bottom: -1px;
                    left: 0;
                    right: 0;
                    height: 3px;
                    background: var(--primary-color);
                    border-radius: 2px;
                    box-shadow: 0 0 8px rgba(6, 182, 212, 0.6);
                }

                .search-container {
                    display: flex;
                    align-items: center;
                    background: rgba(19, 27, 46, 0.6);
                    backdrop-filter: blur(12px);
                    border: 1px solid var(--border-glass);
                    border-radius: var(--radius-sm);
                    padding: 12px 16px;
                    margin-bottom: 1.5rem;
                    transition: all 0.25s ease;
                }

                .search-container:focus-within {
                    border-color: var(--border-glow);
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.25);
                }

                .search-icon { margin-right: 10px; color: var(--text-dim); }

                .search-container input {
                    border: none;
                    outline: none;
                    flex: 1;
                    background: transparent;
                    font-size: 0.95rem;
                    color: #f8fafc;
                }

                .filter-icon {
                    background: none;
                    border: none;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                }

                .appt-list {
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                }

                .appt-card {
                    padding: 1.25rem;
                }

                .card-top {
                    display: flex;
                    gap: 1.25rem;
                    margin-bottom: 1.25rem;
                    align-items: center;
                }

                .doctor-img {
                    width: 60px;
                    height: 60px;
                    background: rgba(6, 182, 212, 0.12);
                    border: 1px solid var(--border-glow);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .card-info {
                    flex: 1;
                }

                .appt-title {
                    font-size: 0.95rem;
                    color: #e2e8f0;
                    margin: 0 0 6px 0;
                }

                .doc-name {
                    color: var(--primary-color);
                    font-weight: 700;
                }

                .date-row {
                    display: flex;
                    gap: 1.25rem;
                    margin-bottom: 6px;
                }

                .date-item {
                    font-size: 0.8rem;
                    color: var(--text-muted);
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }

                .details-link {
                    font-size: 0.8rem;
                    color: var(--text-dim);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .action-row {
                    display: flex;
                    gap: 12px;
                }

                .msg-btn {
                    flex: 1;
                    background: var(--primary-gradient);
                    color: white;
                    border: none;
                    padding: 12px;
                    border-radius: var(--radius-sm);
                    font-weight: 700;
                    cursor: pointer;
                    font-size: 0.9rem;
                    box-shadow: 0 4px 15px rgba(6, 182, 212, 0.3);
                }

                .cancel-btn {
                    background: rgba(244, 63, 94, 0.15);
                    border: 1px solid rgba(244, 63, 94, 0.3);
                    color: #fca5a5;
                    padding: 12px 20px;
                    border-radius: var(--radius-sm);
                    font-weight: 600;
                    cursor: pointer;
                    font-size: 0.9rem;
                }

                .empty-state {
                    text-align: center;
                    color: var(--text-muted);
                    padding: 3rem 1.5rem;
                }
            `}</style>
        </div>
    );
};

export default MyAppointmentsScreen;

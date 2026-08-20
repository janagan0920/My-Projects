import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Calendar, Clock, Hospital, Video, MessageSquare, UserCheck, ShieldCheck } from 'lucide-react';

const AppointmentDetailsScreen = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const { appointment } = location.state || {};

    if (!appointment) {
        return (
            <div className="details-screen fade-in">
                <header className="header">
                    <button className="back-btn" onClick={() => navigate(-1)} title="Go Back">
                      <ArrowLeft size={20} />
                    </button>
                    <h1>Appointment Details</h1>
                </header>
                <div className="error-state glass-card">
                    <p>Appointment details not found.</p>
                    <button onClick={() => navigate('/my-appointments')}>Back to Appointments</button>
                </div>
                <style>{`
                    .details-screen { padding: 2rem 1.5rem; color: #f8fafc; }
                    .header { display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; }
                    .back-btn { background: rgba(19, 27, 46, 0.7); border: 1px solid var(--border-glass); width: 44px; height: 44px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; cursor: pointer; }
                    .error-state { text-align: center; color: var(--text-muted); padding: 3rem 1.5rem; }
                    .error-state button { margin-top: 1rem; padding: 12px 24px; background: var(--primary-gradient); color: white; border: none; border-radius: var(--radius-sm); font-weight: 700; cursor: pointer; }
                `}</style>
            </div>
        );
    }

    return (
        <div className="details-screen fade-in">
            <header className="header">
                <button className="back-btn" onClick={() => navigate(-1)} title="Go Back">
                  <ArrowLeft size={20} />
                </button>
                <h1>Appointment Details</h1>
            </header>

            <div className="card glass-card">
                <div className="doctor-header">
                    <div className="doctor-img">
                        <UserCheck size={36} color="#06b6d4" />
                    </div>
                    <div className="doctor-info">
                        <h2>{appointment.doctor}</h2>
                        <p>{appointment.doctorRole || appointment.role || 'Specialist Consultant'}</p>
                        <span className={`status-badge ${appointment.status.toLowerCase()}`}>{appointment.status}</span>
                    </div>
                </div>

                <div className="info-group">
                    <label>Schedule & Time</label>
                    <div className="info-row">
                        <span><Calendar size={16} color="#06b6d4" style={{ display: 'inline', marginRight: 6 }} /> {appointment.date}</span>
                        <span><Clock size={16} color="#10b981" style={{ display: 'inline', marginRight: 6 }} /> {appointment.time || '10:00 AM'}</span>
                    </div>
                </div>

                <div className="info-group">
                    <label>Location / Mode</label>
                    <div className="info-row">
                        <span><Hospital size={16} color="#06b6d4" style={{ display: 'inline', marginRight: 6 }} /> {appointment.hospital || 'Digital Teleconsultation'}</span>
                    </div>
                </div>

                <div className="info-group">
                    <label>Live Queue Status</label>
                    <div className="queue-card">
                        <div className="queue-info">
                            <span className="q-pos">#2</span>
                            <div>
                                <strong>Next in Queue</strong>
                                <p>Dr. {appointment.doctor} is completing session #1</p>
                            </div>
                        </div>
                        <div className="wait-time">~12 mins est. wait</div>
                    </div>
                </div>

                <div className="info-group">
                    <label>Patient Details</label>
                    <div className="patient-box">
                        <p><strong>Name:</strong> {user?.name || 'Patient'} (You)</p>
                        <p><strong>Age:</strong> {user?.age || '25'}</p>
                    </div>
                </div>

                <div className="actions">
                    <button
                        className="join-btn"
                        onClick={() => navigate('/teleconsultation', { state: { doctor: appointment.doctor } })}
                    >
                        <Video size={18} style={{ display: 'inline', marginRight: 8 }} />
                        Join Teleconsultation
                    </button>
                    <button className="msg-btn" onClick={() => navigate('/chat')}>
                        <MessageSquare size={18} style={{ display: 'inline', marginRight: 8 }} />
                        Chat with Assistant
                    </button>
                </div>
            </div>

            <style>{`
                .details-screen {
                    min-height: 100vh;
                    background: transparent;
                    padding: 2rem 1.5rem 5rem 1.5rem;
                    color: var(--text-dark);
                }

                .header {
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                    margin-bottom: 2rem;
                }

                .header h1 {
                    margin: 0;
                    font-size: 1.6rem;
                    font-weight: 800;
                    color: #f8fafc;
                }

                .back-btn {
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

                .back-btn:hover {
                    border-color: var(--primary-color);
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
                }

                .card {
                    padding: 1.75rem;
                }

                .doctor-header {
                    display: flex;
                    gap: 1.25rem;
                    margin-bottom: 1.75rem;
                    padding-bottom: 1.5rem;
                    border-bottom: 1px solid var(--border-glass);
                    align-items: center;
                }

                .doctor-img {
                    width: 72px;
                    height: 72px;
                    background: rgba(6, 182, 212, 0.12);
                    border: 1px solid var(--border-glow);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .doctor-info h2 { margin: 0 0 4px 0; font-size: 1.3rem; color: #f8fafc; }
                .doctor-info p { margin: 0 0 8px 0; font-size: 0.9rem; color: var(--primary-color); font-weight: 600; }
                
                .status-badge {
                    padding: 4px 12px;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    display: inline-block;
                }
                .status-badge.upcoming { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
                .status-badge.pending { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
                .status-badge.cancelled { background: rgba(244, 63, 94, 0.15); color: #fca5a5; border: 1px solid rgba(244, 63, 94, 0.3); }

                .info-group { margin-bottom: 1.5rem; }
                .info-group label {
                    display: block;
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    color: var(--text-muted);
                    margin-bottom: 8px;
                    font-weight: 700;
                }

                .info-row {
                    display: flex;
                    gap: 1.5rem;
                    font-size: 0.95rem;
                    color: #f8fafc;
                }

                .patient-box {
                    background: rgba(11, 15, 25, 0.5);
                    border: 1px solid var(--border-glass);
                    padding: 12px 16px;
                    border-radius: var(--radius-sm);
                }

                .patient-box p {
                    margin: 4px 0;
                    color: #e2e8f0;
                    font-size: 0.95rem;
                }

                .queue-card {
                    background: rgba(6, 182, 212, 0.1);
                    border: 1px solid var(--border-glow);
                    border-radius: var(--radius-sm);
                    padding: 14px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .queue-info {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                }

                .q-pos {
                    background: var(--primary-gradient);
                    color: white;
                    width: 38px;
                    height: 38px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 800;
                    font-size: 0.95rem;
                    box-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
                }

                .queue-info strong { display: block; font-size: 0.9rem; color: #f8fafc; }
                .queue-info p { font-size: 0.8rem; color: var(--primary-color); margin: 2px 0 0 0; }

                .wait-time {
                    font-size: 0.8rem;
                    font-weight: 700;
                    color: #67e8f9;
                    background: rgba(6, 182, 212, 0.2);
                    padding: 6px 12px;
                    border-radius: 20px;
                }

                .actions { 
                    margin-top: 2rem; 
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                }

                .join-btn {
                    width: 100%;
                    padding: 16px;
                    background: var(--emerald-gradient);
                    color: white;
                    border: none;
                    border-radius: var(--radius-sm);
                    font-weight: 800;
                    cursor: pointer;
                    font-size: 1rem;
                    box-shadow: 0 4px 18px rgba(16, 185, 129, 0.4);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .msg-btn {
                    width: 100%;
                    padding: 15px;
                    background: rgba(19, 27, 46, 0.7);
                    border: 1px solid var(--border-glass);
                    color: #f8fafc;
                    border-radius: var(--radius-sm);
                    font-weight: 700;
                    cursor: pointer;
                    font-size: 0.95rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .msg-btn:hover {
                    border-color: var(--primary-color);
                }
            `}</style>
        </div>
    );
};

export default AppointmentDetailsScreen;

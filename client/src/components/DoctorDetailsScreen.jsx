import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Share2, UserCheck, Hospital, Star, MapPin, Clock, Calendar, CheckCircle2 } from 'lucide-react';

const DoctorDetailsScreen = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const doctor = state?.doctor;

    if (!doctor) {
        return (
            <div className="error-screen fade-in">
                <p>Doctor details not found.</p>
                <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
                <style>{`
            .error-screen {
                min-height: 100vh;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 1.5rem;
                color: #f8fafc;
            }
            button {
                padding: 12px 28px;
                background: var(--primary-gradient);
                color: white;
                border: none;
                border-radius: var(--radius-sm);
                font-weight: 700;
                cursor: pointer;
            }
        `}</style>
            </div>
        );
    }

    const handleBook = () => {
        navigate('/appointments', {
            state: {
                mode: 'tele',
                doctor: doctor.name,
                reason: 'Consultation'
            }
        });
    };

    return (
        <div className="details-screen fade-in">
            <header className="header">
                <button className="back-btn" onClick={() => navigate(-1)} title="Go Back">
                  <ArrowLeft size={20} />
                </button>
                <h1>Doctor Details</h1>
                <button className="share-btn" title="Share Profile">
                  <Share2 size={20} color="#06b6d4" />
                </button>
            </header>

            <div className="scroll-content">
                {/* Profile Card */}
                <div className="profile-card glass-card">
                    <div className="avatar">
                      {doctor.type === 'Hospital' ? <Hospital size={44} color="#06b6d4" /> : <UserCheck size={44} color="#06b6d4" />}
                    </div>
                    <h2>{doctor.name}</h2>
                    <p className="specialty">{doctor.specialty || doctor.role}</p>
                    <div className="stats-row">
                        <div className="stat">
                            <span className="val"><Star size={16} color="#f59e0b" style={{ display: 'inline', marginRight: 4 }} />{doctor.rating || '4.9'}</span>
                            <span className="label">Rating</span>
                        </div>
                        <div className="divider"></div>
                        <div className="stat">
                            <span className="val">10+</span>
                            <span className="label">Years Exp</span>
                        </div>
                        <div className="divider"></div>
                        <div className="stat">
                            <span className="val">500+</span>
                            <span className="label">Patients</span>
                        </div>
                    </div>
                </div>

                {/* About Section */}
                <div className="section">
                    <h3>About Specialist</h3>
                    <div className="glass-card bio-box">
                        <p className="bio">
                            {doctor.name} is a highly experienced practitioner dedicated to offering top-tier clinical healthcare.
                            Specialized in patient-centric diagnosis, modern therapeutic approaches, and comprehensive digital consultations.
                        </p>
                    </div>
                </div>

                {/* Availability Section */}
                <div className="section">
                    <h3>Consultation Hours</h3>
                    <div className="availability-card glass-card">
                        <div className="day-row">
                            <span className="day"><Calendar size={16} color="#06b6d4" /> Mon - Fri</span>
                            <span className="time">09:00 AM - 05:00 PM</span>
                        </div>
                        <div className="day-row">
                            <span className="day"><Calendar size={16} color="#06b6d4" /> Sat</span>
                            <span className="time">10:00 AM - 02:00 PM</span>
                        </div>
                        <div className="next-available">
                            <CheckCircle2 size={16} color="#10b981" /> Next Available Slot: Today at 2:30 PM
                        </div>
                    </div>
                </div>

                {/* Location Section */}
                <div className="section">
                    <h3>Facility Location</h3>
                    <div className="location-card glass-card">
                        <div className="loc-icon">
                          <MapPin size={22} color="#06b6d4" />
                        </div>
                        <div>
                            <h4>{doctor.hospital || doctor.location || 'MedAsist General Center'}</h4>
                            <p>123 Healthcare Boulevard, Tech City</p>
                        </div>
                    </div>
                </div>

                <div className="spacer"></div>
            </div>

            {/* Bottom Action */}
            <div className="bottom-bar glass-card">
                <div className="price-info">
                    <span>Consultation Fee</span>
                    <h4>₹500.00</h4>
                </div>
                <button className="book-btn" onClick={handleBook}>Book Appointment</button>
            </div>

            <style>{`
        .details-screen {
            min-height: 100vh;
            background: transparent;
            display: flex;
            flex-direction: column;
            color: var(--text-dark);
        }

        .header {
            padding: 2rem 1.5rem 1rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .header h1 {
            font-size: 1.5rem;
            font-weight: 800;
            color: #f8fafc;
            margin: 0;
        }

        .back-btn, .share-btn {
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

        .back-btn:hover, .share-btn:hover {
            border-color: var(--primary-color);
            box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
        }

        .scroll-content {
            flex: 1;
            padding: 1rem 1.5rem 6rem;
        }

        .profile-card {
            padding: 2rem 1.5rem;
            text-align: center;
            margin-bottom: 1.75rem;
        }

        .avatar {
            width: 84px;
            height: 84px;
            background: rgba(6, 182, 212, 0.12);
            border: 1px solid var(--border-glow);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1.25rem;
            box-shadow: 0 0 25px rgba(6, 182, 212, 0.25);
        }

        .profile-card h2 {
            margin: 0;
            font-size: 1.5rem;
            color: #f8fafc;
        }

        .specialty {
            color: var(--primary-color);
            font-size: 0.95rem;
            font-weight: 600;
            margin: 0.4rem 0 1.5rem;
        }

        .stats-row {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 1.75rem;
        }

        .stat {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }

        .val {
            font-weight: 800;
            color: #f8fafc;
            font-size: 1.05rem;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .label {
            font-size: 0.75rem;
            color: var(--text-dim);
        }

        .divider {
            width: 1px;
            height: 32px;
            background: var(--border-glass);
        }

        .section {
            margin-bottom: 1.75rem;
        }

        .section h3 {
            font-size: 1.05rem;
            color: #f8fafc;
            margin-bottom: 0.9rem;
            font-weight: 700;
        }

        .bio-box {
            padding: 1.25rem;
        }

        .bio {
            color: var(--text-muted);
            font-size: 0.95rem;
            line-height: 1.65;
            margin: 0;
        }

        .location-card {
            padding: 1.25rem;
            display: flex;
            align-items: center;
            gap: 1.25rem;
        }

        .loc-icon {
            width: 44px;
            height: 44px;
            background: rgba(6, 182, 212, 0.12);
            border: 1px solid var(--border-glow);
            border-radius: var(--radius-sm);
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }

        .location-card h4 {
            margin: 0;
            font-size: 1rem;
            color: #f8fafc;
        }

        .location-card p {
            margin: 4px 0 0;
            font-size: 0.85rem;
            color: var(--text-dim);
        }

        .availability-card {
            padding: 1.25rem;
        }

        .day-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 0.9rem;
            font-size: 0.9rem;
        }

        .day {
          font-weight: 600;
          color: #f8fafc;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .time { color: var(--text-dim); }

        .next-available {
            margin-top: 1rem;
            padding-top: 1rem;
            border-top: 1px solid var(--border-glass);
            font-size: 0.88rem;
            color: #34d399;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .bottom-bar {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            max-width: 1200px;
            margin: 0 auto;
            padding: 1.25rem 1.75rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-radius: 24px 24px 0 0;
            z-index: 100;
        }

        .price-info span {
            display: block;
            font-size: 0.8rem;
            color: var(--text-dim);
        }

        .price-info h4 {
            margin: 2px 0 0 0;
            font-size: 1.4rem;
            font-weight: 800;
            color: var(--primary-color);
        }

        .book-btn {
            padding: 14px 32px;
            background: var(--primary-gradient);
            color: white;
            border: none;
            border-radius: var(--radius-md);
            font-weight: 800;
            font-size: 1rem;
            cursor: pointer;
            box-shadow: 0 4px 18px rgba(6, 182, 212, 0.4);
        }
      `}</style>
        </div>
    );
};

export default DoctorDetailsScreen;

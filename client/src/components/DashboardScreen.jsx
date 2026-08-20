import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';
import { 
  ShieldAlert, 
  Stethoscope, 
  Video, 
  Pill, 
  Activity, 
  Clock, 
  Camera, 
  MapPin, 
  Bell, 
  LogOut, 
  Bot, 
  Sparkles, 
  LayoutGrid, 
  MessageSquare, 
  Calendar, 
  User, 
  Hospital, 
  UserCheck, 
  Lock, 
  ArrowRight,
  Wind,
  Star,
  Sun,
  Moon
} from 'lucide-react';

const getFeatures = (t) => [
  { id: 'symptom', title: t('symptom_checker'), icon: Stethoscope, guestReady: true },
  { id: 'tele', title: t('teleconsultation'), icon: Video },
  { id: 'medicine-finder', title: t('medicine_finder'), icon: Pill, guestReady: true },
  { id: 'monitor', title: t('health_monitoring'), icon: Activity, guestReady: true },
  { id: 'meds', title: t('medication_reminders'), icon: Clock },
  { id: 'scan', title: t('scan_report'), icon: Camera, guestReady: true },
  { id: 'map', title: t('nearby_hospitals'), icon: MapPin, guestReady: true },
];

const NEARBY_DATA = [
  {
    id: 1,
    name: "Dr. Albert Flores",
    type: "Doctor",
    specialty: "Cardiologist",
    rating: "4.8",
    location: "St. Mary's Hospital (2km)",
    hospital: "St. Mary's Hospital"
  },
  {
    id: 2,
    name: "City General Hospital",
    type: "Hospital",
    specialty: "Emergency & Trauma",
    rating: "4.5",
    location: "Downtown (5km)",
    hospital: "City General"
  },
  {
    id: 3,
    name: "Dr. Kristin Watson",
    type: "Doctor",
    specialty: "Dentist",
    rating: "4.9",
    location: "Watson Clinic (1.2km)",
    hospital: "Watson Clinic"
  }
];

const DashboardScreen = () => {
  const { user, logout } = useAuth();
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const [theme, setTheme] = useState(() => localStorage.getItem('app-theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const FEATURES = getFeatures(t);
  const [modalContent, setModalContent] = useState({ title: '', msg: '' });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleFeatureClick = (feature) => {
    // 1. Guest Check for restricted features
    if (user?.isGuest && !feature.guestReady) {
      setModalContent({
        title: 'Sign In Required',
        msg: `You need to sign in to access ${feature.title}.`
      });
      setShowModal(true);
      return;
    }

    // 2. Navigation
    if (feature.id === 'symptom') {
      navigate('/chat');
      return;
    }
    if (feature.id === 'scan') {
      navigate('/scanner');
      return;
    }
    if (feature.id === 'tele') {
      navigate('/appointments', { state: { mode: 'tele' } });
      return;
    }
    if (feature.id === 'medicine-finder') {
      navigate('/medicines');
      return;
    }
    if (feature.id === 'map') {
      navigate('/map');
      return;
    }
    if (feature.id === 'monitor') {
      navigate('/monitor');
      return;
    }
    if (feature.id === 'meds') {
      navigate('/reminders');
      return;
    }

    // 3. Coming Soon for others
    setModalContent({
      title: 'Coming Soon',
      msg: `${feature.title} is currently under development.`
    });
    setShowModal(true);
  };

  const handleNotificationClick = async () => {
    // Guest check
    if (user?.isGuest) {
      setModalContent({ title: 'Notifications', msg: 'Please sign in to view your appointments.' });
      setShowModal(true);
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      const apiUrl = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:5000/api/appointments'
        : '/api/appointments';
      const res = await fetch(apiUrl, {
        headers: { 'x-auth-token': token }
      });
      const data = await res.json();

      if (Array.isArray(data) && data.length > 0) {
        // Get latest appointment
        const latest = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        setModalContent({
          title: '🔔 New Notification',
          msg: `✅ Appointment Confirmed!\n\n👨‍⚕️ Doctor: ${latest.doctor}\n📅 Date: ${new Date(latest.date).toLocaleString()}\n📝 Reason: ${latest.reason}`
        });
      } else {
        setModalContent({
          title: 'Notifications',
          msg: 'You have no new notifications.'
        });
      }
      setShowModal(true);
    } catch (err) {
      console.error(err);
      setModalContent({ title: 'Error', msg: 'Failed to fetch notifications.' });
      setShowModal(true);
    }
  };

  const handleSuggestionClick = (item) => {
    navigate('/doctor-details', { state: { doctor: item } });
  };

  return (
    <div className="dashboard">
      {/* Modal Overlay */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content fade-in">
            <h3>{modalContent.title}</h3>
            <p>{modalContent.msg}</p>
            <div className="modal-actions">
              {modalContent.title === 'Sign In Required' && (
                <button className="primary-modal-btn" onClick={() => logout()}>Sign In Now</button>
              )}
              <button className="close-modal-btn" onClick={() => setShowModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <header className="dash-header">
        <div>
          <span className="greeting">{t('greeting')},</span>
          <h2>{user?.name || 'User'}!</h2>
        </div>
        <div className="header-actions">
          <button className="theme-toggle-btn" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}>
            {theme === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#0284c7" />}
          </button>
          <button className="notif-btn" onClick={handleNotificationClick} title="Notifications">
            <Bell size={20} />
          </button>
          <button className="logout-btn" onClick={(e) => { e.stopPropagation(); handleLogout(); }} title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="banner">
        <div className="banner-content">
          <h3>Discover Our Healthcare<br />Chat Assistant</h3>
          <button className="banner-btn" onClick={() => navigate('/chat')}>
            <ArrowRight size={20} />
          </button>
        </div>
        <div className="banner-icon">
          <Bot size={36} color="#06b6d4" />
        </div>
      </div>

      <div className="climate-widget glass slide-up">
        <div className="climate-main">
          <div className="aqi-circle">
            <span className="aqi-val">42</span>
            <span className="aqi-label">AQI</span>
          </div>
          <div className="climate-details">
            <h4>Chennai, TN</h4>
            <p>● {language === 'en' ? 'Good Air Quality' : 'நல்ல காற்றுத் தரம்'}</p>
          </div>
        </div>
        <div className="health-alert">
          <span className="alert-icon">
            <Wind size={18} color="#10b981" />
          </span>
          <p>{language === 'en' ? 'Perfect for outdoor activities. Low pollen levels.' : 'வெளிப்புற நடவடிக்கைகளுக்கு ஏற்றது. குறைந்த மகரந்த அளவு.'}</p>
        </div>
      </div>

      <div className="section">
        <h3>{t('features')}</h3>
        <div className="feature-grid">
          {FEATURES.map(f => {
            const IconComponent = f.icon;
            return (
              <button
                key={f.id}
                className="feature-card"
                onClick={() => handleFeatureClick(f)}
              >
                <span className="f-icon" style={{ opacity: (user?.isGuest && !f.guestReady) ? 0.5 : 1 }}>
                  <IconComponent size={26} color="#06b6d4" />
                  {(user?.isGuest && !f.guestReady) && (
                    <span className="lock-badge">
                      <Lock size={12} color="#f43f5e" />
                    </span>
                  )}
                </span>
                <span className="f-title">{f.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="section">
        <h3>Doctors & Hospitals Near You</h3>
        <div className="suggestions-scroll">
          {NEARBY_DATA.map(item => (
            <div key={item.id} className="suggestion-card" onClick={() => handleSuggestionClick(item)}>
              <div className="sug-icon">
                {item.type === 'Hospital' ? <Hospital size={22} color="#06b6d4" /> : <UserCheck size={22} color="#10b981" />}
              </div>
              <div className="sug-info">
                <h4>{item.name}</h4>
                <span>{item.specialty} • {item.rating} <Star size={12} color="#f59e0b" fill="#f59e0b" style={{ display: 'inline' }} /></span>
                <p className="sug-loc">{item.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bottom-nav">
        <button className="nav-item active" onClick={() => navigate('/dashboard')}>
          <LayoutGrid size={22} />
        </button>
        <button className="nav-item" onClick={() => navigate('/chat')}>
          <MessageSquare size={22} />
        </button>
        <button className="nav-item" onClick={() => navigate('/my-appointments')}>
          <Calendar size={22} />
        </button>
        <button className="nav-item" onClick={() => navigate('/profile')}>
          <User size={22} />
        </button>
      </div>

      <button className="sos-fab" onClick={() => navigate('/emergency')}>
        <ShieldAlert className="sos-icon-svg" size={24} />
        <span className="sos-text">SOS</span>
      </button>

      <style>{`
        .dashboard {
          height: 100%;
          min-height: 100vh;
          background: transparent;
          padding: 2rem 1.5rem 6rem 1.5rem;
          overflow-y: auto;
          color: var(--text-dark);
          position: relative;
        }

        .dash-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding: 1rem 1.5rem;
          background: rgba(19, 27, 46, 0.6);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-sm);
        }

        .header-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .greeting {
          color: var(--text-muted);
          font-size: 0.9rem;
          font-weight: 500;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        h2 {
          color: var(--text-dark);
          font-size: 1.6rem;
          font-weight: 800;
          background: linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .notif-btn, .logout-btn, .theme-toggle-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(30, 41, 59, 0.8);
          border: 1px solid var(--border-glass);
          color: var(--text-dark);
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .notif-btn:hover, .logout-btn:hover, .theme-toggle-btn:hover {
          background: rgba(6, 182, 212, 0.2);
          border-color: var(--primary-color);
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
          transform: translateY(-2px);
        }

        .banner {
          background: linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(6, 182, 212, 0.3);
          border-radius: var(--radius-lg);
          padding: 1.75rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          color: white;
          box-shadow: var(--shadow-cyan);
          position: relative;
          overflow: hidden;
        }

        .banner::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, transparent 60%);
          pointer-events: none;
        }

        .banner-content h3 {
          font-size: 1.3rem;
          font-weight: 700;
          margin-bottom: 0.75rem;
          line-height: 1.3;
          background: linear-gradient(135deg, #ffffff 0%, #67e8f9 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .banner-btn {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: var(--primary-gradient);
          color: white;
          border: none;
          font-weight: bold;
          font-size: 1.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4);
          transition: all 0.25s ease;
        }

        .banner-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 20px rgba(6, 182, 212, 0.6);
        }

        .banner-icon {
          font-size: 3rem;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.15);
          width: 72px;
          height: 72px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(10px);
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        @media (min-width: 900px) {
          .dashboard-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        .climate-widget {
          margin-bottom: 2rem;
          padding: 1.5rem;
          border-radius: var(--radius-md);
          background: rgba(19, 27, 46, 0.6);
          border: 1px solid var(--border-glass);
          display: flex;
          flex-direction: column;
          gap: 1rem;
          backdrop-filter: blur(12px);
        }

        .climate-main {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .aqi-circle {
          width: 60px;
          height: 60px;
          background: var(--emerald-gradient);
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 4px 20px rgba(16, 185, 129, 0.4);
          border: 2px solid rgba(255, 255, 255, 0.2);
        }

        .aqi-val { font-weight: 800; font-size: 1.25rem; line-height: 1; }
        .aqi-label { font-size: 0.65rem; font-weight: 700; opacity: 0.9; letter-spacing: 1px; }

        .climate-details h4 { font-size: 1.1rem; margin: 0; color: #f8fafc; font-weight: 700; }
        .climate-details p { font-size: 0.85rem; color: #34d399; font-weight: 600; margin-top: 4px; }

        .health-alert {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.25);
          padding: 10px 14px;
          border-radius: var(--radius-sm);
        }

        .health-alert p { font-size: 0.825rem; color: #a7f3d0; margin: 0; font-weight: 500; }

        .section h3 {
          font-size: 1.2rem;
          margin-bottom: 1.25rem;
          color: #f1f5f9;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 14px;
          margin-bottom: 2.25rem;
        }

        @media (min-width: 600px) {
          .feature-grid {
            grid-template-columns: repeat(4, 1fr);
            gap: 18px;
          }
        }

        @media (min-width: 1000px) {
          .feature-grid {
            grid-template-columns: repeat(7, 1fr);
          }
        }

        .feature-card {
          background: rgba(19, 27, 46, 0.65);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-md);
          padding: 16px 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .feature-card:hover {
          background: rgba(28, 39, 64, 0.9);
          border-color: var(--border-glow);
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(6, 182, 212, 0.25);
        }

        .f-icon {
          font-size: 2rem;
          display: inline-block;
          transition: transform 0.3s ease;
          position: relative;
        }

        .feature-card:hover .f-icon {
          transform: scale(1.15);
        }

        .f-title {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 600;
          line-height: 1.3;
        }

        .suggestions-scroll {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
          margin-bottom: 2rem;
        }

        @media (min-width: 768px) {
          .suggestions-scroll {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .suggestion-card {
          background: rgba(19, 27, 46, 0.65);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-glass);
          padding: 1rem;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          gap: 14px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .suggestion-card:hover {
          background: rgba(28, 39, 64, 0.9);
          border-color: var(--border-glow);
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        }

        .sug-icon {
          width: 48px;
          height: 48px;
          background: rgba(30, 41, 59, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
        }

        .sug-info h4 {
          font-size: 0.95rem;
          color: #f8fafc;
          margin-bottom: 3px;
        }

        .sug-info span {
          font-size: 0.8rem;
          color: var(--text-muted);
          display: block;
          margin-bottom: 4px;
        }

        .sug-loc {
          font-size: 0.75rem;
          color: var(--primary-color);
          font-weight: 600;
        }

        .bottom-nav {
          position: fixed;
          bottom: 1.5rem;
          left: 50%;
          transform: translateX(-50%);
          width: calc(100% - 3rem);
          max-width: 460px;
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 40px;
          display: flex;
          justify-content: space-around;
          padding: 8px 16px;
          box-shadow: 0 10px 35px rgba(0, 0, 0, 0.6);
          z-index: 99;
        }

        .nav-item {
          background: none;
          border: none;
          font-size: 1.4rem;
          color: var(--text-dim);
          padding: 10px 18px;
          cursor: pointer;
          border-radius: 30px;
          transition: all 0.3s ease;
        }

        .nav-item:hover {
          color: var(--text-dark);
        }

        .nav-item.active {
          background: var(--primary-gradient);
          color: white;
          box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4);
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(9, 13, 22, 0.8);
          backdrop-filter: blur(10px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
        }

        .modal-content {
          background: rgba(19, 27, 46, 0.95);
          border: 1px solid var(--border-glow);
          padding: 2rem;
          border-radius: var(--radius-lg);
          text-align: center;
          width: 100%;
          max-width: 360px;
          box-shadow: var(--shadow-luxury);
        }

        .modal-content h3 {
          margin-bottom: 0.75rem;
          color: #f8fafc;
          font-size: 1.25rem;
        }

        .modal-content p {
          color: var(--text-muted);
          margin-bottom: 1.75rem;
          white-space: pre-line;
          line-height: 1.6;
          font-size: 0.9rem;
        }

        .modal-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .primary-modal-btn {
          padding: 14px;
          background: var(--primary-gradient);
          color: white;
          border: none;
          border-radius: var(--radius-sm);
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4);
        }

        .close-modal-btn {
          padding: 12px;
          background: rgba(30, 41, 59, 0.8);
          color: var(--text-dark);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-sm);
          font-weight: 600;
          cursor: pointer;
        }

        .lock-badge {
          font-size: 0.75rem;
          position: absolute;
          top: -6px;
          right: -6px;
          background: rgba(15, 23, 42, 0.9);
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .sos-fab {
          position: fixed;
          bottom: 6rem;
          right: 2rem;
          background: var(--rose-gradient);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 50px;
          padding: 14px 24px;
          display: flex;
          align-items: center;
          gap: 10px;
          box-shadow: 0 8px 30px rgba(244, 63, 94, 0.5);
          cursor: pointer;
          z-index: 100;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          animation: sosPulse 2.5s infinite;
        }

        .sos-fab:active {
          transform: scale(0.92);
        }

        .sos-icon-svg {
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
        }

        .sos-text {
          font-weight: 800;
          font-size: 1rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        @keyframes sosPulse {
          0% {
            box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.6);
            transform: scale(1);
          }
          70% {
            box-shadow: 0 0 0 22px rgba(244, 63, 94, 0);
            transform: scale(1.05);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(244, 63, 94, 0);
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardScreen;

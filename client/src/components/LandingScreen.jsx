import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  Activity, ShieldCheck, Pill, Camera, Bot, Calendar, Heart, 
  AlertTriangle, ArrowRight, UserCheck, Sparkles, Phone, MapPin, CheckCircle, User, LogOut
} from 'lucide-react';

const LandingScreen = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="website-container">
      {/* Top Navbar Header */}
      <header className="website-nav glass-nav">
        <div className="nav-brand" onClick={() => navigate('/')}>
          <div className="brand-icon-box">
            <Activity size={24} className="brand-icon" />
          </div>
          <span className="brand-name">MedAsist</span>
          <span className="brand-tag">AI HEALTH</span>
        </div>

        <nav className="nav-links">
          <span onClick={() => navigate('/medicines')}>Tablet Finder</span>
          <span onClick={() => navigate('/reminders')}>Medication Schedule</span>
          <span onClick={() => navigate('/appointments')}>Teleconsultation</span>
          <span onClick={() => navigate('/map')}>Hospitals & Directions</span>
          <span onClick={() => navigate('/emergency')}>Emergency SOS</span>
        </nav>

        <div className="nav-actions">
          {user ? (
            <div className="user-profile-header">
              <button className="profile-badge-btn" onClick={() => navigate('/profile')} title="View Patient Profile">
                <div className="avatar-circle">
                  <User size={16} color="#06b6d4" />
                </div>
                <span className="user-profile-name">{user.name || 'My Profile'}</span>
              </button>
              <button className="logout-nav-btn" onClick={logout} title="Sign Out">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="auth-btn-group">
              <button className="login-nav-btn" onClick={() => navigate('/login')}>
                Sign In
              </button>
              <button className="signup-nav-btn" onClick={() => navigate('/signup')}>
                Sign Up Free
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="bg-orb orb-1" />
        <div className="bg-orb orb-2" />

        <motion.div 
          className="hero-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="hero-badge">
            <Sparkles size={16} color="#06b6d4" />
            <span>Next-Gen Healthcare Management System</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="hero-title">
            Intelligent AI Healthcare Portal for <span className="gradient-text">Patients & Doctors</span>
          </motion.h1>

          <motion.p variants={itemVariants} className="hero-subtitle">
            Manage daily medication schedules with sound alarms, scan prescriptions with AI, consult specialist doctors 24/7, and access instant emergency assistance.
          </motion.p>

          <motion.div variants={itemVariants} className="hero-actions">
            {user ? (
              <>
                <button className="hero-primary-btn" onClick={() => navigate('/reminders')}>
                  <span>Medication Reminders</span>
                  <ArrowRight size={20} />
                </button>
                <button className="hero-secondary-btn" onClick={() => navigate('/profile')}>
                  <span>View Patient Profile</span>
                </button>
              </>
            ) : (
              <>
                <button className="hero-primary-btn" onClick={() => navigate('/login')}>
                  <span>Sign In to Portal</span>
                  <ArrowRight size={20} />
                </button>
                <button className="hero-secondary-btn" onClick={() => navigate('/signup')}>
                  <span>Create Account</span>
                </button>
              </>
            )}
          </motion.div>

          {/* Quick Metrics Bar */}
          <motion.div variants={itemVariants} className="metrics-bar glass-card">
            <div className="metric-item">
              <h4>100%</h4>
              <p>Adherence Tracking</p>
            </div>
            <div className="metric-divider" />
            <div className="metric-item">
              <h4>24 / 7</h4>
              <p>AI Clinical Assistant</p>
            </div>
            <div className="metric-divider" />
            <div className="metric-item">
              <h4>Instant</h4>
              <p>108 Emergency SOS</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Core Services Section */}
      <section id="features" className="services-section">
        <div className="section-header">
          <h2>Integrated Clinical Features</h2>
          <p>Everything you need for smart digital health monitoring and care</p>
        </div>

        <div className="services-grid">
          <div className="service-card glass-card" onClick={() => navigate('/medicines')}>
            <div className="service-icon-box cyan">
              <Pill size={28} />
            </div>
            <h3>Medicine & Tablet Directory</h3>
            <p>Search pharmaceutical drugs, therapeutic uses, dosage, and verified side effect profiles.</p>
            <span className="card-link">Search Medicines <ArrowRight size={14} /></span>
          </div>

          <div className="service-card glass-card" onClick={() => navigate('/reminders')}>
            <div className="service-icon-box blue">
              <ShieldCheck size={28} />
            </div>
            <h3>Medication Schedule & Sound Alarms</h3>
            <p>Daily dosage tracking, adherence rings, Web Audio alarm chimes, and browser push notifications.</p>
            <span className="card-link">Open Reminders <ArrowRight size={14} /></span>
          </div>

          <div className="service-card glass-card" onClick={() => navigate('/scanner')}>
            <div className="service-icon-box blue">
              <Camera size={28} />
            </div>
            <h3>AI Report & Prescription Scanner</h3>
            <p>Scan medical lab reports & prescriptions using AI OCR to auto-extract dosage and medicines.</p>
            <span className="card-link">Open Scanner <ArrowRight size={14} /></span>
          </div>

          <div className="service-card glass-card" onClick={() => navigate('/chat')}>
            <div className="service-icon-box purple">
              <Bot size={28} />
            </div>
            <h3>AI Medical Assistant</h3>
            <p>24/7 symptom checker and preliminary medical guidance powered by Gemini AI engine.</p>
            <span className="card-link">Open AI Assistant <ArrowRight size={14} /></span>
          </div>

          <div className="service-card glass-card" onClick={() => navigate('/appointments')}>
            <div className="service-icon-box green">
              <Calendar size={28} />
            </div>
            <h3>Doctor Appointments & Teleconsultation</h3>
            <p>Book verified specialists and conduct live HD video consultations from anywhere.</p>
            <span className="card-link">Open Appointments <ArrowRight size={14} /></span>
          </div>

          <div className="service-card glass-card" onClick={() => navigate('/monitor')}>
            <div className="service-icon-box rose">
              <Heart size={28} />
            </div>
            <h3>Health Vitals Monitor</h3>
            <p>Track heart rate, blood pressure, SpO2, and blood glucose level trends in real time.</p>
            <span className="card-link">Open Health Monitor <ArrowRight size={14} /></span>
          </div>

          <div className="service-card glass-card" onClick={() => navigate('/emergency')}>
            <div className="service-icon-box amber">
              <AlertTriangle size={28} />
            </div>
            <h3>Emergency SOS & Hospital Map</h3>
            <p>Single-tap 108 emergency dispatch and live map locator for nearby hospitals & pharmacies.</p>
            <span className="card-link">Open Emergency SOS <ArrowRight size={14} /></span>
          </div>
        </div>
      </section>

      {/* Website Footer */}
      <footer className="website-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="brand-icon-box">
              <Activity size={24} className="brand-icon" />
            </div>
            <span className="brand-name">MedAsist</span>
            <p>Intelligent digital healthcare & medication compliance engine.</p>
          </div>

          <div className="footer-nav">
            <h4>Quick Links</h4>
            <Link to="/login">Sign In</Link>
            <Link to="/signup">Register Account</Link>
            <a href="#features">Clinical Services</a>
          </div>

          <div className="footer-contact">
            <h4>Emergency Contact</h4>
            <p><Phone size={16} color="#f43f5e" /> Emergency SOS: 108 / 112</p>
            <p><MapPin size={16} color="#06b6d4" /> 24/7 Medical Care Assistance</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} MedAsist AI Healthcare. All rights reserved.</p>
        </div>
      </footer>

      <style>{`
        .website-container {
          min-height: 100vh;
          width: 100%;
          background: #070a13;
          color: #f8fafc;
          overflow-x: hidden;
          font-family: inherit;
        }

        .website-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          z-index: 100;
          background: rgba(13, 20, 36, 0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .nav-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }

        .brand-icon-box {
          width: 40px;
          height: 40px;
          background: rgba(6, 182, 212, 0.15);
          border: 1px solid rgba(6, 182, 212, 0.4);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .brand-icon { color: #06b6d4; }

        .brand-name {
          font-size: 1.4rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          background: linear-gradient(135deg, #ffffff 0%, #38bdf8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .brand-tag {
          background: rgba(6, 182, 212, 0.15);
          color: #06b6d4;
          border: 1px solid rgba(6, 182, 212, 0.3);
          font-size: 0.65rem;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 20px;
          letter-spacing: 0.05em;
        }

        .nav-links {
          display: flex;
          gap: 28px;
        }

        .nav-links a {
          color: #94a3b8;
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 600;
          transition: color 0.2s;
        }

        .nav-links a:hover { color: #38bdf8; }

        .auth-btn-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .login-nav-btn {
          padding: 10px 22px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: #f8fafc;
          border-radius: 12px;
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .login-nav-btn:hover {
          background: rgba(6, 182, 212, 0.15);
          border-color: #06b6d4;
          color: #38bdf8;
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
        }

        .signup-nav-btn {
          padding: 10px 24px;
          background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 16px rgba(6, 182, 212, 0.4);
        }

        .signup-nav-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 22px rgba(6, 182, 212, 0.6);
        }

        .user-profile-header {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .profile-badge-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 18px 8px 10px;
          background: rgba(15, 23, 42, 0.75);
          border: 1px solid rgba(6, 182, 212, 0.35);
          border-radius: 30px;
          color: #f8fafc;
          font-size: 0.9rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
        }

        .profile-badge-btn:hover {
          background: rgba(6, 182, 212, 0.15);
          border-color: #06b6d4;
          box-shadow: 0 0 20px rgba(6, 182, 212, 0.3);
          color: #38bdf8;
        }

        .avatar-circle {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(6, 182, 212, 0.2);
          border: 1px solid rgba(6, 182, 212, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .user-profile-name {
          max-width: 140px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .logout-nav-btn {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          background: rgba(244, 63, 94, 0.12);
          border: 1px solid rgba(244, 63, 94, 0.3);
          color: #fca5a5;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .logout-nav-btn:hover {
          background: rgba(244, 63, 94, 0.25);
          border-color: #f43f5e;
          box-shadow: 0 0 15px rgba(244, 63, 94, 0.35);
          color: white;
        }

        .dashboard-btn {
          padding: 10px 22px;
          background: linear-gradient(135deg, #06b6d4 0%, #10b981 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .hero-section {
          position: relative;
          padding: 160px 20px 80px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .bg-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
          pointer-events: none;
          opacity: 0.3;
        }

        .orb-1 { width: 500px; height: 500px; background: #06b6d4; top: -100px; right: -50px; }
        .orb-2 { width: 450px; height: 450px; background: #3b82f6; top: 100px; left: -100px; }

        .hero-content {
          max-width: 860px;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 18px;
          background: rgba(6, 182, 212, 0.1);
          border: 1px solid rgba(6, 182, 212, 0.3);
          border-radius: 30px;
          color: #38bdf8;
          font-size: 0.875rem;
          font-weight: 600;
          margin-bottom: 24px;
        }

        .hero-title {
          font-size: 3.2rem;
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 20px;
          letter-spacing: -0.03em;
        }

        .gradient-text {
          background: linear-gradient(135deg, #38bdf8 0%, #06b6d4 50%, #818cf8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-subtitle {
          font-size: 1.15rem;
          color: #94a3b8;
          max-width: 680px;
          line-height: 1.6;
          margin-bottom: 36px;
        }

        .hero-actions {
          display: flex;
          gap: 16px;
          margin-bottom: 60px;
        }

        .hero-primary-btn {
          padding: 16px 36px;
          background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 1.05rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          box-shadow: 0 8px 30px rgba(6, 182, 212, 0.4);
          transition: all 0.25s ease;
        }

        .hero-primary-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 36px rgba(6, 182, 212, 0.6);
        }

        .hero-secondary-btn {
          padding: 16px 32px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: #f8fafc;
          border-radius: 14px;
          font-size: 1.05rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .hero-secondary-btn:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .metrics-bar {
          width: 100%;
          max-width: 720px;
          background: rgba(13, 20, 36, 0.75);
          backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          padding: 24px 36px;
          display: flex;
          align-items: center;
          justify-content: space-around;
        }

        .metric-item h4 {
          font-size: 1.8rem;
          font-weight: 800;
          color: #38bdf8;
          margin-bottom: 2px;
        }

        .metric-item p { color: #94a3b8; font-size: 0.875rem; }

        .metric-divider {
          width: 1px;
          height: 40px;
          background: rgba(255, 255, 255, 0.1);
        }

        .services-section {
          padding: 80px 40px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .section-header {
          text-align: center;
          margin-bottom: 48px;
        }

        .section-header h2 {
          font-size: 2.2rem;
          font-weight: 800;
          margin-bottom: 10px;
        }

        .section-header p { color: #94a3b8; font-size: 1rem; }

        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 24px;
        }

        .service-card {
          background: rgba(13, 20, 36, 0.65);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          padding: 32px 28px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
        }

        .service-card:hover {
          transform: translateY(-6px);
          border-color: rgba(6, 182, 212, 0.4);
          box-shadow: 0 12px 40px rgba(6, 182, 212, 0.2);
        }

        .service-icon-box {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
        }

        .service-icon-box.cyan { background: rgba(6, 182, 212, 0.15); color: #06b6d4; }
        .service-icon-box.blue { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
        .service-icon-box.purple { background: rgba(168, 85, 247, 0.15); color: #a855f7; }
        .service-icon-box.green { background: rgba(16, 185, 129, 0.15); color: #10b981; }
        .service-icon-box.rose { background: rgba(244, 63, 94, 0.15); color: #f43f5e; }
        .service-icon-box.amber { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }

        .service-card h3 {
          font-size: 1.2rem;
          font-weight: 700;
          margin-bottom: 10px;
          color: #f8fafc;
        }

        .service-card p {
          color: #94a3b8;
          font-size: 0.925rem;
          line-height: 1.5;
          margin-bottom: 20px;
          flex: 1;
        }

        .card-link {
          color: #38bdf8;
          font-size: 0.875rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .website-footer {
          background: #05080f;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding: 60px 40px 30px;
          margin-top: 60px;
        }

        .footer-top {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 40px;
          margin-bottom: 40px;
        }

        .footer-brand p { color: #64748b; font-size: 0.9rem; margin-top: 12px; }

        .footer-nav { display: flex; flex-direction: column; gap: 10px; }
        .footer-nav h4, .footer-contact h4 { font-size: 1rem; color: #f8fafc; margin-bottom: 8px; }
        .footer-nav a { color: #94a3b8; text-decoration: none; font-size: 0.9rem; transition: color 0.2s; }
        .footer-nav a:hover { color: #38bdf8; }

        .footer-contact p {
          color: #94a3b8;
          font-size: 0.9rem;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .footer-bottom {
          text-align: center;
          color: #475569;
          font-size: 0.85rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 24px;
        }

        @media (max-width: 768px) {
          .website-nav { padding: 0 20px; }
          .nav-links { display: none; }
          .hero-title { font-size: 2.2rem; }
          .metrics-bar { flex-direction: column; gap: 20px; }
          .metric-divider { display: none; }
        }
      `}</style>
    </div>
  );
};

export default LandingScreen;

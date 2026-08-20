import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, User, Mail, Lock, ArrowRight, Eye, EyeOff, Sparkles, Activity } from 'lucide-react';

const SignupScreen = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please verify your password.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await signup(name, email, password, loginId);
      if (!res.success) {
        setError(res.message || 'Signup failed. Please try again.');
      } else {
        const destination = location.state?.from?.pathname || '/';
        navigate(destination);
      }
    } catch (err) {
      setError(err.message || 'Signup failed. Connection error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = () => {
    loginAsGuest();
    navigate('/dashboard');
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.96, y: 30 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.07 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div className="auth-screen">
      {/* Background Glow Elements */}
      <div className="bg-glow-orb orb-1" />
      <div className="bg-glow-orb orb-2" />
      <div className="bg-grid-overlay" />

      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ scale: 1.05, x: -2 }}
        whileTap={{ scale: 0.95 }}
        className="back-btn"
        onClick={() => navigate('/')}
        title="Return to Home"
      >
        <ArrowLeft size={20} />
      </motion.button>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="glass-card auth-card"
      >
        <div className="auth-header">
          <div className="brand-badge-wrapper">
            <div className="pulse-ring" />
            <div className="brand-badge">
              <Activity size={28} className="brand-icon" />
            </div>
          </div>

          <motion.h1 variants={itemVariants}>
            Create <span className="gradient-text">Account</span>
          </motion.h1>
          <motion.p variants={itemVariants}>
            Join MedAsist for intelligent healthcare management
          </motion.p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" autoComplete="on">
          <motion.div variants={itemVariants} className="input-group">
            <label htmlFor="fullName">Full Name</label>
            <div className="input-wrapper">
              <User className="input-icon" size={18} />
              <input
                id="fullName"
                name="name"
                type="text"
                placeholder="Dr. / Mr. / Ms. Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="input-row">
            <div className="input-group half">
              <label htmlFor="loginId">User ID</label>
              <div className="input-wrapper">
                <input
                  id="loginId"
                  name="username"
                  type="text"
                  placeholder="Unique ID"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>
            <div className="input-group half">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={16} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@mail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input
                id="password"
                name="new-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="toggle-pw-btn"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="input-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input
                id="confirmPassword"
                name="confirm-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -8, height: 0 }}
                className="error-msg"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            variants={itemVariants}
            whileHover={{ scale: 1.02, boxShadow: "0 10px 30px rgba(6, 182, 212, 0.5)" }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="login-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="loading-text">Creating Account...</span>
            ) : (
              <>
                Create Account
                <ArrowRight size={18} />
              </>
            )}
          </motion.button>
        </form>

        <motion.div variants={itemVariants} className="auth-footer">
          <p>Already registered?</p>
          <Link to="/login" className="signup-link">Sign In Instead</Link>
        </motion.div>
      </motion.div>

      <style>{`
        .auth-screen {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          position: relative;
          background: #070a13;
          overflow-y: auto;
        }

        .bg-grid-overlay {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(6, 182, 212, 0.08) 1px, transparent 1px);
          background-size: 32px 32px;
          pointer-events: none;
        }

        .bg-glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          pointer-events: none;
          opacity: 0.35;
        }

        .orb-1 {
          width: 450px;
          height: 450px;
          background: radial-gradient(circle, #06b6d4 0%, #3b82f6 100%);
          top: -100px;
          right: -100px;
          animation: floatOrb 12s ease-in-out infinite alternate;
        }

        .orb-2 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, #a855f7 0%, #06b6d4 100%);
          bottom: -100px;
          left: -100px;
          animation: floatOrb 14s ease-in-out infinite alternate-reverse;
        }

        @keyframes floatOrb {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(30px, 30px) scale(1.1); }
        }

        .back-btn {
          position: absolute;
          top: 28px;
          left: 28px;
          width: 46px;
          height: 46px;
          border-radius: 14px;
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 20;
          transition: all 0.25s ease;
        }

        .back-btn:hover {
          background: rgba(6, 182, 212, 0.18);
          border-color: #06b6d4;
          box-shadow: 0 0 20px rgba(6, 182, 212, 0.3);
          color: #38bdf8;
        }

        .auth-card {
          width: 100%;
          max-width: 440px;
          background: rgba(13, 20, 36, 0.72);
          backdrop-filter: blur(28px);
          -webkit-backdrop-filter: blur(28px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px;
          padding: 36px 28px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
          z-index: 10;
          margin-top: 30px;
          margin-bottom: 30px;
        }

        .auth-header {
          text-align: center;
          margin-bottom: 22px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .brand-badge-wrapper {
          position: relative;
          margin-bottom: 12px;
        }

        .pulse-ring {
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          background: conic-gradient(from 0deg, #06b6d4, #3b82f6, #a855f7, #06b6d4);
          filter: blur(8px);
          opacity: 0.6;
          animation: spin 6s linear infinite;
        }

        @keyframes spin { 100% { transform: rotate(360deg); } }

        .brand-badge {
          position: relative;
          width: 58px;
          height: 58px;
          background: #0d172a;
          border: 1px solid rgba(6, 182, 212, 0.5);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .brand-icon {
          color: #06b6d4;
          filter: drop-shadow(0 0 8px rgba(6, 182, 212, 0.6));
        }

        .auth-header h1 {
          color: #f8fafc;
          font-size: 1.75rem;
          font-weight: 800;
          margin-bottom: 4px;
          letter-spacing: -0.02em;
        }

        .gradient-text {
          background: linear-gradient(135deg, #38bdf8 0%, #06b6d4 50%, #818cf8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .auth-header p {
          color: #94a3b8;
          font-size: 0.875rem;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .input-row { display: flex; gap: 12px; width: 100%; }
        .input-group.half { flex: 1; }

        .input-group label {
          display: block;
          color: #cbd5e1;
          font-size: 0.825rem;
          font-weight: 600;
          margin-bottom: 6px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          color: #64748b;
          transition: color 0.2s ease;
        }

        .input-wrapper input {
          width: 100%;
          padding: 12px 14px 12px 42px;
          background: rgba(7, 12, 23, 0.65);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          color: #f8fafc;
          font-size: 0.925rem;
          outline: none;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .input-group.half .input-wrapper input {
          padding-left: 14px;
        }

        .input-group.half .input-wrapper:has(.input-icon) input {
          padding-left: 38px;
        }

        .input-wrapper input::placeholder { color: #475569; }

        .input-wrapper input:focus {
          border-color: #06b6d4;
          background: rgba(15, 23, 42, 0.85);
          box-shadow: 0 0 20px rgba(6, 182, 212, 0.25), inset 0 0 10px rgba(6, 182, 212, 0.1);
        }

        .input-wrapper:focus-within .input-icon {
          color: #06b6d4;
        }

        .toggle-pw-btn {
          position: absolute;
          right: 14px;
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
        }

        .toggle-pw-btn:hover { color: #f8fafc; }

        .error-msg {
          background: rgba(244, 63, 94, 0.12);
          border: 1px solid rgba(244, 63, 94, 0.35);
          color: #fca5a5;
          padding: 10px;
          border-radius: 10px;
          font-size: 0.825rem;
          text-align: center;
          font-weight: 500;
        }

        .login-btn {
          margin-top: 6px;
          padding: 14px;
          background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 0.975rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.25s ease;
          box-shadow: 0 6px 20px rgba(6, 182, 212, 0.35);
        }

        .login-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .demo-section {
          margin-top: 16px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .divider {
          display: flex;
          align-items: center;
          text-align: center;
          color: #475569;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        .divider::before, .divider::after {
          content: '';
          flex: 1;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .divider span { padding: 0 12px; }

        .quick-demo-btn {
          padding: 11px;
          background: rgba(6, 182, 212, 0.08);
          border: 1px solid rgba(6, 182, 212, 0.3);
          border-radius: 12px;
          color: #38bdf8;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.25s ease;
        }

        .quick-demo-btn:hover {
          background: rgba(6, 182, 212, 0.18);
          border-color: #06b6d4;
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.25);
        }

        .auth-footer {
          margin-top: 20px;
          text-align: center;
          color: #94a3b8;
          font-size: 0.875rem;
        }

        .signup-link {
          display: inline-block;
          margin-top: 4px;
          color: #38bdf8;
          font-weight: 700;
          text-decoration: none;
          transition: color 0.2s;
        }

        .signup-link:hover { color: #67e8f9; text-decoration: underline; }
      `}</style>
    </div>
  );
};

export default SignupScreen;

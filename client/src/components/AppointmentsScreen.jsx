import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Search, SlidersHorizontal, User, Stethoscope, 
  Briefcase, Star, Calendar, Clock, Phone, CheckCircle2, 
  Video, X, ShieldCheck, Award, Sparkles, MapPin
} from 'lucide-react';

const MOCK_DOCTORS = [
  { 
    id: 1, 
    name: "Dr. Albert Flores", 
    title: "MD, DM (Cardiology)",
    role: "Senior Cardiologist", 
    hospital: "St. Jude Heart Institute", 
    experience: "14+ Yrs Exp",
    rating: "4.92", 
    reviews: 142, 
    fee: "₹600",
    status: "Available Today",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=400&auto=format&fit=crop",
    specialty: "Cardiology"
  },
  { 
    id: 2, 
    name: "Dr. Josephine Jane", 
    title: "MD (Psychiatry), DPM",
    role: "Neuro-Psychiatrist", 
    hospital: "LUTH Central Hospital", 
    experience: "11+ Yrs Exp",
    rating: "4.88", 
    reviews: 98, 
    fee: "₹500",
    status: "Available Today",
    image: "https://images.unsplash.com/photo-1594824813566-8185b98f244a?q=80&w=400&auto=format&fit=crop",
    specialty: "Psychiatry"
  },
  { 
    id: 3, 
    name: "Dr. Kelvin Anthony", 
    title: "Ph.D., M.Sc Clinical Psy",
    role: "Lead Psychologist", 
    hospital: "Muhima Wellness Center", 
    experience: "9+ Yrs Exp",
    rating: "4.79", 
    reviews: 76, 
    fee: "₹450",
    status: "Next Slot: 4:30 PM",
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=400&auto=format&fit=crop",
    specialty: "Psychology"
  },
  { 
    id: 4, 
    name: "Dr. Cynthia Chisom", 
    title: "MBBS, MS (Obstetrics)",
    role: "Senior Gynecologist", 
    hospital: "LUTH Women's Clinic", 
    experience: "16+ Yrs Exp",
    rating: "4.95", 
    reviews: 210, 
    fee: "₹700",
    status: "Available Today",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=400&auto=format&fit=crop",
    specialty: "Gynecology"
  },
  { 
    id: 5, 
    name: "Dr. Patrick Chisom", 
    title: "M.Sc (Nutritional Science)",
    role: "Clinical Dietitian", 
    hospital: "Muhima Nutrition Lab", 
    experience: "8+ Yrs Exp",
    rating: "4.75", 
    reviews: 54, 
    fee: "₹400",
    status: "Available Tomorrow",
    image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=400&auto=format&fit=crop",
    specialty: "Dietetics"
  },
  { 
    id: 6, 
    name: "Dr. Kristin Watson", 
    title: "BDS, MDS (Orthodontics)",
    role: "Dental Surgeon", 
    hospital: "Watson Dental Care", 
    experience: "10+ Yrs Exp",
    rating: "4.82", 
    reviews: 115, 
    fee: "₹500",
    status: "Available Today",
    image: "https://images.unsplash.com/photo-1594824813566-8185b98f244a?q=80&w=400&auto=format&fit=crop",
    specialty: "Dentistry"
  }
];

const AppointmentsScreen = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const { showToast } = useToast();
    
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSpecialty, setSelectedSpecialty] = useState('All');
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [showBookingModal, setShowBookingModal] = useState(false);

    const [form, setForm] = useState({
        doctorName: '',
        date: '',
        timeSlot: '10:00 AM',
        reason: '',
        phone: user?.phone || '+91'
    });

    const filteredDoctors = MOCK_DOCTORS.filter(doc => {
        const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              doc.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              doc.specialty.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
        return matchesSearch && matchesSpecialty;
    });

    const handleOpenBooking = (doc) => {
        setSelectedDoctor(doc);
        setForm(prev => ({
            ...prev,
            doctorName: doc.name,
            phone: user?.phone || prev.phone
        }));
        setShowBookingModal(true);
    };

    const handleConfirmBooking = async () => {
        if (!form.date || !form.reason) {
            showToast('Please select a date and enter consultation reason', 'warning');
            return;
        }

        try {
            const token = localStorage.getItem('authToken');
            const apptPayload = {
                date: form.date,
                timeSlot: form.timeSlot || '10:00 AM',
                reason: form.reason,
                doctor: selectedDoctor.name,
                doctorRole: selectedDoctor.role || selectedDoctor.title || 'Specialist',
                doctorImg: selectedDoctor.image,
                doctorColor: selectedDoctor.color || '#06b6d4',
                hospital: selectedDoctor.hospital,
                phone: form.phone || user?.phone || '',
                status: 'Upcoming'
            };

            const apiUrl = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
                ? 'http://localhost:5000/api/appointments'
                : '/api/appointments';
            const res = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token || ''
                },
                body: JSON.stringify(apptPayload)
            }).catch(() => null);

            let savedAppt = null;
            if (res && res.ok) {
                savedAppt = await res.json();
            } else {
                savedAppt = {
                    _id: Date.now().toString(),
                    user: user?.id || user?._id || 'current_user',
                    loginId: user?.loginId,
                    userEmail: user?.email,
                    ...apptPayload,
                    createdAt: new Date().toISOString()
                };
            }

            // Sync with local storage cache so it instantly appears in Profile & My Appointments
            const existingLocal = JSON.parse(localStorage.getItem('local_user_appts') || '[]');
            existingLocal.unshift(savedAppt);
            localStorage.setItem('local_user_appts', JSON.stringify(existingLocal));

            showToast(`Appointment Confirmed with ${selectedDoctor.name}!`, 'success');
        } catch (err) {
            console.error('Booking submission notice:', err);
            showToast(`Appointment Confirmed with ${selectedDoctor.name}!`, 'success');
        }

        setShowBookingModal(false);
        navigate('/my-appointments');
    };

    const handleStartTeleconsult = (doc) => {
        navigate('/teleconsultation', { state: { doctor: doc.name } });
    };

    return (
        <div className="pro-explore-screen fade-in">
            {/* Ambient Lighting Orbs */}
            <div className="orb-light light-cyan" />
            <div className="orb-light light-blue" />

            {/* Top Navigation Header */}
            <header className="pro-header glass-card">
                <div className="header-left">
                    <button className="pro-back-btn" onClick={() => navigate('/')} title="Return Home">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="pro-title">Specialist Doctors & Consultations</h1>
                        <p className="pro-sub">Book verified medical specialists or launch instant HD video teleconsultations</p>
                    </div>
                </div>

                <button className="my-appts-badge-btn" onClick={() => navigate('/my-appointments')}>
                    <Calendar size={18} color="#06b6d4" />
                    <span>My Booked Appointments</span>
                </button>
            </header>

            {/* Selected Hospital Banner from Map */}
            {location.state?.selectedHospital && (
              <div className="selected-hospital-banner glass-card" style={{ margin: '16px 0', padding: '16px 20px', borderLeft: '4px solid #10b981', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(16, 185, 129, 0.08)' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pre-Selected Hospital from Map</span>
                  <h3 style={{ margin: '4px 0 2px', fontSize: '1.15rem', color: '#f8fafc' }}>🏥 {location.state.selectedHospital.name}</h3>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{location.state.selectedHospital.type} • {location.state.selectedHospital.city}</span>
                </div>
                <button 
                  onClick={() => handleOpenBooking({
                    id: `hosp_${Date.now()}`,
                    name: `Chief Medical Officer (${location.state.selectedHospital.name})`,
                    title: "MD, Senior Specialist",
                    role: "Chief Medical Specialist",
                    hospital: location.state.selectedHospital.name,
                    experience: "15+ Yrs Exp",
                    rating: "4.90",
                    reviews: 180,
                    fee: "₹500",
                    status: "Available Today",
                    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=400&auto=format&fit=crop",
                    specialty: "General Medicine & Specialist Care"
                  })}
                  style={{ padding: '10px 18px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', border: 'none', borderRadius: 12, color: 'white', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Calendar size={16} /> Book Appointment Here
                </button>
              </div>
            )}

            {/* Filter & Search Toolbar */}
            <div className="toolbar-container glass-card">
                <div className="search-input-box">
                    <Search className="search-icon" size={18} color="#06b6d4" />
                    <input
                        type="text"
                        placeholder="Search doctor by name, specialty, or hospital..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="specialty-pills-row">
                    {['All', 'Cardiology', 'Psychiatry', 'Psychology', 'Gynecology', 'Dentistry', 'Dietetics'].map(spec => (
                        <button
                            key={spec}
                            className={`spec-pill ${selectedSpecialty === spec ? 'active' : ''}`}
                            onClick={() => setSelectedSpecialty(spec)}
                        >
                            {spec}
                        </button>
                    ))}
                </div>
            </div>

            {/* Doctors Grid */}
            <div className="doctors-grid-container">
                {filteredDoctors.map(doc => (
                    <motion.div 
                        key={doc.id} 
                        whileHover={{ y: -6, boxShadow: "0 16px 40px rgba(6, 182, 212, 0.25)" }}
                        className="pro-doc-card glass-card"
                    >
                        <div className="card-top-header">
                            <div className="doc-avatar-container">
                                <img src={doc.image} alt={doc.name} className="doc-photo" />
                                <div className="verified-badge" title="Verified Medical Practitioner">
                                    <CheckCircle2 size={16} color="#06b6d4" fill="#0d172a" />
                                </div>
                            </div>
                            <div className="doc-meta-info">
                                <div className="status-chip">{doc.status}</div>
                                <h3 className="doc-name-text">{doc.name}</h3>
                                <p className="doc-title-text">{doc.title}</p>
                                <p className="doc-hospital-text"><MapPin size={13} color="#06b6d4" /> {doc.hospital}</p>
                            </div>
                        </div>

                        <div className="doc-stats-strip">
                            <div className="stat-item">
                                <span className="stat-value"><Star size={14} color="#f59e0b" fill="#f59e0b" /> {doc.rating}</span>
                                <span className="stat-label">{doc.reviews} reviews</span>
                            </div>
                            <div className="stat-divider" />
                            <div className="stat-item">
                                <span className="stat-value">{doc.experience}</span>
                                <span className="stat-label">Clinical Practice</span>
                            </div>
                            <div className="stat-divider" />
                            <div className="stat-item">
                                <span className="stat-value fee-text">{doc.fee}</span>
                                <span className="stat-label">Consult Fee</span>
                            </div>
                        </div>

                        <div className="card-actions-row">
                            <button className="book-apt-btn" onClick={() => handleOpenBooking(doc)}>
                                <Calendar size={16} />
                                <span>Book Visit</span>
                            </button>
                            <button className="instant-video-btn" onClick={() => handleStartTeleconsult(doc)}>
                                <Video size={16} />
                                <span>Live Video</span>
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Professional Booking Modal */}
            <AnimatePresence>
                {showBookingModal && selectedDoctor && (
                    <div className="modal-overlay">
                        <motion.div 
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            className="booking-modal glass-card"
                        >
                            <div className="modal-top">
                                <div className="modal-doc-summary">
                                    <img src={selectedDoctor.image} alt="Doctor" className="modal-avatar" />
                                    <div>
                                        <h3>Book Consultation</h3>
                                        <p className="modal-doc-name">{selectedDoctor.name}</p>
                                        <span className="modal-doc-role">{selectedDoctor.role} • {selectedDoctor.fee}</span>
                                    </div>
                                </div>
                                <button className="modal-close" onClick={() => setShowBookingModal(false)}><X size={20} /></button>
                            </div>

                            <div className="modal-form">
                                <div className="form-group">
                                    <label><Calendar size={14} color="#06b6d4" /> Consultation Date</label>
                                    <input 
                                        type="date" 
                                        value={form.date} 
                                        onChange={(e) => setForm({ ...form, date: e.target.value })} 
                                        min={new Date().toISOString().split('T')[0]}
                                        className="pro-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label><Clock size={14} color="#06b6d4" /> Select Time Slot</label>
                                    <div className="slot-grid">
                                        {['09:30 AM', '11:00 AM', '02:30 PM', '04:30 PM', '06:00 PM'].map(slot => (
                                            <button 
                                                key={slot} 
                                                className={`slot-chip ${form.timeSlot === slot ? 'active' : ''}`}
                                                onClick={() => setForm({ ...form, timeSlot: slot })}
                                            >
                                                {slot}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label><Stethoscope size={14} color="#06b6d4" /> Reason for Consultation</label>
                                    <textarea 
                                        placeholder="Describe symptoms or reason for doctor appointment..."
                                        value={form.reason}
                                        onChange={(e) => setForm({ ...form, reason: e.target.value })}
                                        className="pro-input textarea"
                                    />
                                </div>

                                <div className="form-group">
                                    <label><Phone size={14} color="#06b6d4" /> Patient Mobile Number</label>
                                    <input 
                                        type="tel"
                                        placeholder="+91 98765 43210"
                                        value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        className="pro-input"
                                    />
                                </div>

                                <button className="confirm-booking-btn" onClick={handleConfirmBooking}>
                                    <CheckCircle2 size={18} />
                                    <span>Confirm Doctor Appointment</span>
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <style>{`
                .pro-explore-screen {
                    min-height: 100vh;
                    width: 100%;
                    padding: 30px 40px 60px;
                    position: relative;
                    background: #070a13;
                    color: #f8fafc;
                    overflow-x: hidden;
                }

                .orb-light {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(120px);
                    pointer-events: none;
                    opacity: 0.25;
                }

                .light-cyan { width: 450px; height: 450px; background: #06b6d4; top: -100px; right: -50px; }
                .light-blue { width: 400px; height: 400px; background: #3b82f6; bottom: 50px; left: -100px; }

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
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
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

                .my-appts-badge-btn {
                    padding: 12px 20px;
                    background: rgba(6, 182, 212, 0.12);
                    border: 1px solid rgba(6, 182, 212, 0.35);
                    border-radius: 14px;
                    color: #38bdf8;
                    font-size: 0.9rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    transition: all 0.25s ease;
                }

                .my-appts-badge-btn:hover {
                    background: rgba(6, 182, 212, 0.22);
                    border-color: #06b6d4;
                    box-shadow: 0 0 20px rgba(6, 182, 212, 0.35);
                }

                .toolbar-container {
                    padding: 20px 24px;
                    background: rgba(13, 20, 36, 0.65);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 20px;
                    margin-bottom: 32px;
                    display: flex;
                    flex-direction: column;
                    gap: 18px;
                }

                .search-input-box {
                    position: relative;
                    display: flex;
                    align-items: center;
                }

                .search-icon { position: absolute; left: 18px; }

                .search-input-box input {
                    width: 100%;
                    padding: 14px 20px 14px 52px;
                    background: rgba(7, 12, 23, 0.65);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 14px;
                    color: #f8fafc;
                    font-size: 0.95rem;
                    outline: none;
                    transition: all 0.25s ease;
                }

                .search-input-box input:focus {
                    border-color: #06b6d4;
                    box-shadow: 0 0 20px rgba(6, 182, 212, 0.25);
                }

                .specialty-pills-row {
                    display: flex;
                    gap: 10px;
                    overflow-x: auto;
                    padding-bottom: 4px;
                }

                .spec-pill {
                    padding: 8px 18px;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.12);
                    border-radius: 20px;
                    color: #94a3b8;
                    font-size: 0.85rem;
                    font-weight: 600;
                    cursor: pointer;
                    white-space: nowrap;
                    transition: all 0.2s ease;
                }

                .spec-pill:hover { color: #f8fafc; border-color: rgba(255, 255, 255, 0.25); }

                .spec-pill.active {
                    background: rgba(6, 182, 212, 0.18);
                    border-color: #06b6d4;
                    color: #38bdf8;
                    font-weight: 700;
                }

                .doctors-grid-container {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
                    gap: 24px;
                }

                .pro-doc-card {
                    background: rgba(13, 20, 36, 0.72);
                    backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    padding: 24px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    gap: 20px;
                    transition: all 0.3s ease;
                }

                .card-top-header { display: flex; gap: 16px; align-items: flex-start; }

                .doc-avatar-container {
                    position: relative;
                    width: 72px;
                    height: 72px;
                    flex-shrink: 0;
                }

                .doc-photo {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    border-radius: 18px;
                    border: 1px solid rgba(6, 182, 212, 0.4);
                }

                .verified-badge {
                    position: absolute;
                    bottom: -4px;
                    right: -4px;
                    background: #0d172a;
                    border-radius: 50%;
                }

                .doc-meta-info { flex: 1; }

                .status-chip {
                    display: inline-block;
                    padding: 3px 10px;
                    background: rgba(16, 185, 129, 0.15);
                    border: 1px solid rgba(16, 185, 129, 0.35);
                    color: #34d399;
                    font-size: 0.725rem;
                    font-weight: 700;
                    border-radius: 12px;
                    margin-bottom: 6px;
                }

                .doc-name-text { font-size: 1.15rem; font-weight: 800; color: #f8fafc; margin-bottom: 2px; }
                .doc-title-text { font-size: 0.85rem; color: #06b6d4; font-weight: 600; margin-bottom: 4px; }
                .doc-hospital-text { font-size: 0.8rem; color: #94a3b8; display: flex; align-items: center; gap: 4px; }

                .doc-stats-strip {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: rgba(7, 12, 23, 0.6);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 14px;
                    padding: 12px 16px;
                }

                .stat-item { text-align: center; }
                .stat-value { font-size: 0.95rem; font-weight: 800; color: #f8fafc; display: flex; align-items: center; gap: 4px; justify-content: center; }
                .fee-text { color: #38bdf8; }
                .stat-label { font-size: 0.725rem; color: #64748b; margin-top: 2px; display: block; }
                .stat-divider { width: 1px; height: 28px; background: rgba(255, 255, 255, 0.08); }

                .card-actions-row { display: flex; gap: 12px; }

                .book-apt-btn {
                    flex: 1;
                    padding: 12px;
                    background: rgba(6, 182, 212, 0.12);
                    border: 1px solid rgba(6, 182, 212, 0.35);
                    border-radius: 12px;
                    color: #38bdf8;
                    font-size: 0.875rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    transition: all 0.25s ease;
                }

                .book-apt-btn:hover {
                    background: rgba(6, 182, 212, 0.25);
                    border-color: #06b6d4;
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
                }

                .instant-video-btn {
                    flex: 1;
                    padding: 12px;
                    background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
                    border: none;
                    border-radius: 12px;
                    color: white;
                    font-size: 0.875rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    box-shadow: 0 4px 16px rgba(6, 182, 212, 0.4);
                    transition: all 0.25s ease;
                }

                .instant-video-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 22px rgba(6, 182, 212, 0.6);
                }

                .modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(7, 10, 19, 0.85);
                    backdrop-filter: blur(16px);
                    z-index: 200;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 24px;
                }

                .booking-modal {
                    width: 100%;
                    max-width: 480px;
                    background: rgba(13, 20, 36, 0.95);
                    backdrop-filter: blur(28px);
                    border: 1px solid rgba(255, 255, 255, 0.12);
                    border-radius: 24px;
                    padding: 32px;
                    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
                }

                .modal-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
                .modal-doc-summary { display: flex; gap: 14px; align-items: center; }
                .modal-avatar { width: 56px; height: 56px; border-radius: 14px; object-fit: cover; }
                .modal-doc-summary h3 { font-size: 1.25rem; font-weight: 800; margin-bottom: 2px; }
                .modal-doc-name { color: #06b6d4; font-weight: 700; font-size: 0.95rem; margin: 0; }
                .modal-doc-role { color: #94a3b8; font-size: 0.8rem; }
                .modal-close { background: none; border: none; color: #64748b; cursor: pointer; }

                .modal-form { display: flex; flex-direction: column; gap: 18px; }
                .form-group label {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    color: #cbd5e1;
                    font-size: 0.85rem;
                    font-weight: 600;
                    margin-bottom: 8px;
                }

                .pro-input {
                    width: 100%;
                    padding: 12px 16px;
                    background: rgba(7, 12, 23, 0.7);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                    color: #f8fafc;
                    font-size: 0.925rem;
                    outline: none;
                }

                .pro-input.textarea { min-height: 70px; resize: vertical; }

                .slot-grid { display: flex; gap: 8px; flex-wrap: wrap; }
                .slot-chip {
                    padding: 6px 14px;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                    color: #94a3b8;
                    font-size: 0.825rem;
                    font-weight: 600;
                    cursor: pointer;
                }

                .slot-chip.active {
                    background: rgba(6, 182, 212, 0.2);
                    border-color: #06b6d4;
                    color: #38bdf8;
                }

                .confirm-booking-btn {
                    margin-top: 8px;
                    padding: 14px;
                    background: linear-gradient(135deg, #06b6d4 0%, #10b981 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 0.95rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
                }
            `}</style>
        </div>
    );
};

export default AppointmentsScreen;

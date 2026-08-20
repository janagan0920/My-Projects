import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Plus, Check, Trash2, Bell, AlertCircle, Pill, Calendar, Volume2, Sparkles } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:5000';

const MedicationRemindersScreen = () => {
    const navigate = useNavigate();

    // Reminders State (Initialized with LocalStorage or Defaults)
    const [reminders, setReminders] = useState(() => {
        const saved = localStorage.getItem('medasist_reminders');
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { console.error(e); }
        }
        return [
            {
                id: '1',
                name: 'Amoxicillin',
                dosage: '500 mg (1 Capsule)',
                time: '08:00 AM',
                frequency: 'Daily',
                instructions: 'Take after breakfast with water',
                status: 'taken',
                color: '#06b6d4'
            },
            {
                id: '2',
                name: 'Paracetamol',
                dosage: '650 mg (1 Tablet)',
                time: '02:00 PM',
                frequency: 'Daily',
                instructions: 'Take after lunch if fever persists',
                status: 'pending',
                color: '#3b82f6'
            },
            {
                id: '3',
                name: 'Multivitamin Complex',
                dosage: '1 Tablet',
                time: '09:00 PM',
                frequency: 'Daily',
                instructions: 'Take before sleep',
                status: 'pending',
                color: '#10b981'
            }
        ];
    });

    const [showAddModal, setShowAddModal] = useState(false);
    const [toastMsg, setToastMsg] = useState('');
    const [isSendingSms, setIsSendingSms] = useState(false);

    // Initial Fetch from Backend Database with LocalStorage fallback
    useEffect(() => {
        const fetchBackendReminders = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/reminders`);
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data) && data.length > 0) {
                        const formatted = data.map(item => ({
                            id: item._id || item.id,
                            name: item.medicineName,
                            dosage: item.dosage,
                            time: item.reminderTime,
                            frequency: 'Daily',
                            instructions: item.foodNotes || 'Take after food',
                            status: item.status || 'pending',
                            color: item.color || '#06b6d4'
                        }));
                        setReminders(formatted);
                    }
                }
            } catch (err) {
                console.warn('Backend fetch offline, using localStorage fallback');
            }
        };
        fetchBackendReminders();
    }, []);

    // Helper to format time strings (24h "14:30" -> 12h "02:30 PM")
    const formatTime12Hour = (timeStr) => {
        if (!timeStr) return '09:00 AM';
        if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
        const parts = timeStr.split(':');
        if (parts.length < 2) return timeStr;
        let hours = parseInt(parts[0], 10);
        const minutes = parts[1];
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        const strHours = hours < 10 ? '0' + hours : hours;
        return `${strHours}:${minutes} ${ampm}`;
    };

    // New Reminder Form State
    const [newMed, setNewMed] = useState({
        name: '',
        dosage: '',
        time: '09:00',
        frequency: 'Daily',
        instructions: 'Take after food'
    });

    useEffect(() => {
        localStorage.setItem('medasist_reminders', JSON.stringify(reminders));
    }, [reminders]);

    // Request Browser Push Notification permission on load
    useEffect(() => {
        if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
            Notification.requestPermission();
        }
    }, []);

    const showToast = (msg) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(''), 3500);
    };

    const handleAddReminder = async (e) => {
        e.preventDefault();
        if (!newMed.name.trim() || !newMed.dosage.trim()) {
            showToast('⚠️ Please enter Medicine Name and Dosage');
            return;
        }

        const colors = ['#06b6d4', '#3b82f6', '#10b981', '#a855f7', '#f43f5e'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        const formattedTime = formatTime12Hour(newMed.time);
        const cleanPhone = userPhone.replace(/\s+/g, '');

        const item = {
            id: Date.now().toString(),
            name: newMed.name.trim(),
            dosage: newMed.dosage.trim(),
            time: formattedTime,
            frequency: newMed.frequency,
            instructions: newMed.instructions.trim() || 'Take after food',
            status: 'pending',
            color: randomColor
        };

        // Try syncing to MongoDB Backend
        try {
            const res = await fetch(`${API_BASE}/api/reminders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    medicineName: item.name,
                    dosage: item.dosage,
                    reminderTime: item.time,
                    phoneNumber: cleanPhone,
                    foodNotes: item.instructions,
                    status: 'pending',
                    color: item.color
                })
            });
            if (res.ok) {
                const savedBackend = await res.json();
                item.id = savedBackend._id || item.id;
            }
        } catch (dbErr) {
            console.warn('MongoDB API offline, saved locally');
        }

        const updated = [item, ...reminders];
        setReminders(updated);
        setShowAddModal(false);
        setNewMed({ name: '', dosage: '', time: '09:00', frequency: 'Daily', instructions: 'Take after food' });
        showToast(`✅ Added ${item.name} (${item.dosage}) at ${item.time}!`);
    };

    const toggleStatus = async (id) => {
        const target = reminders.find(r => r.id === id);
        if (!target) return;
        const nextStatus = target.status === 'taken' ? 'pending' : 'taken';

        setReminders(reminders.map(r => r.id === id ? { ...r, status: nextStatus } : r));

        try {
            await fetch(`${API_BASE}/api/reminders/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: nextStatus })
            });
        } catch (e) {
            // Ignore offline fallback
        }
    };

    const deleteReminder = async (id, e) => {
        e.stopPropagation();
        setReminders(reminders.filter(r => r.id !== id));
        showToast('🗑️ Reminder deleted');

        try {
            await fetch(`${API_BASE}/api/reminders/${id}`, {
                method: 'DELETE'
            });
        } catch (e) {
            // Ignore offline fallback
        }
    };

    // Calculate Adherence Score
    const takenCount = reminders.filter(r => r.status === 'taken').length;
    const totalCount = reminders.length;
    const adherenceScore = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 100;

    const [inAppEnabled, setInAppEnabled] = useState(() => localStorage.getItem('medasist_inapp_enabled') !== 'false');

    // Web Audio API Chime Synthesizer
    const playChimeSound = () => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 note
            osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5 note
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.6);
        } catch (e) {
            console.log('Audio playback not supported');
        }
    };

    // System Notification & In-App Toast Handler
    const triggerInAppNotification = (medName = 'Paracetamol', medDosage = '650mg') => {
        playChimeSound();
        const alertTitle = `💊 MedAsist Reminder`;
        const alertBody = `Time to take ${medName} (${medDosage}) - Take after food`;

        showToast(`🔔 ${alertTitle}: ${alertBody}`);

        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                try {
                    new Notification(alertTitle, {
                        body: alertBody,
                        tag: 'medasist-reminder'
                    });
                } catch (e) { console.error(e); }
            } else if (Notification.permission !== 'denied') {
                Notification.requestPermission().then(perm => {
                    if (perm === 'granted') {
                        new Notification(alertTitle, { body: alertBody });
                    }
                });
            }
        }
    };

    const handleToggleInApp = () => {
        const next = !inAppEnabled;
        setInAppEnabled(next);
        localStorage.setItem('medasist_inapp_enabled', next ? 'true' : 'false');
        showToast(next ? '🔔 In-App Reminders & Sound Alerts Enabled' : '🔕 In-App Alerts Disabled');
    };

    // AI Suggestions based on Doctor Prescriptions & Scanned Medical Reports
    const AI_SUGGESTIONS = [
        {
            id: 'sug-1',
            name: 'Cetirizine (Zyrtec)',
            dosage: '10mg (1 Tablet)',
            time: '10:00 PM',
            frequency: 'Daily (Night)',
            instructions: 'Prescribed by Dr. Albert Flores for Allergic Rhinitis',
            source: 'Dr. Albert Flores',
            sourceType: 'Doctor Prescription',
            color: '#a855f7'
        },
        {
            id: 'sug-2',
            name: 'Vitamin D3 & Iron',
            dosage: '1000 IU (1 Capsule)',
            time: '09:00 AM',
            frequency: 'Daily (Morning)',
            instructions: 'Auto-recommended from Blood Panel Lab Report',
            source: 'Blood Test Report',
            sourceType: 'Lab Report OCR',
            color: '#f59e0b'
        },
        {
            id: 'sug-3',
            name: 'Omeprazole (Prilosec)',
            dosage: '20mg (1 Capsule)',
            time: '07:30 AM',
            frequency: 'Daily (Before Food)',
            instructions: 'Extracted from Scanned Prescription Rx',
            source: 'Scanned Prescription',
            sourceType: 'Report OCR',
            color: '#10b981'
        }
    ];

    const handleAutoAddSuggestion = (sug) => {
        // Check if already added
        if (reminders.some(r => r.name.toLowerCase() === sug.name.toLowerCase())) {
            showToast(`ℹ️ ${sug.name} is already in your schedule!`);
            return;
        }

        const newReminder = {
            id: Date.now().toString(),
            name: sug.name,
            dosage: sug.dosage,
            time: sug.time,
            frequency: sug.frequency,
            instructions: sug.instructions,
            status: 'pending',
            color: sug.color
        };

        setReminders([newReminder, ...reminders]);
        showToast(`✨ Auto-Added ${sug.name} to Reminders!`);

        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(`Automatically added ${sug.name} based on doctor prescription.`);
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className="reminders-screen fade-in">
            {toastMsg && (
                <div className="toast-banner glass">
                    <Sparkles size={16} color="#06b6d4" />
                    <span>{toastMsg}</span>
                </div>
            )}

            <header className="header">
                <button onClick={() => navigate('/')} className="back-btn" title="Go Home">
                    <ArrowLeft size={20} />
                </button>
                <h1>Medication Reminders</h1>
                <button className="add-header-btn" onClick={() => setShowAddModal(true)} title="Add Reminder">
                    <Plus size={20} />
                </button>
            </header>

            {/* Compliance Adherence Widget */}
            <div className="adherence-card glass-card">
                <div className="adherence-left">
                    <div className="score-ring">
                        <span className="score-num">{adherenceScore}%</span>
                        <span className="score-label">Adherence</span>
                    </div>
                    <div>
                        <h3>Today's Prescription Schedule</h3>
                        <p>{takenCount} of {totalCount} doses completed today</p>
                    </div>
                </div>
                <button className="alarm-test-btn" onClick={() => {
                    showToast('🔔 Test Alarm Fired! Time to take Paracetamol.');
                    if ('speechSynthesis' in window) {
                        const utterance = new SpeechSynthesisUtterance('Reminder: It is time to take your Paracetamol 650 milligram tablet.');
                        window.speechSynthesis.speak(utterance);
                    }
                }} title="Test Alarm Notification">
                    <Bell size={18} color="#06b6d4" />
                    <span>Test Alarm</span>
                </button>
            </div>

            {/* In-App Reminders & Notification Settings Card */}
            <div className="sms-settings-card glass-card">
                <div className="sms-header">
                    <div className="sms-title">
                        <Bell size={18} color="#06b6d4" />
                        <div>
                            <h4>In-App Reminder & Notification Settings</h4>
                            <p>Receive sound chimes, banner toasts, and browser push alerts at your daily reminder times.</p>
                        </div>
                    </div>
                    <label className="switch">
                        <input type="checkbox" checked={inAppEnabled} onChange={handleToggleInApp} />
                        <span className="slider round"></span>
                    </label>
                </div>

                <div className="sms-body">
                    <div className="phone-input-box">
                        <label>Instant Notification & Sound Test:</label>
                        <div className="phone-row">
                            <button
                                className="send-test-sms-btn"
                                style={{ width: '100%', justifyContent: 'center' }}
                                onClick={() => triggerInAppNotification('Paracetamol', '650mg')}
                                title="Test In-App Notification"
                            >
                                <Bell size={16} style={{ marginRight: '6px' }} />
                                <span>🔔 Test In-App Alert & Sound</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Prescribed & Report Suggestions Section */}
            <div className="suggestions-section glass-card">
                <div className="suggestions-header">
                    <div className="title-box">
                        <Sparkles size={18} color="#06b6d4" />
                        <h3>AI Prescribed & Report Suggestions</h3>
                    </div>
                    <span className="ai-badge">Auto-Extracted</span>
                </div>

                <div className="suggestions-grid">
                    {AI_SUGGESTIONS.map((sug) => {
                        const isAdded = reminders.some(r => r.name.toLowerCase() === sug.name.toLowerCase());
                        return (
                            <div key={sug.id} className="suggestion-card">
                                <div className="sug-top">
                                    <span className="sug-source">{sug.sourceType} • {sug.source}</span>
                                </div>
                                <h4>{sug.name}</h4>
                                <p>{sug.dosage} — {sug.time}</p>
                                <button
                                    className={`auto-add-btn ${isAdded ? 'added' : ''}`}
                                    onClick={() => handleAutoAddSuggestion(sug)}
                                    disabled={isAdded}
                                >
                                    {isAdded ? (
                                        <>
                                            <Check size={14} /> Added
                                        </>
                                    ) : (
                                        <>
                                            <Plus size={14} /> Auto-Add to Schedule
                                        </>
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* List of Reminders */}
            <div className="reminders-list">
                <div className="section-title">
                    <Clock size={16} color="#06b6d4" />
                    <span>Active Timed Reminders</span>
                </div>

                {reminders.length === 0 ? (
                    <div className="empty-state glass-card">
                        <Pill size={40} color="#64748b" />
                        <p>No active medication reminders.</p>
                        <button className="create-btn" onClick={() => setShowAddModal(true)}>+ Add Medication</button>
                    </div>
                ) : (
                    reminders.map((r) => (
                        <div
                            key={r.id}
                            className={`reminder-card glass-card ${r.status}`}
                            onClick={() => toggleStatus(r.id)}
                        >
                            <div className="color-strip" style={{ backgroundColor: r.color }} />
                            <div className="reminder-info">
                                <div className="time-badge">
                                    <Clock size={14} color="#06b6d4" />
                                    <span>{r.time}</span>
                                </div>
                                <h4>{r.name}</h4>
                                <div className="dosage">{r.dosage} • {r.frequency}</div>
                                {r.instructions && <div className="instructions">💡 {r.instructions}</div>}
                            </div>

                            <div className="reminder-actions">
                                <button className={`status-check-btn ${r.status}`} title={r.status === 'taken' ? "Mark as Pending" : "Mark as Taken"}>
                                    {r.status === 'taken' ? <Check size={18} color="#ffffff" /> : <div className="uncheck-dot" />}
                                </button>
                                <button className="delete-btn" onClick={(e) => deleteReminder(r.id, e)} title="Delete Reminder">
                                    <Trash2 size={16} color="#94a3b8" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add New Reminder Modal */}
            {showAddModal && (
                <div className="modal-overlay">
                    <div className="modal-content glass-card fade-in">
                        <div className="modal-header">
                            <h3>Add Medication Reminder</h3>
                            <button className="close-btn" onClick={() => setShowAddModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleAddReminder}>
                            <div className="input-group">
                                <label>Medicine Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Amoxicillin, Paracetamol"
                                    value={newMed.name}
                                    onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                                    required
                                    autoFocus
                                />
                            </div>

                            <div className="row">
                                <div className="input-group">
                                    <label>Dosage</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. 500mg, 1 Tablet"
                                        value={newMed.dosage}
                                        onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Reminder Time</label>
                                    <input
                                        type="time"
                                        value={newMed.time}
                                        onChange={(e) => setNewMed({ ...newMed, time: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label>Instructions / Food Note</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Take after meals with warm water"
                                    value={newMed.instructions}
                                    onChange={(e) => setNewMed({ ...newMed, instructions: e.target.value })}
                                />
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="save-btn">Create Reminder</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .reminders-screen {
                    min-height: 100vh;
                    background: transparent;
                    padding: 2rem 1.5rem 5rem 1.5rem;
                    color: var(--text-dark);
                    position: relative;
                }

                .toast-banner {
                    position: fixed;
                    top: 24px;
                    left: 50%;
                    transform: translateX(-50%);
                    z-index: 1000;
                    padding: 12px 24px;
                    border-radius: 30px;
                    background: rgba(11, 15, 25, 0.9);
                    border: 1px solid var(--border-glow);
                    color: #f8fafc;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                    font-size: 0.9rem;
                    font-weight: 600;
                }

                .header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 2rem;
                }

                .header h1 {
                    font-size: 1.6rem;
                    font-weight: 800;
                    color: #f8fafc;
                    margin: 0;
                }

                .back-btn, .add-header-btn {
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

                .back-btn:hover, .add-header-btn:hover {
                    border-color: var(--primary-color);
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
                }

                .adherence-card {
                    padding: 1.5rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    border-radius: var(--radius-md);
                }

                .adherence-left {
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                }

                .score-ring {
                    width: 64px;
                    height: 64px;
                    border-radius: 50%;
                    background: rgba(6, 182, 212, 0.12);
                    border: 3px solid var(--primary-color);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 0 20px rgba(6, 182, 212, 0.3);
                }

                .score-num { font-size: 1.1rem; font-weight: 800; color: #f8fafc; line-height: 1; }
                .score-label { font-size: 0.6rem; text-transform: uppercase; color: var(--primary-color); font-weight: 700; margin-top: 2px; }

                .adherence-left h3 { margin: 0 0 4px 0; font-size: 1.05rem; color: #f8fafc; }
                .adherence-left p { margin: 0; font-size: 0.85rem; color: var(--text-muted); }

                .alarm-test-btn {
                    background: rgba(6, 182, 212, 0.15);
                    border: 1px solid var(--border-glow);
                    padding: 10px 16px;
                    border-radius: 20px;
                    color: var(--primary-color);
                    font-size: 0.85rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .alarm-test-btn:hover {
                    background: rgba(6, 182, 212, 0.25);
                }

                .sms-settings-card {
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                    border-radius: var(--radius-md);
                    background: rgba(19, 27, 46, 0.65);
                    border: 1px solid var(--border-glass);
                    backdrop-filter: blur(12px);
                }

                .sms-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1rem;
                }

                .sms-title {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                }

                .sms-title h4 {
                    margin: 0 0 2px 0;
                    font-size: 1.05rem;
                    font-weight: 700;
                    color: #f8fafc;
                }

                .sms-title p {
                    margin: 0;
                    font-size: 0.8rem;
                    color: var(--text-muted);
                }

                .phone-row {
                    display: flex;
                    gap: 10px;
                    margin-top: 6px;
                }

                .phone-row input {
                    flex: 1;
                    padding: 10px 14px;
                    border-radius: 20px;
                    border: 1px solid var(--border-glass);
                    background: rgba(11, 15, 25, 0.6);
                    color: #f8fafc;
                    font-size: 0.9rem;
                    outline: none;
                }

                .send-test-sms-btn {
                    background: var(--primary-gradient);
                    color: white;
                    border: none;
                    padding: 10px 18px;
                    border-radius: 20px;
                    font-weight: 700;
                    font-size: 0.8rem;
                    cursor: pointer;
                    white-space: nowrap;
                    transition: all 0.25s ease;
                }

                .send-test-sms-btn:hover {
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.4);
                }

                .switch {
                    position: relative;
                    display: inline-block;
                    width: 46px;
                    height: 24px;
                    flex-shrink: 0;
                }

                .switch input { opacity: 0; width: 0; height: 0; }

                .slider {
                    position: absolute;
                    cursor: pointer;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background-color: rgba(255, 255, 255, 0.15);
                    transition: .3s;
                }

                .slider:before {
                    position: absolute;
                    content: "";
                    height: 18px; width: 18px;
                    left: 3px; bottom: 3px;
                    background-color: white;
                    transition: .3s;
                }

                input:checked + .slider { background-color: var(--primary-color); }
                input:checked + .slider:before { transform: translateX(22px); }
                .slider.round { border-radius: 24px; }
                .slider.round:before { border-radius: 50%; }

                .suggestions-section {
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                    border-radius: var(--radius-md);
                    background: linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%);
                    border: 1px solid rgba(6, 182, 212, 0.25);
                }

                .suggestions-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1.25rem;
                }

                .title-box {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .title-box h3 {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: #f8fafc;
                    margin: 0;
                }

                .ai-badge {
                    background: rgba(6, 182, 212, 0.15);
                    color: var(--primary-color);
                    border: 1px solid var(--border-glow);
                    padding: 4px 10px;
                    border-radius: 12px;
                    font-size: 0.7rem;
                    font-weight: 700;
                    text-transform: uppercase;
                }

                .suggestions-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
                    gap: 14px;
                }

                .suggestion-card {
                    background: rgba(11, 15, 25, 0.7);
                    border: 1px solid var(--border-glass);
                    padding: 14px;
                    border-radius: var(--radius-sm);
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .sug-source {
                    font-size: 0.7rem;
                    color: var(--primary-color);
                    font-weight: 600;
                    text-transform: uppercase;
                }

                .suggestion-card h4 {
                    font-size: 1rem;
                    font-weight: 800;
                    color: #f8fafc;
                    margin: 6px 0 2px 0;
                }

                .suggestion-card p {
                    font-size: 0.8rem;
                    color: var(--text-muted);
                    margin: 0 0 12px 0;
                }

                .auto-add-btn {
                    background: var(--primary-gradient);
                    color: white;
                    border: none;
                    padding: 8px 14px;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .auto-add-btn:hover:not(:disabled) {
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.4);
                    transform: translateY(-1px);
                }

                .auto-add-btn.added {
                    background: rgba(16, 185, 129, 0.2);
                    color: #10b981;
                    border: 1px solid rgba(16, 185, 129, 0.4);
                    cursor: default;
                }

                .reminders-list {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .section-title {
                    font-size: 0.8rem;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    color: var(--text-muted);
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 0.5rem;
                }

                .empty-state {
                    padding: 3rem 1.5rem;
                    text-align: center;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 12px;
                    color: var(--text-muted);
                }

                .create-btn {
                    padding: 10px 20px;
                    background: var(--primary-gradient);
                    color: white;
                    border: none;
                    border-radius: var(--radius-sm);
                    font-weight: 700;
                    cursor: pointer;
                }

                .reminder-card {
                    padding: 1.25rem;
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .reminder-card.taken {
                    opacity: 0.65;
                }

                .color-strip {
                    position: absolute;
                    left: 0;
                    top: 0;
                    bottom: 0;
                    width: 5px;
                }

                .reminder-info {
                    padding-left: 10px;
                }

                .time-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    background: rgba(6, 182, 212, 0.12);
                    padding: 4px 10px;
                    border-radius: 12px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: var(--primary-color);
                    margin-bottom: 6px;
                }

                .reminder-info h4 {
                    margin: 0 0 4px 0;
                    font-size: 1.15rem;
                    color: #f8fafc;
                    font-weight: 800;
                }

                .dosage {
                    font-size: 0.85rem;
                    color: var(--text-muted);
                    font-weight: 600;
                }

                .instructions {
                    font-size: 0.8rem;
                    color: #67e8f9;
                    margin-top: 6px;
                }

                .reminder-actions {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .status-check-btn {
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    border: 2px solid var(--border-glass);
                    background: rgba(11, 15, 25, 0.6);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .status-check-btn.taken {
                    background: var(--emerald-gradient);
                    border-color: #10b981;
                    box-shadow: 0 0 15px rgba(16, 185, 129, 0.4);
                }

                .uncheck-dot {
                    width: 14px;
                    height: 14px;
                    border-radius: 50%;
                    border: 2px solid var(--text-dim);
                }

                .delete-btn {
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 8px;
                }

                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(9, 13, 22, 0.85);
                    backdrop-filter: blur(14px);
                    z-index: 1000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 1.5rem;
                }

                .modal-content {
                    width: 100%;
                    max-width: 440px;
                    padding: 2rem;
                }

                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1.5rem;
                }

                .modal-header h3 { margin: 0; font-size: 1.25rem; color: #f8fafc; }
                .close-btn { background: none; border: none; color: var(--text-muted); font-size: 1.2rem; cursor: pointer; }

                .input-group { margin-bottom: 1.25rem; }
                .row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

                label { display: block; font-size: 0.85rem; font-weight: 600; color: var(--text-muted); margin-bottom: 6px; }

                input {
                    width: 100%;
                    padding: 14px;
                    border: 1px solid var(--border-glass);
                    border-radius: var(--radius-sm);
                    background: rgba(11, 15, 25, 0.6);
                    color: #f8fafc;
                    outline: none;
                    font-size: 0.95rem;
                }

                input:focus { border-color: var(--border-glow); box-shadow: 0 0 15px rgba(6, 182, 212, 0.25); }

                .modal-actions { display: flex; gap: 12px; margin-top: 1.5rem; }
                .cancel-btn { flex: 1; padding: 14px; background: rgba(30, 41, 59, 0.8); border: 1px solid var(--border-glass); color: #f8fafc; border-radius: var(--radius-sm); font-weight: 700; cursor: pointer; }
                .save-btn { flex: 1; padding: 14px; background: var(--primary-gradient); border: none; color: white; border-radius: var(--radius-sm); font-weight: 700; cursor: pointer; box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4); }
            `}</style>
        </div>
    );
};

export default MedicationRemindersScreen;

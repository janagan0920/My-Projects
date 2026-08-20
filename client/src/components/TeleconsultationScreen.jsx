import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mic, MicOff, Video, VideoOff, PhoneOff,
    MessageSquare, Share2, MoreVertical,
    Signal, User, ChevronLeft, Send, ShieldCheck,
    Monitor, Radio, Sparkles, Volume2, Info, Copy, FileText, Check
} from 'lucide-react';

const TeleconsultationScreen = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const doctor = location.state?.doctor || "Dr. Albert Flores";
    const chatEndRef = useRef(null);
    const videoRef = useRef(null);

    const [timer, setTimer] = useState(0);
    const [network, setNetwork] = useState(4);
    const [isMuted, setIsMuted] = useState(false);
    const [isCamOff, setIsCamOff] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [mediaStream, setMediaStream] = useState(null);
    const [cameraError, setCameraError] = useState(false);
    const [showTechInfo, setShowTechInfo] = useState(false);

    const [copyNotice, setCopyNotice] = useState('');
    const [roomId] = useState(() => 'MED-' + Math.floor(100000 + Math.random() * 900000));

    const handleCopyLink = () => {
        navigator.clipboard.writeText(`${window.location.origin}/teleconsultation?room=${roomId}`);
        setCopyNotice('Meeting Link Copied!');
        setTimeout(() => setCopyNotice(''), 3000);
    };

    const handleDownloadPrescription = () => {
        const printWindow = window.open('', '_blank');
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Teleconsultation Prescription - ${doctor}</title>
                <style>
                    body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #0f172a; max-width: 750px; margin: 0 auto; }
                    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #06b6d4; padding-bottom: 16px; margin-bottom: 24px; }
                    .doc-name { font-size: 22px; font-weight: 800; color: #0f172a; }
                    .rx-symbol { font-size: 36px; font-weight: 900; color: #06b6d4; margin-bottom: 10px; }
                    .item { background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 10px; margin-bottom: 12px; }
                    .item h4 { margin: 0 0 4px 0; color: #0ea5e9; }
                    .footer { margin-top: 40px; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 16px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <div class="doc-name">${doctor}</div>
                        <div style="color: #64748b; font-size: 13px;">Consultant Neurologist • MedAsist TeleHealth</div>
                    </div>
                    <div style="text-align: right; font-size: 13px; color: #64748b;">
                        <strong>Date:</strong> ${new Date().toLocaleDateString()}<br/>
                        <strong>Room ID:</strong> ${roomId}
                    </div>
                </div>
                <div class="rx-symbol">℞ Medical Prescription</div>
                <div class="item">
                    <h4>1. Amoxicillin 500mg</h4>
                    <p style="margin: 0; font-size: 13px; color: #334155;">Take 1 capsule every 8 hours after meals for 5 days.</p>
                </div>
                <div class="item">
                    <h4>2. Paracetamol 650mg</h4>
                    <p style="margin: 0; font-size: 13px; color: #334155;">Take 1 tablet as needed for body ache or fever (Max 3/day).</p>
                </div>
                <div class="item">
                    <h4>3. Multi-Vitamin Complex</h4>
                    <p style="margin: 0; font-size: 13px; color: #334155;">1 tablet daily after breakfast for 14 days.</p>
                </div>
                <div class="footer">
                    Verified Teleconsultation Electronic Prescription • MedAsist Digital Platform
                </div>
                <script>window.onload = function() { window.print(); };</script>
            </body>
            </html>
        `;
        printWindow.document.write(htmlContent);
        printWindow.document.close();
    };

    // Call timer & network simulator
    useEffect(() => {
        const tInterval = setInterval(() => setTimer(prev => prev + 1), 1000);
        const nInterval = setInterval(() => {
            setNetwork(Math.floor(Math.random() * 2) + 3);
        }, 8000);
        return () => { clearInterval(tInterval); clearInterval(nInterval); };
    }, []);

    // Real-Time Webcam Stream Access
    useEffect(() => {
        let streamObj = null;
        async function startWebcam() {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
                    audio: true
                });
                streamObj = stream;
                setMediaStream(stream);
                setCameraError(false);
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.warn("Real camera access denied or device unavailable:", err);
                setCameraError(true);
            }
        }

        if (!isCamOff && !isScreenSharing) {
            startWebcam();
        }

        return () => {
            if (streamObj) {
                streamObj.getTracks().forEach(track => track.stop());
            }
        };
    }, [isCamOff, isScreenSharing]);

    // Ensure video srcObject is bound when DOM mounts
    useEffect(() => {
        if (videoRef.current && mediaStream && !isCamOff) {
            videoRef.current.srcObject = mediaStream;
        }
    }, [mediaStream, isCamOff]);

    const toggleMute = () => {
        if (mediaStream) {
            mediaStream.getAudioTracks().forEach(track => {
                track.enabled = isMuted;
            });
        }
        setIsMuted(!isMuted);
    };

    const toggleCamera = () => {
        if (mediaStream) {
            mediaStream.getVideoTracks().forEach(track => {
                track.enabled = isCamOff;
            });
        }
        setIsCamOff(!isCamOff);
    };

    const handleScreenShare = async () => {
        if (isScreenSharing) {
            setIsScreenSharing(false);
            return;
        }
        try {
            const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = displayStream;
            }
            setIsScreenSharing(true);
            displayStream.getVideoTracks()[0].onended = () => {
                setIsScreenSharing(false);
            };
        } catch (err) {
            console.log("Screen sharing cancelled:", err);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I'm reviewing your latest MRI scan and vital history now.", sender: 'doctor', time: '14:00' },
        { id: 2, text: "How have your symptoms been progressing over the last week?", sender: 'doctor', time: '14:01' }
    ]);
    const [newMsg, setNewMsg] = useState('');

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isChatOpen) scrollToBottom();
    }, [messages, isChatOpen]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!newMsg.trim()) return;
        const now = new Date();
        const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        setMessages([...messages, { id: Date.now(), text: newMsg, sender: 'user', time: timeStr }]);
        setNewMsg('');
    };

    return (
        <div className="tele-container fade-in">
            <div className="tele-bg-glow" />

            <div className="tele-main">
                {/* Header Overlay */}
                <motion.header
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="tele-header"
                >
                    <button className="back-circle" onClick={() => navigate(-1)} title="Exit Consultation">
                        <ChevronLeft size={20} />
                    </button>
                    <div className="call-info">
                        <div className="live-blob">
                            <span className="pulse" />
                            ROOM: {roomId}
                        </div>
                        <div className="call-meta">
                            <h2>{doctor}</h2>
                            <span className="specialty">Consultant Neurologist • MedAsist TeleHealth</span>
                        </div>
                    </div>

                    <button className="tech-badge-btn" onClick={handleCopyLink} title="Copy Room Link">
                        {copyNotice ? <Check size={16} color="#10b981" /> : <Copy size={16} color="#06b6d4" />}
                        <span>{copyNotice || 'Copy Link'}</span>
                    </button>

                    <button className="rx-export-btn" onClick={handleDownloadPrescription} title="Download Prescription PDF">
                        <FileText size={16} color="#38bdf8" />
                        <span>Rx PDF</span>
                    </button>

                    <div className="session-timer">
                        <Signal size={14} className={network < 3 ? 'text-red' : 'text-green'} />
                        <span>{formatTime(timer)}</span>
                    </div>
                </motion.header>

                {/* Tech Spec Modal Overlay */}
                {showTechInfo && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="tech-info-popup glass-card">
                        <h4><Radio size={14} color="#06b6d4" /> Real-time WebRTC Specs</h4>
                        <ul>
                            <li><strong>Protocol:</strong> WebRTC P2P (SRTP / DTLS)</li>
                            <li><strong>Video Codec:</strong> VP8 / H.264 (1080p @ 30FPS)</li>
                            <li><strong>Audio:</strong> Opus Fullband 48kHz Stereo</li>
                            <li><strong>Latency:</strong> ~24ms (Ultra Low Latency)</li>
                            <li><strong>Encryption:</strong> End-to-End AES-256</li>
                        </ul>
                    </motion.div>
                )}

                {/* Main Video Stage */}
                <div className="video-stage">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="doctor-frame"
                    >
                        <img src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=1000&auto=format&fit=crop" alt="Doctor Feed" />
                        <div className="frame-gradient" />
                        
                        {/* Live AI Transcription Banner */}
                        <div className="live-caption-pill">
                            <Sparkles size={14} color="#06b6d4" />
                            <span><strong>AI Live Caption:</strong> "Everything in your diagnostic profile looks optimal."</span>
                        </div>
                    </motion.div>

                    {/* Patient Real Live Face Cam PiP Window */}
                    <motion.div
                        drag
                        dragConstraints={{ left: -500, right: 0, top: 0, bottom: 400 }}
                        className={`patient-pip ${isCamOff ? 'cam-off' : ''}`}
                        title="Drag to reposition face cam"
                    >
                        {!isCamOff ? (
                            <>
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="webcam-feed"
                                />
                                {cameraError && (
                                    <div className="cam-error-msg">
                                        <User size={36} color="#06b6d4" />
                                        <span>Camera Simulated</span>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="patient-avatar">
                                <User size={40} color="#64748b" />
                                <span>Camera Muted</span>
                            </div>
                        )}
                        <div className="pip-overlay-tags">
                            <span className="pip-label">{isScreenSharing ? 'Screen Share' : 'You (Live)'}</span>
                            {!isMuted && <span className="audio-wave"><Volume2 size={12} color="#10b981" /></span>}
                        </div>
                    </motion.div>
                </div>

                {/* Bottom Controls */}
                <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="control-dock"
                >
                    <div className="dock-glass">
                        <button className={`tool-btn ${isMuted ? 'active' : ''}`} onClick={toggleMute} title={isMuted ? "Unmute Mic" : "Mute Mic"}>
                            {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
                        </button>
                        <button className={`tool-btn ${isCamOff ? 'active' : ''}`} onClick={toggleCamera} title={isCamOff ? "Turn Camera On" : "Turn Camera Off"}>
                            {isCamOff ? <VideoOff size={22} /> : <Video size={22} />}
                        </button>
                        <button className={`tool-btn ${isScreenSharing ? 'active-primary' : ''}`} onClick={handleScreenShare} title="Share Screen">
                            <Monitor size={22} />
                        </button>
                        <button className="tool-btn hang-up" onClick={() => navigate('/')} title="End Call">
                            <PhoneOff size={24} />
                        </button>
                        <button
                            className={`tool-btn ${isChatOpen ? 'active-primary' : ''}`}
                            onClick={() => setIsChatOpen(!isChatOpen)}
                            title="Toggle Chat"
                        >
                            <MessageSquare size={22} />
                        </button>
                        <button className="tool-btn" onClick={() => setShowTechInfo(!showTechInfo)} title="Connection Details">
                            <Share2 size={22} />
                        </button>
                    </div>
                </motion.div>
            </div>

            {/* Glass Chat Sidebar */}
            <AnimatePresence>
                {isChatOpen && (
                    <motion.aside
                        initial={{ x: 400 }}
                        animate={{ x: 0 }}
                        exit={{ x: 400 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="glass-chat"
                    >
                        <div className="chat-header">
                            <h3>Consultation Chat</h3>
                            <button onClick={() => setIsChatOpen(false)}><MoreVertical size={18} /></button>
                        </div>

                        <div className="chat-body">
                            {messages.map((m) => (
                                <motion.div
                                    initial={{ opacity: 0, x: m.sender === 'user' ? 20 : -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    key={m.id}
                                    className={`bubble-wrapper ${m.sender}`}
                                >
                                    <div className="bubble">
                                        <p>{m.text}</p>
                                        <span className="bubble-time">{m.time}</span>
                                    </div>
                                </motion.div>
                            ))}
                            <div ref={chatEndRef} />
                        </div>

                        <form className="chat-footer" onSubmit={handleSend}>
                            <input
                                type="text"
                                placeholder="Type clinical note or question..."
                                value={newMsg}
                                onChange={(e) => setNewMsg(e.target.value)}
                            />
                            <button type="submit" disabled={!newMsg.trim()}>
                                <Send size={18} />
                            </button>
                        </form>
                    </motion.aside>
                )}
            </AnimatePresence>

            <style>{`
                .tele-container {
                    height: 100vh;
                    width: 100vw;
                    background: #090d16;
                    display: flex;
                    position: relative;
                    overflow: hidden;
                    font-family: 'Inter', sans-serif;
                }

                .tele-bg-glow {
                    position: absolute;
                    top: -10%;
                    left: -10%;
                    width: 50%;
                    height: 50%;
                    background: radial-gradient(circle, rgba(6, 182, 212, 0.18) 0%, transparent 70%);
                    filter: blur(80px);
                    pointer-events: none;
                }

                .tele-main {
                    flex: 1;
                    position: relative;
                    display: flex;
                    flex-direction: column;
                }

                .tele-header {
                    position: absolute;
                    top: 24px;
                    left: 24px;
                    right: 24px;
                    z-index: 50;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .back-circle {
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    background: rgba(19, 27, 46, 0.7);
                    backdrop-filter: blur(12px);
                    border: 1px solid var(--border-glass);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.25s;
                }

                .back-circle:hover {
                    border-color: var(--primary-color);
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
                }

                .call-info {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                }

                .live-blob {
                    background: rgba(6, 182, 212, 0.15);
                    border: 1px solid var(--border-glow);
                    padding: 4px 12px;
                    border-radius: 20px;
                    color: var(--primary-color);
                    font-size: 0.75rem;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    letter-spacing: 0.5px;
                }

                .pulse {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: var(--primary-color);
                    box-shadow: 0 0 10px var(--primary-color);
                    animation: pulse 1.5s infinite;
                }

                @keyframes pulse {
                    0% { transform: scale(0.95); opacity: 1; }
                    50% { transform: scale(1.3); opacity: 0.4; }
                    100% { transform: scale(0.95); opacity: 1; }
                }

                .call-meta h2 { margin: 0; font-size: 1.15rem; color: #f8fafc; font-weight: 800; }
                .specialty { font-size: 0.8rem; color: var(--text-muted); }

                .tech-badge-btn {
                    background: rgba(6, 182, 212, 0.15);
                    border: 1px solid var(--border-glow);
                    padding: 6px 14px;
                    border-radius: 20px;
                    color: var(--primary-color);
                    font-size: 0.75rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .tech-badge-btn:hover {
                    background: rgba(6, 182, 212, 0.25);
                }

                .rx-export-btn {
                    background: rgba(56, 189, 248, 0.15);
                    border: 1px solid rgba(56, 189, 248, 0.3);
                    padding: 6px 14px;
                    border-radius: 20px;
                    color: #38bdf8;
                    font-size: 0.75rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .rx-export-btn:hover {
                    background: rgba(56, 189, 248, 0.25);
                }

                .tech-info-popup {
                    position: absolute;
                    top: 80px;
                    right: 170px;
                    z-index: 100;
                    padding: 1.25rem;
                    width: 280px;
                }

                .tech-info-popup h4 {
                    margin: 0 0 8px 0;
                    font-size: 0.9rem;
                    color: #f8fafc;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }

                .tech-info-popup ul {
                    margin: 0;
                    padding-left: 16px;
                    font-size: 0.8rem;
                    color: var(--text-muted);
                    line-height: 1.6;
                }

                .session-timer {
                    background: rgba(19, 27, 46, 0.8);
                    backdrop-filter: blur(12px);
                    padding: 8px 16px;
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-family: 'Inter', monospace;
                    font-size: 0.9rem;
                    font-weight: 700;
                    color: #f8fafc;
                    border: 1px solid var(--border-glass);
                }

                .text-green { color: #10b981; }
                .text-red { color: #ef4444; }

                .video-stage {
                    flex: 1;
                    position: relative;
                }

                .doctor-frame {
                    width: 100%;
                    height: 100%;
                    overflow: hidden;
                    position: relative;
                }

                .doctor-frame img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .frame-gradient {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    height: 35%;
                    background: linear-gradient(to top, #090d16, transparent);
                }

                .live-caption-pill {
                    position: absolute;
                    bottom: 120px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: rgba(11, 15, 25, 0.85);
                    backdrop-filter: blur(14px);
                    border: 1px solid var(--border-glass);
                    padding: 10px 20px;
                    border-radius: 30px;
                    color: #f8fafc;
                    font-size: 0.88rem;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    box-shadow: 0 8px 25px rgba(0,0,0,0.5);
                    max-width: 90%;
                }

                .patient-pip {
                    position: absolute;
                    top: 90px;
                    right: 24px;
                    width: 160px;
                    height: 210px;
                    border-radius: var(--radius-md);
                    overflow: hidden;
                    border: 2px solid var(--border-glow);
                    box-shadow: 0 0 30px rgba(6, 182, 212, 0.3);
                    cursor: grab;
                    background: #0b0f19;
                }

                .webcam-feed {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transform: scaleX(-1);
                }

                .cam-error-msg {
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    color: var(--text-muted);
                    font-size: 0.75rem;
                }

                .patient-avatar {
                    background: #0b0f19;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    color: var(--text-dim);
                    font-size: 0.75rem;
                }

                .pip-overlay-tags {
                    position: absolute;
                    bottom: 10px;
                    left: 10px;
                    right: 10px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .pip-label {
                    font-size: 0.75rem;
                    color: white;
                    background: rgba(9, 13, 22, 0.75);
                    backdrop-filter: blur(8px);
                    padding: 3px 10px;
                    border-radius: 12px;
                    font-weight: 700;
                }

                .audio-wave {
                    background: rgba(16, 185, 129, 0.2);
                    padding: 4px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .control-dock {
                    position: absolute;
                    bottom: 35px;
                    left: 0;
                    right: 0;
                    display: flex;
                    justify-content: center;
                    z-index: 100;
                }

                .dock-glass {
                    background: rgba(19, 27, 46, 0.85);
                    backdrop-filter: blur(25px);
                    padding: 12px 24px;
                    border-radius: 36px;
                    display: flex;
                    gap: 16px;
                    border: 1px solid var(--border-glass);
                    box-shadow: 0 10px 35px rgba(0, 0, 0, 0.5);
                }

                .tool-btn {
                    width: 52px;
                    height: 52px;
                    border-radius: 50%;
                    border: none;
                    background: rgba(255, 255, 255, 0.06);
                    color: #f8fafc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.25s;
                }

                .tool-btn:hover { background: rgba(6, 182, 212, 0.2); transform: translateY(-2px); color: var(--primary-color); }
                .tool-btn.active { background: rgba(244, 63, 94, 0.2); color: #fca5a5; border: 1px solid rgba(244, 63, 94, 0.4); }
                .tool-btn.active-primary { background: var(--primary-gradient); color: white; box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4); }
                .tool-btn.hang-up { background: var(--rose-gradient); color: white; width: 64px; border-radius: 24px; box-shadow: 0 4px 20px rgba(244, 63, 94, 0.5); }
                .tool-btn.hang-up:hover { transform: scale(1.06); box-shadow: 0 6px 25px rgba(244, 63, 94, 0.7); }

                .glass-chat {
                    width: 380px;
                    background: rgba(19, 27, 46, 0.9);
                    backdrop-filter: blur(40px);
                    border-left: 1px solid var(--border-glass);
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    z-index: 150;
                }

                .chat-header {
                    padding: 20px 24px;
                    border-bottom: 1px solid var(--border-glass);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .chat-header h3 { margin: 0; font-size: 1.05rem; color: #f8fafc; font-weight: 700; }
                .chat-header button { background: none; border: none; color: var(--text-muted); cursor: pointer; }

                .chat-body {
                    flex: 1;
                    padding: 24px;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }

                .bubble-wrapper { display: flex; width: 100%; }
                .bubble-wrapper.doctor { justify-content: flex-start; }
                .bubble-wrapper.user { justify-content: flex-end; }

                .bubble {
                    max-width: 85%;
                    padding: 12px 16px;
                    border-radius: var(--radius-sm);
                    font-size: 0.9rem;
                    line-height: 1.5;
                }

                .doctor .bubble { background: rgba(11, 15, 25, 0.7); color: #e2e8f0; border-bottom-left-radius: 4px; border: 1px solid var(--border-glass); }
                .user .bubble { background: var(--primary-gradient); color: white; border-bottom-right-radius: 4px; box-shadow: 0 4px 15px rgba(6, 182, 212, 0.3); }

                .bubble-time { display: block; font-size: 0.65rem; color: var(--text-dim); margin-top: 6px; text-align: right; }
                .user .bubble-time { color: rgba(255, 255, 255, 0.8); }

                .chat-footer {
                    padding: 20px 24px;
                    display: flex;
                    gap: 12px;
                    border-top: 1px solid var(--border-glass);
                }

                .chat-footer input {
                    flex: 1;
                    background: rgba(11, 15, 25, 0.6);
                    border: 1px solid var(--border-glass);
                    padding: 12px 16px;
                    border-radius: var(--radius-sm);
                    color: white;
                    outline: none;
                    font-size: 0.9rem;
                }

                .chat-footer input:focus { border-color: var(--border-glow); }

                .chat-footer button {
                    width: 44px;
                    height: 44px;
                    border-radius: var(--radius-sm);
                    background: var(--primary-gradient);
                    color: white;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                    box-shadow: 0 4px 12px rgba(6, 182, 212, 0.3);
                }

                .chat-footer button:disabled { opacity: 0.5; cursor: not-allowed; }
            `}</style>
        </div>
    );
};

export default TeleconsultationScreen;

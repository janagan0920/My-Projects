import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Siren, Phone, Navigation, MapPin, X, Radio, ArrowLeft } from 'lucide-react';
import { TN_HOSPITALS } from '../data/hospitals';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapHandler = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        map.flyTo(center, 15);
    }, [center, map]);
    return null;
};

const EmergencyScreen = () => {
    const navigate = useNavigate();
    const [isLocating, setIsLocating] = useState(true);
    const [nearestHosp, setNearestHosp] = useState(null);
    const [userLocation, setUserLocation] = useState([13.0645, 80.2513]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLocating(false);
            setNearestHosp(TN_HOSPITALS[0]);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    const handleCallSOS = () => {
        alert("🚨 EMERGENCY: Calling Ambulance Service (108)...");
    };

    if (isLocating) {
        return (
            <div className="loading-screen fade-in">
                <div className="pulse-circle">
                    <Siren size={48} color="#f43f5e" />
                </div>
                <h2>Detecting your location...</h2>
                <p>Establishing secure GPS connection to emergency medical dispatchers</p>
                <style>{`
                    .loading-screen {
                        min-height: 100vh;
                        background: rgba(11, 15, 25, 0.95);
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        color: #f8fafc;
                        text-align: center;
                        padding: 2rem;
                    }
                    .loading-screen h2 {
                        font-size: 1.5rem;
                        font-weight: 800;
                        margin-bottom: 0.5rem;
                    }
                    .loading-screen p {
                        color: var(--text-muted);
                        max-width: 320px;
                    }
                    .pulse-circle {
                        width: 110px;
                        height: 110px;
                        background: rgba(244, 63, 94, 0.15);
                        border: 2px solid rgba(244, 63, 94, 0.5);
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin-bottom: 2rem;
                        animation: pulseSOS 1.5s infinite;
                    }
                    @keyframes pulseSOS {
                        0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.6); }
                        70% { transform: scale(1.12); box-shadow: 0 0 0 30px rgba(244, 63, 94, 0); }
                        100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(244, 63, 94, 0); }
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="emergency-screen fade-in">
            <header className="emergency-header">
                <button className="back-btn" onClick={() => navigate('/')} title="Exit Emergency Mode">
                    <ArrowLeft size={20} />
                </button>
                <div className="emergency-title">
                    <span className="live-badge"><Radio size={12} style={{ display: 'inline', marginRight: 4 }} /> LIVE SOS</span>
                    <h1>Emergency Assistance</h1>
                </div>
            </header>

            <div className="nearest-hospital-card glass-card">
                <div className="card-top">
                    <div className="icon">
                      <Siren size={26} color="#f43f5e" />
                    </div>
                    <div className="info">
                        <h3>Nearest Hospital Found</h3>
                        <p>{nearestHosp.name}</p>
                    </div>
                    <div className="dist">0.8 km</div>
                </div>

                <div className="map-preview">
                    <MapContainer center={userLocation} zoom={15} style={{ height: '100%', width: '100%', borderRadius: '16px' }} zoomControl={false}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={userLocation} />
                        <Marker position={[nearestHosp.lat, nearestHosp.lng]} />
                        <MapHandler center={[(userLocation[0] + nearestHosp.lat) / 2, (userLocation[1] + nearestHosp.lng) / 2]} />
                    </MapContainer>
                </div>

                <div className="address">
                    <span className="label"><MapPin size={14} color="#f43f5e" style={{ display: 'inline', marginRight: 4 }} /> ADDRESS</span>
                    <p>{nearestHosp.address}</p>
                </div>
            </div>

            <div className="emergency-actions">
                <button className="sos-call-btn" onClick={handleCallSOS}>
                    <div className="btn-inner">
                        <div className="call-icon-bg"><Phone size={24} color="white" /></div>
                        <div className="text">
                            <strong>Call Emergency Ambulance</strong>
                            <span>108 Hotline Line</span>
                        </div>
                    </div>
                </button>

                <button className="sos-directions-btn" onClick={() => navigate('/map')}>
                    <Navigation size={18} style={{ display: 'inline', marginRight: 8 }} />
                    Get Step-by-Step Directions
                </button>
            </div>

            <style>{`
                .emergency-screen {
                    min-height: 100vh;
                    background: transparent;
                    display: flex;
                    flex-direction: column;
                    padding: 2rem 1.5rem;
                    color: var(--text-dark);
                }

                .emergency-header {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 1.75rem;
                }

                .back-btn {
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    background: rgba(19, 27, 46, 0.7);
                    border: 1px solid var(--border-glass);
                    color: #f8fafc;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.25s;
                }

                .back-btn:hover {
                    border-color: #f43f5e;
                    box-shadow: 0 0 15px rgba(244, 63, 94, 0.4);
                }

                .live-badge {
                    background: var(--rose-gradient);
                    color: white;
                    padding: 3px 10px;
                    border-radius: 6px;
                    font-size: 0.7rem;
                    font-weight: 800;
                    letter-spacing: 1px;
                    display: inline-flex;
                    align-items: center;
                    box-shadow: 0 0 12px rgba(244, 63, 94, 0.5);
                }

                .emergency-title h1 {
                    font-size: 1.4rem;
                    color: #f8fafc;
                    margin: 4px 0 0 0;
                    font-weight: 800;
                }

                .nearest-hospital-card {
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                    border: 1px solid rgba(244, 63, 94, 0.3);
                }

                .card-top {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 1.25rem;
                }

                .card-top .icon {
                    width: 50px;
                    height: 50px;
                    background: rgba(244, 63, 94, 0.15);
                    border: 1px solid rgba(244, 63, 94, 0.4);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: var(--radius-sm);
                }

                .info h3 {
                    font-size: 0.75rem;
                    color: var(--text-muted);
                    margin: 0;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .info p {
                    font-size: 1.15rem;
                    font-weight: 800;
                    color: #f8fafc;
                    margin: 2px 0 0 0;
                }

                .dist {
                    margin-left: auto;
                    color: #fca5a5;
                    font-weight: 800;
                    font-size: 0.9rem;
                    background: rgba(244, 63, 94, 0.15);
                    border: 1px solid rgba(244, 63, 94, 0.3);
                    padding: 4px 12px;
                    border-radius: 20px;
                }

                .map-preview {
                    height: 190px;
                    border-radius: var(--radius-sm);
                    margin-bottom: 1.25rem;
                    overflow: hidden;
                    border: 1px solid var(--border-glass);
                }

                .address .label {
                    font-size: 0.75rem;
                    color: var(--text-muted);
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    margin-bottom: 4px;
                }

                .address p {
                    font-size: 0.95rem;
                    color: #e2e8f0;
                    line-height: 1.5;
                    margin: 0;
                }

                .emergency-actions {
                    margin-top: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                    padding-bottom: 1rem;
                }

                .sos-call-btn {
                    background: var(--rose-gradient);
                    color: white;
                    border: none;
                    border-radius: var(--radius-md);
                    padding: 1.25rem;
                    cursor: pointer;
                    box-shadow: 0 8px 30px rgba(244, 63, 94, 0.5);
                    transition: transform 0.2s, box-shadow 0.2s;
                }

                .sos-call-btn:hover {
                    box-shadow: 0 10px 40px rgba(244, 63, 94, 0.7);
                    transform: translateY(-2px);
                }

                .sos-call-btn:active { transform: scale(0.98); }

                .btn-inner {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 16px;
                }

                .call-icon-bg {
                    width: 44px;
                    height: 44px;
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .text { text-align: left; }
                .text strong { display: block; font-size: 1.2rem; font-weight: 800; }
                .text span { font-size: 0.85rem; opacity: 0.9; }

                .sos-directions-btn {
                    padding: 1.25rem;
                    border-radius: var(--radius-md);
                    border: 1px solid var(--border-glass);
                    background: rgba(19, 27, 46, 0.7);
                    backdrop-filter: blur(12px);
                    color: #fca5a5;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .sos-directions-btn:hover {
                    border-color: rgba(244, 63, 94, 0.4);
                }
            `}</style>
        </div>
    );
};

export default EmergencyScreen;

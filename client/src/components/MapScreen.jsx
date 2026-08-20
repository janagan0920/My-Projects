import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft, Search, Navigation, Phone, MapPin, Clock, Crosshair, X, Hospital, LocateFixed, AlertCircle, Calendar, PlusCircle, List, Pin } from 'lucide-react';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom pulsing blue icon for user's live location
const userIcon = L.divIcon({
    className: 'user-live-marker',
    html: `<div class="user-pulse-ring"></div><div class="user-center-dot"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
});

// Custom red icon for user-clicked points on the map
const customPinIcon = L.divIcon({
    className: 'custom-pin-marker',
    html: `<div class="custom-pin-glow"></div><div class="custom-pin-icon">📍</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30]
});

import { TN_HOSPITALS } from '../data/hospitals';

// Helper to calculate distance in km using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1); // distance rounded to 1 decimal place
};

const MapHandler = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        if (center && center[0] && center[1]) {
            map.flyTo(center, 13, {
                duration: 1.2
            });
        }
    }, [center, map]);
    return null;
};

// Component to handle direct click anywhere on map screen canvas
const MapClickListener = ({ onMapClick }) => {
    useMapEvents({
        click(e) {
            onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
        }
    });
    return null;
};

const MapScreen = () => {
    const navigate = useNavigate();
    const [selectedLoc, setSelectedLoc] = useState(null);
    const [mapCenter, setMapCenter] = useState([13.0827, 80.2707]);
    const [searchQuery, setSearchQuery] = useState('');
    const [userLocation, setUserLocation] = useState(null);
    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState(null);
    const [sortByNearest, setSortByNearest] = useState(false);
    const [showHospitalList, setShowHospitalList] = useState(false);
    const [customClickedPoint, setCustomClickedPoint] = useState(null);

    // Live search results from OpenStreetMap Nominatim for any custom hospital typed by user
    const [externalHospitals, setExternalHospitals] = useState([]);
    const [isSearchingExternal, setIsSearchingExternal] = useState(false);

    const cities = [
        { name: "Chennai", coords: [13.0827, 80.2707] },
        { name: "Coimbatore", coords: [11.0168, 76.9558] },
        { name: "Madurai", coords: [9.9252, 78.1198] },
        { name: "Trichy", coords: [10.7905, 78.7047] },
        { name: "Salem", coords: [11.6643, 78.1460] },
        { name: "Karur", coords: [10.9601, 78.0766] }
    ];

    // Live search for any hospital globally via OpenStreetMap Nominatim
    useEffect(() => {
        if (!searchQuery || searchQuery.trim().length < 3) {
            setExternalHospitals([]);
            return;
        }
        const timer = setTimeout(async () => {
            setIsSearchingExternal(true);
            try {
                const query = encodeURIComponent(searchQuery + ' hospital');
                const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=5`);
                if (res.ok) {
                    const data = await res.json();
                    const fetched = data.map(item => ({
                        id: `ext_${item.place_id}`,
                        name: item.display_name.split(',')[0],
                        city: item.display_name.split(',')[1]?.trim() || 'Tamil Nadu',
                        type: 'Speciality Hospital',
                        lat: parseFloat(item.lat),
                        lng: parseFloat(item.lon),
                        rating: 4.8,
                        reviews: 140,
                        address: item.display_name,
                        open: 'Open 24 hours',
                        color: '#06b6d4',
                        img: '🏥'
                    }));
                    setExternalHospitals(fetched);
                }
            } catch (e) {
                setExternalHospitals([]);
            } finally {
                setIsSearchingExternal(false);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Get live user location via browser GPS
    const getUserLocation = () => {
        setIsLocating(true);
        setLocationError(null);

        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by your browser.');
            setIsLocating(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const loc = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                setUserLocation(loc);
                setMapCenter([loc.lat, loc.lng]);
                setSortByNearest(true);
                setIsLocating(false);
            },
            (err) => {
                console.warn('Geolocation warning:', err.message);
                setLocationError('Live location access not granted. Click a city below to explore.');
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    // Auto-detect live location on mount
    useEffect(() => {
        getUserLocation();
    }, []);

    // Combine local dataset + live fetched external hospitals
    const allHospitalsMap = new Map();
    [...TN_HOSPITALS, ...externalHospitals].forEach(h => allHospitalsMap.set(h.id, h));
    const allHospitals = Array.from(allHospitalsMap.values());

    // Calculate distance and filter/sort hospitals
    const processedHospitals = allHospitals.map(h => {
        const dist = userLocation 
            ? parseFloat(calculateDistance(userLocation.lat, userLocation.lng, h.lat, h.lng))
            : null;
        return { ...h, distanceInKm: dist };
    });

    let filteredHospitals = processedHospitals.filter(h =>
        h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortByNearest && userLocation) {
        filteredHospitals.sort((a, b) => (a.distanceInKm || 9999) - (b.distanceInKm || 9999));
    }

    const handleCityClick = (coords) => {
        setMapCenter(coords);
        setSortByNearest(false);
        // Find hospital in that city to auto-select
        const inCity = filteredHospitals.find(h => 
            Math.abs(h.lat - coords[0]) < 0.15 && Math.abs(h.lng - coords[1]) < 0.15
        );
        if (inCity) {
            setSelectedLoc(inCity);
        }
    };

    const handleHospitalSelect = (loc) => {
        setMapCenter([loc.lat, loc.lng]);
        setSelectedLoc(loc);
        setSearchQuery('');
        setShowHospitalList(false);
        setCustomClickedPoint(null);
    };

    // Handle user clicking ANY arbitrary spot directly on map canvas
    const handleMapCanvasClick = async (coords) => {
        const dist = userLocation ? parseFloat(calculateDistance(userLocation.lat, userLocation.lng, coords.lat, coords.lng)) : null;
        
        const pointObj = {
            id: `custom_${Date.now()}`,
            name: `Clicked Location (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
            city: 'Custom Selected Location',
            type: 'Selected Point on Map',
            lat: coords.lat,
            lng: coords.lng,
            rating: 4.9,
            reviews: 50,
            address: `Lat: ${coords.lat.toFixed(5)}, Lng: ${coords.lng.toFixed(5)}`,
            open: 'Available for Direct Directions & Booking',
            distanceInKm: dist,
            color: '#ef4444',
            img: '📍'
        };

        setCustomClickedPoint(pointObj);
        setSelectedLoc(pointObj);

        // Reverse geocode via OpenStreetMap to get exact street name if available
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}`);
            if (res.ok) {
                const data = await res.json();
                if (data && data.display_name) {
                    const streetName = data.display_name.split(',')[0];
                    const areaName = data.display_name.split(',')[1]?.trim() || '';
                    const updated = {
                        ...pointObj,
                        name: `${streetName} ${areaName}`.trim(),
                        address: data.display_name,
                        city: areaName || 'Custom Location'
                    };
                    setCustomClickedPoint(updated);
                    setSelectedLoc(updated);
                }
            }
        } catch (_) {}
    };

    const getDirectionsUrl = (loc) => {
        const originParam = userLocation ? `&origin=${userLocation.lat},${userLocation.lng}` : '';
        const destinationParam = `&destination=${loc.lat},${loc.lng}`;
        return `https://www.google.com/maps/dir/?api=1${originParam}${destinationParam}`;
    };

    const handleSelectHospitalForBooking = (loc) => {
        navigate('/appointments', { state: { selectedHospital: loc } });
    };

    return (
        <div className="map-screen fade-in">
            {/* Top Search Bar Overlay */}
            <div className="search-overlay">
                <button className="menu-btn" onClick={() => navigate('/dashboard')} title="Go Back">
                  <ArrowLeft size={20} />
                </button>
                <div className="search-bar-container">
                    <div className="search-box">
                        <Search className="search-icon" size={18} color="#06b6d4" />
                        <input
                            type="text"
                            placeholder={userLocation ? "Search any hospital or click anywhere on map..." : "Search Tamil Nadu hospitals..."}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {(isLocating || isSearchingExternal) && (
                            <span className="locating-spinner" title="Searching live hospitals...">📍</span>
                        )}
                    </div>

                    {searchQuery && filteredHospitals.length > 0 && (
                        <div className="search-results-dropdown glass-card">
                            {filteredHospitals.map(loc => (
                                <div
                                    key={loc.id}
                                    className="search-result-item"
                                    onClick={() => handleHospitalSelect(loc)}
                                >
                                    <div className="res-icon">
                                      <Hospital size={20} color="#06b6d4" />
                                    </div>
                                    <div className="res-info">
                                        <div className="res-name">{loc.name}</div>
                                        <div className="res-city">
                                            {loc.city} • {loc.type}
                                            {loc.distanceInKm !== null && (
                                                <span className="dist-tag"> 📍 {loc.distanceInKm} km away</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* City & Live Location Filter Chips */}
            <div className="filter-scroll">
                <button
                    className={`chip live-chip ${sortByNearest ? 'active' : ''}`}
                    onClick={getUserLocation}
                    disabled={isLocating}
                >
                    <LocateFixed size={14} style={{ marginRight: 6 }} />
                    {isLocating ? 'Locating You...' : userLocation ? '📍 Nearest to Me' : 'Use My Location'}
                </button>

                <button
                    className={`chip list-chip ${showHospitalList ? 'active' : ''}`}
                    onClick={() => setShowHospitalList(!showHospitalList)}
                >
                    <List size={14} style={{ marginRight: 6 }} />
                    Browse All ({filteredHospitals.length})
                </button>

                {cities.map(city => (
                    <button
                        key={city.name}
                        className={`chip ${!sortByNearest && mapCenter[0] === city.coords[0] ? 'active' : ''}`}
                        onClick={() => handleCityClick(city.coords)}
                    >
                        {city.name}
                    </button>
                ))}
            </div>

            {/* Notice Bar for Geolocation */}
            {locationError && (
                <div className="location-notice-bar">
                    <AlertCircle size={14} color="#f87171" />
                    <span>{locationError}</span>
                </div>
            )}

            {/* Hospital Drawer Overlay */}
            {showHospitalList && (
                <div className="hospital-drawer glass-card">
                    <div className="drawer-header">
                        <h3>🏥 Select Any Hospital ({filteredHospitals.length})</h3>
                        <button className="close-btn" onClick={() => setShowHospitalList(false)}><X size={18} /></button>
                    </div>
                    <div className="drawer-list">
                        {filteredHospitals.map(h => (
                            <div 
                                key={h.id} 
                                className={`drawer-item ${selectedLoc?.id === h.id ? 'active' : ''}`}
                                onClick={() => handleHospitalSelect(h)}
                            >
                                <div className="hosp-icon-box">🏥</div>
                                <div className="hosp-details">
                                    <h4>{h.name}</h4>
                                    <p>{h.type} • {h.city}</p>
                                    {h.distanceInKm !== null && (
                                        <span className="dist-badge">📍 {h.distanceInKm} km away</span>
                                    )}
                                </div>
                                <a 
                                    href={getDirectionsUrl(h)} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="dir-link-btn"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Navigation size={14} /> Directions
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="map-view">
                <MapContainer
                    center={mapCenter}
                    zoom={12}
                    style={{ height: '100%', width: '100%' }}
                    zoomControl={false}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />
                    <MapHandler center={mapCenter} />
                    <MapClickListener onMapClick={handleMapCanvasClick} />

                    {/* Live User Location Marker */}
                    {userLocation && (
                        <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
                            <Popup>
                                <div style={{ textAlign: 'center' }}>
                                    <strong>📍 You Are Here</strong><br />
                                    <span style={{ fontSize: '0.8rem', color: '#06b6d4' }}>Current Live GPS Location</span>
                                </div>
                            </Popup>
                        </Marker>
                    )}

                    {/* Custom Clicked Point Marker */}
                    {customClickedPoint && (
                        <Marker position={[customClickedPoint.lat, customClickedPoint.lng]} icon={customPinIcon}>
                            <Popup>
                                <div style={{ minWidth: 180, padding: 4 }}>
                                    <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>📍 {customClickedPoint.name}</strong><br />
                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Custom Selected Location</span><br />
                                    {customClickedPoint.distanceInKm !== null && (
                                        <div style={{ color: '#059669', fontWeight: 'bold', margin: '4px 0' }}>📍 {customClickedPoint.distanceInKm} km away</div>
                                    )}
                                    <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                                        <a 
                                            href={getDirectionsUrl(customClickedPoint)} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            style={{ flex: 1, padding: '7px 6px', background: '#0284c7', color: 'white', borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                                        >
                                            🗺️ Directions
                                        </a>
                                        <button 
                                            onClick={() => handleSelectHospitalForBooking(customClickedPoint)}
                                            style={{ flex: 1, padding: '7px 6px', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', borderRadius: 8, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: '0.75rem', textAlign: 'center' }}
                                        >
                                            ➕ Book
                                        </button>
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    )}

                    {/* Hospital Markers */}
                    {filteredHospitals.map(loc => (
                        <Marker
                            key={loc.id}
                            position={[loc.lat, loc.lng]}
                            eventHandlers={{
                                click: () => {
                                    setSelectedLoc(loc);
                                    setMapCenter([loc.lat, loc.lng]);
                                }
                            }}
                        >
                            <Popup>
                                <div style={{ minWidth: 180, padding: 4 }}>
                                    <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{loc.name}</strong><br />
                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{loc.type} • {loc.city}</span><br />
                                    {loc.distanceInKm !== null && (
                                        <div style={{ color: '#059669', fontWeight: 'bold', margin: '4px 0' }}>📍 {loc.distanceInKm} km away</div>
                                    )}
                                    <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                                        <a 
                                            href={getDirectionsUrl(loc)} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            style={{ flex: 1, padding: '7px 6px', background: '#0284c7', color: 'white', borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                                        >
                                            🗺️ Directions
                                        </a>
                                        <button 
                                            onClick={() => handleSelectHospitalForBooking(loc)}
                                            style={{ flex: 1, padding: '7px 6px', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', borderRadius: 8, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: '0.75rem', textAlign: 'center' }}
                                        >
                                            ➕ Book
                                        </button>
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>

            {/* Floating Action Buttons */}
            <div className={`fab-group ${selectedLoc ? 'slided-up' : ''}`}>
                <button 
                    className="fab live-loc-fab" 
                    onClick={getUserLocation} 
                    title="Find Hospitals Near My Live Location"
                >
                  <LocateFixed size={22} color="#38bdf8" />
                </button>
                <button 
                    className="fab" 
                    onClick={() => setMapCenter(userLocation ? [userLocation.lat, userLocation.lng] : [13.0827, 80.2707])} 
                    title={userLocation ? "Recenter to My Location" : "Recenter to Chennai"}
                >
                  <Crosshair size={22} color="#06b6d4" />
                </button>
            </div>

            {/* Bottom Sheet Details */}
            {selectedLoc && (
                <div className="bottom-sheet glass-card">
                    <div className="sheet-handle"></div>
                    <div className="sheet-header">
                        <div className="sheet-title">
                            <h2>{selectedLoc.name}</h2>
                            <span className="sheet-subtitle">
                                {selectedLoc.type} • {selectedLoc.city}
                                {selectedLoc.distanceInKm !== null && (
                                    <span className="distance-badge"> 📍 {selectedLoc.distanceInKm} km away</span>
                                )}
                            </span>
                        </div>
                        <div className="action-row">
                            <a 
                                href={getDirectionsUrl(selectedLoc)} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="action-btn primary"
                                style={{ textDecoration: 'none' }}
                            >
                                <Navigation size={16} /> Get Directions
                            </a>
                            <button className="action-btn select-btn" onClick={() => handleSelectHospitalForBooking(selectedLoc)}>
                                <PlusCircle size={16} /> Select & Book
                            </button>
                            <button className="action-btn" onClick={() => window.open(`tel:${selectedLoc.phone || '108'}`)}>
                                <Phone size={16} /> Call
                            </button>
                        </div>
                    </div>

                    <div className="sheet-content">
                        <div className="info-row">
                            <span className="rating">
                                {selectedLoc.rating} <span className="stars">⭐⭐⭐⭐⭐</span> <span className="count">({selectedLoc.reviews} reviews)</span>
                            </span>
                        </div>
                        <div className="info-row">
                            <MapPin className="info-icon" size={16} color="#06b6d4" />
                            <span>{selectedLoc.address}</span>
                        </div>
                        <div className="info-row">
                            <Clock className="info-icon" size={16} color="#10b981" />
                            <span style={{ color: '#10b981', fontWeight: 600 }}>
                                {selectedLoc.open}
                            </span>
                        </div>
                    </div>

                    <button className="close-sheet-btn" onClick={() => { setSelectedLoc(null); setCustomClickedPoint(null); }}><X size={18} /></button>
                </div>
            )}

            <style>{`
                .map-screen {
                    height: 100vh;
                    position: relative;
                    overflow: hidden;
                    background: var(--bg-dark);
                    color: var(--text-dark);
                }

                .search-overlay {
                    position: absolute;
                    top: 15px;
                    left: 15px;
                    right: 15px;
                    display: flex;
                    gap: 12px;
                    z-index: 1000;
                }

                .search-bar-container {
                    flex: 1;
                    position: relative;
                }

                .search-box {
                    width: 100%;
                    height: 48px;
                    background: rgba(19, 27, 46, 0.85);
                    backdrop-filter: blur(12px);
                    border: 1px solid var(--border-glass);
                    border-radius: var(--radius-sm);
                    display: flex;
                    align-items: center;
                    padding: 0 15px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                }

                .search-box input {
                    flex: 1;
                    border: none;
                    margin: 0 10px;
                    font-size: 0.95rem;
                    outline: none;
                    background: transparent;
                    color: #f8fafc;
                }

                .search-box input::placeholder { color: var(--text-dim); }

                .locating-spinner {
                    animation: pulse 1s infinite alternate;
                    font-size: 1.1rem;
                }

                .search-results-dropdown {
                    position: absolute;
                    top: 55px;
                    left: 0;
                    right: 0;
                    max-height: 280px;
                    overflow-y: auto;
                    z-index: 2000;
                    padding: 8px 0;
                }

                .search-result-item {
                    display: flex;
                    align-items: center;
                    padding: 12px 16px;
                    gap: 12px;
                    cursor: pointer;
                    transition: background 0.2s;
                }

                .search-result-item:hover {
                    background: rgba(6, 182, 212, 0.1);
                }

                .res-name {
                    font-weight: 600;
                    color: #f8fafc;
                    font-size: 0.9rem;
                }

                .res-city {
                    font-size: 0.75rem;
                    color: var(--text-muted);
                }

                .dist-tag {
                    color: #34d399;
                    font-weight: 700;
                    margin-left: 6px;
                }

                .menu-btn {
                    width: 48px;
                    height: 48px;
                    background: rgba(19, 27, 46, 0.85);
                    backdrop-filter: blur(12px);
                    border-radius: 50%;
                    border: 1px solid var(--border-glass);
                    color: #f8fafc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .menu-btn:hover {
                    border-color: var(--primary-color);
                    box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
                }

                .filter-scroll {
                    position: absolute;
                    top: 75px;
                    left: 0;
                    right: 0;
                    display: flex;
                    gap: 8px;
                    padding: 0 15px;
                    overflow-x: auto;
                    z-index: 1000;
                    scrollbar-width: none;
                }

                .chip {
                    background: rgba(19, 27, 46, 0.85);
                    backdrop-filter: blur(12px);
                    border: 1px solid var(--border-glass);
                    padding: 8px 18px;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    color: var(--text-muted);
                    white-space: nowrap;
                    cursor: pointer;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                }

                .chip.live-chip {
                    background: rgba(6, 182, 212, 0.18);
                    border-color: rgba(6, 182, 212, 0.4);
                    color: #38bdf8;
                }

                .chip.list-chip {
                    background: rgba(168, 85, 247, 0.18);
                    border-color: rgba(168, 85, 247, 0.4);
                    color: #c084fc;
                }

                .chip.active {
                    background: var(--primary-gradient);
                    color: white;
                    border-color: transparent;
                    box-shadow: 0 4px 12px rgba(6, 182, 212, 0.4);
                }

                .location-notice-bar {
                    position: absolute;
                    top: 120px;
                    left: 15px;
                    right: 15px;
                    background: rgba(239, 68, 68, 0.15);
                    border: 1px solid rgba(239, 68, 68, 0.3);
                    border-radius: 12px;
                    padding: 8px 14px;
                    color: #fca5a5;
                    font-size: 0.8rem;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    z-index: 1000;
                }

                .hospital-drawer {
                    position: absolute;
                    top: 125px;
                    left: 15px;
                    right: 15px;
                    max-height: 55vh;
                    z-index: 2500;
                    display: flex;
                    flex-direction: column;
                    padding: 16px;
                    border-radius: 20px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                }

                .drawer-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 12px;
                    border-bottom: 1px solid var(--border-glass);
                    padding-bottom: 8px;
                }

                .drawer-header h3 {
                    margin: 0;
                    font-size: 1rem;
                    color: #f8fafc;
                }

                .close-btn {
                    background: none;
                    border: none;
                    color: #94a3b8;
                    cursor: pointer;
                }

                .drawer-list {
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                .drawer-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 10px 14px;
                    background: rgba(7, 12, 23, 0.6);
                    border: 1px solid var(--border-glass);
                    border-radius: 14px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .drawer-item.active, .drawer-item:hover {
                    border-color: #06b6d4;
                    background: rgba(6, 182, 212, 0.12);
                }

                .hosp-icon-box {
                    font-size: 1.5rem;
                }

                .hosp-details { flex: 1; }
                .hosp-details h4 { margin: 0 0 2px; font-size: 0.9rem; color: #f8fafc; }
                .hosp-details p { margin: 0; font-size: 0.75rem; color: #94a3b8; }

                .dist-badge {
                    font-size: 0.7rem;
                    color: #34d399;
                    font-weight: 700;
                }

                .dir-link-btn {
                    padding: 6px 12px;
                    background: #0284c7;
                    color: white;
                    border-radius: 8px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    text-decoration: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .map-view {
                    width: 100%;
                    height: 100%;
                    z-index: 1;
                }

                .fab-group {
                    position: absolute;
                    right: 18px;
                    bottom: 25px;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    transition: bottom 0.3s;
                    z-index: 1000;
                }

                .fab-group.slided-up {
                    bottom: 310px;
                }

                .fab {
                    width: 48px;
                    height: 48px;
                    background: rgba(19, 27, 46, 0.9);
                    backdrop-filter: blur(12px);
                    border-radius: 50%;
                    border: 1px solid var(--border-glass);
                    color: #f8fafc;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                    transition: all 0.25s ease;
                }

                .fab.live-loc-fab {
                    background: rgba(6, 182, 212, 0.25);
                    border-color: rgba(6, 182, 212, 0.5);
                }

                .fab:hover {
                    transform: scale(1.08);
                }

                .bottom-sheet {
                    position: absolute;
                    bottom: 0; left: 0; right: 0;
                    border-radius: 28px 28px 0 0;
                    padding: 12px 20px 24px;
                    z-index: 2000;
                    animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .sheet-handle {
                    width: 44px;
                    height: 4px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 2px;
                    margin: 0 auto 15px;
                }

                .sheet-header h2 {
                    margin: 0 0 4px;
                    font-size: 1.3rem;
                    color: #f8fafc;
                }

                .sheet-subtitle {
                    color: var(--text-muted);
                    font-size: 0.85rem;
                }

                .distance-badge {
                    color: #34d399;
                    font-weight: 700;
                    margin-left: 6px;
                }

                .action-row {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                    margin: 16px 0;
                }

                .action-btn {
                    flex: 1;
                    min-width: 110px;
                    padding: 12px;
                    border-radius: var(--radius-sm);
                    border: 1px solid var(--border-glass);
                    background: rgba(11, 15, 25, 0.5);
                    color: var(--primary-color);
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    cursor: pointer;
                    font-size: 0.85rem;
                }

                .action-btn.select-btn {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                    border: none;
                    box-shadow: 0 4px 15px rgba(16, 185, 129, 0.35);
                }

                .action-btn.primary {
                    background: var(--primary-gradient);
                    color: white;
                    border: none;
                    box-shadow: 0 4px 15px rgba(6, 182, 212, 0.3);
                }

                .info-row {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 10px 0;
                    color: #e2e8f0;
                    font-size: 0.9rem;
                    border-bottom: 1px solid var(--border-glass);
                }

                .rating .stars { color: #f59e0b; }
                .rating .count { color: var(--text-dim); font-size: 0.8rem; margin-left: 5px; }

                .close-sheet-btn {
                    position: absolute;
                    top: 15px;
                    right: 15px;
                    background: rgba(30, 41, 59, 0.7);
                    border: 1px solid var(--border-glass);
                    width: 32px; height: 32px;
                    border-radius: 50%;
                    color: #f8fafc;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                /* Live user marker CSS */
                .user-live-marker {
                    position: relative;
                    width: 24px;
                    height: 24px;
                }

                .user-center-dot {
                    width: 14px;
                    height: 14px;
                    background: #38bdf8;
                    border: 2.5px solid #ffffff;
                    border-radius: 50%;
                    position: absolute;
                    top: 5px;
                    left: 5px;
                    box-shadow: 0 0 10px rgba(56, 189, 248, 0.9);
                }

                .user-pulse-ring {
                    width: 24px;
                    height: 24px;
                    background: rgba(56, 189, 248, 0.4);
                    border-radius: 50%;
                    position: absolute;
                    top: 0;
                    left: 0;
                    animation: radarPulse 1.8s infinite ease-out;
                }

                /* Custom pin marker CSS */
                .custom-pin-marker {
                    position: relative;
                    width: 30px;
                    height: 30px;
                }

                .custom-pin-icon {
                    font-size: 1.4rem;
                    text-align: center;
                }

                @keyframes radarPulse {
                    0% { transform: scale(0.6); opacity: 1; }
                    100% { transform: scale(2.2); opacity: 0; }
                }

                @keyframes slideUp {
                    from { transform: translateY(100%); }
                    to { transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default MapScreen;

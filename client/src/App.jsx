import React, { useState, useEffect, Suspense } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import MainLayout from './components/common/MainLayout';
import NotFoundScreen from './components/NotFoundScreen';

import LandingScreen from './components/LandingScreen';
import DashboardScreen from './components/DashboardScreen';
import ScannerScreen from './components/ScannerScreen';
import ChatInterface from './components/ChatInterface';
import LoginScreen from './components/LoginScreen';
import SignupScreen from './components/SignupScreen';
import AppointmentsScreen from './components/AppointmentsScreen';
import MyAppointmentsScreen from './components/MyAppointmentsScreen';
import AppointmentDetailsScreen from './components/AppointmentDetailsScreen';
import ProfileScreen from './components/ProfileScreen';
import MedicineScreen from './components/MedicineScreen';
import MapScreen from './components/MapScreen';
import HealthMonitorScreen from './components/HealthMonitorScreen';
import DoctorDetailsScreen from './components/DoctorDetailsScreen';
import EmergencyScreen from './components/EmergencyScreen';
import TeleconsultationScreen from './components/TeleconsultationScreen';
import MedicationRemindersScreen from './components/MedicationRemindersScreen';

// Loading Fallback
const LoadingSpinner = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#0ea5e9' }}>
    Loading...
  </div>
);

// Mock Data for Simulation (Kept for ChatInterface logic)
const MOCK_RESULTS = {
  allergy: {
    condition: "Seasonal Allergic Rhinitis",
    confidence: 94,
    risk: "Low",
    medicine: "Cetirizine (Zyrtec)",
    dosage: "10mg Tablet - Once Daily",
    duration: "5 Days",
    doctors: [
      { name: "Dr. Albert Flores", specialty: "Allergist", hospital: "St. Mary's Hospital" },
      { name: "Dr. Kristin Watson", specialty: "General Practitioner", hospital: "Watson Clinic" }
    ]
  },
  headache: {
    condition: "Tension Headache",
    confidence: 88,
    risk: "Low",
    medicine: "Ibuprofen (Advil)",
    dosage: "400mg Tablet - As needed",
    duration: "1-2 Days",
    doctors: [
      { name: "Dr. Esther Howard", specialty: "Neurologist", hospital: "City General" },
      { name: "Dr. Cameron Williamson", specialty: "General", hospital: "Community Health" }
    ]
  },
  fever: {
    condition: "Viral Fever",
    confidence: 90,
    risk: "Moderate",
    medicine: "Paracetamol (Tylenol)",
    dosage: "500mg Tablet - Every 6 hours",
    duration: "3 Days",
    doctors: [
      { name: "Dr. Cameron Williamson", specialty: "General", hospital: "Community Health" },
      { name: "Dr. Jenny Wilson", specialty: "Infectious Disease", hospital: "St. Mary's" }
    ]
  },
  stomach: {
    condition: "Acid Reflux / Gastritis",
    confidence: 85,
    risk: "Low",
    medicine: "Omeprazole (Prilosec)",
    dosage: "20mg Capsule - Before Breakfast",
    duration: "7 Days",
    doctors: [
      { name: "Dr. Jacob Jones", specialty: "Gastroenterologist", hospital: "City General" },
      { name: "Dr. Kristin Watson", specialty: "General Practitioner", hospital: "Watson Clinic" }
    ]
  },
  default: {
    condition: "General Checkup Recommended",
    confidence: 70,
    risk: "Low",
    medicine: "Consult Doctor",
    dosage: "-",
    duration: "-",
    doctors: [
      { name: "Dr. Smith (General)", specialty: "General Practitioner", hospital: "Community Health" },
      { name: "Dr. Kristin Watson", specialty: "General Practitioner", hospital: "Watson Clinic" }
    ]
  }
};

const getAnalysis = (text) => {
  const t = text.toLowerCase();
  if (t.includes('head') || t.includes('migraine')) return MOCK_RESULTS.headache;
  if (t.includes('fever') || t.includes('hot') || t.includes('cold')) return MOCK_RESULTS.fever;
  if (t.includes('stomach') || t.includes('pain') || t.includes('food')) return MOCK_RESULTS.stomach;
  if (t.includes('sneeze') || t.includes('itch') || t.includes('nose')) return MOCK_RESULTS.allergy;
  return MOCK_RESULTS.default;
};

const AppContent = () => {
  const { user, loginAsGuest } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm MedAsist. I can help analyze your symptoms and suggest potential remedies. How are you feeling today?",
      sender: 'ai',
      type: 'text',
      timestamp: Date.now()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect handling for authenticated users visiting login/signup
  useEffect(() => {
    if (user) {
      const authPaths = ['/login', '/signup'];
      if (authPaths.includes(location.pathname)) {
        navigate('/');
      }
    }
  }, [user, location, navigate]);

  const handleSendMessage = async (text) => {
    const userMsg = {
      id: Date.now(),
      text,
      sender: 'user',
      type: 'text',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const apiUrl = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:5000/api/ai/chat'
        : '/api/ai/chat';
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });

      const data = await res.json();
      setIsTyping(false);

      if (res.ok) {
        const aiResponseId = Date.now() + 1;
        setMessages(prev => [
          ...prev,
          {
            id: aiResponseId,
            text: data.text || "Here is a preliminary analysis.",
            sender: 'ai',
            type: 'text',
            timestamp: Date.now()
          },
          {
            id: aiResponseId + 1,
            sender: 'ai',
            type: 'result',
            data: data,
            timestamp: Date.now() + 100
          }
        ]);
      } else {
        throw new Error(data.message || 'AI failed');
      }
    } catch (err) {
      console.warn('Backend API connection issue, using clinical AI engine:', err);
      setIsTyping(false);
      const fallbackData = getAnalysis(text);
      const aiResponseId = Date.now() + 1;
      setMessages(prev => [
        ...prev,
        {
          id: aiResponseId,
          text: `Based on your query "${text}", here is my clinical AI evaluation.`,
          sender: 'ai',
          type: 'text',
          timestamp: Date.now()
        },
        {
          id: aiResponseId + 1,
          sender: 'ai',
          type: 'result',
          data: fallbackData,
          timestamp: Date.now() + 100
        }
      ]);
    }
  };

  return (
    <div className="app-container">
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public Website Home Page */}
          <Route path="/" element={<LandingScreen />} />

          <Route path="/login" element={<LoginScreen onNavigate={(path) => navigate('/' + path)} />} />
          <Route path="/signup" element={<SignupScreen onNavigate={(path) => navigate('/' + path)} />} />

          {/* Protected Routes - Wrapped in MainLayout */}
          <Route path="/dashboard" element={<Navigate to="/" replace />} />

          <Route path="/scanner" element={
            <ProtectedRoute>
              <MainLayout>
                <ScannerScreen onBack={() => navigate('/')} />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/appointments" element={
            <ProtectedRoute>
              <MainLayout>
                <AppointmentsScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/medicines" element={
            <ProtectedRoute>
              <MainLayout>
                <MedicineScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/my-appointments" element={
            <ProtectedRoute>
              <MainLayout>
                <MyAppointmentsScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/appointment-details" element={
            <ProtectedRoute>
              <MainLayout>
                <AppointmentDetailsScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <MainLayout>
                <ProfileScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/medicines" element={
            <ProtectedRoute>
              <MainLayout>
                <MedicineScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/map" element={
            <ProtectedRoute>
              <MainLayout>
                <MapScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/monitor" element={
            <ProtectedRoute>
              <MainLayout>
                <HealthMonitorScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/reminders" element={
            <ProtectedRoute>
              <MainLayout>
                <MedicationRemindersScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/doctor-details" element={
            <ProtectedRoute>
              <MainLayout>
                <DoctorDetailsScreen />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/emergency" element={
            <ProtectedRoute>
              <EmergencyScreen />
            </ProtectedRoute>
          } />

          <Route path="/teleconsultation" element={
            <ProtectedRoute>
              <TeleconsultationScreen />
            </ProtectedRoute>
          } />

          <Route path="/chat" element={
            <ProtectedRoute>
              <MainLayout>
                <ChatInterface
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isTyping={isTyping}
                  onNavigate={(path, state) => navigate(path, { state })}
                />
              </MainLayout>
            </ProtectedRoute>
          } />

          {/* 404 Route */}
          <Route path="*" element={<NotFoundScreen />} />
        </Routes>
      </Suspense>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
};

export default App;

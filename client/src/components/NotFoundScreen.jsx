import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFoundScreen = () => {
    const navigate = useNavigate();

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            textAlign: 'center',
            padding: '2rem'
        }}>
            <h1 style={{ fontSize: '4rem', color: '#cbd5e1', margin: 0 }}>404</h1>
            <h2 style={{ color: '#334155' }}>Page Not Found</h2>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>
                The page you are looking for doesn't exist or has been moved.
            </p>
            <button
                onClick={() => navigate('/dashboard')}
                style={{
                    padding: '12px 24px',
                    background: 'var(--primary-gradient, linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%))',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: '600',
                    cursor: 'pointer'
                }}
            >
                Go to Dashboard
            </button>
        </div>
    );
};

export default NotFoundScreen;

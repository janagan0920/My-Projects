import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100vh',
                    padding: '20px',
                    textAlign: 'center',
                    background: '#070a13',
                    color: '#f8fafc'
                }}>
                    <h1 style={{ color: '#06b6d4', fontSize: '2rem', marginBottom: '8px' }}>MedAsist AI Portal</h1>
                    <p style={{ color: '#94a3b8', marginBottom: '16px' }}>An error occurred while loading this view.</p>
                    {this.state.error && (
                      <pre style={{
                        background: 'rgba(244, 63, 94, 0.1)',
                        border: '1px solid rgba(244, 63, 94, 0.3)',
                        color: '#fca5a5',
                        padding: '12px 18px',
                        borderRadius: '10px',
                        fontSize: '0.85rem',
                        maxWidth: '600px',
                        whiteSpace: 'pre-wrap',
                        marginBottom: '20px'
                      }}>
                        {this.state.error.toString()}
                      </pre>
                    )}
                    <button
                        onClick={() => window.location.href = '/'}
                        style={{
                            padding: '12px 24px',
                            background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            boxShadow: '0 4px 16px rgba(6, 182, 212, 0.4)'
                        }}
                    >
                        Return to Home Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;

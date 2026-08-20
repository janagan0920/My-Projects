import React from 'react';
import { useLocation } from 'react-router-dom';

const MainLayout = ({ children }) => {
  const location = useLocation();

  return (
    <div className="main-layout">
      <main className="content-area">
        {children}
      </main>

      <style>{`
        .main-layout {
          min-height: 100vh;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: stretch;
          background: transparent;
        }

        .content-area {
          width: 100%;
          max-width: 1200px;
          min-height: 100vh;
          background: rgba(11, 15, 25, 0.4);
          position: relative;
          display: flex;
          flex-direction: column;
        }

        @media (min-width: 768px) {
          .content-area {
            box-shadow: 0 0 50px rgba(0, 0, 0, 0.5);
            border-left: 1px solid rgba(255, 255, 255, 0.08);
            border-right: 1px solid rgba(255, 255, 255, 0.08);
          }
        }
      `}</style>
    </div>
  );
};

export default MainLayout;

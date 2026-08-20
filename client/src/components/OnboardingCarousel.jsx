import React, { useState, useEffect } from 'react';

const SLIDES = [
  {
    id: 1,
    title: "Symptom Checker",
    text: "Describe your symptoms to our advanced AI engine for instant preliminary analysis.",
    icon: "🩺",
    color: "#60a5fa"
  },
  {
    id: 2,
    title: "AI Analysis",
    text: "Our medical chatbot processes your data to suggest potential conditions and remedies.",
    icon: "🤖",
    color: "#2dd4bf"
  },
  {
    id: 3,
    title: "Get Advice",
    text: "Review generated prescriptions and medical advice, then consult a doctor.",
    icon: "👨‍⚕️",
    color: "#818cf8"
  }
];

const OnboardingCarousel = ({ onComplete }) => {
  const [current, setCurrent] = useState(0);

  const nextSlide = () => {
    if (current === SLIDES.length - 1) {
      onComplete();
    } else {
      setCurrent(current + 1);
    }
  };

  const skip = () => onComplete();

  return (
    <div className="onboarding-container">
      <div className="carousel-track" style={{ transform: `translateX(-${current * 100}%)` }}>
        {SLIDES.map((slide) => (
          <div key={slide.id} className="slide">
            <div className="illustration-wrapper">
              <div className="circle-bg" style={{ background: `${slide.color}20` }}></div>
              <div className="icon" style={{ fontSize: '5rem' }}>{slide.icon}</div>
              {/* Decorative elements to mimic the messy/organic shapes in reference */}
              <div className="decor-blob" style={{ background: slide.color }}></div>
            </div>

            <div className="content-box">
              <h2 style={{ color: slide.color }}>{slide.title}</h2>
              <p>{slide.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="controls">
        <div className="dots">
          {SLIDES.map((_, idx) => (
            <span
              key={idx}
              className={`dot ${idx === current ? 'active' : ''}`}
            ></span>
          ))}
        </div>

        <div className="buttons">
          {current < SLIDES.length - 1 ? (
            <>
              <button className="btn-text" onClick={skip}>Skip</button>
              <button className="btn-primary" onClick={nextSlide}>Next</button>
            </>
          ) : (
            <button className="btn-primary full-width" onClick={onComplete}>
              Get Started
            </button>
          )}
        </div>
      </div>

      <style>{`
        .onboarding-container {
          height: 100%;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
          background: white;
        }

        .carousel-track {
          display: flex;
          height: 70%;
          transition: transform 0.5s ease-in-out;
          width: 100%;
        }

        .slide {
          min-width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          text-align: center;
        }

        .illustration-wrapper {
          position: relative;
          width: 240px;
          height: 240px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 2rem;
        }

        .circle-bg {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          z-index: 1;
        }

        .icon {
          position: relative;
          z-index: 2;
          filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
        }

        .decor-blob {
          position: absolute;
          width: 60px;
          height: 60px;
          border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
          opacity: 0.2;
          top: 10%;
          right: 10%;
          animation: float 6s infinite ease-in-out;
        }

        .content-box h2 {
          font-size: 1.8rem;
          margin-bottom: 1rem;
          font-weight: 700;
        }

        .content-box p {
          color: var(--text-muted);
          line-height: 1.6;
          font-size: 1rem;
          max-width: 80%;
          margin: 0 auto;
        }

        .controls {
          height: 30%;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
        }

        .dots {
          display: flex;
          gap: 8px;
          margin-bottom: 2rem;
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #e2e8f0;
          transition: all 0.3s;
        }

        .dot.active {
          background: var(--primary-color);
          width: 24px;
          border-radius: 4px;
        }

        .buttons {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .btn-text {
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 1rem;
          cursor: pointer;
          font-weight: 600;
        }

        .btn-primary {
          background: var(--primary-gradient);
          color: white;
          border: none;
          padding: 12px 32px;
          border-radius: var(--radius-lg);
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: var(--shadow-md);
          transition: transform 0.1s;
        }

        .btn-primary:active {
          transform: scale(0.98);
        }

        .full-width {
          width: 100%;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(10deg); }
        }
      `}</style>
    </div>
  );
};

export default OnboardingCarousel;
